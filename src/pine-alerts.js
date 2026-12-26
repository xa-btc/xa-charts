import { ruleActive, candleCloseKinds } from "./scanner.js";
import { priceAtTick } from "./public/market-price.js";
import { pineHistoryStart } from "./pine-data.js";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = path.dirname(fileURLToPath(import.meta.url));
function runnerLimit(name, fallback, minimum, maximum) {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < minimum || value > maximum)
    throw Error(name + " must be an integer between " + minimum + " and " + maximum);
  return value;
}
export const pineHeapMiB = runnerLimit("XIEW_PINE_HEAP_MIB", 512, 64, 2048);
export const pineEvaluationSeconds = runnerLimit("XIEW_PINE_EVALUATION_SECONDS", 30, 1, 120);

export function runPine(payload, loadMarket) {
  return new Promise((resolve, reject) => {
    const runner = path.join(root, "pine-runner.js");
    const child = spawn(
      process.execPath,
      [
        "--permission",
        "--allow-fs-read=" + path.join(root, "..", "node_modules"),
        "--allow-fs-read=" + runner,
        "--allow-fs-read=" + path.join(root, "pine-data.js"),
        "--allow-fs-read=" + path.join(root, "pine-plot-alerts.js"),
        "--allow-fs-read=" + path.join(root, "..", "package.json"),
        "--max-old-space-size=" + pineHeapMiB,
        runner,
      ],
      {
        cwd: root,
        env: {
          SystemRoot: process.env.SystemRoot || "",
          PATH: process.env.PATH,
        },
        windowsHide: true,
        stdio: loadMarket
          ? ["pipe", "pipe", "pipe", "ipc"]
          : ["pipe", "pipe", "pipe"],
      },
    );
    // A public market-data fetch can take longer than the script's evaluation
    // budget. Bound the whole job separately while accounting for provider I/O.
    function expire() {
      child.kill();
      reject(Error("Pine evaluation timed out"));
    }
    let remaining = pineEvaluationSeconds * 1000, resumed = performance.now(), pending = 0;
    let timer = setTimeout(expire, remaining);
    const deadline = loadMarket ? setTimeout(expire, remaining + 48000) : null;
    let diagnostics = "", heapExhausted = false;
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", chunk => {
      diagnostics += chunk;
      if (diagnostics.includes("JavaScript heap out of memory")) heapExhausted = true;
      diagnostics = diagnostics.slice(-128);
    });
    let output = "";
    child.on("error", (err) => {
      clearTimeout(timer);
      clearTimeout(deadline);
      reject(err);
    });
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      output += chunk;
      if (output.length > 4e6) {
        child.kill();
        reject(Error("Pine output exceeded limit"));
      }
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      clearTimeout(deadline);
      try {
        const prefix = "\nXIEW_RESULT ",
          marker = output.lastIndexOf(prefix);
        if (marker < 0 && heapExhausted) throw Error("Pine evaluation exceeded the " + pineHeapMiB + " MiB JavaScript heap limit");
        if (marker < 0) throw Error("Pine runner exited (" + code + ")");
        const result = JSON.parse(output.slice(marker + prefix.length));
        if (result.error) {
          // Recheck uses exact provider and runtime error text for retries.
          const message=payload.rawErrors && result.reason ? result.reason : result.error;
          throw Object.assign(Error(message),{diagnostic:result.error,reason:result.reason??result.error,bar:result.bar});
        }
        resolve(result);
      } catch (err) {
        reject(err);
      }
    });
    if (loadMarket)
      child.on("message", async ({ id, symbol, tf }) => {
        if (pending === 0) {
          remaining -= performance.now() - resumed;
          clearTimeout(timer);
        }
        pending++;
        let response;
        try {
          const from = pineHistoryStart(tf, payload.interval, payload.bars[0]?.time, payload.historyFrom);
          response = { id, data: await loadMarket(payload.venue, symbol, tf, from, payload.historyBefore) };
        } catch (err) {
          response = { id, error: err.message };
        }
        pending--;
        if (!child.connected || child.killed) return;
        if (!pending) {
          resumed = performance.now();
          timer = setTimeout(expire, Math.max(0, remaining));
        }
        child.send(response, () => {});
      });
    child.stdin.on("error", () => {});
    child.stdin.end(JSON.stringify(payload));
  });
}
// A rule can be waiting for an exchange while another market or a simple
// candle threshold is ready. Give each kind its own bounded set of workers.
function scanLane(limit, evaluate) {
  const pending = new Map(), running = new Map();
  function pump() {
    while (running.size < limit) {
      let next;
      for (const rule of pending.values()) {
        if (running.has(rule.id)) continue;
        next ??= rule;
        if (![...running.values()].some(active => active.venue === rule.venue)) {
          next = rule;
          break;
        }
      }
      if (!next) return;
      pending.delete(next.id);
      running.set(next.id,next);
      Promise.resolve().then(() => evaluate(next)).catch(error => console.error(error.message)).finally(() => {
        running.delete(next.id);
        pump();
      });
    }
  }
  return {add(rule, changed) {
    if (changed || running.get(rule.id) !== rule) pending.set(rule.id,rule);
  }, pump};
}

