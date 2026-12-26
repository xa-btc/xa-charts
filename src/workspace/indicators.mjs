import { requireThat as check, clone, mean, finite, unique } from "./core.mjs";

// I01
export function runStudy(source, bars, runtimes) {
  const version = source.match(/^\s*\/\/@version\s*=\s*([0-9]+)\s*$/m)?.[1];
  check(
    ["4", "5", "6"].includes(version) &&
      typeof runtimes[version] === "function",
    "unsupported version",
  );
  return runtimes[version]({ source, bars: clone(bars) });
}
// I02
export function evaluateGraph(nodes, bars, compute) {
  const byId = new Map(unique(nodes, (n) => n.id).map((n) => [n.id, n]));
  const results = new Map(),
    path = new Set();
  function visit(id) {
    if (results.has(id)) return results.get(id);
    check(!path.has(id), "cycle");
    path.add(id);
    const node = byId.get(id);
    check(node, "missing study");
    const sources = (node.sources ?? []).map(({ id, plot }) => {
      const points = visit(id).get(plot);
      check(points, "missing plot");
      const lookup = new Map(points.map((p) => [p.time, p.value]));
      return bars.map((b) => lookup.get(b.time) ?? null);
    });
    const output = compute(node, sources, bars);
    results.set(id, output);
    path.delete(id);
    return output;
  }
  for (const node of nodes) visit(node.id);
  return results;
}
// I03
export function bindPane(study, panes) {
  const result = clone(panes);
  if (!result.some((p) => p.id === study.pane))
    result.push({ id: study.pane, weight: 1 });
  return { panes: result, study: clone(study) };
}
// I04
export function instantiate(
  preset,
  catalog,
  makeId = () => crypto.randomUUID(),
) {
  const ids = new Map(unique(preset, (s) => s.id).map((s) => [s.id, makeId()]));
  unique([...ids.values()], (v) => v);
  return clone(preset).map((s) => {
    check(
      catalog.get(s.script) === s.version && s.version != null,
      "missing source version",
    );
    const sources = (s.sources ?? []).map((ref) => {
      check(ids.has(ref.id), "broken source");
      return { ...ref, id: ids.get(ref.id) };
    });
    return { ...s, id: ids.get(s.id), sources };
  });
}
// I05
export function cursorSeries(points) {
  const data = new Map();
  let newest = -Infinity;
  for (const p of points) {
    check(finite(p.time), "point time");
    const value = Object.hasOwn(p, "value") ? p.value : p.close;
    data.set(p.time, finite(value) ? value : null);
    newest = Math.max(newest, p.time);
  }
  return (time) => data.get(time ?? newest) ?? null;
}
// I06
export function legend(studies, pane, time) {
  return studies
    .filter((s) => s.pane === pane && !s.hideStatus)
    .map((s) => ({
      id: s.id,
      title: s.showName === false ? "" : s.name,
      editable: !s.locked,
      values: s.hidden
        ? []
        : s.plots.filter((p) => !p.hidden).map((p) => p.read(time)),
    }));
}
// I07
// Repeated decimal prices can drift by an ulp when averaged. A tiny
// artificial spread changes zero tests and the direction of crossings.
export function constantWindow(values) {
  return values.every(x => x === values[0]);
}
export function average(values, n, weighted = false) {
  check(Number.isInteger(n) && n > 0, "length");
  return values.map((_, i) => {
    if (i + 1 < n) return null;
    const group = values.slice(i - n + 1, i + 1);
    if (!group.every(finite)) return null;
    if (constantWindow(group)) return group[0];
    return weighted
      ? group.reduce((s, v, j) => s + v * (j + 1), 0) / ((n * (n + 1)) / 2)
      : mean(group);
  });
}
export function coppock(close, n = 10, {longROC=14,shortROC=11} = {}) {
  check([longROC,shortROC].every(k=>Number.isInteger(k)&&k>=1&&k<=500),"Invalid Coppock ROC period");
  const roc = (i, k) => 100 * (close[i] / close[i - k] - 1);
  return average(
    close.map((v, i) =>
      i >= Math.max(longROC,shortROC) &&
      [v, close[i - shortROC], close[i - longROC]].every((x) => finite(x) && x > 0)
        ? roc(i, shortROC) + roc(i, longROC)
        : null,
    ),
    n,
    true,
  );
}
export function compareSeries(actual, expected, abs = 1e-8, rel = 1e-6) {
  check(actual.length === expected.length, "series length");
  return expected.flatMap((e, i) => {
    const a = actual[i],
      ok =
        e == null
          ? a == null
          : finite(a) && Math.abs(a - e) <= abs + rel * Math.abs(e);
    return ok ? [] : [{ index: i, expected: e, actual: a }];
  });
}
// I08
export function backtest(bars, decide, fill) {
  const trades = [],
    history = [];
  let intent = null;
  for (const bar of bars) {
    if (intent) trades.push(fill(clone(intent), bar.open, bar.time));
    history.push(bar);
    intent = decide(clone(history));
  }
  return { trades, pending: intent };
}
// I09
export function completion(source, offset, symbols, version) {
  const prefix = source.slice(0, offset).match(/[\w.]+$/)?.[0] ?? "";
  return symbols
    .filter((s) => s.versions.includes(version) && s.name.startsWith(prefix))
    .map((s) => ({ from: offset - prefix.length, to: offset, text: s.name }));
}
export function diagnostic(text, offset, sourceMap) {
  const pos = sourceMap[offset];
  check(
    Number.isInteger(pos) && pos >= 0 && pos <= text.length,
    "missing source map",
  );
  const lines = text.slice(0, pos).split("\n");
  return { line: lines.length, column: lines.at(-1).length + 1 };
}
// I10
export function scene(snapshot, events, limit = 500) {
  const items = clone(snapshot);
  for (const e of events) {
    const key = JSON.stringify([e.instance, e.id]);
    if (e.remove) items.delete(key);
    else items.set(key, { ...items.get(key), ...clone(e) });
    check(items.size <= limit, "primitive limit");
  }
  return items;
}
