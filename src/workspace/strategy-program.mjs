import { simulateSession } from "./simulated-session.mjs";

export const strategyExample =
  '//@version=6\nstrategy("Moving average cross", initial_capital=10000, commission_type=strategy.commission.percent, commission_value=0.1, slippage=1)\nfast = ta.ema(close, 9)\nslow = ta.ema(close, 21)\nif ta.crossover(fast, slow)\n    strategy.entry("L", strategy.long, qty=1)\nif ta.crossunder(fast, slow)\n    strategy.close("L")';

// This interpreter accepts a bounded command subset. Never evaluate script text as JavaScript.
export function strategyReport(source, bars, tick = 0.01) {
  let line = 1,
    version = null,
    terms = null,
    condition = null,
    inBlock = false,
    minBars = 1;
  const series = new Map(),
    actions = [];
  function error(message) {
    throw Error("Pine line " + line + " · " + message);
  }
  if (
    typeof source !== "string" ||
    source.length > 16000 ||
    source.split("\n").length > 256
  )
    error("Use up to 256 lines and 16,000 characters");
  function numeric(v, label) {
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(v) || !Number.isFinite(+v))
      error("Expected a number for " + label);
    return +v;
  }
  function quoted(v) {
    if (!/^"[^"\n]{1,100}"$/.test(v)) error("Expected a quoted literal ID");
    return v.slice(1, -1);
  }
  function args(text, positional, keys) {
    const result = Object.create(null);
    if (!text.trim()) return result;
    let index = 0,
      named = false;
    const parts = text.match(/(?:[^,"]|"[^"]*")+/g);
    if (!parts || parts.join(",") !== text) error("Invalid arguments");
    for (const part of parts) {
      const arg = part.trim().match(/^(\w+)\s*=\s*(.+)$/);
      if (!arg && named)
        error("Use named arguments after the first named argument");
      const key = arg ? arg[1] : positional[index++];
      named ||= !!arg;
      if (!key || ![...positional, ...keys].includes(key) || key in result)
        error("Unsupported or duplicate argument " + (key || part));
      result[key] = (arg ? arg[2] : part).trim();
    }
    return result;
  }
  const value = (text) => {
    const v = text?.trim();
    if (v === "bar_index") return (i) => i;
    if (v === "strategy.position_size") return (_, size) => size;
    if (["high", "low", "open", "close", "volume"].includes(v))
      return (i) => bars[i]?.[v];
    if (series.has(v)) return (i) => series.get(v)[i];
    if (/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)) return () => Number(v);
    error("Unsupported series or expression " + v);
  };
  function predicate(text) {
    const cross = text.match(
      /^(ta\.)?(crossover|crossunder)\(([^,]+),\s*([^)]+)\)$/,
    );
    if (cross) {
      if (!!cross[1] !== (version !== 4))
        error("Check crossover namespace for this language version");
      if (text.includes("strategy.position_size"))
        error("Use price series for crossing");
      const left = value(cross[3]),
        right = value(cross[4]),
        dir = cross[2] === "crossover" ? 1 : -1;
      minBars = Math.max(minBars, 2);
      return (i) =>
        i > 0 &&
        dir * (left(i - 1) - right(i - 1)) <= 0 &&
        dir * (left(i) - right(i)) > 0;
    }
    const cmp = text.match(/^(.+?)\s*(>=|<=|==|!=|>|<)\s*(.+)$/);
    if (!cmp) error("Expected comparison or crossover");
    const a = value(cmp[1]),
      b = value(cmp[3]);
    return (i, p) => {
      const left = a(i, p),
        right = b(i, p);
      if (!Number.isFinite(left) || !Number.isFinite(right)) return false;
      return {
        "==": left === right,
        "!=": left !== right,
        ">": left > right,
        ">=": left >= right,
        "<": left < right,
        "<=": left <= right,
      }[cmp[2]];
    };
  }
  for (const [n, raw] of source.split(/\r?\n/).entries()) {
    line = n + 1;
    const header = raw.match(/^\s*\/\/@version\s*=\s*([456])\s*$/);
    if (header) {
      if (terms || version) error("Unexpected version declaration");
      version = +header[1];
      continue;
    }
    const text = raw.replace(/\/\/.*$/, "").trim();
    if (!text) continue;
    if (!version) error("Declare Pine version 4, 5 or 6");
    const indented = /^\s/.test(raw);
    if (!indented) {
      if (condition && !inBlock) error("Missing indented order");
      condition = null;
      inBlock = false;
    } else if (!condition) error("Only an if order block may be indented");
    const declaration = text.match(/^strategy\((.*)\)$/);
    if (declaration) {
      if (terms) error("Duplicate strategy");
      const a = args(
        declaration[1],
        ["title"],
        [
          "overlay",
          "initial_capital",
          "commission_type",
          "commission_value",
          "slippage",
          "pyramiding",
          "margin_long",
          "margin_short",
          "process_orders_on_close",
          "default_qty_type",
          "default_qty_value",
        ],
      );
      if (
        a.commission_type &&
        a.commission_type !== "strategy.commission.percent"
      )
        error("Use percentage commission");
      if (
        a.default_qty_type &&
        !["strategy.fixed", "strategy.percent_of_equity"].includes(
          a.default_qty_type,
        )
      )
        error("Unsupported sizing");
      for (const k of ["overlay", "process_orders_on_close"])
        if (a[k] && !["true", "false"].includes(a[k]))
          error("Expected boolean " + k);
      const num = (key, fallback) =>
        a[key] == null ? fallback : numeric(a[key], key);
      terms = {
        title: quoted(a.title),
        capital: num("initial_capital", 10000),
        tick,
        feeBps: num("commission_value", 0) * 100,
        slippageTicks: num("slippage", 0),
        pyramiding: Math.max(1, num("pyramiding", 1)),
        short: true,
        marginLong: num("margin_long", 100),
        marginShort: num("margin_short", 100),
        processClose: a.process_orders_on_close === "true",
        size: num("default_qty_value", 1),
        percent: a.default_qty_type === "strategy.percent_of_equity",
      };
      if (
        !Number.isInteger(terms.slippageTicks) ||
        !Number.isInteger(terms.pyramiding) ||
        terms.pyramiding > 100 ||
        terms.slippageTicks > 10000 ||
        terms.capital <= 0 ||
        terms.feeBps > 500 ||
        terms.size <= 0 ||
        (terms.percent && terms.size > 100) ||
        [terms.marginLong, terms.marginShort].some((v) => v < 1 || v > 100)
      )
        error("Use positive sizing, 1–100% margin and up to 5% fees");
      continue;
    }
    if (!terms) error("Expected strategy declaration");
    const average = text.match(
      /^(\w+)\s*=\s*(ta\.)?(sma|ema)\((open|high|low|close|volume),\s*(\d+)\)$/,
    );
    if (average && !indented) {
      if (!!average[2] !== (version !== 4))
        error("Wrong moving average namespace");
      const length = +average[5];
      if (
        length < 1 ||
        length > 500 ||
        series.size >= 24 ||
        series.has(average[1])
      )
        error("Invalid or duplicate moving average");
      minBars = Math.max(minBars, length + 1);
      let acc = 0;
      series.set(
        average[1],
        bars.map((b, i) => {
          const v = b[average[4]];
          if (!Number.isFinite(v)) error("Missing input " + average[4]);
          if (average[3] === "ema")
            return (acc = i ? acc + (2 * (v - acc)) / (length + 1) : v);
          acc += v - (i >= length ? bars[i - length][average[4]] : 0);
          return i >= length - 1 ? acc / length : NaN;
        }),
      );
      continue;
    }
    if (text.startsWith("if ") && !indented) {
      condition = predicate(text.slice(3));
      continue;
    }
    const call = text.match(
      /^strategy\.(entry|exit|close|close_all|cancel|cancel_all)\((.*)\)$/,
    );
    if (!call) error("Unsupported statement in isolated Tester");
    const kind = call[1],
      entry = kind === "entry",
      exit = kind === "exit";
    const a = args(
      call[2],
      entry
        ? ["id", "direction", "qty"]
        : exit
          ? ["id", "from_entry", "qty"]
          : kind.endsWith("_all")
            ? []
            : ["id"],
      entry
        ? ["limit", "stop"]
        : exit
          ? ["qty_percent", "limit", "stop"]
          : kind === "close"
            ? ["qty", "qty_percent"]
            : [],
    );
    const id = kind.endsWith("_all") ? kind : quoted(a.id);
    const o = { id, kind, line };
    if (entry) {
      if (!["strategy.long", "strategy.short"].includes(a.direction))
        error("Expected strategy.long or strategy.short");
      o.side = a.direction === "strategy.long" ? 1 : -1;
      if (a.limit && a.stop)
        error("Stop-limit entries are available in Paper only");
      if (!a.qty) o[terms.percent ? "percent" : "qty"] = terms.size;
    }
    if (exit) {
      o.from = quoted(a.from_entry);
      if (!a.stop && !a.limit) error("Set exit stop or limit");
    }
    if (a.qty && a.qty_percent) error("Choose only one quantity");
    const expressions = {};
    for (const key of ["qty", "qty_percent", "limit", "stop"])
      if (a[key])
        expressions[key === "qty_percent" ? "percent" : key] = value(a[key]);
    actions.push({ o, condition, expressions });
    inBlock = true;
  }
  if (!terms || !actions.length || (condition && !inBlock))
    error("Missing strategy orders");
  if (bars.length < minBars)
    error("Load " + minBars + " or more confirmed bars");
  const out = simulateSession(bars, terms, [], (i, size) => {
    const orders = [];
    for (const a of actions)
      if (!a.condition || a.condition(i, size)) {
        const o = { ...a.o };
        line = o.line;
        for (const [k, fn] of Object.entries(a.expressions)) {
          const v = fn(i, size);
          if (!(Number.isFinite(v) && v > 0) || (k === "percent" && v > 100))
            error("Invalid " + k + " on bar " + i);
          o[k] = v;
        }
        orders.push(o);
      }
    return orders;
  });
  return { ...out, program: { source, version, title: terms.title } };
}
