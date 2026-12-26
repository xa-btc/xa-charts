import { krakenRows, krakenTrades } from "./markets.js";
import { MarketDecimal } from "./market-decimals.js";

function tradeBuckets(tape, interval) {
  const buckets = new Map();
  if (!Array.isArray(tape)) return buckets;
  let lastId = -1, lastTime = -1;
  for (const trade of tape) {
    if (!Array.isArray(trade)) return new Map();
    const [rawPrice,size,time,side,,,id] = trade;
    const price = Number(rawPrice);
    if (!["string","number"].includes(typeof rawPrice) || !["string","number"].includes(typeof size) ||
        (typeof size === "string" && !/^\d+(?:\.\d+)?$/.test(size)) ||
        !Number.isSafeInteger(id) || id <= lastId || !Number.isFinite(time) || time < 0 || time < lastTime ||
        !Number.isFinite(price) || price <= 0 || !Number.isFinite(Number(size)) || Number(size) <= 0 ||
        (side !== "b" && side !== "s")) return new Map();
    lastId = id;
    lastTime = time;
    const start = Math.floor(time / (interval*60)) * interval*60;
    let bucket = buckets.get(start);
    if (!bucket) {
      bucket = {open:price,high:price,low:price,volume:new MarketDecimal(0),count:0,levels:new Map()};
      buckets.set(start,bucket);
    }
    bucket.high = Math.max(bucket.high,price);
    bucket.low = Math.min(bucket.low,price);
    bucket.close = price;
    bucket.count++;
    bucket.volume = bucket.volume.plus(size);
    const level = bucket.levels.get(price) ?? {price,buyVolume:new MarketDecimal(0),sellVolume:new MarketDecimal(0)};
    const field = side === "b" ? "buyVolume" : "sellVolume";
    level[field] = level[field].plus(size);
    bucket.levels.set(price,level);
  }
  return buckets;
}

function verifiedLevels(row, trades) {
  const [,open,high,low,close,volume,count] = row;
  if (!trades || trades.count !== count || !trades.volume.equals(volume) ||
      trades.open !== open || trades.high !== high || trades.low !== low || trades.close !== close) return null;
  return Array.from(trades.levels.values(), level => ({
    price:level.price,buyVolume:level.buyVolume.toNumber(),sellVolume:level.sellVolume.toNumber(),
  })).sort((a,b) => a.price-b.price);
}

export class KrakenHistory {
  constructor(db, fetchRows = krakenRows, fetchTrades = krakenTrades) {
    this.db = db;
    this.fetchRows = fetchRows;
    this.fetchTrades = fetchTrades;
    this.tapes = new Map();
    this.minuteRefresh = new Map();
    this.pending = new Map();
    db.exec(`CREATE TABLE IF NOT EXISTS kraken_bars(
      pair TEXT,interval INTEGER,time INTEGER,open REAL,high REAL,low REAL,close REAL,volume REAL,
      PRIMARY KEY(pair,interval,time)) WITHOUT ROWID`);
    const columns = db.prepare("PRAGMA table_info(kraken_bars)").all();
    for (const [name,type] of [["trades","INTEGER"],["footprint","TEXT"]])
      if (!columns.some(column => column.name === name)) db.exec("ALTER TABLE kraken_bars ADD COLUMN "+name+" "+type);
    this.insert = db.prepare(`INSERT INTO kraken_bars(pair,interval,time,open,high,low,close,volume,trades,footprint)
      VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(pair,interval,time) DO UPDATE SET
      open=excluded.open,high=excluded.high,low=excluded.low,close=excluded.close,volume=excluded.volume,trades=excluded.trades,
      footprint=coalesce(excluded.footprint, CASE WHEN open=excluded.open AND high=excluded.high AND low=excluded.low
        AND close=excluded.close AND volume=excluded.volume AND trades=excluded.trades THEN footprint END)`);
    this.page = db.prepare(`SELECT time,open,high,low,close,volume,trades,footprint FROM kraken_bars
      WHERE pair=? AND interval=? AND time<? ORDER BY time DESC LIMIT ?`);
    db.exec("CREATE INDEX IF NOT EXISTS kraken_verified_minutes ON kraken_bars(pair,time) WHERE interval=1 AND footprint IS NOT NULL");
    this.minutes = db.prepare(`SELECT time,open,high,low,close,volume,trades,footprint FROM kraken_bars
      WHERE pair=? AND interval=1 AND footprint IS NOT NULL AND time>=? AND time<? ORDER BY time`);
  }

