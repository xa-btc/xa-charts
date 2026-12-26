import {MarketDecimal} from "./market-decimals.js";
import {parseSequence} from "./trade-sequence.js";
import {deflateRawSync,inflateRawSync} from "node:zlib";

const stamp = n => Number.isSafeInteger(n) && n >= 0;
const positive = n => Number.isFinite(n) && n > 0;
const name = x => typeof x === "string" && x.length <= 128 && !!x.trim();
const sourceName = x => x === "webhook" || x === "native";
const intervalOK = x => Number.isSafeInteger(x) && x >= 1 && x <= 1440;
const sameConfig = ["venue","pair","interval","source","mode","activeFrom"];
const eventKinds = new Set(["trade","candle","closed","watermark"]);
const segmentRows = 256, segmentBytes = 4*1024*1024;
const visibleColumns = "ordinal,phase,bar,observedAt,receivedAt,eventId,sequence";

function marketEvent(input, kind) {
  if (!input || !sourceName(input.source) || !name(input.venue) || !name(input.pair) ||
      !stamp(input.time) || !eventKinds.has(kind)) throw Error("Invalid Pine journal market event");
  const receivedAt = input.receivedAt ?? Date.now();
  if (!stamp(receivedAt) || (kind !== "watermark" && !name(input.id))) throw Error("Invalid Pine journal event identity or receipt time");
  if (input.ruleId !== undefined || input.generation !== undefined) {
    if (!Number.isSafeInteger(input.ruleId) || input.ruleId < 1 || !name(input.generation))
      throw Error("Scoped Pine journal capture requires both a rule ID and generation");
  }
  const sequence = input.sequence == null ? null : String(parseSequence(input.sequence));
  const event = {...input, kind, receivedAt, sequence, pair:input.pair.toUpperCase()};
  if (kind === "trade") {
    if (!positive(input.price) || !positive(input.size)) throw Error("Pine journal trades require a positive price and base size");
  } else if (kind !== "watermark") {
    if (!intervalOK(input.interval) || (kind === "candle" && !["first","update","close"].includes(input.phase)))
      throw Error("Invalid Pine journal candle interval or phase");
    const b = input.bar;
    if (!b || !stamp(b.time) || b.time % (input.interval * 60) !== 0 ||
        ![b.open,b.high,b.low,b.close].every(Number.isFinite) || b.low > Math.min(b.open,b.close) ||
        b.high < Math.max(b.open,b.close) || !Number.isFinite(b.volume) || b.volume < 0)
      throw Error("Invalid Pine journal candle OHLCV");
    const start = b.time * 1000, end = start + input.interval * 60000;
    if (!stamp(start) || !stamp(end) || (b.closeTime !== undefined && b.closeTime !== end) ||
        (kind === "closed" || input.phase === "close" ? input.time < end : input.time < start || input.time >= end))
      throw Error("Pine journal candle phase conflicts with its opening or closing time");
    event.bar = {time:b.time,open:b.open,high:b.high,low:b.low,close:b.close,volume:b.volume};
  }
  return event;
}

export function coversPineCandle(prior, next) {
  return next.open === prior.open && next.high >= prior.high && next.low <= prior.low && next.volume >= prior.volume;
}

export function normalizePineCandleUpdate(input) {
  return marketEvent(input,"candle");
}

