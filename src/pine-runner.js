import { PineTS, Indicator } from "../node_modules/pinets/dist/xiew-node.mjs";
import { pineProvider, pineSymbolInfo, pineTimeframe, pineVersion, runtimeSource,runMappedPine } from "./pine-data.js";
import {numericPlots,plotAlertEvaluator} from "./pine-plot-alerts.js";
function alertMessages(bars, plots, symbol, interval, source) {
  const candles = new Map(bars.map(bar => [bar.time * 1000, bar]));
  const named = new Map(), ordered = [];
  const seriesPlots = Object.entries(plots)
    .filter(([,plot]) => Number.isInteger(plot._xiewOrder) && Array.isArray(plot.data) &&
      !["hline","fill","background","barcolor"].includes(plot.options?.style))
    .sort(([,a],[,b]) => a._xiewOrder-b._xiewOrder);
  for (const [name, plot] of seriesPlots) {
    // Pine bar and candle plots expose four numbered series, in OHLC order.
    // Their common title does not identify an individual value.
    if (/^plot(?:bar|candle)#/.test(plot._callsiteId)) {
      for (let component = 0; component < 4; component++) ordered.push({plot,component});
    } else {
      const series = {plot};
      named.set(name,series);
      ordered.push(series);
    }
  }
  const byTime = new Map();
  const utc = time => new Date(time).toISOString().replace(/\.\d{3}Z$/, "Z");
  const market = {
    ticker: symbol.ticker, exchange: symbol.prefix,
    interval: pineTimeframe(interval),
    "syminfo.basecurrency": symbol.basecurrency, "syminfo.currency": symbol.currency,
    timenow: utc(Date.now()),
  };
  const annotation = source.match(/^\s*\/\/\s*@strategy_alert_message[ \t]+(.+)$/m)?.[1].trim();
  const position = size => size > 0 ? "long" : size < 0 ? "short" : "flat";
  return (alert) => {
    const { id, title, type, time } = alert;
    const fill = type === "fill";
    const fallback = "{{strategy.order.action}} {{strategy.order.contracts}} {{ticker}} at {{strategy.order.price}} ({{strategy.order.id}})";
    const message = fill ? annotation || (alert.orderMessage ? "{{strategy.order.alert_message}}" : fallback) : alert.message;
    const event = { id, title, message, time };
    if ((!fill && type !== "alertcondition") || !message?.includes("{{")) return event;
    const order = fill ? {
      "strategy.order.id": alert.orderId, "strategy.order.action": alert.action,
      "strategy.order.contracts": alert.contracts, "strategy.order.price": alert.price,
      "strategy.order.comment": alert.comment, "strategy.order.alert_message": alert.orderMessage,
      "strategy.position_size": alert.after, "strategy.market_position": position(alert.after),
      "strategy.prev_market_position": position(alert.before), "strategy.market_position_size": Math.abs(alert.after),
      "strategy.prev_market_position_size": Math.abs(alert.before),
    } : {};
    const bar = candles.get(time);
    if (!bar) return event;
    event.message = message.replace(/\{\{([^{}]+)\}\}/g, (literal, key) => {
      if (Object.hasOwn(order, key)) return order[key];
      if (Object.hasOwn(market, key)) return market[key];
      if (key === "time") return utc(time);
      if (["open", "high", "low", "close", "volume"].includes(key)) return bar[key];
      const index = /^plot_(\d+)$/.exec(key);
      const name = /^plot\("([^"]*)"\)$/.exec(key);
      const series = index && Number(index[1]) < 20 ? ordered[Number(index[1])] : name && named.get(name[1]);
      if (!series) return literal;
      const {plot,component} = series;
      if (!byTime.has(plot)) byTime.set(plot, new Map(plot.data.map(p => [p.time, p.value])));
      const point = byTime.get(plot).get(time);
      const value = component === undefined ? point : point?.[component];
      return Number.isFinite(value) ? String(value) : "NaN";
    });
    if (event.message !== message) event.template = message;
    return event;
  };
}
// Bounded evidence for offline comparisons. No arbitrary variables or program text leave the runner.
function inspectPlots(plots,entries){
  const objects={};
  for(const [key,p] of Object.entries(plots)){
    if(!/^__(labels|lines|boxes|linefills|polylines|tables)__$/.test(key))continue;
    const last=p.data?.at(-1)?.value;
    const visible=Array.isArray(last)?last.filter(o=>o&&!o._deleted):[];
    objects[key.slice(2,-2)]={count:visible.length,sample:visible.slice(0,8).map(o=>{
      const row={};
      for(const k of ["id","x","y","xloc","yloc","x1","x2","y1","y2","left","top","right","bottom","position","columns","rows","text","color","bgcolor"]){
        if(typeof o[k]==="string")row[k]=o[k].slice(0,120);
        else if(Number.isFinite(o[k]))row[k]=o[k];
      }
      return row;
    })};
  }
  return {objects,series:entries.slice(0,16).map(({series,plot,offset})=>({...series,
    points:plot.data.slice(-512).map(({time,value})=>[time,offset==null?value:value?.[offset]])}))};
}
const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
try {
  const { source, libraries = {}, bars, venue, pair, interval, tick, pine:identity, inputs, signal, pinePlot, afterCandle, inspect } = JSON.parse(
    Buffer.concat(chunks),
  );
  if (!pineVersion.test(source))
    throw Error("Expected Pine source with version directive");
  const pending = new Map();
  let sequence = 0;
  if (process.send)
    process.on("message", (m) => {
      const entry = pending.get(m.id);
      if (entry) {
        pending.delete(m.id);
        m.error ? entry.reject(Error(m.error)) : entry.resolve(m.data);
      }
    });
  const load = process.send
    ? (symbol, tf) =>
        new Promise((resolve, reject) => {
          const id = ++sequence;
          pending.set(id, { resolve, reject });
          process.send({ id, symbol, tf });
        })
    : null;
  const market = {venue,pair,interval,tick,pine:identity};
  const data = pineProvider(market, bars, load);
  const symbol = pineSymbolInfo(market);
  const pine = new PineTS(
    data,
    symbol.tickerid,
    pineTimeframe(interval),
  );
  pine._xiewSnapshotOnly = true;
  pine.setImportResolver(key => libraries[key] ?? null);
  pine.setAlertMode("all");
  const result = await runMappedPine(pine,source,()=>pine.run(new Indicator(runtimeSource(source),inputs||{})));
  const strategy = Boolean(result.strategy);
  const oncePerBar = new Set();
  const plotEntries = signal === "plot" || afterCandle === undefined ? numericPlots(result.plots) : [];
  let matching;
  if (signal === "plot") {
    const evaluate = plotAlertEvaluator(pinePlot,plotEntries);
    matching = [];
    for (const bar of bars) {
      const alert = evaluate(bar.time*1000);
      if (alert && (afterCandle === undefined || alert.time > afterCandle)) matching.push(alert);
    }
  } else matching = result.alerts.filter(a => {
    if (afterCandle !== undefined && a.time <= afterCandle) return false;
    if (a.type === "fill") return signal === "fill" || signal === "fill+alert";
    if (a.type === "alertcondition") return !strategy && (!signal || signal === a.id + ":" + a.title);
    if (signal && signal !== "alert" && signal !== "fill+alert") return false;
    // PineTS tracks once_per_bar per call site. A scanner rule listens to all
    // dynamic calls in script order and shares this allowance across sites.
    if (a.freq === "once_per_bar") {
      if (oncePerBar.has(a.time)) return false;
      oncePerBar.add(a.time);
    }
    return true;
  });
  const format = alertMessages(bars, result.plots, symbol, interval, source);
  let alerts, throughCandle;
  if (afterCandle === undefined) {
    alerts = matching.slice(-5000).map(format);
  } else {
    alerts = [];
    throughCandle = bars.at(-1).time * 1000;
    let bytes = 0, candleStart = 0;
    for (const alert of matching.sort((a, b) => a.time - b.time)) {
      const previous = alerts.at(-1);
      if (previous && previous.time !== alert.time && (alerts.length >= 5000 || bytes >= 2000000)) {
        throughCandle = previous.time;
        break;
      }
      if (previous?.time !== alert.time) candleStart = alerts.length;
      const event = format(alert);
      bytes += Buffer.byteLength(JSON.stringify(event)) + 1;
      if (bytes > 2000000 && candleStart > 0) {
        alerts.length = candleStart;
        throughCandle = alerts.at(-1).time;
        break;
      }
      alerts.push(event);
    }
  }
  process.stdout.write(
    "\nXIEW_RESULT " +
      JSON.stringify({
        strategy,
        ...(inspect===true && {inspection:inspectPlots(result.plots,plotEntries)}),
        conditions: strategy ? [] : [...(result.xiewConditions || [])].map(([id, title]) => ({ id, title })),
        ...(afterCandle === undefined && {plotSeries:plotEntries.map(entry=>entry.series)}),
        alerts, throughCandle,
        plots: Object.keys(result.plots).length,
      }),
  );
} catch (err) {
  process.stdout.write(
    "\nXIEW_RESULT " +
      JSON.stringify({ error: String(err.message).slice(0, 500),
        ...(err.mappedPine && {reason:String(err.cause.message).slice(0,500),bar:err.bar}) }),
  );
}

if (process.connected) process.disconnect();
