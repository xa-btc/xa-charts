import {
  finite,
  positive,
  asOf,
  closed,
  mean,
  median,
  sum,
  clone,
  requireThat as check,
} from "./core.mjs";
import { average, coppock } from "./indicators.mjs";

// S01
export function evaluate(root, row, fields, expectedType = null) {
  let budget = 100;
  function visit(node, depth, expected) {
    check(--budget >= 0 && depth <= 12, "expression limit");
    if (finite(node) || typeof node === "boolean") {
      check(!expected || typeof node === expected, "wrong literal type");
      return node;
    }
    if (typeof node === "string") {
      check(
        !expected || expected === "number",
        "numeric field requires a comparison",
      );
      check(fields.includes(node), "unknown field");
      return Object.hasOwn(row, node) && finite(row[node]) ? row[node] : null;
    }
    check(Array.isArray(node) && node.length === 3, "binary expression");
    const [op, left, right] = node;
    const operandType = op === "and" || op === "or" ? "boolean" : "number";
    const resultType = ["+", "-", "*", "/"].includes(op) ? "number" : "boolean";
    check(!expected || expected === resultType, "wrong operator type");
    const a = visit(left, depth + 1, operandType),
      b = visit(right, depth + 1, operandType);
    if (op === "and" || op === "or") {
      check(
        [a, b].every((x) => x === null || typeof x === "boolean"),
        "boolean required",
      );
      const decisive = op === "or";
      return [a, b].includes(decisive)
        ? decisive
        : [a, b].includes(null)
          ? null
          : !decisive;
    }
    const ops = new Map([
      ["+", () => a + b],
      ["-", () => a - b],
      ["*", () => a * b],
      ["/", () => (b ? a / b : null)],
      [">", () => a > b],
      ["<", () => a < b],
      [">=", () => a >= b],
      ["<=", () => a <= b],
      ["=", () => a === b],
    ]);
    check(
      ops.has(op) && [a, b].every((x) => x === null || finite(x)),
      "numeric operation",
    );
    if (a === null || b === null) return null;
    const result = ops.get(op)();
    return typeof result === "boolean" || finite(result) ? result : null;
  }
  return visit(root, 0, expectedType);
}
// S02
export function technical(bars, now, n) {
  check(bars.length <= 10000 && n <= 500, "study budget");
  const close = closed(bars, now).map((b) => b.close);
  return {
    sma: average(close, n).at(-1) ?? null,
    coppock: coppock(close, n).at(-1) ?? null,
  };
}
// S03
export const align = (frames, now) =>
  Object.fromEntries(Object.entries(frames).map(([k, v]) => [k, asOf(v, now)]));
// S04
export function preset(source, id, lists, fields) {
  evaluate(source.filter, {}, fields, "boolean");
  return { ...clone(source), id, missingList: !lists.includes(source.list) };
}
// S05
export function heat(rows) {
  const total = sum(rows.map((r) => r.turnover).filter(positive));
  return rows.map((r) => ({
    ...r,
    weight:
      r.turnover === 0 ? 0 : positive(r.turnover) ? r.turnover / total : null,
  }));
}
// S06
export function relative(current, history) {
  const base = median(
    history
      .filter(
        (h) =>
          h.slot === current.slot &&
          h.complete &&
          h.day < current.day &&
          finite(h.volume),
      )
      .map((h) => h.volume),
  );
  return positive(base) && finite(current.volume)
    ? current.volume / base
    : null;
}
// S07
export function correlation(a, b) {
  const pairs = [...a]
    .filter(([t, x]) => finite(x) && finite(b.get(t)))
    .map(([t, x]) => [x, b.get(t)]);
  if (pairs.length < 2) return null;
  const center = (i) => {
    const m = mean(pairs.map((p) => p[i]));
    return pairs.map((p) => p[i] - m);
  };
  const x = center(0),
    y = center(1),
    dot = (u, v) => sum(u.map((n, i) => n * v[i]));
  const denominator = Math.sqrt(dot(x, x) * dot(y, y));
  return denominator ? dot(x, y) / denominator : null;
}
// S08
export function breadth(rows) {
  const assets = [...new Map(rows.map((r) => [r.asset, r])).values()];
  const changes = assets.map((r) => r.change).filter(finite);
  const caps = assets.filter((r) => positive(r.supply) && positive(r.usd));
  const total = sum(caps.map((r) => r.supply * r.usd));
  return {
    advances: changes.filter((x) => x > 0).length,
    declines: changes.filter((x) => x < 0).length,
    unchanged: changes.filter((x) => x === 0).length,
    missing: assets.length - changes.length,
    dominance: new Map(caps.map((r) => [r.asset, (r.supply * r.usd) / total])),
    covered: caps.length,
  };
}