// Capture-only ledger. Source processing and this writer must share the same
// SQLite connection/transaction. The consumer owns its independent committed
// ordinal, rule effects and notification outbox. No wall-clock timer seals a bar.
export class PineTickJournal {
  constructor(db, {maxRows, maxRules = 128} = {}) {
    if ((maxRows !== undefined && (!Number.isSafeInteger(maxRows) || maxRows < 1 || maxRows > 100000)) ||
        !Number.isSafeInteger(maxRules) || maxRules < 1 || maxRules > 1024)
      throw Error("Invalid Pine journal limits");
    this.db = db;
    this.maxRows = maxRows ?? Number.MAX_SAFE_INTEGER;
    this.maxRules = maxRules;
    db.exec(`
      CREATE TABLE IF NOT EXISTS pine_tick_streams(
        ruleId INTEGER PRIMARY KEY,generation TEXT NOT NULL,venue TEXT NOT NULL,pair TEXT NOT NULL,interval INTEGER NOT NULL,
        source TEXT NOT NULL,mode TEXT NOT NULL,activeFrom INTEGER NOT NULL,lastOrdinal INTEGER NOT NULL DEFAULT 0,
        error TEXT,phase TEXT,bar TEXT,lastTime INTEGER,lastSequence TEXT,watermark INTEGER NOT NULL DEFAULT 0,
        issue TEXT,issueTime INTEGER,skipped INTEGER NOT NULL DEFAULT 0,volumeExact TEXT,initialFrom INTEGER NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS pine_tick_route ON pine_tick_streams(source,venue,pair,mode,interval) WHERE error IS NULL;
      CREATE TABLE IF NOT EXISTS pine_tick_observations(
        ruleId INTEGER NOT NULL,generation TEXT NOT NULL,ordinal INTEGER NOT NULL,phase TEXT NOT NULL,bar TEXT NOT NULL,
        observedAt INTEGER NOT NULL,receivedAt INTEGER NOT NULL,eventId TEXT NOT NULL,sequence TEXT,
        receipt TEXT,identityKind TEXT,payload TEXT,PRIMARY KEY(ruleId,generation,ordinal)) WITHOUT ROWID;
      CREATE UNIQUE INDEX IF NOT EXISTS pine_tick_receipt ON pine_tick_observations(ruleId,generation,identityKind,receipt)
        WHERE receipt IS NOT NULL;
      CREATE TABLE IF NOT EXISTS pine_tick_segments(
        ruleId INTEGER NOT NULL,generation TEXT NOT NULL,lastOrdinal INTEGER NOT NULL,firstOrdinal INTEGER NOT NULL,observations BLOB NOT NULL,
        PRIMARY KEY(ruleId,generation,lastOrdinal)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS pine_tick_archived_receipts(
        ruleId INTEGER NOT NULL,generation TEXT NOT NULL,identityKind TEXT NOT NULL,receipt TEXT NOT NULL,
        ordinal INTEGER NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(ruleId,generation,identityKind,receipt)) WITHOUT ROWID;
    `);
    if (!db.prepare("PRAGMA table_info(pine_tick_streams)").all().some(c=>c.name==="initialFrom")) {
      db.exec("ALTER TABLE pine_tick_streams ADD COLUMN initialFrom INTEGER NOT NULL DEFAULT 0");
      db.exec("UPDATE pine_tick_streams SET initialFrom=watermark WHERE source='native' AND mode='trade' AND lastOrdinal=0");
    }
    this.select = db.prepare("SELECT * FROM pine_tick_streams WHERE ruleId=?");
    this.route = db.prepare("SELECT * FROM pine_tick_streams WHERE source=? AND venue=? AND pair=? AND mode=? AND error IS NULL");
    this.scopedRoute = db.prepare("SELECT * FROM pine_tick_streams WHERE ruleId=? AND generation=? AND source=? AND venue=? AND pair=? AND mode=? AND error IS NULL");
    this.findReceipt = db.prepare(`SELECT payload FROM pine_tick_observations WHERE ruleId=$rule AND generation=$gen AND identityKind=$kind AND receipt=$id
      UNION ALL SELECT payload FROM pine_tick_archived_receipts WHERE ruleId=$rule AND generation=$gen AND identityKind=$kind AND receipt=$id LIMIT 1`);
    this.insert = db.prepare("INSERT INTO pine_tick_observations VALUES(?,?,?,?,?,?,?,?,?,?,?,?)");
    this.advance = db.prepare("UPDATE pine_tick_streams SET lastOrdinal=?,phase=?,bar=?,lastTime=?,lastSequence=?,watermark=?,volumeExact=? WHERE ruleId=?");
    this.setError = db.prepare("UPDATE pine_tick_streams SET error=? WHERE ruleId=?");
    this.setIssue = db.prepare("UPDATE pine_tick_streams SET issue=?,issueTime=?,skipped=skipped+1 WHERE ruleId=?");
    this.page = db.prepare(`SELECT ${visibleColumns} FROM pine_tick_observations WHERE ruleId=? AND generation=? AND ordinal>? ORDER BY ordinal LIMIT ?`);
    this.oldest = db.prepare("SELECT ordinal FROM pine_tick_observations WHERE ruleId=? AND generation=? ORDER BY ordinal LIMIT 1");
    this.segment = db.prepare("SELECT firstOrdinal,lastOrdinal,observations FROM pine_tick_segments WHERE ruleId=? AND generation=? AND lastOrdinal>? ORDER BY lastOrdinal LIMIT 1");
    this.saveSegment = db.prepare("INSERT INTO pine_tick_segments VALUES(?,?,?,?,?)");
    this.archiveReceipts = db.prepare(`INSERT INTO pine_tick_archived_receipts
      SELECT ruleId,generation,identityKind,receipt,ordinal,payload FROM pine_tick_observations WHERE ruleId=? AND generation=? AND ordinal<=? AND receipt IS NOT NULL`);
    this.dropHot = db.prepare("DELETE FROM pine_tick_observations WHERE ruleId=? AND generation=? AND ordinal<=?");
    // Old installations can have an entire generation in the hot table.
    // Each move is a bounded, independent transaction and can resume on boot.
    for (const {ruleId,generation,lastOrdinal} of db.prepare("SELECT ruleId,generation,lastOrdinal FROM pine_tick_streams WHERE lastOrdinal>=?").all(segmentRows*2))
      while (this.atomic(()=>this.archive(ruleId,generation,lastOrdinal))) {}
    // A historic capacity stop means subsequent source observations could have
    // been missed. A new activation can start safely at its own full candle.
    if (maxRows === undefined) db.prepare(`UPDATE pine_tick_streams SET error=?
      WHERE error='Pine journal observation limit reached'`).run("Pine journal observation limit reached before archival; re-arm after the unrecorded interval");
  }

