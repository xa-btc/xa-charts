import { finite, requireThat as check } from "./core.mjs";
import { study, fields, kinds, layers, candleValue, validateAlertSource } from "./studies.js";
import {isBooker,bookerOptions} from "./booker.mjs";
import {parameters,parameterLabel,divergenceHistory,alertHistoryMinimum} from "./native-studies.mjs";

export const comparisons = [
  ">",
  ">=",
  "<",
  "<=",
  "=",
  "cross up",
  "cross down",
  "cross either",
];
const groups = ["and", "or"];
const ohlc = new Set(fields);
// Units describe the numbers emitted by each plot. For example, %B is
// a fraction while Bollinger width is scaled by 100.
const studyUnits = new Map();
for (const [unit, names] of Object.entries({
  source: [
    "EMA", "SMA", "WMA", "VWAP", "VWAP upper", "VWAP lower", "RMA", "DEMA", "TEMA", "HMA", "ALMA",
    "LSMA", "VWMA", "Median", "Momentum", "MACD", "MACD signal", "MACD histogram",
    "Bollinger upper", "Bollinger lower", "DPO", "Envelope upper", "Envelope lower",
    "KAMA", "McGinley dynamic", "Linear regression", "Linear regression upper",
    "Linear regression lower", "TWAP UTC", "VWAP weekly UTC", "Zigzag reversal level",
  ],
  percent: [
    "Rob Booker ADX Breakout",
    "RSI", "ROC", "Stochastic %K", "Stochastic %D", "Coppock", "Williams %R", "CMO", "PPO", "PVO", "PPO signal", "PPO histogram", "PVO signal", "PVO histogram",
    "TRIX", "Bollinger width", "Aroon up", "Aroon down", "Aroon oscillator",
    "DMI +DI", "DMI −DI", "ADX", "Money flow index", "Choppiness index",
    "Ulcer index", "Ultimate oscillator", "True strength index", "True strength index signal", "Stochastic momentum index", "Stochastic momentum index signal",
    "RCI", "Historical volatility", "Stochastic RSI %K", "Stochastic RSI %D", "BBTrend",
    "KST", "KST signal", "Relative volatility index", "Price momentum oscillator", "Price momentum oscillator signal",
    "Connors RSI", "Performance %", "RCI ribbon mean", "Special K", "Lunar illumination %",
  ],
  ratio: [
    "Relative volume", "Balance of power", "Bollinger %B", "Chaikin money flow",
    "Vortex +VI", "Vortex −VI", "Trend strength index", "Relative vigor index", "Relative vigor index signal",
    "SMI ergodic", "SMI ergodic signal", "SMI ergodic oscillator",
    "Relative volume at UTC time", "Advance/decline bars", "Price volume correlation",
  ],
  volume: [
    "Volume", "OBV", "PVT", "ADL", "Chaikin oscillator", "Net volume", "Up volume",
    "Down volume", "Rolling 24h volume", "Klinger oscillator", "Klinger signal",
  ],
  signal: ["Supertrend direction", "SMA cross", "Price SMA cross", "EMA cross", "RSI divergence", "Rob Booker Reversal","Rob Booker Knoxville Divergence"],
  mixed: ["Keltner upper", "Keltner lower", "Bull bear power"],
  score: ["MA ribbon score"],
  "basis points": ["TRIX log (bp)"],
  degrees: ["Chop zone angle"],
  index: ["Positive volume index", "Negative volume index"],
  fisher: ["Fisher transform", "Fisher trigger"],
  cci: ["CCI"],
  mass: ["Mass index"],
  ease: ["Ease of movement"],
})) {
  for (const name of names) studyUnits.set(name, unit);
}
function studyUnit(o) {
  // layers() already checked source identities, cycles and depth.
  const chain = new Map(o.chain?.map(s => [s.id, s]));
  function resolve(s) {
    const unit = studyUnits.get(s.kind) ?? "price";
    if (unit !== "source" && unit !== "mixed" && s.kind !== "Force index") return unit;
    const input = chain.has(s.source) ? resolve(chain.get(s.source))
      : s.source === "volume" ? "volume" : "price";
    // Bands and power combine the selected source with a chart-price term.
    if (unit === "mixed" && input !== "price") return input + " with price";
    return s.kind === "Force index" ? input + " × volume" : input;
  }
  return resolve(o.chain?.at(-1) ?? {kind: o.kind});
}
// Only persisted rules may retain comparisons accepted before units were tracked.
function legacyUnit(o, unit) {
  if (o.type !== "study") return unit;
  if (["RSI", "ROC", "Stochastic %K", "Coppock"].includes(o.kind)) return "percent";
  return o.kind === "Relative volume" ? "ratio" : "price";
}
function validateOperand(o, inputs, saved) {
  check(
    o && typeof o === "object" && !Array.isArray(o),
    "Choose a series or number",
  );
  if (o.type === "number") {
    check(finite(o.value), "Enter a finite number");
    return "literal";
  }
  check(
    typeof o.market === "string" &&
      /^[^*/\p{Cc}]{1,128}\/[A-Za-z0-9._:-]{1,60}$/u.test(o.market),
    "Choose a concrete exchange and pair",
  );
  check(
    Number.isSafeInteger(o.interval) && o.interval >= 1 && o.interval <= 525600,
    "Select a valid interval",
  );
  check(
    o.maxAge == null ||
      (Number.isInteger(o.maxAge) &&
        o.maxAge >= 1 &&
        o.maxAge <= o.interval * 60),
    "Freshness cannot exceed one interval",
  );
  inputs.add(o);
  if (o.type === "field") {
    check(ohlc.has(o.field), "Unknown candle field");
    return o.field === "volume" ? "volume" : "price";
  }
  if (o.type === "study") {
    check(
      kinds.includes(o.kind) && Number.isInteger(o.n) && o.n > 0 && o.n <= 500,
      "Invalid study",
    );
    if (!saved) validateAlertSource(o);
    if (o.chain != null) {
      check(o.params===undefined,"Use the frozen chart settings");
      check(
        Array.isArray(o.chain) &&
          o.chain.length > 0 &&
          o.chain.at(-1)?.id === o.id &&
          o.chain.at(-1).kind === o.kind &&
          o.chain.at(-1).n === o.n,
        "Selected study changed",
      );
      layers(o.chain, []);
    }else{
      parameters(o.kind,o.n,o.params);
      if(isBooker(o.kind))bookerOptions(o.kind,o.n);
    }
    return studyUnit(o);
  }
  check(
    o.type === "pine" &&
      typeof o.script === "string" &&
      o.script.length > 0 &&
      o.script.length <= 512 &&
      typeof o.hash === "string" &&
      /^[a-f0-9]{64}$/.test(o.hash) &&
      o.inputs &&
      typeof o.inputs === "object" &&
      !Array.isArray(o.inputs) &&
      typeof o.series?.title === "string" &&
      Number.isInteger(o.series.index) &&
      o.series.index >= 0 &&
      o.series.index < 2048 &&
      (o.series.component == null ||
        ["open", "high", "low", "close"].includes(o.series.component)),
    "Inspect and select a numeric Pine plot first",
  );
  return "plot";
}
export function validateConditions(recipe, { saved = false } = {}) {
  check(
    recipe?.version === 1 && recipe.policy === "confirmed",
    "Choose version 1 confirmed bars",
  );
  const visited = new Set(),
    inputs = new Set();
  function visit(node, depth) {
    check(
      node &&
        typeof node === "object" &&
        !Array.isArray(node) &&
        !visited.has(node) &&
        depth <= 6 &&
        visited.size < 32,
      "Cyclic or oversized condition tree",
    );
    visited.add(node);
    if (groups.includes(node.op)) {
      check(
        Array.isArray(node.children) &&
          node.children.length > 0 &&
          node.children.length <= 12,
        "Use 1–12 children per group",
      );
      for (const child of node.children) visit(child, depth + 1);
    } else {
      check(
        comparisons.includes(node.op) && !node.children,
        "Unsupported comparison",
      );
      const a = validateOperand(node.left, inputs, saved),
        b = validateOperand(node.right, inputs, saved);
      check(
        a !== "literal" &&
          (a === b || b === "literal" || a === "plot" || b === "plot" ||
           (saved && legacyUnit(node.left, a) === legacyUnit(node.right, b))),
        "Choose compatible series · " + a + " versus " + b,
      );
    }
  }
  visit(recipe.root, 0);
  check(
    inputs.size <= 32 &&
      new Set([...inputs].map((o) => o.market + "/" + o.interval)).size <= 12,
    "Use up to 32 series on 12 market intervals",
  );
  check(
    [...inputs].filter((o) => o.type === "pine").length <= 4,
    "Up to four Pine series per rule",
  );
  check(JSON.stringify(recipe).length <= 64000, "Condition tree too large");
  return [...inputs];
}
function describeStudyInput(operand) {
  const chain=operand.chain;
  if(!chain?.length)return parameterLabel(operand);
  // Follow the selected series only. A frozen chart may include unrelated lines.
  const sources=new Map(chain.map(item=>[item.id,item]));
  let item=chain.at(-1);
  const labels=[parameterLabel(item)];
  sources.delete(item.id);
  while(sources.has(item.source)){
    item=sources.get(item.source);
    sources.delete(item.id);
    labels.push(parameterLabel(item));
  }
  if(labels.length>1&&item.source&&item.source!=="close")labels.push(item.source);
  return labels.join(" of ");
}
export function describeConditions(recipe) {
  const label = (o) =>
    o.type === "number"
      ? String(o.value)
      : o.market +
        " " +
        o.interval +
        "m " +
        (o.type === "field"
          ? o.field
          : o.type === "pine"
            ? o.series.title
            : describeStudyInput(o));
  const show = (n) =>
    groups.includes(n.op)
      ? "(" + n.children.map(show).join(" " + n.op.toUpperCase() + " ") + ")"
      : label(n.left) + " " + n.op + " " + label(n.right);
  return show(recipe.root);
}
export function truth(op, values) {
  check(groups.includes(op), "Unknown group");
  const decisive = op === "or";
  return values.includes(decisive)
    ? decisive
    : values.includes(null)
      ? null
      : !decisive;
}
const seriesKey = (o) => o.market + "/" + o.interval;
export const endOf = (bar, o) => bar.closeTime ?? (bar.time + o.interval * 60) * 1000;
export function closedSamples(raw, operand, cutoff) {
  const byClose = new Map();
  for (const b of raw) {
    const end = endOf(b, operand);
    if (
      !b.partial &&
      finite(end) &&
      end > b.time * 1000 &&
      end <= cutoff &&
      (b.available ?? b.availableAt ?? end) <= cutoff
    )
      byClose.set(end, b);
  }
  return [...byClose.values()].sort((a, b) => a.time - b.time).slice(-10000);
}
export async function conditionHistory(recipe, { cutoff, load, loadOlder, plot, saved = false }) {
  const inputs = validateConditions(recipe, { saved }),
    pages = new Map(),
    errors = new Map(),
    streams = [],
    times = new Set();
  const crossings=new Set();
  function mark(node){
    if(node.children)node.children.forEach(mark);
    else if(node.op.startsWith("cross")){
      crossings.add(node.left);
      crossings.add(node.right);
    }
  }
  mark(recipe.root);
  for (const o of inputs) {
    const key = seriesKey(o);
    if (!pages.has(key))
      pages.set(
        key,
        Promise.resolve()
          .then(() => load(o))
          .then((raw) => closedSamples(raw, o, cutoff))
          .catch((e) => {
            errors.set(key, e.message);
            return [];
          }),
      );
    let bars = await pages.get(key);
    let values = [];
    try {
      if (o.type === "field") values = bars.map((b) => candleValue(b,o.field));
      else if (o.type === "study") {
        const required=alertHistoryMinimum(o);
        if(required && loadOlder){
          const need=required+Number(crossings.has(o));
          // Keep the shared current page unchanged for other studies and Pine.
          for(let page=0;page<8 && bars.length && bars.length<need;page++){
            const before=bars[0].time;
            if(!Number.isSafeInteger(before)||before<=0)break;
            const raw=await loadOlder(o,before);
            const older=closedSamples(raw,o,cutoff).filter(b=>b.time<before);
            if(!older.length)break;
            bars=closedSamples([...older,...bars],o,cutoff);
            if(bars[0].time>=before)break;
          }
          if(bars.length<need&&!errors.has(key))
            errors.set(key,o.kind+" needs at least "+need+" confirmed candles ("+bars.length+" available)");
        }
        const lines=o.chain?layers(o.chain,bars,{},null,{seconds:o.interval*60}):null;
        values=lines?lines.at(-1).values:study(o.kind,bars,o.n,"close",{seconds:o.interval*60,params:o.params});
        // Count usable source bars after linked-study warm-up or a data gap.
        // Zero is a valid plot value even before two pivots could exist.
        for(const line of lines??[o]){
          if(line.kind!=="RSI divergence"||!bars.length||errors.has(key))continue;
          const required=divergenceHistory(line.n,line.params);
          const parent=lines?.find(row=>row.id===line.source);
          let count=0;
          for(let i=bars.length-1;i>=0&&count<required;i--){
            const value=parent?parent.values[i]:candleValue(bars[i],line.source??"close");
            if(!finite(value))break;
            count++;
          }
          if(count<required)errors.set(key,"RSI divergence needs at least "+required+
            " consecutive source bars for two pivots ("+count+" available)");
        }
      }
      else if (bars.length) {
        const points = await plot(o, bars);
        values = bars.map((b) => points.get(b.time * 1000));
      }
    } catch (e) {
      if (e.review) throw e;
      errors.set(key, e.message);
    }
    let watermark = 0;
    const samples = bars
      .map((b, i) => {
        const end = endOf(b, o),
          available = Math.max(
            end,
            b.available ?? b.availableAt ?? end,
            o.type === "field" ? 0 : watermark,
          );
        watermark = available;
        if (finite(available) && available <= cutoff) times.add(available);
        return { end, available, value: finite(values[i]) ? values[i] : null };
      })
      .sort((a, b) => a.available - b.available || a.end - b.end);
    streams.push({ o, samples });
    if (!samples.length && !errors.has(key))
      errors.set(key, "No confirmed bars");
  }
  check(times.size <= 30000, "Too many evaluation times");
  return {
    recipe,
    streams,
    times: [...times].sort((a, b) => a - b),
    errors: Object.fromEntries(errors),
  };
}

