import {createHash,randomInt} from "node:crypto";
import {pineSymbolInfo,pineTimeframe} from "./pine-data.js";
import {openRealtimePine,realtimePineLimits} from "./pine-realtime-client.js";
import {ruleActive} from "./scanner.js";

const batchSize = 64;
const digest = text => createHash("sha256").update(text).digest("hex");
const healthKey = rule => "Pine ticks · " + rule.id;
const eligible = rule => rule.kind === "Pine signal" && rule.pineTiming === "ticks" && ruleActive(rule);
const utc = time => new Date(time).toISOString().replace(/\.\d{3}Z$/,"Z");
function matchingStream(rule,status) {
  const candles = rule.pineTickSource === "candle-updates";
  return status?.venue === rule.venue && status.pair === rule.pair && status.interval === rule.interval &&
    status.mode === (candles ? "candle" : "trade") && (!candles || status.source === "webhook");
}

function conditionMessage(alert, observation, record, symbol, interval) {
  const template = alert.message || alert.title || "Pine signal";
  const market = {ticker:symbol.ticker,exchange:symbol.prefix,interval:pineTimeframe(interval),
    "syminfo.basecurrency":symbol.basecurrency,"syminfo.currency":symbol.currency};
  return template.replace(/\{\{([^{}]+)\}\}/g,(literal,key) => {
    if (Object.hasOwn(market,key)) return market[key];
    if (key === "time") return utc(observation.time);
    if (key === "timenow") return utc(record.observedAt);
    if (["open","high","low","close","volume"].includes(key)) return record.bar[key] ?? "NaN";
    const index = /^plot_(\d+)$/.exec(key), name = /^plot\("([^"]*)"\)$/.exec(key);
    const plots = observation.alertPlots;
    if (index && Number(index[1]) < 20 && plots?.numbered && Number(index[1]) < plots.numbered.length)
      return Number.isFinite(plots.numbered[Number(index[1])]) ? plots.numbered[Number(index[1])] : "NaN";
    if (name && plots?.named && Object.hasOwn(plots.named,name[1]))
      return Number.isFinite(plots.named[name[1]]) ? plots.named[name[1]] : "NaN";
    return literal;
  });
}

