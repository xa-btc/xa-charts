import {createHash} from "node:crypto";
import {createReadStream} from "node:fs";
import {stat} from "node:fs/promises";
import path from "node:path";
import {PineTickJournal} from "./pine-tick-journal.js";
import {createPineTickScanner} from "./pine-tick-scanner.js";
import {ruleActive,quoteClockTolerance} from "./scanner.js";
import {recoverCoinbaseTrades} from "./pine-coinbase-recovery.js";
import {openRealtimePine} from "./pine-realtime-client.js";
import {realtimeTypes} from "./pine-realtime-state.js";
import {pineCode} from "./pine-realtime-libraries.js";

export async function pinPineTickWorker(runtime) {
  const files = [runtime.executable,...["pine-data.js","pine-realtime.js","pine-realtime-state.js",
    "pine-realtime-client.js","pine-realtime-worker.js","pine-realtime-protocol.js","pine-tick-scanner.js",
    "pine-realtime-drawings.js","pine-realtime-tables.js","pine-realtime-security.js","pine-realtime-libraries.js","pine-plot-alerts.js",
    "pine-realtime-request-expression.js","../node_modules/acorn/dist/acorn.mjs","../node_modules/pinets/dist/xiew-node.mjs"].map(name => path.join(import.meta.dirname,name))];
  async function stamps() {
    const stats = await Promise.all(files.map(file=>stat(file,{bigint:true})));
    return stats.map(s=>[s.dev,s.ino,s.size,s.mtimeNs,s.ctimeNs].join("/")).join(";");
  }
  async function fingerprint(before) {
    const hash = createHash("sha256").update(runtime.version);
    for (const file of files) {
      hash.update("\0");
      for await (const chunk of createReadStream(file)) hash.update(chunk);
    }
    if (await stamps() !== before) throw Error("Realtime Pine runtime changed while fingerprinting");
    return hash.digest("hex");
  }
  let lastStamps = await stamps();
  const identity = await fingerprint(lastStamps);
  let matches = true;
  async function verify() {
    const current = await stamps();
    if (current !== lastStamps) {
      const actual = await fingerprint(current);
      matches = actual === identity;
      lastStamps = current;
    }
    if (!matches) throw Error("Pinned realtime Pine runtime changed on disk; restart the service and re-arm the rule");
  }
  return {identity,async open(payload) {
    await verify();
    const session = await openRealtimePine(payload,{executable:runtime.executable});
    try { await verify(); return session; }
    catch (error) { await session.close(); throw error; }
  }};
}

// Exact fingerprints of the reviewed Windows x64 worker builds, including the executable.
// A different executable, bundle, or worker revision still requires a fresh rule generation.
const priorRuntime = "f492a269d36fda3a135f4059e033542d528788c3d55e2bb35450df184ff7f452";
const expandedRuntime = "6e27eb7612d267b7da74c12045783f03870b7986016ac8583cf3ba3839d404f8";
const securityRuntime = "53dcbbb9b3be1930bb45cbf1c37349a06b66f448a7c9b7cc48f5a72aa6304be3";
const libraryRuntime = "be5daa5babb98ff6b5a288829162ac5925bfa77558ce51a8637e4cc0b7a3407f";
const plotRuntime = "7432631dc74a7d416b712a3a855fabf778683063f4e012b1f3eb7fce34c1fa9c";
const verifiedRuntimes = [priorRuntime,expandedRuntime,securityRuntime,libraryRuntime,plotRuntime];

