import { requireThat as check, positive, unique } from "./core.mjs";

function prints(rows) {
  const seen = new Set();
  return rows
    .toSorted((a, b) => a.time - b.time || a.seq - b.seq)
    .filter((t) => {
      check(
        t.id != null &&
          Number.isFinite(t.time) &&
          Number.isSafeInteger(t.seq) &&
          positive(t.price) &&
          positive(t.size),
        "invalid print",
      );
      if (seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });
}
// M01
export function tickBars(rows, n, offset=0) {
  check(Number.isInteger(n) && n > 0, "bar length");
  const bars = [];
  check(Number.isSafeInteger(offset)&&offset>=0,"Bad bar offset");
  let index=offset;
  for (const t of prints(rows)) {
    // The first visible group may have lost its head to ring retention.
    if (!bars.length || index%n===0)
      bars.push({
        id: t.originId??t.id,
        ordinal: Math.floor(index/n)+1,
        clipped: index%n!==0,
        time: t.time,
        open: t.price,
        high: t.price,
        low: t.price,
        volume: 0,
        count: 0,
      });
    const b = bars.at(-1);
    b.high = Math.max(b.high, t.price);
    b.low = Math.min(b.low, t.price);
    b.close = t.price;
    b.volume += t.size;
    b.closed = ++b.count === n && !b.clipped;
    index++;
  }
  return bars;
}
// M02
export function depth(previous, event) {
  check(Number.isSafeInteger(event.seq), "invalid sequence");
  if (event.snapshot && previous?.seq > event.seq) return previous;
  if (!event.snapshot) {
    if (previous?.stale || !previous) return { stale: true };
    if (event.seq <= previous.seq) return previous;
    if (event.seq !== previous.seq + 1) return { stale: true, seq: event.seq };
  }
  const book = event.snapshot
    ? { bid: new Map(), ask: new Map() }
    : structuredClone(previous);
  for (const [side, p, q] of event.levels) {
    check(
      ["bid", "ask"].includes(side) && positive(p) && (positive(q) || q === 0),
      "level",
    );
    if (q) book[side].set(p, q);
    else book[side].delete(p);
  }
  let bestBid = -Infinity,
    bestAsk = Infinity;
  for (const p of book.bid.keys()) bestBid = Math.max(bestBid, p);
  for (const p of book.ask.keys()) bestAsk = Math.min(bestAsk, p);
  if (bestBid >= bestAsk) return { stale: true, seq: event.seq };
  return { ...book, seq: event.seq, stale: false };
}
// M03
export function tape(rows, limit, cursor = -1) {
  check(Number.isInteger(limit) && limit > 0, "limit");
  const fresh = prints(rows).filter((t) => t.seq > cursor);
  return {
    rows: fresh.slice(-limit),
    skipped: Math.max(0, fresh.length - limit),
    cursor: fresh.reduce((n, t) => Math.max(n, t.seq), cursor),
  };
}
// M04
export function footprint(rows) {
  const levels = new Map();
  for (const t of prints(rows)) {
    const v = levels.get(t.price) ?? { buy: 0, sell: 0, unknown: 0 };
    v[["buy", "sell"].includes(t.aggressor) ? t.aggressor : "unknown"] +=
      t.size;
    levels.set(t.price, v);
  }
  return Array.from(levels, ([price, v]) => ({
    price,
    ...v,
    total: v.buy + v.sell + v.unknown,
    delta: v.buy - v.sell,
  }));
}
// M05
export function profile(rows, width, from, to) {
  check(Number.isSafeInteger(width) && width > 0, "bin ticks");
  const bins = new Map();
  for (const t of prints(rows)) {
    if (t.time < from || t.time >= to) continue;
    check(Number.isSafeInteger(t.ticks), "integer ticks");
    const lo = Math.floor(t.ticks / width) * width;
    bins.set(lo, (bins.get(lo) ?? 0) + t.size);
  }
  return bins;
}
// M06
export function contract({
  contracts,
  multiplier,
  inverse,
  mark,
  rate,
  hours,
}) {
  check(
    positive(multiplier) && positive(contracts) && (inverse || positive(mark)),
    "contract",
  );
  return {
    usd: contracts * multiplier * (inverse ? 1 : mark),
    dailyRate:
      positive(hours) && Number.isFinite(rate) ? (24 * rate) / hours : null,
  };
}
// M07
export function releases(rows, now) {
  const byId = new Map();
  for (const r of rows.toSorted((a, b) => a.available - b.available)) {
    if (r.available <= now)
      byId.set(r.id, { ...r, actual: r.time <= now ? r.actual : null });
  }
  return [...byId.values()].filter((r) => !r.cancelled);
}
// M08
export function sessionBars(rows, sessions, splits, cutoff) {
  return rows
    .filter(
      (b) =>
        b.end <= cutoff &&
        !b.partial &&
        (b.available === undefined ||
          (Number.isFinite(b.available) && b.available <= cutoff)) &&
        sessions.some((s) => b.time >= s.open && b.end <= s.close),
    )
    .map((b) => {
      const ratio = splits
        .filter(
          (s) => s.time >= b.end && s.time <= cutoff && s.available <= cutoff,
        )
        .reduce((r, s) => r * s.ratio, 1);
      check(positive(ratio), "split");
      const out = { ...b, volume: b.volume * ratio };
      for (const k of ["open", "high", "low", "close"]) out[k] /= ratio;
      return out;
    });
}
// M09
export function catalog(adapters, feature) {
  return unique(adapters, (a) => a.venue).flatMap((a) =>
    a.online && a.features.includes(feature)
      ? unique(a.markets, (m) => m.id)
          .filter((m) => positive(m.tick))
          .map((m) => ({ ...m, venue: a.venue }))
      : [],
  );
}