// Sweep a union of confirmed close times. An unconfirmed larger interval cannot enter a smaller interval's decision.
export function evaluateHistory(
  history,
  {
    from = -Infinity,
    until = Infinity,
    last = {},
    cooldown = 0,
    once = false,
  } = {},
) {
  const { recipe, times, streams } = history;
  const cursors = streams.map(() => ({ index: 0, current: null })),
    indices = new Map(streams.map(({ o }, i) => [o, i]));
  let prev = last,
    stopped = false;
  const output = [];
  const before = times.findLastIndex((t) => t < from);
  for (const time of times) {
    if (time > until || stopped) break;
    if ((time < from && time !== times[before]) || time <= prev.time) continue;
    const samples = streams.map(({ o, samples }, i) => {
      const c = cursors[i];
      while (c.index < samples.length && samples[c.index].available <= time) {
        const next = samples[c.index++];
        if (!c.current || next.end >= c.current.end) c.current = next;
      }
      const s = c.current;
      if (!s || time - s.end >= (o.maxAge ?? o.interval * 60) * 1000)
        return null;
      return { end: s.end, value: s.value, age: time - s.end };
    });
    const facts = [],
      results = new Map();
    const value = (arg, frame) =>
      arg.type === "number"
        ? arg.value
        : (frame?.[indices.get(arg)]?.value ?? null);
    const continuous = (arg) => {
      if (arg.type === "number") return true;
      const index = indices.get(arg),
        a = prev.samples?.[index],
        b = samples[index];
      return (
        !!a &&
        !!b &&
        a.value != null &&
        b.value != null &&
        (b.end === a.end || b.end - a.end === arg.interval * 60000)
      );
    };
    function visit(n) {
      if (n.children) return truth(n.op, n.children.map(visit));
      const a = value(n.left, samples),
        b = value(n.right, samples),
        pa = value(n.left, prev.samples),
        pb = value(n.right, prev.samples);
      const comparison = n.op;
      let hit = null;
      if (a != null && b != null) {
        if (comparison.startsWith("cross")) {
          if (continuous(n.left) && continuous(n.right)) {
            const up = pa <= pb && a > b,
              down = pa >= pb && a < b;
            hit =
              comparison === "cross up"
                ? up
                : comparison === "cross down"
                  ? down
                  : up || down;
          }
        } else
          hit =
            comparison === ">"
              ? a > b
              : comparison === ">="
                ? a >= b
                : comparison === "<"
                  ? a < b
                  : comparison === "<="
                    ? a <= b
                    : a === b;
      }
      results.set(n, hit);
      facts.push({ comparison, a, b, pa, pb, hit });
      return hit;
    }
    const hit = visit(recipe.root);
    // A verified crossing is itself an edge even when the prior close was the first sample.
    const withoutPulses = (node) =>
      node.children
        ? truth(node.op, node.children.map(withoutPulses))
        : node.op.startsWith("cross")
          ? false
          : results.get(node);
    const steady = withoutPulses(recipe.root);
    const pulse = facts.some((r) => r.hit && r.comparison.startsWith("cross"));
    const edge =
      hit === true &&
      (prev.hit === false ||
        (pulse && (prev.hit == null || prev.steady === false)));
    const reason =
      time < from
        ? "Baseline"
        : hit === null
          ? "Unresolved"
          : !edge
            ? "No transition"
            : time < (prev.until ?? 0)
              ? "Cooldown"
              : "Triggered";
    const fire = reason === "Triggered";
    const state = {
      time,
      hit,
      steady,
      samples,
      until: fire ? time + cooldown * 1000 : (prev.until ?? 0),
    };
    output.push({ state, facts, reason, fire });
    prev = state;
    if (fire && once) stopped = true;
  }
  return output;
}