export function upgradePineTickPins(db,identity) {
  const target = verifiedRuntimes.indexOf(identity);
  if (target < 1) return;
  const find = db.prepare("SELECT rule,runtime FROM pine_tick_cursors WHERE runtime=?");
  const cursors = verifiedRuntimes.slice(0,target).flatMap(runtime => find.all(runtime));
  const read = db.prepare("SELECT generation,seed,seed_hash,source_hash FROM pine_tick_cursors WHERE rule=? AND runtime=?");
  const update = db.prepare("UPDATE pine_tick_cursors SET runtime=? WHERE rule=? AND generation=? AND runtime=? AND seed=? AND seed_hash=? AND source_hash=?");
  const hash = text => createHash("sha256").update(text).digest("hex");
  for (const {rule,runtime} of cursors) {
    const row = read.get(rule,runtime);
    if (!row || typeof row.seed !== "string" || hash(row.seed) !== row.seed_hash) continue;
    let seed;
    try { seed = JSON.parse(row.seed); } catch { continue; }
    if (!seed || Object.hasOwn(seed,"pinePlot") || Object.hasOwn(seed,"pineConditionFrequency")) continue;
    const legacy = !Object.hasOwn(seed,"parameterHistoryVersion");
    if (!legacy && (runtime === priorRuntime || seed.parameterHistoryVersion !== 1)) continue;
    const supportsLibraries = runtime === libraryRuntime && !legacy;
    if (!supportsLibraries && (Object.hasOwn(seed,"libraries") || Object.hasOwn(seed,"publications"))) continue;
    const supportsRequests = supportsLibraries || runtime === securityRuntime && !legacy;
    if (Object.hasOwn(seed,"requestHistory") && (!supportsRequests || !Array.isArray(seed.requestHistory))) continue;
    const source = seed.source;
    if (typeof source !== "string" || !source || hash(source) !== row.source_hash) continue;
    // A source rejected by an earlier worker may still have a cursor at ordinal zero.
    // The missing history version also identifies pins carried forward from the oldest worker.
    const code = pineCode(source);
    if (!supportsLibraries && /\b(?:strategy|library)\s*\(|^\s*import\s|\b(?:linefill|polyline|matrix|map|log|chart\s*\.\s*point)\s*\./m.test(code)) continue;
    const unavailableRequests = supportsRequests ? /\brequest\s*\.(?!\s*security\s*\()/ : /\brequest\s*\./;
    if (unavailableRequests.test(code)) continue;
    if (legacy && /\b(?:line|box|label|table)\s*\.|\btimenow\b/.test(code)) continue;
    try { realtimeTypes(source,seed.libraries); } catch { continue; }
    update.run(identity,rule,row.generation,runtime,row.seed,row.seed_hash,row.source_hash);
  }
}

export function createPineTickService({scanner,runtime,nativeVenues,hasWebhook,health,loadSeed,recoverTrades = recoverCoinbaseTrades}) {
  const db = scanner.db, journal = new PineTickJournal(db);
  const activeTick = "json_extract(body,'$.pineTiming')='ticks' AND coalesce(json_extract(body,'$.enabled'),1)=1";
  db.exec(`CREATE TABLE IF NOT EXISTS pine_tick_generations(rule INTEGER PRIMARY KEY,generation TEXT NOT NULL);
    CREATE TRIGGER IF NOT EXISTS new_tick_generation AFTER INSERT ON rules WHEN json_extract(NEW.body,'$.pineTiming')='ticks'
    BEGIN INSERT OR REPLACE INTO pine_tick_generations VALUES(NEW.id,lower(hex(randomblob(16)))); END;
    CREATE TRIGGER IF NOT EXISTS change_tick_generation AFTER UPDATE OF body ON rules WHEN OLD.body<>NEW.body
    BEGIN DELETE FROM pine_tick_generations WHERE rule=OLD.id;
      INSERT INTO pine_tick_generations SELECT NEW.id,lower(hex(randomblob(16))) WHERE json_extract(NEW.body,'$.pineTiming')='ticks'; END;
    CREATE TRIGGER IF NOT EXISTS delete_tick_generation AFTER DELETE ON rules
    BEGIN DELETE FROM pine_tick_generations WHERE rule=OLD.id; END;
    INSERT OR IGNORE INTO pine_tick_generations SELECT id,lower(hex(randomblob(16))) FROM rules WHERE ${activeTick};`);
  const generationFor = db.prepare("SELECT generation FROM pine_tick_generations WHERE rule=?");
  const registered = db.prepare("SELECT ruleId,generation FROM pine_tick_streams");
  const routes = new Map(), waiting = new Map(), nativeState = new Map(), nativeHealth = new Set();
  let rulesSeen, expires = 0, engine, starting, closed = false, retained = false;
  const keyOf = (venue,pair) => venue + "/" + pair;
  const ruleKey = id => "Pine ticks · " + id;
  const feedKey = (venue,pair,id) => "Pine tick feed · "+venue+" "+pair+" · "+id;

  function configuredSource(rule) {
    if (rule.pineTickSource !== "candle-updates" && nativeVenues.includes(rule.venue)) return "native";
    return hasWebhook(rule.venue) ? "webhook" : null;
  }
  function pinnedSource(rule,revision,status) {
    const mode = rule.pineTickSource === "candle-updates" ? "candle" : "trade";
    if (status && status.generation === revision + "/" + status.source && status.venue === rule.venue &&
        status.pair === rule.pair && status.interval === rule.interval && status.mode === mode) return status.source;
  }
  function sourceFor(rule) {
    // An active worker uses the source that produced its journal, including
    // when loading historical warmup. New rule requests select from current routes.
    if (rule.id && scanner.rules.includes(rule)) {
      const source = pinnedSource(rule,generationFor.get(rule.id)?.generation,journal.status(rule.id));
      if (source) return source;
    }
    return configuredSource(rule);
  }
  function sync(force = false) {
    if (closed) return;
    const rules = scanner.rules, now = Date.now();
    if (!force && rules === rulesSeen && now < expires) return;
    rulesSeen = rules;
    expires = Infinity;
    const keep = new Set(), keepHealth = new Set();
    retained = false;
    routes.clear();
    for (const id of waiting.keys()) delete health[ruleKey(id)];
    waiting.clear();
    const unavailable = (rule,message) => {
      waiting.set(rule.id,message);
      health[ruleKey(rule.id)] = message;
    };
    const active = rules.filter(rule => rule.pineTiming === "ticks" && rule.kind === "Pine signal" && ruleActive(rule,now));
    const revisions = new Map(active.map(rule=>[rule.id,generationFor.get(rule.id)?.generation]));
    for (const row of registered.all()) {
      const revision = revisions.get(row.ruleId);
      if (!revision || !row.generation.startsWith(revision+"/")) journal.remove(row.ruleId,row.generation);
    }
    for (const rule of active) {
      if (rule.expiresAt) expires = Math.min(expires,rule.expiresAt);
      const mode = rule.pineTickSource === "candle-updates" ? "candle" : "trade";
      const revision = revisions.get(rule.id);
      if (!revision) throw Error("Missing Pine tick rule generation");
      const prior = journal.status(rule.id);
      const pinned = pinnedSource(rule,revision,prior);
      const source = pinned || configuredSource(rule);
      if (!source) {
        unavailable(rule,"Waiting for a configured trade stream or authorized webhook sender");
        continue;
      }
      if (pinned && !(pinned === "native" ? nativeVenues.includes(rule.venue) : hasWebhook(rule.venue))) {
        keep.add(rule.id);
        retained = true;
        const why = "Waiting for the rule's original " + (pinned === "native" ? "native trade stream" : "authorized webhook sender");
        unavailable(rule,why);
        continue;
      }
      const generation = revision + "/" + source;
      try {
        journal.configure({ruleId:rule.id,generation,source,mode,venue:rule.venue,pair:rule.pair,interval:rule.interval,
          activeFrom:rule.activeFrom ?? rule.created});
      } catch (error) { unavailable(rule,error.message); continue; }
      keep.add(rule.id);
      const key = keyOf(rule.venue,rule.pair);
      if (!routes.has(key)) routes.set(key,[]);
      routes.get(key).push({id:rule.id,generation,source,mode});
      if (source === "native") {
        const name = feedKey(rule.venue,rule.pair,rule.id);
        keepHealth.add(name);
        nativeHealth.add(name);
        if (!nativeState.get(key)?.online) health[name] = "Waiting for exchange trade subscription";
      }
      if (!runtime.available) unavailable(rule,runtime.reason);
    }
    for (const row of registered.all()) if (!keep.has(row.ruleId)) journal.remove(row.ruleId,row.generation);
    for (const name of nativeHealth) if (!keepHealth.has(name)) { delete health[name]; nativeHealth.delete(name); }
    for (const [key,state] of nativeState) {
      const active = routes.get(key) || [];
      for (const [id,track] of state.trackers) {
        if (active.some(r => r.id === id && r.source === "native" && r.generation === track.generation)) continue;
        track.buffer.clear();
        track.wakeRetry?.();
        delete health[track.healthKey];
        state.trackers.delete(id);
      }
    }
  }
  function matching(venue,pair,source,mode) {
    return routes.get(keyOf(venue,pair))?.some(r => r.source === source && r.mode === mode);
  }
  function wake() {
    if (closed) return;
    sync();
    if (!runtime.available || (!routes.size && !retained && !engine)) return;
    if (engine) return engine.pump();
    starting ??= pinPineTickWorker(runtime).then(worker => {
      if (closed) return;
      const next = createPineTickScanner({scanner,journal,loadSeed,runtimeIdentity:worker.identity,openWorker:worker.open,
        health,waitingReason:rule=>waiting.get(rule.id)});
      upgradePineTickPins(db,worker.identity);
      engine = next;
      return engine.pump();
    }).finally(() => { starting = undefined; });
    return starting;
  }
  function schedule() { wake()?.catch(error => { health["Pine tick scanner"] = error.message; }); }
  function nativeRules(venue,pair) { return (routes.get(keyOf(venue,pair)) ?? []).filter(r => r.source === "native"); }
  function capture(venue,pair,registration,trade) {
    return journal.trade({source:"native",venue,pair,ruleId:registration.id,generation:registration.generation,
      id:trade.id,sequence:trade.id,time:trade.time,price:trade.price,size:trade.size,receivedAt:trade.receivedAt});
  }
  function validTrade(row) {
    return /^\d{1,20}$/.test(row.id) && BigInt(row.id) <= 0xffffffffffffffffn &&
      Number.isFinite(row.price) && row.price > 0 && Number.isFinite(row.size) && row.size > 0 &&
      Number.isSafeInteger(row.time) && row.time > 0 && row.time <= row.receivedAt+quoteClockTolerance;
  }
  const sameFill = (a,b) => a.time === b.time && a.price === b.price && a.size === b.size;
  function gap(venue,pair,reason,registration) {
    if (closed) return;
    if (registration && journal.status(registration.id)?.generation !== registration.generation) return;
    if (!matching(venue,pair,"native","trade")) return;
    journal.gap({source:"native",venue,pair,mode:"trade",ruleId:registration?.id,reason:String(reason).slice(0,128)});
    schedule();
  }
  function tracker(venue,pair,state,registration) {
    let track = state.trackers.get(registration.id);
    if (track?.generation === registration.generation) return track;
    const status = journal.status(registration.id);
    if (!status || status.blocked || status.generation !== registration.generation) return;
    if (status.lastOrdinal && (venue !== "Coinbase" || status.lastSequence == null)) {
      gap(venue,pair,"Unobserved native trades during service restart or subscription interruption",registration);
      return;
    }
    // A fresh rule on an already subscribed product starts at its own next
    // complete bucket. An older empty rule joining a new subscription must
    // instead skip the partial bucket in which the feed became observable.
    if (!status.lastOrdinal && status.activeFrom < state.connectedAt)
      journal.beginNativeCoverage(registration.id,registration.generation,state.connectedAt);
    track = {generation:registration.generation,head:status.lastSequence && BigInt(status.lastSequence),
      time:status.lastTime,buffer:new Map(),recovering:false,healthKey:feedKey(venue,pair,registration.id)};
    if (venue === "Coinbase" && track.head != null) health[track.healthKey] = "Verifying Coinbase trades after " + track.head;
    else delete health[track.healthKey];
    state.trackers.set(registration.id,track);
    return track;
  }
  function sharedRecovery(state,pair,lower,upper) {
    const key = lower+"/"+upper;
    if (!state.requests.has(key))
      state.requests.set(key,Promise.resolve().then(() => recoverTrades(pair,String(lower),String(upper),
        {signal:state.controller.signal})).finally(() => state.requests.delete(key)));
    return state.requests.get(key);
  }
  const pauseRecovery = (ms,signal,track) => new Promise((resolve,reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(wake,ms);
    function finish() { clearTimeout(timer); signal.removeEventListener("abort",cancel); delete track.wakeRetry; }
    function wake() { finish(); resolve(); }
    function cancel() { finish(); reject(signal.reason); }
    track.wakeRetry = wake;
    signal.addEventListener("abort",cancel,{once:true});
  });
  function validateCoinbase(track,rows) {
    let last = track.head, time = track.time;
    for (const row of rows) {
      const id = BigInt(row.id);
      if (!validTrade(row) || (last != null && id !== last+1n) || row.time < (time ?? 0))
        throw Error("Coinbase recovery contained discontinuous IDs, invalid values or regressing exchange times");
      last = id;
      time = row.time;
    }
  }
  function writeCoinbase(pair,registration,track,rows) {
    validateCoinbase(track,rows);
    db.exec("SAVEPOINT recover_pine_trades");
    try {
      for (const row of rows) capture("Coinbase",pair,registration,row);
      db.exec("RELEASE recover_pine_trades");
    } catch (error) { db.exec("ROLLBACK TO recover_pine_trades; RELEASE recover_pine_trades"); throw error; }
    const status = journal.status(registration.id);
    if (status?.generation === registration.generation && status.lastOrdinal && !status.blocked) {
      track.head = BigInt(status.lastSequence);
      track.time = status.lastTime;
    }
  }
  async function catchUp(pair,state,registration,track) {
    const signal = state.controller.signal;
    const active = () => {
      if (signal.aborted || state.trackers.get(registration.id) !== track) return false;
      sync();
      const status = journal.status(registration.id);
      return status?.generation === registration.generation && !status.blocked;
    };
    async function commitRows(rows) {
      validateCoinbase(track,rows);
      for (let i=0;i<rows.length;i+=128) {
        if (!active()) return;
        const batch = rows.slice(i,i+128).map(trade => {
          const live = track.buffer.get(BigInt(trade.id));
          if (live && !sameFill(live,trade)) throw Error("Conflicting Coinbase recovery trade");
          return live || trade;
        });
        writeCoinbase(pair,registration,track,batch);
        for (const trade of batch) track.buffer.delete(BigInt(trade.id));
        if (i+128 < rows.length) await new Promise(resolve => setImmediate(resolve));
      }
      schedule();
    }
    let failures = 0;
    try {
      while (active() && track.buffer.size) {
        const contiguous = [];
        for (let id=track.head+1n;track.buffer.has(id);id++) contiguous.push(track.buffer.get(id));
        if (contiguous.length) {
          await commitRows(contiguous);
          failures = 0;
          continue;
        }
        let upper;
        for (const id of track.buffer.keys()) if (upper === undefined || id < upper) upper = id;
        if (upper-track.head-1n > 12000n) throw Error("Coinbase trade gap exceeds the 12000-trade recovery limit");
        let rows;
        try { rows = await sharedRecovery(state,pair,track.head,upper); }
        catch (error) {
          if (!active()) return;
          if (track.buffer.has(track.head+1n)) continue;
          const transient = /rate limited|is busy|HTTP (?:408|429|5\d\d)|timeout|timed out|fetch failed|network/i.test(error.message);
          if (!transient) throw error;
          failures++;
          health[track.healthKey] = "Retrying Coinbase trade recovery · " + error.message;
          await pauseRecovery(/429|rate limited/i.test(error.message) ? 60000 : Math.min(30000,1000*2**Math.min(failures-1,5)),signal,track);
          continue;
        }
        if (!active()) return;
        if (!Array.isArray(rows) || BigInt(rows.length) !== upper-track.head-1n)
          throw Error("Incomplete historical Coinbase recovery range");
        const receivedAt = Date.now();
        const recovered = rows.map((row,i) => {
          const expected = track.head + BigInt(i)+1n, live = track.buffer.get(expected);
          const trade = {...row,id:String(row.id),receivedAt};
          if (BigInt(trade.id) !== expected || (live && !sameFill(live,trade))) throw Error("Conflicting Coinbase recovery trade");
          return live || trade;
        });
        // Validate the adjoining live boundary as well before committing the
        // historical batch. Preserve each buffered WebSocket receipt time.
        recovered.push(track.buffer.get(upper));
        await commitRows(recovered);
        failures = 0;
      }
    } catch (error) {
      if (active()) gap("Coinbase",pair,error.message || "Coinbase historical trades unavailable",registration);
    } finally {
      if (state.trackers.get(registration.id) === track) delete health[track.healthKey];
      track.buffer.clear();
      track.recovering = false;
    }
  }
  const nativeFeed = {
    wants(venue,pair) { sync(); return !closed && matching(venue,pair,"native","trade"); },
    gap,
    connection(venue,pair,online) {
      if (closed) return;
      const key = keyOf(venue,pair), previous = nativeState.get(key);
      if (online === Boolean(previous?.online)) return;
      sync();
      const active = nativeRules(venue,pair);
      if (online) {
        const state = {online:true,connectedAt:Date.now(),trackers:new Map(),requests:new Map(),controller:new AbortController()};
        nativeState.set(key,state);
        for (const registration of active) tracker(venue,pair,state,registration);
      } else {
        previous.controller.abort();
        for (const track of previous.trackers.values()) delete health[track.healthKey];
        previous.trackers.clear();
        nativeState.delete(key);
        for (const registration of active) {
          const status = journal.status(registration.id);
          if (status?.lastOrdinal && !status.blocked && (venue !== "Coinbase" || status.lastSequence == null))
            gap(venue,pair,"Exchange trade stream disconnected",registration);
          else if (status && !status.blocked) health[feedKey(venue,pair,registration.id)] = "Waiting for exchange trade subscription";
        }
      }
      if (active.length) schedule();
    },
    trade(venue,pair,price,size,time,id) {
      sync();
      const state = nativeState.get(keyOf(venue,pair));
      if (!state?.online) return;
      const trade = {id:String(id),time,price,size,receivedAt:Date.now()};
      if (!validTrade(trade) || (venue === "Coinbase" && BigInt(trade.id) === 0n)) {
        gap(venue,pair,"Exchange trade had invalid price, base size, timestamp or ID");
        return;
      }
      const seq = BigInt(trade.id);
      let changed = false;
      for (const registration of nativeRules(venue,pair)) {
        const track = tracker(venue,pair,state,registration);
        if (!track || journal.status(registration.id)?.blocked) continue;
        if (venue !== "Coinbase") {
          const recorded = capture(venue,pair,registration,trade);
          changed = Boolean(recorded || journal.status(registration.id)?.blocked) || changed;
          continue;
        }
        if (track.head != null && seq <= track.head) {
          // The journal detects a repeated durable receipt with conflicting
          // contents; older subscription traffic cannot decrease the head.
          capture(venue,pair,registration,trade);
          if (journal.status(registration.id)?.blocked) changed = true;
          continue;
        }
        if (track.recovering || (track.head != null && seq > track.head+1n)) {
          const existing = track.buffer.get(seq);
          if (existing) {
            if (!sameFill(existing,trade)) gap(venue,pair,"Conflicting duplicate buffered Coinbase trade",registration);
            continue;
          }
          if (track.buffer.size >= 12000) { gap(venue,pair,"Coinbase live backlog exceeded its 12000-trade limit",registration); continue; }
          track.buffer.set(seq,trade);
          if (track.head != null && seq === track.head+1n) track.wakeRetry?.();
          if (!track.recovering) {
            track.recovering = true;
            health[track.healthKey] = "Recovering Coinbase trades after " + track.head;
            void catchUp(pair,state,registration,track);
          }
          continue;
        }
        try { writeCoinbase(pair,registration,track,[trade]); delete health[track.healthKey]; changed = true; }
        catch (error) { gap(venue,pair,error.message,registration); }
      }
      if (changed) schedule();
    },
  };
  function webhook(m,receivedAt) {
    if (closed) return 0;
    sync();
    const pair = m.pair.toUpperCase();
    const mode = m.type === "candle-update" ? "candle" : "trade";
    if (!matching(m.venue,pair,"webhook",mode)) return 0;
    const event = {...m,pair,source:"webhook",receivedAt};
    if (m.type === "trade") return journal.trade(event);
    if (m.type === "candle-update") return journal.candle(event);
    return journal.closedCandle({...event,time:m.time+m.interval*60000,
      bar:{time:m.time/1000,open:m.open,high:m.high,low:m.low,close:m.close,volume:m.volume}});
  }
  sync();
  async function close() {
    closed = true;
    for (const state of nativeState.values()) {
      state.controller.abort();
      for (const track of state.trackers.values()) delete health[track.healthKey];
      state.trackers.clear();
    }
    nativeState.clear();
    for (const name of nativeHealth) delete health[name];
    nativeHealth.clear();
    await engine?.close();
    await starting;
  }
  return {sync,wake,schedule,webhook,nativeFeed,sourceFor,close};
}
