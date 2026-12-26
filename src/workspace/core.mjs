export function requireThat(ok, message) {
  if (!ok) throw new Error(message);
}
export const finite = (x) => Number.isFinite(x);
export const positive = (x) => finite(x) && x > 0;
export const clone = (value) => structuredClone(value);

// Align decimal representations before comparing, rounding or subtracting prices.
// This preserves the supplied digits, not digits already lost by an upstream conversion.
export function decimalUnits(...values) {
  const parts = values.map((v) => {
    requireThat(finite(v), "invalid decimal");
    const [mantissa, e = "0"] = String(v).split("e");
    return {
      digits: BigInt(mantissa.replace(".", "")),
      scale: (mantissa.split(".")[1]?.length ?? 0) - Number(e),
    };
  });
  const precision = Math.max(0, ...parts.map((p) => p.scale));
  return {
    precision,
    units: parts.map((p) => p.digits * 10n ** BigInt(precision - p.scale)),
  };
}
export function percentChange(last, base) {
  if (!positive(base) || !finite(last)) return null;
  const {
    units: [a, b],
  } = decimalUnits(last, base);
  const pct = Number((a - b) * 100n) / Number(b);
  return finite(pct) ? pct : null;
}
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const sum = (xs) => xs.reduce((a, b) => a + b, 0);
export const mean = (xs) => (xs.length ? sum(xs) / xs.length : null);
export function median(xs) {
  const sorted = xs.toSorted((a, b) => a - b),
    mid = Math.floor(xs.length / 2);
  return sorted.length % 2 ? sorted[mid] : mean(sorted.slice(mid - 1, mid + 1));
}
export function unique(rows, key) {
  const ids = rows.map(key);
  requireThat(new Set(ids).size === ids.length, "duplicate key");
  return rows;
}
// Availability may lag the observation. Missing optional publication time means immediate availability.
export function fresh(row, now, ttl) {
  return (
    !!row &&
    finite(now) &&
    finite(ttl) &&
    ttl >= 0 &&
    finite(row.time) &&
    row.time <= now &&
    now - row.time <= ttl &&
    (row.available === undefined ||
      (finite(row.available) && row.available <= now))
  );
}
export function closed(rows, cutoff) {
  const latest = new Map();
  for (const row of rows) {
    if (
      !finite(row.end) ||
      !finite(row.available) ||
      row.end > cutoff ||
      row.available > cutoff
    )
      continue;
    const previous = latest.get(row.end);
    if (!previous || previous.available <= row.available)
      latest.set(row.end, row);
  }
  return [...latest.values()]
    .filter((r) => !r.partial)
    .sort((a, b) => a.end - b.end);
}
export function asOf(rows, cutoff) {
  return closed(rows, cutoff).at(-1) ?? null;
}
export function revision(current, expected, mutate) {
  requireThat(
    Number.isSafeInteger(expected) &&
      expected >= 0 &&
      expected < Number.MAX_SAFE_INTEGER &&
      current.rev === expected,
    "stale revision",
  );
  const next = clone(current);
  mutate(next);
  next.rev++;
  return next;
}
export function moveBefore(order, ids, target = null) {
  const chosen = new Set(ids);
  requireThat(
    chosen.size === ids.length &&
      ids.every((id) => order.includes(id)) &&
      !chosen.has(target),
    "bad selection",
  );
  const result = order.filter((id) => !chosen.has(id));
  const index = target === null ? result.length : result.indexOf(target);
  requireThat(index >= 0, "missing target");
  result.splice(index, 0, ...order.filter((id) => chosen.has(id)));
  return result;
}