  archive(ruleId,generation,lastOrdinal) {
    const first = this.oldest.get(ruleId,generation)?.ordinal;
    if (first === undefined || lastOrdinal-first+1 < segmentRows*2) return false;
    const rows = this.page.all(ruleId,generation,first-1,segmentRows);
    const last = first+segmentRows-1;
    if (rows.length !== segmentRows || rows.some((r,i)=>r.ordinal !== first+i)) throw Error("Incomplete Pine journal archive segment");
    const body = Buffer.from(JSON.stringify(rows));
    if (body.length > segmentBytes) throw Error("Pine journal segment exceeds its byte limit");
    this.saveSegment.run(ruleId,generation,last,first,deflateRawSync(body,{level:1}));
    this.archiveReceipts.run(ruleId,generation,last);
    this.dropHot.run(ruleId,generation,last);
    return true;
  }

  atomic(action) {
    this.db.exec("SAVEPOINT pine_tick_capture");
    try {
      const result = action();
      this.db.exec("RELEASE pine_tick_capture");
      return result;
    } catch (error) {
      this.db.exec("ROLLBACK TO pine_tick_capture; RELEASE pine_tick_capture");
      throw error;
    }
  }

  configure(input) {
    if (!input || !Number.isSafeInteger(input.ruleId) || input.ruleId < 1 || !name(input.generation) ||
        !name(input.venue) || !name(input.pair) || !sourceName(input.source) || !intervalOK(input.interval) ||
        !["trade","candle"].includes(input.mode) || !stamp(input.activeFrom)) throw Error("Invalid Pine journal registration");
    const cfg = {...input,pair:input.pair.toUpperCase()};
    return this.atomic(() => {
      const prior = this.select.get(cfg.ruleId);
      if (prior?.generation === cfg.generation) {
        if (!sameConfig.every(key => cfg[key] === prior[key])) throw Error("Conflicting Pine journal generation configuration");
        return this.status(cfg.ruleId);
      }
      if (prior) this.remove(prior.ruleId,prior.generation);
      else if (this.db.prepare("SELECT count(*) AS n FROM pine_tick_streams").get().n >= this.maxRules)
        throw Error("Pine journal rule limit reached");
      this.db.prepare("INSERT INTO pine_tick_streams(ruleId,generation,venue,pair,interval,source,mode,activeFrom) VALUES(?,?,?,?,?,?,?,?)")
        .run(cfg.ruleId,cfg.generation,...sameConfig.map(key => cfg[key]));
      return this.status(cfg.ruleId);
    });
  }