  rolledLevels(id, interval, row, recentMinutes) {
    if (interval <= 1 || !row[6]) return null;
    const start = row[0], end = start + interval*60;
    const parts = new Map();
    for (const [time,bucket] of recentMinutes ?? []) {
      if (time >= start && time < end) parts.set(time,bucket);
    }
    // A closed, reconciled minute supersedes any overlap with the recent tape.
    for (const minute of this.minutes.iterate(id,start,end))
      parts.set(minute.time,{...minute,count:minute.trades});
    const ordered = Array.from(parts).sort((a,b) => a[0]-b[0]).map(entry => entry[1]);
    if (ordered.reduce((n,part) => n+part.count,0) !== row[6]) return null;
    const combined = {open:ordered[0].open,close:ordered.at(-1).close,high:-Infinity,low:Infinity,
      volume:new MarketDecimal(0),count:row[6],levels:new Map()};
    for (const part of ordered) {
      combined.high = Math.max(combined.high,part.high);
      combined.low = Math.min(combined.low,part.low);
      combined.volume = combined.volume.plus(part.volume);
      for (const level of part.levels?.values() ?? JSON.parse(part.footprint)) {
        const total = combined.levels.get(level.price) ?? {price:level.price,buyVolume:new MarketDecimal(0),sellVolume:new MarketDecimal(0)};
        total.buyVolume = total.buyVolume.plus(level.buyVolume);
        total.sellVolume = total.sellVolume.plus(level.sellVolume);
        combined.levels.set(level.price,total);
      }
    }
    return verifiedLevels(row,combined);
  }

  closed(id, interval, before, limit) {
    return this.page.all(id,interval,before,limit).reverse().map(({trades,footprint,...bar}) => {
      const row = [bar.time,bar.open,bar.high,bar.low,bar.close,bar.volume,trades];
      const levels = footprint === null ? this.rolledLevels(id,interval,row) : JSON.parse(footprint);
      return levels ? {...bar,footprint:levels} : bar;
    });
  }

  recentTrades(id) {
    const cached = this.tapes.get(id);
    if (cached) return cached;
    const result = Promise.resolve().then(() => this.fetchTrades(id)).catch(() => []);
    this.tapes.set(id,result);
    result.finally(() => setTimeout(() => this.tapes.delete(id),15000).unref());
    return result;
  }

  archiveMinutes(id) {
    let refresh = this.minuteRefresh.get(id);
    if (!refresh) {
      // A large chart can build minute history even when no minute chart is open.
      // Its native OHLC response remains usable through a minute-feed outage.
      refresh = this.read(id,1).then(() => {}, () => {});
      this.minuteRefresh.set(id,refresh);
      refresh.finally(() => setTimeout(() => this.minuteRefresh.delete(id),15000).unref());
    }
    return refresh;
  }

  async read(id, interval, before = 0) {
    const latest = this.db.prepare("SELECT max(time) AS time FROM kraken_bars WHERE pair=? AND interval=?")
      .get(id, interval).time;
    if (before && latest !== null && before <= latest + interval * 60)
      return this.closed(id,interval,before,300);

    // Chart and Pine requests can have different history boundaries while
    // requiring the same upstream update. Share that update, then page locally.
    const key = JSON.stringify([id,interval]);
    let update = this.pending.get(key);
    if (!update) {
      update = this.update(id,interval,latest).finally(() => this.pending.delete(key));
      this.pending.set(key,update);
    }
    const current = await update;
    if (before && before <= current.time) return this.closed(id,interval,before,300);
    const bars = this.closed(id,interval,current.time,299);
    bars.push(current);
    return bars;
  }

  async update(id, interval, latest) {
    // Kraken always includes the current, uncommitted candle as the final row.
    const rows = await this.fetchRows(id, interval, latest === null ? undefined : latest - 1, true);
    if (!rows.length || rows.some((row,i) => ![6,7].includes(row.length) || !row.every(Number.isFinite) ||
        (i > 0 && row[0] <= rows[i-1][0])))
      throw Error("Invalid Kraken OHLC data");
    const [time, open, high, low, close, volume] = rows.at(-1);
    if (latest !== null && time <= latest) throw Error("Kraken current candle is behind archived history");
    const tape = rows.some(row => row.length === 7) ? await this.recentTrades(id) : [];
    const buckets = tradeBuckets(tape,interval);
    if (interval > 1 && buckets.size) await this.archiveMinutes(id);
    this.db.exec("SAVEPOINT kraken_history");
    try {
      for (const row of rows.slice(0, -1)) {
        const levels = verifiedLevels(row,buckets.get(row[0]));
        this.insert.run(id,interval,...row.slice(0,6),row[6] ?? null,levels && JSON.stringify(levels));
      }
      this.db.exec("RELEASE kraken_history");
    } catch (error) {
      this.db.exec("ROLLBACK TO kraken_history; RELEASE kraken_history");
      throw error;
    }
    const current = rows.at(-1);
    const levels = verifiedLevels(current,buckets.get(time)) ??
      (interval > 1 && this.rolledLevels(id,interval,current,tradeBuckets(tape,1)));
    return {time,open,high,low,close,volume,...(levels && {footprint:levels})};
  }
}
