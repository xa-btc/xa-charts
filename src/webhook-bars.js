import { intervals } from "./markets.js";
import { storeSequence } from "./trade-sequence.js";
import { MarketDecimal } from "./market-decimals.js";
import { coversPineCandle, normalizePineCandleUpdate } from "./pine-tick-journal.js";

export const oneSecondInMinutes = 1 / 60;

function validateFeedMarket(venue, tick) {
  if (!/^[A-Za-z0-9][A-Za-z0-9 ._-]{0,60}$/.test(venue) ||
      ["constructor", "prototype", "__proto__", "Any"].includes(venue))
    throw Error("Invalid feed venue");
  if (tick !== undefined && (!Number.isFinite(tick) || tick <= 0))
    throw Error("Expected a positive numeric tick size");
}

function candleFootprint(levels, low, high, volume) {
  if (levels === undefined) return null;
  if (!Array.isArray(levels)) throw Error("Expected footprint price levels");
  let total = new MarketDecimal(0);
  const prices = new Set();
  const rows = levels.map(level => {
    const {price,buyVolume,sellVolume} = level ?? {};
    if (![price,buyVolume,sellVolume].every(Number.isFinite) || price < low || price > high ||
        buyVolume < 0 || sellVolume < 0 || prices.has(price)) throw Error("Invalid footprint price level");
    prices.add(price);
    total = total.plus(buyVolume).plus(sellVolume);
    return {price,buyVolume,sellVolume};
  });
  if (!total.equals(volume)) throw Error("Footprint volume must equal candle volume");
  return JSON.stringify(rows.sort((a,b) => a.price-b.price));
}
// Ordinary rollups follow one chain. Three- and five-minute candles meet at
// the quarter hour, where overlapping source intervals must be resolved.
const rollups = new Map([[3,1], [5,1], [15,5], [30,15], [60,30], [240,60], [1440,240]]);
export class WebhookBars {
  constructor(db, signedCandleMarkets = new Set(), primaryPineSymbols = new Map()) {
    this.db = db;
    this.signedCandleMarkets = signedCandleMarkets;
    this.primaryPineSymbols = primaryPineSymbols;
    db.exec(`CREATE TABLE IF NOT EXISTS feed_markets(venue TEXT,pair TEXT,PRIMARY KEY(venue,pair));
      CREATE TABLE IF NOT EXISTS feed_bars(venue TEXT,pair TEXT,interval INTEGER,time INTEGER,open REAL,high REAL,low REAL,close REAL,volume REAL,first INTEGER,last INTEGER,sealed INTEGER,PRIMARY KEY(venue,pair,interval,time));
      CREATE TABLE IF NOT EXISTS feed_candle_updates(venue TEXT,pair TEXT,interval INTEGER,time INTEGER,open REAL,high REAL,low REAL,close REAL,volume REAL,phase TEXT,observedAt INTEGER,sequence TEXT,PRIMARY KEY(venue,pair,interval));`);
    if (!db.prepare("PRAGMA table_info(feed_markets)").all().some(column => column.name === "tick"))
      db.exec("ALTER TABLE feed_markets ADD COLUMN tick REAL");
    const columns = db.prepare("PRAGMA table_info(feed_bars)").all();
    if (!columns.some(c => c.name === "footprint")) db.exec("ALTER TABLE feed_bars ADD COLUMN footprint TEXT");
    for (const name of ["firstSequence", "lastSequence"])
      if (!columns.some(c => c.name === name)) db.exec("ALTER TABLE feed_bars ADD COLUMN " + name + " INTEGER");
    const earlier = "excluded.first<first OR (excluded.first=first AND excluded.firstSequence<firstSequence)";
    const later = "excluded.last>last OR (excluded.last=last AND (excluded.lastSequence IS NULL OR lastSequence IS NULL OR excluded.lastSequence>=lastSequence))";
    db.function("add_feed_trade_level", (previous, price, side, size) => {
      const levels = JSON.parse(previous);
      const index = levels.findIndex(level => level.price >= price);
      const field = side === "buy" ? "buyVolume" : "sellVolume";
      if (levels[index]?.price === price)
        levels[index][field] = new MarketDecimal(levels[index][field]).plus(size).toNumber();
      else {
        const level = {price,buyVolume:0,sellVolume:0};
        level[field] = size;
        levels.splice(index < 0 ? levels.length : index, 0, level);
      }
      return JSON.stringify(levels);
    });
    this.addTrade = db
      .prepare(`INSERT INTO feed_bars(venue,pair,interval,time,open,high,low,close,volume,first,last,sealed,firstSequence,lastSequence,footprint)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,0,?,?,?) ON CONFLICT(venue,pair,interval,time) DO UPDATE SET
      footprint=CASE WHEN footprint IS NOT NULL AND excluded.footprint IS NOT NULL
        THEN add_feed_trade_level(footprint,excluded.open,?,excluded.volume) END,
      high=max(high,excluded.high),low=min(low,excluded.low),volume=volume+excluded.volume,
      open=CASE WHEN ${earlier} THEN excluded.open ELSE open END,
      firstSequence=CASE WHEN ${earlier} THEN excluded.firstSequence ELSE firstSequence END,
      close=CASE WHEN ${later} THEN excluded.close ELSE close END,
      lastSequence=CASE WHEN ${later} THEN excluded.lastSequence ELSE lastSequence END,
      first=min(first,excluded.first),last=max(last,excluded.last) WHERE sealed=0`);
    const rebuildFrom = source => db.prepare(`WITH selected AS (SELECT * FROM ${source})
      INSERT INTO feed_bars(venue,pair,interval,time,open,high,low,close,volume,first,last,sealed,footprint)
      SELECT venue,pair,?, ?,first_value(open) OVER chronological,max(high) OVER chronological,
        min(low) OVER chronological,last_value(close) OVER chronological,sum(volume) OVER chronological,
        min(first) OVER chronological,max(last) OVER chronological,0,
        CASE WHEN count(footprint) OVER chronological=count(*) OVER chronological THEN
          (SELECT json_group_array(json_object('price',price,'buyVolume',buy,'sellVolume',sell)) FROM
            (SELECT value->>'price' AS price,sum(value->>'buyVolume') AS buy,sum(value->>'sellVolume') AS sell
             FROM selected,json_each(selected.footprint) GROUP BY price ORDER BY price)) END
      FROM selected
      WINDOW chronological AS (ORDER BY time ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)
      LIMIT 1 ON CONFLICT(venue,pair,interval,time) DO UPDATE SET open=excluded.open,
        high=excluded.high,low=excluded.low,close=excluded.close,volume=excluded.volume,
        first=excluded.first,last=excluded.last,footprint=excluded.footprint WHERE sealed=0`);
    this.rebuild = rebuildFrom("feed_bars WHERE venue=? AND pair=? AND interval=? AND time>=? AND time<?");
    this.hasThree = db.prepare("SELECT 1 FROM feed_bars WHERE venue=? AND pair=? AND interval=3 AND time>=? AND time<? AND sealed=1 LIMIT 1");
    const quarterSources = `(
      WITH candidates AS (
        SELECT * FROM feed_bars WHERE venue=? AND pair=? AND interval IN (1,3,5) AND time>=? AND time<? AND time+interval*60<=?
          AND (interval=1 OR sealed=1)
      ), fives AS (SELECT * FROM candidates WHERE interval=5),
      threes AS (SELECT c.* FROM candidates c WHERE c.interval=3 AND NOT EXISTS
        (SELECT 1 FROM fives f WHERE c.time<f.time+300 AND f.time<c.time+180)),
      larger AS (SELECT * FROM fives UNION ALL SELECT * FROM threes)
      SELECT * FROM larger UNION ALL SELECT c.* FROM candidates c WHERE c.interval=1 AND NOT EXISTS
        (SELECT 1 FROM larger b WHERE c.time>=b.time AND c.time<b.time+b.interval*60)
    )`;
    this.rebuildQuarter = rebuildFrom(quarterSources);
    this.partialQuarter = db.prepare("SELECT time,open,high,low,close,volume FROM " + quarterSources + " ORDER BY time");
    this.prefixRange = db.prepare(`SELECT time,open,high,low,close,volume FROM feed_bars
      WHERE venue=? AND pair=? AND interval=? AND time>=? AND time<? ORDER BY time`);
    this.previousClosed = db.prepare("SELECT time FROM feed_bars WHERE venue=? AND pair=? AND interval=? AND time<=? ORDER BY time DESC LIMIT 1");
    if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='feed_rollup_version'").get()) {
      db.exec("SAVEPOINT migrate_feed_rollups");
      try {
        for (const [tf, base] of rollups) {
          const span = tf * 60;
          const buckets = db.prepare(`SELECT DISTINCT venue,pair,CAST(time / ? AS INTEGER) * ? AS start
            FROM feed_bars WHERE interval=?`).all(span, span, base);
          for (const {venue,pair,start} of buckets)
            this.rebuild.run(venue,pair,base,start,start+span,tf,start);
        }
        db.exec("CREATE TABLE feed_rollup_version(version INTEGER PRIMARY KEY); INSERT INTO feed_rollup_version VALUES(1); RELEASE migrate_feed_rollups");
      } catch (error) {
        db.exec("ROLLBACK TO migrate_feed_rollups; RELEASE migrate_feed_rollups");
        throw error;
      }
    }
    if (!db.prepare("SELECT 1 FROM feed_rollup_version WHERE version>=2").get()) {
      db.exec("SAVEPOINT migrate_three_minute");
      try {
        const quarters = db.prepare(`SELECT DISTINCT venue,pair,(time / 900) * 900 AS start
          FROM feed_bars WHERE interval=3 AND sealed=1`).all();
        for (const {venue,pair,start} of quarters) this.rebuildParents(venue,pair,3,start);
        db.exec("UPDATE feed_rollup_version SET version=2; RELEASE migrate_three_minute");
      } catch (error) {
        db.exec("ROLLBACK TO migrate_three_minute; RELEASE migrate_three_minute");
        throw error;
      }
    }
    this.catalog = Object.create(null);
    this.latestBar = db.prepare("SELECT time FROM feed_bars WHERE venue=? AND pair=? AND interval=? ORDER BY time DESC LIMIT 1");
    this.savedUpdate = db.prepare("SELECT time,open,high,low,close,volume,phase,observedAt,sequence FROM feed_candle_updates WHERE venue=? AND pair=? AND interval=?");
    this.saveUpdate = db.prepare("INSERT OR REPLACE INTO feed_candle_updates(venue,pair,interval,time,open,high,low,close,volume,phase,observedAt,sequence) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)");
    this.retireUpdates = db.prepare("DELETE FROM feed_candle_updates WHERE venue=? AND pair=? AND interval=? AND time<=?");
    this.saveMarket = db.prepare("INSERT INTO feed_markets(venue,pair,tick) VALUES(?,?,?) ON CONFLICT(venue,pair) DO UPDATE SET tick=excluded.tick WHERE excluded.tick IS NOT NULL AND excluded.tick IS NOT tick");
    db.exec("CREATE INDEX IF NOT EXISTS feed_sealed_times ON feed_bars(venue,pair,interval,time DESC) WHERE sealed=1");
    this.hasNewerClose = db.prepare("SELECT 1 FROM feed_bars WHERE venue=? AND pair=? AND interval=? AND time>=? AND sealed=1 LIMIT 1");
    db.exec("CREATE INDEX IF NOT EXISTS feed_second_times ON feed_bars(time) WHERE interval<1");
    this.expireSeconds = db.prepare("DELETE FROM feed_bars WHERE interval<1 AND time<?");
    db.exec("CREATE INDEX IF NOT EXISTS feed_supplied_closes ON feed_bars(venue,pair,last DESC,interval) WHERE sealed=1");
    this.latestClose = db.prepare(`SELECT close AS price,last+1 AS time,interval FROM feed_bars
      WHERE venue=? AND pair=? AND sealed=1 ORDER BY last DESC,interval LIMIT 1`);
    this.range = db.prepare(`SELECT time,open,high,low,close,volume,footprint FROM feed_bars
      WHERE venue=? AND pair=? AND interval=? AND time BETWEEN ? AND ? ORDER BY time`);
    for (const row of db
      .prepare("SELECT * FROM feed_markets ORDER BY venue,pair")
      .all())
      this.register(row.venue, row.pair, row.tick);
  }
  register(venue, pair, tick) {
    const arr = (this.catalog[venue] ||= []);
    let product = arr.find(p => p.pair === pair);
    const changed = !product || (tick != null && product.tick !== tick);
    if (!product) {
      product = { id: pair, pair, source: "webhook" };
      const identity = this.primaryPineSymbols.get(venue + "/" + pair);
      if (identity) product.pine = identity;
      arr.push(product);
    }
    if (tick != null) product.tick = tick;
    return changed;
  }
  store(m) {
    const pair = m.pair.toUpperCase(),
      venue = m.venue;
    validateFeedMarket(venue,m.tick);
    if (m.type === "trade") {
      if (
        !Number.isFinite(m.price) ||
        m.price <= 0 ||
        !Number.isFinite(m.size) ||
        m.size <= 0
      )
        throw Error("Expected a positive trade price and base-asset size");
      const start = Math.floor(m.time / 60000) * 60;
      const sequence = storeSequence(m.sequence);
      const side = m.aggressorSide;
      if (side !== undefined && side !== "buy" && side !== "sell")
        throw Error("Expected aggressorSide to be buy or sell");
      const footprint = side === undefined ? null : JSON.stringify([{
        price:m.price,buyVolume:side === "buy" ? m.size : 0,sellVolume:side === "sell" ? m.size : 0,
      }]);
      const values = [m.price, m.price, m.price, m.price, m.size, m.time, m.time, sequence, sequence, footprint, side ?? null];
      this.addTrade.run(venue, pair, oneSecondInMinutes, Math.floor(m.time / 1000), ...values);
      const {changes} = this.addTrade.run(venue, pair, 1, start, ...values);
      if (changes) this.rebuildParents(venue, pair, 1, start);
    } else {
      const { interval, time, open, high, low, close, volume } = m;
      if (
        !intervals.includes(interval) ||
        time % (interval * 60000) !== 0 ||
        time + interval * 60000 > Date.now()
      )
        throw Error("Expected a closed candle with aligned opening time");
      if (
        ![open, high, low, close].every(Number.isFinite) ||
        (low <= 0 && !this.signedCandleMarkets.has(venue + "/" + pair)) ||
        !Number.isFinite(volume) ||
        volume < 0 ||
        low > Math.min(open, close) ||
        high < Math.max(open, close)
      )
        throw Error("Invalid OHLCV candle");
      const footprint = candleFootprint(m.footprint,low,high,volume);
      this.candleTransaction(() => {
        this.db.prepare("INSERT OR REPLACE INTO feed_bars(venue,pair,interval,time,open,high,low,close,volume,first,last,sealed,footprint) VALUES(?,?,?,?,?,?,?,?,?,?,?,1,?)")
          .run(venue,pair,interval,time/1000,open,high,low,close,volume,time,time+interval*60000-1,footprint);
        this.rebuildParents(venue,pair,interval,time/1000);
        this.retireUpdates.run(venue,pair,interval,time/1000);
        this.saveMarket.run(venue,pair,m.tick ?? null);
      });
      return;
    }
    this.saveMarket.run(venue,pair,m.tick ?? null);
  }
  candleTransaction(action) {
    this.db.exec("SAVEPOINT webhook_candle");
    try {
      const result = action();
      this.db.exec("RELEASE webhook_candle");
      return result;
    } catch (error) {
      this.db.exec("ROLLBACK TO webhook_candle; RELEASE webhook_candle");
      throw error;
    }
  }
  storeUpdate(m) {
    const {venue,pair,interval,phase,bar,time,sequence} = normalizePineCandleUpdate({...m,source:"webhook"});
    validateFeedMarket(venue,m.tick);
    if (!intervals.includes(interval)) throw Error("Unsupported feed candle interval");
    if (bar.low <= 0 && !this.signedCandleMarkets.has(venue+"/"+pair)) throw Error("Invalid OHLCV candle");
    return this.candleTransaction(() => {
      if (this.hasNewerClose.get(venue,pair,interval,bar.time)) return false;
      const prior = this.savedUpdate.get(venue,pair,interval);
      if (prior && (bar.time < prior.time || time < prior.observedAt ||
          time === prior.observedAt && sequence !== null && prior.sequence !== null &&
          BigInt(sequence) <= BigInt(prior.sequence))) return false;
      if (phase === "first") {
        // A fresh first can recover the chart after a missing close. The
        // abandoned prefix never becomes a historical candle.
        if (prior && bar.time === prior.time) return false;
      } else if (!prior || prior.phase === "close" || prior.time !== bar.time || !coversPineCandle(prior,bar)) {
        return false;
      }
      if (phase === "close") {
        this.store({...bar,type:"candle",venue,pair,interval,time:bar.time*1000,tick:m.tick});
      } else {
        this.saveMarket.run(venue,pair,m.tick ?? null);
      }
      const lastSequence = sequence ?? (prior?.observedAt === time ? prior.sequence : null);
      this.saveUpdate.run(venue,pair,interval,bar.time,bar.open,bar.high,bar.low,bar.close,bar.volume,phase,time,lastSequence);
      return true;
    });
  }
  chartBars(venue, pair, interval, confirmedBars) {
    const latest = this.savedUpdate.get(venue,pair,interval);
    if (!latest || latest.phase === "close") return confirmedBars;
    const {phase,observedAt,sequence,...bar} = latest;
    const now = Date.now(), open = bar.time*1000, last = confirmedBars.at(-1);
    if (now < open || now >= open+interval*60000 || last && last.time > bar.time) return confirmedBars;
    const history = last?.time === bar.time ? confirmedBars.slice(0,-1) : confirmedBars;
    return [...history.slice(-299),{...bar,formingUntil:open+interval*60000}];
  }
  rebuildParents(venue, pair, interval, time) {
    const changed = new Set([interval]);
    for (const [tf, base] of rollups) {
      if (!changed.has(base) && !(tf === 15 && interval === 3)) continue;
      const span = tf * 60, start = Math.floor(time / span) * span;
      const mixed = tf === 15 && this.hasThree.get(venue,pair,start,start+span);
      const update = mixed ? this.rebuildQuarter.run(venue,pair,start,start+span,start+span,tf,start)
        : this.rebuild.run(venue,pair,base,start,start+span,tf,start);
      if (update.changes) changed.add(tf);
    }
  }
  closedRange(venue,pair,start,end) {
    // Whole quarters and larger rollups already reconcile trades and signed
    // candles. On their edges, apply the same 5m/3m/1m overlap precedence
    // to candles wholly inside this range, even if the chart interval differs.
    const result = [], sizes = [1440,240,60,30,15];
    const collect = (from,to,index) => {
      if (from >= to) return;
      if (index === sizes.length) {
        result.push(...this.partialQuarter.all(venue,pair,from,to,to));
        return;
      }
      const interval = sizes[index], span = interval*60;
      const left = Math.ceil(from/span)*span, right = Math.floor(to/span)*span;
      if (left >= right) { collect(from,to,index+1); return; }
      collect(from,left,index+1);
      result.push(...this.prefixRange.all(venue,pair,interval,left,right));
      collect(right,to,index+1);
    };
    collect(start,end,0);
    return result;
  }
  latestClosedBefore(venue,pair,end,maxMinutes) {
    let latest;
    for (const interval of intervals) {
      if (interval > maxMinutes) break;
      const row = this.previousClosed.get(venue,pair,interval,end-interval*60);
      if (row && (!latest || row.time > latest.time)) latest = row;
    }
    return latest?.time;
  }
  read(venue, pair, tf, before, snapshot) {
    const page = this.db.prepare("SELECT time,open,high,low,close,volume,footprint FROM feed_bars WHERE venue=? AND pair=? AND interval=? AND time<? ORDER BY time DESC LIMIT ?");
    const end = Math.min(before || Number.MAX_SAFE_INTEGER, snapshot?.before ?? Number.MAX_SAFE_INTEGER);
    const bars = page.all(venue, pair, tf, end, 300).reverse().map(({footprint,...bar}) =>
      footprint === null ? bar : {...bar,footprint:JSON.parse(footprint)});
    if (snapshot) {
      const start = bars.length === 300 ? bars[0].time : 0;
      snapshot.checks.push(() => this.matches(venue, pair, tf, bars, start, end - 1));
    }
    return bars;
  }
  matches(venue, pair, tf, bars, start = bars[0].time, end = bars.at(-1).time) {
    const rows = this.range.iterate(venue,pair,tf,start,end);
    let i = 0;
    for (const row of rows) {
      const bar = bars[i++];
      if (!bar || bar.time !== row.time || bar.open !== row.open || bar.high !== row.high ||
          bar.low !== row.low || bar.close !== row.close || bar.volume !== row.volume ||
          (row.footprint === null ? bar.footprint !== undefined :
            JSON.stringify(bar.footprint) !== JSON.stringify(JSON.parse(row.footprint)))) return false;
    }
    return i === bars.length;
  }
  mergedCatalog(native) {
    const merged = { ...native };
    for (const [venue, items] of Object.entries(this.catalog)) {
      const existing = new Set(native[venue]?.map((x) => x.pair));
      merged[venue] = [
        ...(native[venue] || []),
        ...items.filter((x) => !existing.has(x.pair)),
      ];
    }
    return merged;
  }
}