  status(ruleId) {
    const row = this.select.get(ruleId);
    if (!row) return null;
    const {generation,venue,pair,interval,source,mode,activeFrom,lastOrdinal,error,issue,issueTime,skipped,lastSequence,lastTime} = row;
    return {ruleId,generation,venue,pair,interval,source,mode,activeFrom,lastOrdinal,error,blocked:error !== null,
      issue,issueTime,skipped,lastSequence,lastTime};
  }

  remove(ruleId, generation) {
    return this.atomic(() => {
      const deleted = this.db.prepare("DELETE FROM pine_tick_streams WHERE ruleId=? AND generation=?").run(ruleId,generation);
      if (deleted.changes) {
        this.db.prepare("DELETE FROM pine_tick_observations WHERE ruleId=? AND generation=?").run(ruleId,generation);
        this.db.prepare("DELETE FROM pine_tick_segments WHERE ruleId=? AND generation=?").run(ruleId,generation);
        this.db.prepare("DELETE FROM pine_tick_archived_receipts WHERE ruleId=? AND generation=?").run(ruleId,generation);
      }
      return !!deleted.changes;
    });
  }

  read(ruleId, generation, after = 0, limit = 500) {
    if (!stamp(after) || !Number.isSafeInteger(limit) || limit < 1 || limit > 10000) throw Error("Invalid Pine journal page");
    // Keep a single SQLite snapshot if another connection archives the hot
    // tail or rotates the generation between segment and tail reads.
    return this.atomic(() => {
      const rows = [];
      let cursor = after;
      while (rows.length < limit) {
        const chunk = this.segment.get(ruleId,generation,cursor);
        if (!chunk) break;
        const decoded = JSON.parse(inflateRawSync(chunk.observations,{maxOutputLength:segmentBytes}).toString("utf8"));
        if (!Array.isArray(decoded) || decoded.length !== segmentRows || chunk.lastOrdinal !== chunk.firstOrdinal+segmentRows-1 ||
            decoded.some((r,i)=>r.ordinal !== chunk.firstOrdinal+i) || chunk.firstOrdinal > cursor+1)
          throw Error("Invalid archived Pine journal segment");
        const start = cursor-chunk.firstOrdinal+1;
        rows.push(...decoded.slice(start,start+limit-rows.length));
        cursor = chunk.lastOrdinal;
      }
      if (rows.length < limit) rows.push(...this.page.all(ruleId,generation,cursor,limit-rows.length));
      return rows.map(r=>({...r,bar:JSON.parse(r.bar)}));
    });
  }

  trade(input) { return this.capture(marketEvent(input,"trade")); }
  candle(input) { return this.capture(normalizePineCandleUpdate(input)); }
  closedCandle(input) { return this.capture(marketEvent(input,"closed")); }
  watermark(input) { return this.capture(marketEvent(input,"watermark")); }