export function createCandleRuleScheduler(scanner,evaluate) {
  const dependencies = new WeakMap();
  const pine = scanLane(2,rule => {
    let observed;
    return evaluate(rule,(venue,pair) => {
      if (!observed) {
        observed = new Set();
        dependencies.set(rule,observed);
      }
      observed.add(venue + "/" + pair);
    });
  }), closes = scanLane(4,evaluate);
  return (venue,pair,primaryChanged = true) => {
    const changed = venue !== undefined;
    const key = changed && venue + "/" + pair;
    for (const rule of scanner.rules) {
      if (!ruleActive(rule)) continue;
      const primary = primaryChanged && rule.venue === venue && rule.pair === pair;
      if (changed && !primary && !dependencies.get(rule)?.has(key)) continue;
      if (rule.kind === "Pine signal" && rule.pineTiming !== "ticks") pine.add(rule,changed);
      else if (candleCloseKinds.includes(rule.kind)) closes.add(rule,changed);
    }
    // Queue the whole sweep before choosing which exchanges get the first slots.
    closes.pump();
    pine.pump();
  };
}

export async function scanPine(
  scanner,
  scripts,
  readSource,
  getBars,
  health,
  loadMarket,
  marketFacts,
  librariesFor,
  barsStillCurrent,
  selectedRules = scanner.rules,
  watchWebhook,
) {
  for (const rule of selectedRules.filter(
    (r) => ruleActive(r) && ((r.kind === "Pine signal" && r.pineTiming !== "ticks") || candleCloseKinds.includes(r.kind)),
  )) {
    const isCurrent = () => ruleActive(rule) && scanner.rules.includes(rule);
    if (!isCurrent()) continue;
    const candleClose = candleCloseKinds.includes(rule.kind);
    const key = (candleClose ? "Candle close · " : "Pine · ") + rule.id;
    const label = rule.venue + " " + rule.pair + " " + rule.interval + "m";
    try {
      const bars = await getBars(rule.venue, rule.pair, rule.interval);
      if (!isCurrent()) continue;
      const now = Date.now(), duration = rule.interval * 60000;
      // The alert path may page further back for lookback or warm-up. Incomplete
      // aggregated buckets are never eligible as a closing event or a baseline.
      const closesAt = bar => bar.partial ? Infinity : bar.closeTime ?? bar.time * 1000 + duration;
      // Once a closed interval was observed incomplete, a repair may correct
      // history and indicator inputs but must never notify for that past bar.
      const partialKey="Incomplete candle / ";
      const incomplete=bars.filter(b=>b.partial && (b.closeTime??b.time*1000+duration)<=now &&
        (b.closeTime??b.time*1000+duration)>(rule.activeFrom??rule.created));
      if(incomplete.length){
        const skip=scanner.db.prepare("INSERT OR IGNORE INTO states VALUES(?,?,?)");
        for(const b of incomplete)skip.run(rule.id,partialKey+b.time*1000,b.time*1000);
      }
      let closed = bars.filter(b => closesAt(b) <= now);
      if (!closed.length) {
        health[key] = label + " · Waiting for a closed candle";
        continue;
      }
      const last = closed.at(-1).time * 1000;
      const readCheckpoint = () => scanner.db.prepare("SELECT active FROM states WHERE rule=? AND market=?")
        .get(rule.id, key)?.active;
      let checkpoint = readCheckpoint();
      if (rule.activeFrom && (checkpoint ?? 0) < rule.activeFrom) {
        let boundary = closed;
        if (closed[0].time * 1000 > rule.activeFrom)
          boundary = await getBars(rule.venue,rule.pair,rule.interval,Math.ceil(rule.activeFrom/1000));
        if (!isCurrent()) continue;
        const paused = boundary.findLast(bar => closesAt(bar) <= rule.activeFrom);
        // Keep an overlapping session eligible even if its actual close differs from the nominal interval.
        const floor = paused ? paused.time * 1000 : Math.min(rule.activeFrom, (boundary[0] || closed[0]).time * 1000) - 1;
        if (floor > (checkpoint ?? -Infinity)) {
          checkpoint = floor;
          scanner.db.prepare("INSERT INTO states VALUES(?,?,?) ON CONFLICT(rule,market) DO UPDATE SET active=max(active,excluded.active)")
            .run(rule.id,key,checkpoint);
        }
      }
      const delayed = last < now - 2 * duration;
      const status = label + (delayed ? " · Feed delayed, latest candle opened " : " · Checked candle opened ") +
        new Date(last).toISOString();
      if (delayed && checkpoint == null) {
        // Establish a baseline without sending an old event on installation.
        scanner.db.prepare("INSERT OR IGNORE INTO states VALUES(?,?,?)").run(rule.id, key, last);
        health[key] = status;
        continue;
      }
      if (checkpoint >= last) {
        health[key] = status;
        continue;
      }
      // Pin the first eligible candle before evaluation. A delayed retry or
      // restart must resume that candle even if the feed has since gone stale.
      if (checkpoint == null)
        scanner.db.prepare("INSERT INTO states VALUES(?,?,?)").run(rule.id, key, last - 1);
      let historyFrom, historyBefore;
      if (checkpoint != null && (checkpoint < closed[0].time * 1000 - 1 ||
          (last - checkpoint > duration && closed.length >= 299))) {
        const seconds = duration / 1000;
        const readBefore = async before => {
          const page = await getBars(rule.venue, rule.pair, rule.interval, before);
          if (page.length && page.at(-1).time >= before) throw Error("Pine history cursor did not advance");
          return page.filter(bar=>!bar.partial);
        };
        // Seek near the checkpoint so a long outage needs one bounded batch per pass.
        if (checkpoint < closed[0].time * 1000) {
          const end = Math.min(closed[0].time, Math.floor(checkpoint / 1000) + 301 * seconds);
          const early = await readBefore(end);
          if (!isCurrent()) continue;
          if (early.length && early.at(-1).time * 1000 > checkpoint) closed = early;
        }
        // Sparse venues can have no trades in the requested window. Walk back to
        // the first available batch after the checkpoint without retaining the backlog.
        while (closed[0].time * 1000 > checkpoint) {
          const older = await readBefore(closed[0].time);
          if (!isCurrent() || !older.length) break;
          if (older[0].time * 1000 <= checkpoint) {
            closed = [...older, ...closed];
            break;
          }
          closed = older;
        }
        if (!isCurrent()) continue;
        const firstPending = closed.findIndex(bar => bar.time * 1000 > checkpoint);
        if (!candleClose && firstPending >= 0 && firstPending < 299) {
          const warmup = await readBefore(closed[0].time);
          if (!isCurrent()) continue;
          closed = [...warmup.slice(firstPending - 299), ...closed];
        }
        historyFrom = closed[0].time;
        historyBefore = Math.ceil(closesAt(closed.at(-1)) / 1000);
      }
      const secondary = { before: Math.ceil(Math.min(now, closesAt(closed.at(-1))) / 1000), interval: rule.interval, checks: [], watchWebhook };
      const facts = marketFacts?.(rule.venue, rule.pair);
      if (marketFacts) {
        const captured = JSON.stringify(facts);
        secondary.checks.push(() => JSON.stringify(marketFacts(rule.venue,rule.pair)) === captured);
      }
      let result;
      if (candleClose) {
        const alerts = [];
        const tick = typeof facts === "number" ? facts : facts?.tick;
        const crossing = rule.kind.startsWith("candle close crosses");
        const above = rule.kind.endsWith("above");
        const after = checkpoint ?? last - 1;
        const move = rule.kind.startsWith("candle close moves ");
        const lookback = move ? rule.lookback : 0;
        if (move) {
          let available = closed.findIndex(bar => bar.time * 1000 > after);
          while (available >= 0 && available < lookback) {
            const first = closed[0].time;
            const history = await getBars(rule.venue,rule.pair,rule.interval,first);
            if (!isCurrent()) break;
            const older = history.filter(bar => bar.time < first && closesAt(bar) <= first * 1000)
              .slice(available - lookback);
            if (!older.length) break;
            closed = [...older,...closed];
            available += older.length;
          }
          if (!isCurrent()) continue;
        }
        if (crossing && closed[0].time * 1000 > after) {
          const first = closed[0].time;
          const history = await getBars(rule.venue,rule.pair,rule.interval,first);
          if (!isCurrent()) continue;
          const previous = history.findLast(bar => bar.time < first && closesAt(bar) <= first * 1000);
          if (previous) closed = [previous,...closed];
        }
        let previousClose;
        for (const [index,bar] of closed.entries()) {
          const time = bar.time * 1000, closeAt = closesAt(bar);
          if (closeAt > now) continue;
          const close = priceAtTick(bar.close,tick);
          const prior = previousClose;
          previousClose = close;
          if (time <= after || closeAt <= rule.activeFrom) continue;
          if (move) {
            if (index < lookback) continue;
            const base = priceAtTick(closed[index-lookback].close,tick);
            if (!Number.isFinite(base) || base === 0) continue;
            const change = (close-base)*100/Math.abs(base);
            const magnitude = rule.kind.endsWith("up") ? change : -change;
            if (magnitude >= rule.threshold || Math.abs(magnitude-rule.threshold) <= 1e-12*rule.threshold) {
              const message = rule.interval+"m close "+(change > 0 ? "up " : "down ")+
                Number(magnitude.toPrecision(8))+"% over "+lookback+" candle"+(lookback === 1 ? "" : "s")+
                " from "+base+" to "+close;
              alerts.push({time,closeAt,id:rule.kind,message});
            }
            continue;
          }
          if (crossing && !(above ? prior <= rule.threshold : prior >= rule.threshold)) continue;
          if (above ? close > rule.threshold : close < rule.threshold) {
            const message = crossing ? rule.interval + "m candle close crossed " + (above ? "above " : "below ") +
              rule.threshold + " from " + prior + " to " + close : rule.interval + "m candle closed at " + close +
              (above ? " above " : " below ") + rule.threshold;
            alerts.push({time,closeAt,id:rule.kind,message});
          }
        }
        result = {alerts,throughCandle:closed.at(-1).time * 1000};
      } else {
        if (rule.signal === "plot" && rule.pinePlot.operator.startsWith("crosses") &&
            closed[0].time*1000 > (checkpoint ?? last-1)) {
          const first = closed[0].time;
          const older = await getBars(rule.venue,rule.pair,rule.interval,first);
          if (!isCurrent()) continue;
          closed = [...older.filter(bar=>bar.time < first && closesAt(bar) <= first*1000).slice(-299),...closed];
        }
        const source = await readSource(scripts.get(rule.script), "utf8");
        if (!isCurrent()) continue;
        result = await runPine(
          { ...rule, bars: closed, historyFrom, historyBefore, afterCandle: checkpoint ?? last - 1, source, libraries: librariesFor?.(source, rule.script),
            ...(typeof facts === "number" ? {tick:facts} : facts) },
          loadMarket && ((...args) => loadMarket(...args, secondary)),
        );
      }
      if (!isCurrent()) continue;
      const current = readCheckpoint();
      if (current >= result.throughCandle) continue;
      const occurrences = new Map();
      const plotCloses = rule.signal === "plot" ? new Map(closed.map(bar=>[bar.time*1000,closesAt(bar)])) : null;
      scanner.db.exec("SAVEPOINT pine_scan");
      try {
        if ((barsStillCurrent && !barsStillCurrent(rule, closed)) || secondary.checks.some(check => !check())) {
          scanner.db.exec("RELEASE pine_scan");
          health[key] = label + " · Candle history changed during evaluation, retrying";
          continue;
        }
        for (const a of result.alerts) {
          if (a.time <= (current ?? last - 1) || a.time > result.throughCandle) continue;
          if(scanner.db.prepare("SELECT 1 FROM states WHERE rule=? AND market=?").get(rule.id,partialKey+a.time))continue;
          const identity = [a.time, a.id, a.template ?? a.message];
          const event = JSON.stringify(identity);
          const occurrence = occurrences.get(event) || 0;
          occurrences.set(event, occurrence + 1);
          const inserted = scanner.fire(rule, rule.venue, rule.pair, a.message || a.title || "Pine signal",
            JSON.stringify([candleClose ? "candle-close" : "pine", rule.created, rule.id, ...identity, occurrence]),
            candleClose ? a.closeAt : plotCloses?.get(a.time) ?? a.time,plotCloses ? {candleTime:a.time} : undefined);
          if (inserted && rule.frequency === "once") break;
        }
        scanner.db.prepare("INSERT OR REPLACE INTO states VALUES(?,?,?)").run(rule.id, key, result.throughCandle);
        scanner.db.prepare("DELETE FROM states WHERE rule=? AND market GLOB 'Incomplete candle / *' AND active<=?").run(rule.id,result.throughCandle);
        scanner.db.exec("RELEASE pine_scan");
      } catch (err) {
        scanner.db.exec("ROLLBACK TO pine_scan; RELEASE pine_scan");
        throw err;
      }
      health[key] = result.throughCandle === last ? status : label + " · Catching up, checked candle opened " + new Date(result.throughCandle).toISOString();
    } catch (err) {
      if (isCurrent()) health[key] = err.message;
    }
  }
}
