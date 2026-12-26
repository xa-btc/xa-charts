const components = ["open","high","low","close"];
const operators = {above:"is above",below:"is below",crosses_above:"crossed above",crosses_below:"crossed below",crosses:"crossed"};

// Use the Pine plot order across visible and hidden series. Boolean shape
// plots still occupy a slot, so an adjacent numeric plot never changes index.
export function numericPlots(plots) {
  const entries = [], ordered = Object.entries(plots).filter(([,plot]) =>
    Number.isInteger(plot._xiewOrder) && Array.isArray(plot.data) &&
    !["hline","fill","background","barcolor"].includes(plot.options?.style))
    .sort(([,a],[,b])=>a._xiewOrder-b._xiewOrder);
  let index = 0;
  for (const [name,plot] of ordered) {
    const title = plot.title ?? name;
    if (/^plot(?:candle|bar)#/.test(plot._callsiteId)) {
      for (const [offset,component] of components.entries())
        entries.push({series:{index:index++,title,component},plot,offset});
    } else {
      const slot = index++;
      if (!plot.data.some(point => point.value != null && typeof point.value !== "number"))
        entries.push({series:{index:slot,title},plot});
    }
  }
  return entries;
}

function label(series) {
  const name = series.title || "Plot " + series.index;
  return series.component ? name + " " + series.component : name;
}

function selection(entries,ref) {
  const entry = entries.find(({series})=>ref && series.index === ref.index && series.title === ref.title &&
    series.component === ref.component);
  if (!entry) throw Error("Selected Pine plot is unavailable or has changed: " + (ref ? label(ref) + " at index " + ref.index : "missing selector"));
  return entry;
}

function sample(entry,time) {
  if (time == null) return null;
  const data = entry.plot.data;
  // Most live reads are the last point. Closed-candle catch-up and the
  // preceding warmup close use exact candle timestamps, regardless of offset.
  let point = data.at(-1);
  if (point?.time !== time) {
    let lo = 0, hi = data.length;
    while (lo < hi) {
      const mid = Math.floor((lo+hi)/2);
      if (data[mid].time <= time) lo = mid+1;
      else hi = mid;
    }
    point = data[lo-1];
  }
  if (point?.time !== time) return null;
  const value = entry.offset === undefined ? point.value : point.value?.[entry.offset];
  return Number.isFinite(value) ? value : null;
}

export function plotAlertEvaluator(config,entries) {
  if (!config || !Object.hasOwn(operators,config.operator) ||
      (config.compare ? Object.hasOwn(config,"value") : !Number.isFinite(config.value)))
    throw Error("Invalid Pine plot comparison");
  const source = selection(entries,config.series);
  const reference = config.compare && selection(entries,config.compare);
  const target = reference && label(reference.series);
  let previous;
  return time => {
    const value = sample(source,time);
    const limit = reference ? sample(reference,time) : config.value;
    const before = previous;
    previous = value == null || limit == null ? undefined : {value,limit};
    if (!previous) return;
    const above = value > limit, below = value < limit;
    const up = above && before && before.value <= before.limit;
    const down = below && before && before.value >= before.limit;
    const op = config.operator;
    if (!(op === "above" ? above : op === "below" ? below : op === "crosses_above" ? up :
      op === "crosses_below" ? down : up || down)) return;
    const verb = op === "crosses" ? (up ? "crossed above" : "crossed below") : operators[op];
    const message = label(source.series) + " " + verb + " " + (reference ? target + " (" + limit + ")" : limit) + " at " + value;
    return {type:"plot",id:"plot",time,message};
  };
}
