import {
  requireThat as check,
  positive,
  finite,
  sum,
  clone,
  moveBefore,
  clamp,
  decimalUnits,
  unique,
} from "./core.mjs";

// C01
export function transform(mode, value, base) {
  check(finite(value), "missing price");
  if (mode === "linear") return value;
  if (mode === "log") {
    check(value > 0, "log needs positive data");
    return Math.log(value);
  }
  check(positive(base), "invalid baseline");
  if (mode === "percent") return (100 * (value - base)) / base;
  if (mode === "indexed") return (100 * value) / base;
  throw Error("unknown scale");
}
// C02
export function arrange(panes, id, before, height, minimum = 60) {
  unique(panes, (p) => p.id);
  check(
    panes.length &&
      panes.every((p) => positive(p.weight)) &&
      height >= panes.length * minimum,
    "insufficient space",
  );
  const order = moveBefore(
    panes.map((p) => p.id),
    [id],
    before,
  );
  check(order[0] === "price", "price pane stays first");
  const available = height - panes.length * minimum,
    total = sum(panes.map((p) => p.weight));
  let weight = 0,
    last = 0;
  return order.map((key) => {
    const pane = panes.find((p) => p.id === key);
    weight += pane.weight;
    const end = Math.round((available * weight) / total),
      pixels = minimum + end - last;
    last = end;
    return { ...pane, pixels };
  });
}
export function resize(panes, index, delta, min = 60) {
  const result = clone(panes),
    a = result[index],
    b = result[index + 1];
  check(a && b && finite(delta), "invalid divider");
  const step = clamp(delta, min - a.pixels, b.pixels - min);
  a.pixels += step;
  b.pixels -= step;
  return result.map((p) => ({ ...p, weight: Math.max(0.001, p.pixels - min) }));
}
// C03
export function relocate(layout, instance, pane, side = "right") {
  const next = clone(layout),
    item = next.instances.find((x) => x.id === instance);
  check(
    item &&
      !item.locked &&
      next.panes.some((p) => p.id === pane) &&
      ["left", "right"].includes(side),
    "bad move",
  );
  const old = item.pane;
  Object.assign(item, { pane, side });
  if (Object.hasOwn(item, "axis")) item.axis = side;
  next.panes = next.panes.filter(
    (p) =>
      p.id !== old ||
      old === "price" ||
      next.instances.some((s) => s.pane === old),
  );
  return next;
}
// C04
export function axisOptions(pane, side, mode) {
  check(["left", "right"].includes(side), "side");
  transform(mode, 1, 1);
  return { ...pane, [side]: { ...pane[side], mode } };
}
// C05
export function renderPlan(layout) {
  unique(layout.instances, (s) => s.id);
  unique(layout.panes, (p) => p.id);
  check(layout.panes[0]?.id === "price", "price pane stays first");
  const occupied = new Map();
  return layout.instances.flatMap((s) =>
    unique(s.plots, (plot) => plot.id).map((plot) => {
      const pane = plot.forceOverlay ? "price" : s.pane,
        side = plot.side ?? plot.axis ?? s.side ?? s.axis ?? "right";
      check(["left", "right"].includes(side), "invalid side");
      const index = layout.panes.findIndex((p) => p.id === pane);
      check(index >= 0, "missing pane");
      const key = JSON.stringify([pane, side]),
        unit = plot.unit ?? s.unit;
      check(
        !occupied.has(key) || occupied.get(key) === unit,
        "incompatible units",
      );
      occupied.set(key, unit);
      return {
        instance: s.id,
        plot: plot.id,
        index,
        side,
        visible: !s.hidden && !plot.hidden,
      };
    }),
  );
}
// C06
export function displayTick(ticks, step, digits) {
  check(
    Number.isSafeInteger(ticks) &&
      positive(step) &&
      Number.isInteger(digits) &&
      digits >= 0 &&
      digits <= 15,
    "precision",
  );
  // Round ties away from zero for display. Stored tick indices remain unchanged.
  const {
    precision,
    units: [unit],
  } = decimalUnits(step);
  const magnitude = BigInt(Math.abs(ticks)) * unit * 10n ** BigInt(digits);
  const divisor = 10n ** BigInt(precision);
  const scaled = (magnitude + divisor / 2n) / divisor;
  const text = String(scaled).padStart(digits + 1, "0");
  const sign = ticks < 0 && scaled > 0n ? "-" : "";
  return (
    sign + (digits ? text.slice(0, -digits) + "." + text.slice(-digits) : text)
  );
}
// C07
export function prepend(current, older, requestedRev, actualRev) {
  if (requestedRev !== actualRev) return current;
  const rows = new Map([...older, ...current.bars].map((b) => [b.time, b]));
  const bars = [...rows.values()].sort((a, b) => a.time - b.time);
  const shift = bars.findIndex((b) => b.time === current.bars[0]?.time);
  return { ...current, bars, from: current.from + Math.max(0, shift) };
}
// C08
export class Replay {
  #records;
  constructor(records) {
    this.#records = clone(records).sort((a, b) => a.available - b.available);
    this.seek(0);
    this.speed = 1;
    this.paused = true;
  }
  seek(ms) {
    check(finite(ms) && ms >= 0, "clock");
    this.now = ms;
    return this.visible();
  }
  visible() {
    return clone(
      this.#records.filter((r) => r.available <= this.now && r.end <= this.now),
    );
  }
  advance(ms) {
    check(positive(this.speed) && ms >= 0, "invalid playback");
    return this.seek(this.now + (this.paused ? 0 : ms * this.speed));
  }
  step() {
    return this.seek(
      this.#records
        .map((r) => Math.max(r.available, r.end))
        .filter((t) => t > this.now)
        .sort((a, b) => a - b)[0] ?? this.now,
    );
  }
}
// C09
export function aggregate(bars, span, step, origin = 0) {
  check(
    positive(span) && positive(step) && Number.isInteger(span / step),
    "incompatible interval",
  );
  const groups = new Map();
  for (const b of unique([...bars], (r) => r.time).sort(
    (a, b) => a.time - b.time,
  )) {
    check((b.time - origin) % step === 0, "misaligned input");
    const start = origin + Math.floor((b.time - origin) / span) * span;
    const g = groups.get(start) ?? {
      time: start,
      open: b.open,
      high: b.high,
      low: b.low,
      volume: 0,
      count: 0,
    };
    g.high = Math.max(g.high, b.high);
    g.low = Math.min(g.low, b.low);
    g.close = b.close;
    g.volume =
      finite(g.volume) && finite(b.volume) ? g.volume + b.volume : null;
    if (b.partial || g.volume === null) g.partial = true;
    g.count++;
    groups.set(start, g);
  }
  return [...groups.values()].map((g) => ({
    ...g,
    partial: !!g.partial || g.count !== span / step,
  }));
}
// C10
export function viewport(times, { anchor, count, follow = false, margin = 0 }) {
  check(times.length && Number.isInteger(count) && count >= 0, "viewport");
  const end = follow
    ? times.length - 1
    : times.findLastIndex((t) => t <= anchor);
  if (end < 0) return { loadBefore: times[0] };
  return { from: count ? Math.max(0, end - count + 1) : 0, to: end + margin };
}