  // A subscription starting mid-candle cannot supply its opening trades.
  // Record the first eligible full candle without reporting any loss.
  beginNativeCoverage(ruleId,generation,subscribedAt) {
    if (!Number.isSafeInteger(ruleId) || ruleId < 1 || !name(generation) || !stamp(subscribedAt))
      throw Error("Invalid Pine native coverage boundary");
    return this.db.prepare(`UPDATE pine_tick_streams SET initialFrom=max(initialFrom,
      ((CAST(? AS INTEGER)+interval*60000-1)/(interval*60000))*(interval*60000))
      WHERE ruleId=? AND generation=? AND source='native' AND mode='trade' AND lastOrdinal=0 AND error IS NULL`)
      .run(subscribedAt,ruleId,generation);
  }

  // An upstream disconnect during capture can lose an unknowable number of
  // ticks. Freeze an active stream's exact prefix rather than continuing its
  // intrabar Pine state across that gap. An empty generation skips the bucket
  // containing the gap and may start at the next complete observed bucket.
  gap({source,venue,pair,mode,ruleId,time = Date.now(),reason = "market data connection interrupted"}) {
    if (!sourceName(source) || !name(venue) || (pair !== undefined && !name(pair)) ||
        (ruleId !== undefined && (!Number.isSafeInteger(ruleId) || ruleId < 1)) ||
        (mode !== undefined && !["trade","candle"].includes(mode)) || !stamp(time) || !name(reason)) throw Error("Invalid Pine journal source gap");
    return this.atomic(() => {
      const affected = this.db.prepare("SELECT ruleId,interval,lastOrdinal,watermark FROM pine_tick_streams WHERE source=? AND venue=? AND (? IS NULL OR pair=?) AND (? IS NULL OR mode=?) AND (? IS NULL OR ruleId=?) AND activeFrom<=? AND error IS NULL")
        .all(source,venue,pair?.toUpperCase() ?? null,pair?.toUpperCase() ?? null,mode ?? null,mode ?? null,ruleId ?? null,ruleId ?? null,time);
      for (const r of affected) {
        this.setIssue.run(reason,time,r.ruleId);
        if (r.lastOrdinal) this.setError.run("Market source gap: " + reason,r.ruleId);
        else {
          const boundary = (Math.floor(time / (r.interval*60000))+1)*r.interval*60000;
          this.db.prepare("UPDATE pine_tick_streams SET watermark=max(watermark,?),initialFrom=max(initialFrom,?) WHERE ruleId=?")
            .run(boundary,boundary,r.ruleId);
        }
      }
      return affected.length;
    });
  }

  capture(event) {
    const mode = event.kind === "candle" ? "candle" : "trade";
    return this.atomic(() => {
      let count = 0;
      const rows = event.ruleId === undefined ? this.route.all(event.source,event.venue,event.pair,mode) :
        this.scopedRoute.all(event.ruleId,event.generation,event.source,event.venue,event.pair,mode);
      for (const row of rows) {
        if (event.interval !== undefined && event.interval !== row.interval || event.time < row.activeFrom) continue;
        count += this.consume(row,event);
      }
      return count;
    });
  }