// The host captures ordered observations into the same SQLite DB, rotates the
// journal generation on edits and reactivation, and calls pump after commit.
// The runtime identity must cover the worker executable and effective runtime.
export function createPineTickScanner({scanner,journal,loadSeed,runtimeIdentity,workerOptions,health = {},waitingReason,openWorker = openRealtimePine}) {
  if (typeof runtimeIdentity !== "string" || !runtimeIdentity) throw Error("A pinned realtime Pine runtime identity is required");
  const db = scanner.db;
  db.exec(`CREATE TABLE IF NOT EXISTS pine_tick_cursors(
    rule INTEGER PRIMARY KEY, generation TEXT NOT NULL, rule_key TEXT NOT NULL, rule_hash TEXT NOT NULL,
    runtime TEXT NOT NULL, seed TEXT NOT NULL, seed_hash TEXT NOT NULL, source_hash TEXT NOT NULL,
    ordinal INTEGER NOT NULL DEFAULT 0, condition_time INTEGER
  );
  CREATE TRIGGER IF NOT EXISTS delete_pine_tick_cursor AFTER DELETE ON rules BEGIN
    DELETE FROM pine_tick_cursors WHERE rule=OLD.id;
  END;`);
  const readCursor = db.prepare("SELECT * FROM pine_tick_cursors WHERE rule=?");
  const progress = db.prepare("SELECT generation,ordinal,runtime FROM pine_tick_cursors WHERE rule=?");
  const ruleRevision = db.prepare("SELECT historyKey,body FROM rules WHERE id=?");
  const writeSeed = db.prepare(`INSERT INTO pine_tick_cursors(rule,generation,rule_key,rule_hash,runtime,seed,seed_hash,source_hash)
    VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(rule) DO UPDATE SET generation=excluded.generation,rule_key=excluded.rule_key,
    rule_hash=excluded.rule_hash,runtime=excluded.runtime,seed=excluded.seed,seed_hash=excluded.seed_hash,
    source_hash=excluded.source_hash,ordinal=0,condition_time=NULL WHERE generation<>excluded.generation`);
  const advance = db.prepare(`UPDATE pine_tick_cursors SET ordinal=?,condition_time=?
    WHERE rule=? AND generation=? AND ordinal=?`);
  const sessions = new Map(), reported = new Set(), failures = new Map();
  let stopped = false, pumping, running = false, again = false;

  function current(rule,generation) {
    if (stopped || !eligible(rule) || !scanner.rules.includes(rule) || waitingReason?.(rule)) return false;
    const status = journal.status(rule.id);
    return status?.generation === generation && matchingStream(rule,status);
  }
  async function retire(id) {
    const cached = sessions.get(id);
    sessions.delete(id);
    if (cached) await cached.worker.close();
  }
  function report(rule,message,status) {
    reported.add(rule.id);
    const stream = status ? " · " + (status.source === "native" ? "Exchange trades" :
      status.mode === "candle" ? "Webhook candle updates" : "Webhook trades") : "";
    health[healthKey(rule)] = message + stream + (status?.skipped && status.issue ? " · " + status.issue + " (" + status.skipped + ")" : "");
  }
  function rowsAfter(rule,generation,after,limit) {
    const rows = journal.read(rule.id,generation,after,limit);
    if (!rows.length || rows.some((r,i) => r.ordinal !== after+i+1 || !Number.isSafeInteger(r.observedAt) ||
        !Number.isSafeInteger(r.receivedAt) || typeof r.eventId !== "string" || !r.eventId))
      throw Error("Incomplete realtime Pine journal at ordinal " + (after+1));
    return rows;
  }
  async function seed(rule,generation,first) {
    const revision = ruleRevision.get(rule.id);
    if (!revision || !current(rule,generation)) return;
    const ruleHash = digest(revision.body);
    const {source:origin,mode,activeFrom} = journal.status(rule.id);
    const capture = {source:origin,mode,activeFrom};
    let cursor = readCursor.get(rule.id);
    if (cursor?.generation !== generation) {
      const snapshot = await loadSeed(rule,first);
      if (!current(rule,generation)) return;
      const {source,market,history} = snapshot;
      if (typeof source !== "string" || !source || market?.venue !== rule.venue || market.pair !== rule.pair ||
          market.interval !== rule.interval || !Array.isArray(history) || history.length >= 10000 ||
          history.some(bar => !bar || (bar.closeTime ?? (bar.time*1000+rule.interval*60000)) > first.bar.time*1000))
        throw Error("Invalid realtime Pine source, market identity or closed warmup history");
      const payload = {source,market,history,inputs:rule.inputs ?? {},continuous:true,randomSeed:randomInt(1,0x100000000)};
      if (rule.signal === "plot") {
        payload.pinePlot = rule.pinePlot;
        payload.pineConditionFrequency = rule.pineConditionFrequency ?? "once_per_bar";
      }
      if (snapshot.libraries) payload.libraries = snapshot.libraries;
      function persist() {
        const body = JSON.stringify({...payload,publications:snapshot.publications,parameterHistoryVersion:1,capture});
        if (Buffer.byteLength(body)+Buffer.byteLength(JSON.stringify(first.bar))+128 > realtimePineLimits.inputBytes)
          throw Error("Realtime Pine seed exceeds the worker input limit");
        db.exec("SAVEPOINT pine_tick_seed");
        try {
          const latest = ruleRevision.get(rule.id);
          if (latest?.body !== revision.body || latest.historyKey !== revision.historyKey || !current(rule,generation)) {
            db.exec("RELEASE pine_tick_seed"); return;
          }
          writeSeed.run(rule.id,generation,revision.historyKey,ruleHash,runtimeIdentity,body,digest(body),digest(source));
          const saved = readCursor.get(rule.id);
          if (saved.seed !== body) throw Error("Realtime Pine seed was pinned by another worker; rebuilding");
          db.exec("RELEASE pine_tick_seed");
          return saved;
        } catch (error) {
          db.exec("ROLLBACK TO pine_tick_seed; RELEASE pine_tick_seed");
          throw error;
        }
      }
      if (snapshot.loadRequestHistory || snapshot.libraries || rule.signal === "plot") {
        if (snapshot.loadRequestHistory) payload.requestHistory = [];
        return {payload,revision,persist,loadRequestHistory:snapshot.loadRequestHistory};
      }
      cursor = persist();
      if (!cursor) return;
    }
    if (cursor.runtime !== runtimeIdentity) throw Error("Pinned realtime Pine runtime changed; re-arm the rule");
    if (cursor.rule_key !== revision.historyKey || cursor.rule_hash !== ruleHash) throw Error("Rule changed without a new journal generation");
    if (digest(cursor.seed) !== cursor.seed_hash) throw Error("Pinned realtime Pine seed hash mismatch");
    const {capture:pinnedCapture,publications,parameterHistoryVersion,...payload} = JSON.parse(cursor.seed);
    if (JSON.stringify(pinnedCapture) !== JSON.stringify(capture)) throw Error("Pinned realtime Pine stream configuration changed");
    if (digest(payload.source) !== cursor.source_hash) throw Error("Pinned realtime Pine source hash mismatch");
    // Keep existing alert generations reproducible under a verified runtime
    // upgrade. Newly armed rules use candle-based history for scalar parameters.
    if (parameterHistoryVersion === undefined) payload.legacyParameterHistory = true;
    else if (parameterHistoryVersion !== 1) throw Error("Unknown realtime Pine parameter history version");
    if (payload.maxBars === 100000 && payload.continuous === undefined) {
      delete payload.maxBars;
      payload.continuous = true;
    }
    return {cursor,payload,revision};
  }

  async function openSeed(pin,first,rule,generation) {
    const {payload,loadRequestHistory} = pin;
    while (current(rule,generation)) {
      try {
        return await openWorker({...payload,bar:first.bar,observedAt:first.receivedAt},workerOptions);
      } catch (error) {
        const timeframe = error.requestTimeframe;
        if (!loadRequestHistory || !timeframe || payload.requestHistory.some(entry => entry.timeframe === timeframe)) throw error;
        if (payload.requestHistory.length >= 40) throw Error("Realtime Pine exceeded 40 requested timeframes");
        if (!current(rule,generation)) return;
        payload.requestHistory.push(await loadRequestHistory(timeframe));
      }
    }
  }
  function verifyObservation(record,observation) {
    if (observation.phase !== record.phase || observation.time !== record.bar.time*1000 || !Array.isArray(observation.alerts))
      throw Error("Realtime Pine observation does not match its journal record");
  }
  function commit(rule,session,record,observation,steps = 1) {
    const {generation,cursor,symbol} = session;
    verifyObservation(record,observation);
    if (record.ordinal !== cursor.ordinal+steps || steps > 1 && observation.alerts.length)
      throw Error("Unexpected realtime Pine commit range");
    if (!current(rule,generation)) return false;
    let conditionTime = cursor.condition_time;
    db.exec("SAVEPOINT pine_tick_commit");
    try {
      const revision = ruleRevision.get(rule.id);
      if (revision?.body !== session.revision.body || revision.historyKey !== cursor.rule_key || !current(rule,generation)) {
        db.exec("RELEASE pine_tick_commit");
        return false;
      }
      const advanced = advance.run(record.ordinal,conditionTime,rule.id,generation,cursor.ordinal);
      if (!advanced.changes) throw Error("Realtime Pine cursor changed; rebuilding");
      const activeFrom = rule.activeFrom ?? rule.created;
      for (const [index,alert] of observation.alerts.entries()) {
        if (alert.time !== observation.time || record.observedAt < activeFrom || record.receivedAt < activeFrom) continue;
        let message;
        if (alert.type === "alertcondition" || alert.type === "plot") {
          if (rule.signal !== (alert.type === "plot" ? "plot" : alert.id+":"+alert.title)) continue;
          const frequency = rule.pineConditionFrequency ?? "once_per_bar";
          if (frequency === "once_per_bar_close" && record.phase !== "close") continue;
          if (frequency === "once_per_bar" && conditionTime === observation.time) continue;
          conditionTime = observation.time;
          message = alert.type === "plot" ? alert.message : conditionMessage(alert,observation,record,symbol,rule.interval);
        } else {
          if (alert.type !== "alert" || rule.signal !== "alert") continue;
          message = alert.message || alert.title || "Pine signal";
        }
        const identity = JSON.stringify(["pine-tick",cursor.rule_key,generation,record.ordinal,record.eventId,index]);
        const {open,high,low,close,volume} = record.bar;
        const inserted = scanner.fire(rule,rule.venue,rule.pair,message,identity,record.observedAt,{
          candleTime:observation.time,snapshot:{source:session.source,mode:session.mode,phase:record.phase,open,high,low,close,volume},
        });
        if (inserted && rule.frequency === "once") break;
      }
      if (conditionTime !== cursor.condition_time)
        db.prepare("UPDATE pine_tick_cursors SET condition_time=? WHERE rule=?").run(conditionTime,rule.id);
      db.exec("RELEASE pine_tick_commit");
    } catch (error) {
      db.exec("ROLLBACK TO pine_tick_commit; RELEASE pine_tick_commit");
      throw error;
    }
    cursor.ordinal = record.ordinal;
    cursor.condition_time = conditionTime;
    return true;
  }

  async function advanceRows(rule,session,rows) {
    // A run of evaluated observations with no alert candidates changes only
    // the durable ordinal. The journal retains each one for reconstruction.
    let last, result, count = 0;
    function flushSilent() {
      const steps = count;
      count = 0;
      return !steps || commit(rule,session,last,result,steps);
    }
    try {
      for (const row of rows) {
        if (!current(rule,session.generation)) return false;
        const observation = await session.worker.tick(row.phase,row.bar,row.receivedAt);
        if (observation.alerts?.length) {
          if (!flushSilent() || !commit(rule,session,row,observation)) return false;
        } else {
          verifyObservation(row,observation);
          last = row;
          result = observation;
          count++;
        }
      }
    } catch (error) {
      flushSilent();
      throw error;
    }
    return flushSilent();
  }

  async function evaluate(rule,status) {
    const {generation,lastOrdinal} = status;
    try {
      let session = sessions.get(rule.id);
      if (session && (session.rule !== rule || session.generation !== generation)) {
        await retire(rule.id);
        session = undefined;
      }
      if (!current(rule,generation)) return;
      if (!session) {
        const [first] = rowsAfter(rule,generation,0,1);
        if (first.phase !== "first") throw Error("Realtime Pine journal lacks its opening observation");
        const pin = await seed(rule,generation,first);
        if (!pin || !current(rule,generation)) return;
        report(rule,pin.cursor ? "Replaying · " + pin.cursor.ordinal + " committed observations" : "Loading Pine request history");
        // The scanner clock is when the host received the observation. The
        // venue timestamp remains the time of the market event in the alert log.
        const worker = await openSeed(pin,first,rule,generation);
        if (!worker) return;
        try {
          if (!current(rule,generation)) { await worker.close(); return; }
          pin.cursor ??= pin.persist();
          if (!pin.cursor) { await worker.close(); return; }
        } catch (error) { await worker.close(); throw error; }
        session = {rule,generation,worker,source:status.source,mode:status.mode,
          symbol:pineSymbolInfo(pin.payload.market),cursor:pin.cursor,revision:pin.revision};
        sessions.set(rule.id,session);
        if (!session.cursor.ordinal && !commit(rule,session,first,worker.opening)) { await retire(rule.id); return; }
        // Restore engine state only. Committed observations must never fire again.
        for (let replayed=1;replayed<session.cursor.ordinal;) {
          const rows = rowsAfter(rule,generation,replayed,Math.min(realtimePineLimits.restoreBatch,session.cursor.ordinal-replayed));
          const ticks = rows.map(row => ({phase:row.phase,bar:row.bar,observedAt:row.receivedAt}));
          await worker.restore(ticks,() => current(rule,generation));
          replayed = rows.at(-1).ordinal;
          report(rule,"Replaying · " + replayed + "/" + session.cursor.ordinal + " committed observations");
        }
      }
      if (!current(rule,generation)) { await retire(rule.id); return; }
      const pending = lastOrdinal-session.cursor.ordinal;
      if (pending > 0) {
        const rows = rowsAfter(rule,generation,session.cursor.ordinal,Math.min(pending,batchSize));
        if (!await advanceRows(rule,session,rows)) { await retire(rule.id); return; }
      }
      if (!current(rule,generation)) { await retire(rule.id); return; }
      const latest = journal.status(rule.id);
      if (latest.blocked && session.cursor.ordinal >= latest.lastOrdinal) {
        report(rule,"Blocked · " + latest.error);
        await retire(rule.id);
      } else report(rule,(session.cursor.ordinal >= latest.lastOrdinal ? "Live · " : "Catching up · ") +
        "committed " + session.cursor.ordinal + "/" + latest.lastOrdinal,latest);
      failures.delete(rule.id);
    } catch (error) {
      await retire(rule.id);
      if (current(rule,generation)) {
        const previous = failures.get(rule.id);
        const delay = previous?.generation === generation ? Math.min(previous.delay*2,30000) : 1000;
        failures.set(rule.id,{generation,delay,retryAt:Date.now()+delay});
        report(rule,"Error · " + error.message);
      }
    }
  }
  async function sweep() {
    const tasks = [], rules = scanner.rules.filter(eligible);
    const active = new Set(rules.map(rule => rule.id));
    for (const id of [...reported]) if (!active.has(id)) { delete health[healthKey({id})]; reported.delete(id); failures.delete(id); }
    for (const rule of rules) {
      const status = journal.status(rule.id), cursor = progress.get(rule.id), failure = failures.get(rule.id);
      const waiting = waitingReason?.(rule);
      if (waiting || !status) report(rule,waiting || "Waiting for journal generation",status);
      else if (status.blocked && (!status.lastOrdinal || cursor?.generation === status.generation && cursor.ordinal >= status.lastOrdinal))
        report(rule,"Blocked · " + status.error);
      else if (!matchingStream(rule,status)) report(rule,"Blocked · journal market or input does not match the rule");
      else if (cursor?.generation === status.generation && cursor.runtime !== runtimeIdentity)
        report(rule,"Blocked · pinned realtime Pine runtime changed; re-arm the rule");
      else if (!status.lastOrdinal) report(rule,"Waiting for first observation",status);
      else if (cursor?.generation !== status.generation || cursor.ordinal < status.lastOrdinal) {
        if (failure?.generation !== status.generation || failure.retryAt <= Date.now()) tasks.push({rule,status});
      }
      else report(rule,"Live · committed " + cursor.ordinal + "/" + status.lastOrdinal,status);
    }
    // Retain up to two warm engines when there is no competition. Under load
    // every eligible rule gets one bounded forward batch before another sweep.
    for (const [id,s] of sessions) {
      const status = journal.status(id);
      if (!current(s.rule,s.generation) || status.blocked && s.cursor.ordinal >= status.lastOrdinal) await retire(id);
    }
    for (let i=0;i<tasks.length && !stopped;i+=realtimePineLimits.sessions) {
      const wave = tasks.slice(i,i+realtimePineLimits.sessions), selected = new Set(wave.map(t => t.rule.id));
      const needed = wave.filter(t => !sessions.has(t.rule.id)).length;
      let evictions = needed + sessions.size - realtimePineLimits.sessions;
      for (const id of sessions.keys()) if (!selected.has(id) && evictions > 0) { await retire(id); evictions--; }
      await Promise.all(wave.map(({rule,status}) => evaluate(rule,status)));
    }
  }
  return {
    pump() {
      if (stopped) return Promise.resolve();
      if (running) again = true;
      pumping ??= Promise.resolve().then(async () => {
        running = true;
        do {
          again = false;
          await sweep();
        } while (again && !stopped);
      }).finally(() => { running = false; pumping = undefined; });
      return pumping;
    },
    async close() {
      stopped = true;
      await Promise.all([...sessions.keys()].map(retire));
      await pumping;
    },
  };
}