// These minute identifiers are chart preferences. Calendar periods use the
// actual UTC boundaries below, never a fixed thirty-day month.
const dayMinutes=1440;
const periodNames=new Map([[4320,"3D"],[10080,"1W"],[43200,"1M"],[129600,"3M"],[259200,"6M"],[518400,"12M"]]);
export const presetBases=new Map([[2,1],[10,5],[45,15],[120,60],[180,60],[360,60],[720,240],
  ...Array.from(periodNames.keys(),n=>[n,dayMinutes])]);
export function intervalLabel(n){
  return periodNames.get(n)??(n===1440?"1D":n>=60&&n%60===0?n/60+"h":n+"m");
}
export function periodWindow(ms,minutes){
  if(minutes>=43200){
    const date=new Date(ms),months=minutes/43200;
    const first=Math.floor(date.getUTCMonth()/months)*months;
    return {open:Date.UTC(date.getUTCFullYear(),first,1),close:Date.UTC(date.getUTCFullYear(),first+months,1)};
  }
  const span=minutes*60000;
  const offset=minutes===10080?4*86400000:0; // First Monday after the epoch.
  const open=Math.floor((ms-offset)/span)*span+offset;
  return {open,close:open+span};
}
export function periodBars(rows,minutes,base){
  const result=[];
  let group;
  for(const bar of rows){
    const ms=bar.time*1000;
    if(!group||ms>=group.closeTime){
      const {open,close}=periodWindow(ms,minutes);
      group={time:open/1000,closeTime:close,open:bar.open,high:bar.high,low:bar.low,
        close:bar.close,volume:0,count:0,partial:false};
      result.push(group);
    }
    if(ms!==(group.time+group.count*base*60)*1000||bar.partial||bar.final===false)group.partial=true;
    group.high=Math.max(group.high,bar.high);
    group.low=Math.min(group.low,bar.low);
    group.close=bar.close;
    group.count++;
    if(!Number.isFinite(bar.volume))group.volume=null;
    else if(group.volume!==null)group.volume+=bar.volume;
    if(Number.isFinite(bar.available))group.available=Math.max(group.available??0,bar.available);
  }
  for(const g of result)if((g.closeTime-g.time*1000)!==g.count*base*60000)g.partial=true;
  return result;
}