  consume(row, e) {
    const duration = row.interval * 60000, prior = row.bar && JSON.parse(row.bar);
    if (!prior && e.kind === "trade" && Math.floor(e.time/duration)*duration < Math.max(row.activeFrom,row.initialFrom))
      return 0;
    const payload = JSON.stringify([e.time,e.sequence,e.phase ?? null,e.bar ?? null,e.price ?? null,e.size ?? null]);
    const fail = message => { this.setError.run(message,row.ruleId); return 0; };
    if (e.kind !== "watermark") {
      const seen = this.findReceipt.get({rule:row.ruleId,gen:row.generation,kind:e.kind,id:e.id});
      if (seen) return seen.payload === payload ? 0 : fail("Conflicting duplicate Pine journal event " + e.id);
    }
    let watermark = row.watermark, volumeExact = row.volumeExact;
    const late = message => { this.setIssue.run(message,e.receivedAt,row.ruleId); return 0; };
    const entries = [];
    if (e.kind === "watermark") {
      if (e.time <= watermark) return 0;
      watermark = e.time;
      if (prior && row.phase !== "close" && prior.time*1000 + duration <= watermark)
        entries.push(["close",prior]);
    } else if (e.kind === "closed") {
      if (!prior || row.phase === "close" || e.bar.time !== prior.time || e.time < row.lastTime) return 0;
      if (!coversPineCandle(prior,e.bar)) return fail("Authoritative closed candle conflicts with observed trades");
      entries.push(["close",e.bar]);
      volumeExact = String(e.bar.volume);
    } else {
      if (e.time < watermark || row.lastTime !== null && e.time < row.lastTime)
        return late("Late Pine observation omitted from the committed order");
      if (e.time === row.lastTime && e.sequence !== null && row.lastSequence !== null &&
          BigInt(e.sequence) <= BigInt(row.lastSequence)) return late("Stale Pine sequence omitted at a tied timestamp");
      if (e.kind === "trade") {
        const time = Math.floor(e.time / duration) * duration / 1000;
        if (time*1000 < row.activeFrom) return 0;
        if (prior && (time < prior.time || time === prior.time && row.phase === "close"))
          return late("Trade arrived after the Pine candle was sealed");
        if (!prior || time !== prior.time) {
          if (prior && row.phase !== "close") entries.push(["close",prior]);
          entries.push(["first",{time,open:e.price,high:e.price,low:e.price,close:e.price,volume:e.size}]);
          volumeExact = String(e.size);
        } else {
          const sum = new MarketDecimal(volumeExact ?? prior.volume).plus(e.size);
          const volume = sum.toNumber();
          if (!Number.isFinite(volume)) return fail("Pine journal accumulated volume exceeds numeric range");
          volumeExact = sum.toString();
          entries.push(["update",{...prior,high:Math.max(prior.high,e.price),low:Math.min(prior.low,e.price),close:e.price,volume}]);
        }
      } else {
        if (e.bar.time*1000 < row.activeFrom || prior && e.bar.time < prior.time) return 0;
        if (prior && row.phase === "close" && e.bar.time === prior.time) return 0;
        if (!prior && e.phase !== "first") return 0; // subscription began in the middle of somebody else's bar
        if (e.phase === "first") {
          if (prior && row.phase !== "close") return fail("Explicit Pine candle opened before its predecessor closed");
        } else if (row.phase === "close" || e.bar.time !== prior.time || !coversPineCandle(prior,e.bar))
          return fail("Invalid explicit cumulative Pine candle transition");
        entries.push([e.phase,e.bar]);
      }
    }
    if (row.lastOrdinal + entries.length > this.maxRows) return fail("Pine journal observation limit reached");
    let ordinal = row.lastOrdinal, phase = row.phase, bar = row.bar;
    for (const [index, [nextPhase,next]] of entries.entries()) {
      phase = nextPhase;
      bar = JSON.stringify(next);
      const ownReceipt = e.kind !== "watermark" && index === entries.length-1;
      this.insert.run(row.ruleId,row.generation,++ordinal,phase,bar,e.time,e.receivedAt,
        e.id ?? "watermark/" + e.time,e.sequence,ownReceipt ? e.id : null,ownReceipt ? e.kind : null,ownReceipt ? payload : null);
    }
    const eventOrdered = entries.length && ["trade","candle"].includes(e.kind);
    const lastTime = eventOrdered ? e.time : row.lastTime;
    // A no-sequence arrival at a tied timestamp must not discard the highest
    // known exchange sequence for later sequenced events at the same instant.
    const lastSequence = eventOrdered ? e.sequence ?? (e.time === row.lastTime ? row.lastSequence : null) : row.lastSequence;
    this.advance.run(ordinal,phase,bar,lastTime,lastSequence,watermark,volumeExact,row.ruleId);
    if (Math.floor(ordinal/segmentRows) !== Math.floor(row.lastOrdinal/segmentRows))
      this.archive(row.ruleId,row.generation,ordinal);
    return entries.length;
  }
}
