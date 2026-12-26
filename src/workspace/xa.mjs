import {
  positive,
  finite,
  fresh,
  median,
  unique,
  decimalUnits,
  percentChange,
  requireThat as check,
} from "./core.mjs";
import { contract } from "./markets.mjs";

const identified = (q) => !!q?.venue && !!q.asset;
// X01
export function deviation(candidate, quotes, now, ttl) {
  if (
    !identified(candidate) ||
    !fresh(candidate, now, ttl) ||
    !positive(candidate.usd)
  )
    return null;
  const peers = new Map();
  for (const q of quotes.toSorted((a, b) => a.time - b.time)) {
    if (
      identified(q) &&
      q.asset === candidate.asset &&
      q.venue !== candidate.venue &&
      fresh(q, now, ttl)
    ) {
      if (positive(q.usd)) peers.set(q.venue, q.usd);
      else peers.delete(q.venue);
    }
  }
  if (peers.size < 2) return null;
  const basis = median([...peers.values()]);
  return {
    basis,
    peers: [...peers.keys()],
    percent: percentChange(candidate.usd, basis),
  };
}
export function spread(buy, sell, transferPerUnit, now, ttl) {
  if (
    ![buy, sell].every(
      (q) =>
        identified(q) &&
        fresh(q, now, ttl) &&
        finite(q.fee) &&
        q.fee >= 0 &&
        q.fee < 1,
    ) ||
    buy.venue === sell.venue ||
    buy.asset !== sell.asset ||
    !positive(buy.ask) ||
    !positive(sell.bid) ||
    !finite(transferPerUnit) ||
    transferPerUnit < 0
  )
    return null;
  return sell.bid * (1 - sell.fee) - buy.ask * (1 + buy.fee) - transferPerUnit;
}
// X02
export function volumes(rows, venues, start, end) {
  const parts = new Map(new Set(venues).values().map((v) => [v, null]));
  const seen = new Set(),
    incomplete = new Set();
  for (const t of rows) {
    const key = JSON.stringify([t.venue, t.id]);
    if (!parts.has(t.venue) || t.time < start || t.time >= end || seen.has(key))
      continue;
    const factor =
      t.unit === "base" ? t.priceUsd : t.unit === "quote" ? t.quoteUsd : null;
    if (
      t.id == null ||
      !finite(t.time) ||
      !finite(t.amount) ||
      t.amount < 0 ||
      !positive(factor) ||
      !finite(t.amount * factor)
    ) {
      incomplete.add(t.venue);
      continue;
    }
    const usd = t.amount * factor;
    seen.add(key);
    parts.set(t.venue, (parts.get(t.venue) ?? 0) + usd);
  }
  const amounts = [...parts.values()].filter(finite);
  return {
    parts,
    incomplete: [...incomplete],
    total: amounts.length ? amounts.reduce((a, b) => a + b) : null,
    missing: [...parts.keys()].filter((k) => parts.get(k) == null),
  };
}
// X03
export function premium(chart, other, now, ttl) {
  if (
    !identified(chart) ||
    !identified(other) ||
    chart.asset !== other.asset ||
    ![chart, other].every((q) => fresh(q, now, ttl) && positive(q.usd))
  )
    return null;
  const {
    units: [otherPrice, chartPrice],
    precision,
  } = decimalUnits(other.usd, chart.usd);
  const dollars = Number(String(otherPrice - chartPrice) + "e-" + precision);
  return {
    venue: other.venue,
    dollars,
    percent: percentChange(other.usd, chart.usd),
  };
}
// X04
export function ppt(price, tiers) {
  if (!positive(price)||!Array.isArray(tiers)||tiers.length>256||
      !tiers.every(t=>finite(t?.from)&&t.from>=0&&positive(t.tick))||
      new Set(tiers.map(t=>t.from)).size!==tiers.length)return null;
  // Tiers start at an inclusive legal tick. Work in scaled integers before division.
  const ordered = unique(tiers, (t) => t.from).toSorted(
    (a, b) => a.from - b.from,
  );
  const index = ordered.findLastIndex((t) => price >= t.from);
  const tier = ordered[index],
    next = ordered[index + 1];
  if (
    !positive(tier?.tick) ||
    !ordered.every((t) => finite(t.from) && t.from >= 0)
  )
    return null;
  const inputs = [price, tier.from, tier.tick, ...(next ? [next.from] : [])];
  const {
    units: [last, start, step, bound],
  } = decimalUnits(...inputs);
  const nextTick = start + ((last - start) / step + 1n) * step;
  const delta =
    (bound !== undefined && bound < nextTick ? bound : nextTick) - last;
  return (100 * Number(delta)) / Number(last);
}
// X05
export function movement(state, rule, q) {
  if (
    rule.paused ||
    !identified(q) ||
    rule.exclude?.includes(q.venue + "/" + q.asset)
  )
    return null;
  check(
    [1, -1].includes(rule.direction) &&
      positive(rule.threshold) &&
      finite(rule.cooldown) &&
      rule.cooldown >= 0,
    "movement rule",
  );
  const key = JSON.stringify([
    rule.id,
    rule.rev ?? 0,
    q.venue,
    q.market ?? q.asset,
    rule.interval ?? null,
  ]);
  const last = state.get(key);
  if (
    !positive(q.usd) ||
    !positive(q.base) ||
    !finite(q.time) ||
    q.time <= last?.time
  )
    return null;
  const pct = percentChange(q.usd, q.base);
  if (pct === null) return null;
  const {
    units: [lastPrice, basePrice],
  } = decimalUnits(q.usd, q.base);
  const {
    units: [threshold, hundred],
  } = decimalUnits(rule.threshold, 100);
  const hit =
    BigInt(rule.direction) * (lastPrice - basePrice) * hundred >=
    threshold * basePrice;
  const fire = hit && !last?.hit && q.time >= (last?.until ?? 0);
  state.set(key, {
    time: q.time,
    hit,
    until: fire ? q.time + rule.cooldown : last?.until,
  });
  return fire ? { key, pct, time: q.time } : null;
}
// X06
export function motif(master, level, direction, duration = 360) {
  const preset = new Map([
    [1, [10, 1]],
    [5, [20, 3]],
    [10, [75, 5]],
    [25, [100, 8]],
  ]).get(level);
  check(
    preset &&
      [1, -1].includes(direction) &&
      positive(duration) &&
      finite(master) &&
      master >= 0 &&
      master <= 100,
    "sound",
  );
  const [volume, n] = preset;
  return Array.from({ length: n }, (_, i) => ({
    offset: i * 360,
    duration,
    gain: (master * volume) / 10000,
    tone: direction > 0 ? "up" : "down",
  }));
}
// X07
export function liquidations(events) {
  const byId = new Map();
  for (const t of events) {
    check(
      ["buy", "sell"].includes(t.side) &&
        ["order", "position"].includes(t.convention),
      "side",
    );
    const key = JSON.stringify([t.venue, t.id]);
    if (!byId.has(key))
      byId.set(key, {
        ...t,
        long: (t.side === "buy") === (t.convention === "position"),
        usd: contract(t).usd,
      });
  }
  return [...byId.values()];
}
// X08
export function convert(amount, currency, quotes, now, ttl) {
  if (!finite(amount)) return null;
  if (currency === "USD") return amount;
  for (const q of quotes.toSorted((a, b) => b.time - a.time)) {
    if (!fresh(q, now, ttl) || !positive(q.rate)) continue;
    if (q.base === currency && q.quote === "USD") return amount * q.rate;
    if (q.base === "USD" && q.quote === currency) return amount / q.rate;
  }
  return null;
}
// X09
export function signal(message, now, ttl, seen) {
  const { version, id, time, venue, symbol, interval, value, type } = message;
  check(
    version === 1 &&
      type === "signal" &&
      fresh(message, now, ttl) &&
      [venue, symbol, id].every((x) => typeof x === "string" && x.length > 0) &&
      positive(interval) &&
      finite(value),
    "invalid signal",
  );
  if (seen.has(id)) return null;
  seen.add(id);
  return { version, id, time, venue, symbol, interval, value, type };
}
