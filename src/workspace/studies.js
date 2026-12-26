import {nativeInventory,nativeStudy,stochasticLines,parameters,anchoredVWAP} from "./native-studies.mjs";
import {isNetwork,networkOptions} from "./network-metrics.mjs";
import {isDelta,deltaOptions} from "./volume-delta.mjs";
import {isContract,contractOptions} from "./contract-studies.mjs";
import {isBooker,bookerOptions} from "./booker.mjs";
import { average, constantWindow, coppock } from "./indicators.mjs";
import { finite, requireThat as check, mean } from "./core.mjs";
import {fields,candleValue,chartSources} from "./native-studies.mjs";
export {fields,candleValue};
export function validateAlertSource(spec) {
  check([spec.source,spec.candleSource].every(value=>value===undefined||value==="close"),
    "Choose the candle source in the study editor to freeze its input");
  if (spec.chain != null) {
    check(Array.isArray(spec.chain)&&spec.chain.length>0&&spec.chain.length<=32,"Invalid study chain");
    spec.chain.forEach(validateStudySource);
  }
}
export function validateStudySource(s) {
  check(s && typeof s==="object","Invalid study input");
  if (s.kind==="ATR" || chartSources.has(s.kind))
    check(s.source==="close",s.kind+" uses chart bars. Remove the linked source and use the study inputs.");
}
export const kinds = [
  "EMA",
  "SMA",
  "WMA",
  "RSI",
  "Stochastic %K",
  "Stochastic %D",
  "ATR",
  "VWAP",
  "Coppock",
  "ROC",
  "Relative volume",...Object.keys(nativeInventory),
];
export function study(kind, bars, n = kind==="Coppock"?10:14, source = "close",settings) {
  check(
    Number.isInteger(n) && n > 0 && n <= 500 && kinds.includes(kind),
    "Invalid study parameters",
  );
  const v = Array.isArray(source) ? source : bars.map((b) => candleValue(b,source));
  if(Object.hasOwn(nativeInventory,kind))return nativeStudy(kind,bars,n,v,settings);
  const params=parameters(kind,n,settings?.params);
  if (kind === "SMA" || kind === "WMA") return average(v, n, kind === "WMA");
  const smooth = (xs, a) => {
    let last = null,
      seed = [];
    return xs.map((x) => {
      if (!finite(x)) {
        last = null;
        seed = [];
        return null;
      }
      if (last === null) {
        seed.push(x);
        if (seed.length < n) return null;
        last = constantWindow(seed) ? seed[0] : mean(seed);
      } else last += a * (x - last);
      return last;
    });
  };
  if (kind === "Stochastic %K" || kind === "Stochastic %D") {
    const highs=[], lows=[];
    let start=0;
    const raw=bars.map(({high,low},i)=>{
      if(!finite(low)||!finite(high)||high<low) {
        highs.length=lows.length=0;
        start=i+1;
        return null;
      }
      if(highs[0]<=i-n)highs.shift();
      if(lows[0]<=i-n)lows.shift();
      while(highs.length && bars[highs.at(-1)].high<=high)highs.pop();
      while(lows.length && bars[lows.at(-1)].low>=low)lows.pop();
      highs.push(i);
      lows.push(i);
      const top=bars[highs[0]].high, bottom=bars[lows[0]].low;
      return i-start+1<n || !finite(v[i]) || top===bottom ? null : 100*(v[i]-bottom)/(top-bottom);
    });
    return stochasticLines(raw,params);
  }
  if (kind === "Coppock") return coppock(v, n,params);

  if (kind === "EMA") return smooth(v, 2 / (n + 1));
  if (kind === "ROC")
    return v.map((p, i) =>
      finite(p) && v[i - n] > 0 ? 100 * (p / v[i - n] - 1) : null,
    );
  if (kind === "Relative volume") {
    const volumes = bars.map((b) => b.volume),
      baseline = average(volumes, n);
    return volumes.map((x, i) =>
      finite(x) && baseline[i - 1] > 0 ? x / baseline[i - 1] : null,
    );
  }
  if (kind === "ATR") {
    const ranges=bars.map(({high,low},i)=>{
      if(!finite(high)||!finite(low)||high<low)return null;
      const previous=bars[i-1]?.close;
      if(!finite(previous))return params.missingClose==="Skip range"?null:high-low;
      return Math.max(high-low,Math.abs(high-previous),Math.abs(low-previous));
    });
    const {smoothing}=params;
    if(smoothing==="SMA"||smoothing==="WMA")return average(ranges,n,smoothing==="WMA");
    return smooth(ranges,smoothing==="EMA"?2/(n+1):1/n);
  }
  if(kind==="VWAP")return anchoredVWAP(bars,v,params.anchor);
  const changes = v.map((x, i) =>
    finite(x) && finite(v[i - 1]) ? x - v[i - 1] : null,
  );
  const up = smooth(
    changes.map((d) => (d === null ? null : Math.max(0, d))),
    1 / n,
  );
  const down = smooth(
    changes.map((d) => (d === null ? null : Math.max(0, -d))),
    1 / n,
  );
  return up.map((u, i) =>
    u === null ? null : u + down[i] === 0 ? 50 : (100 * u) / (u + down[i]),
  );
}
export function plotSource(id,plot){
  return "plot:"+JSON.stringify([id,plot.plotId??plot.name,plot.name]);
}
export function sourceBinding(source){
  if(fields.includes(source))return {kind:"bar",field:source};
  if(typeof source==="string"&&source.startsWith("plot:")){
    const [id,plot,title]=JSON.parse(source.slice(5));
    check(typeof id==="string"&&typeof title==="string"&&(typeof plot==="string"||Number.isInteger(plot)),"Invalid plot reference");
    return {kind:"pine",id,plot,title};
  }
  const cut=typeof source==="string"?source.indexOf(" · "):-1;
  return cut<0?{kind:"study",id:source,plot:"value"}:
    {kind:"pine",id:source.slice(0,cut),plot:source.slice(cut+3),title:source.slice(cut+3)};
}
export function studyOrder(studies,available=()=>true){
  check(Array.isArray(studies)&&studies.length<=32,"Use up to 32 studies");
  const byId=new Map(),order=[],done=new Set(),path=new Set();
  for(const s of studies){
    check(typeof s.id==="string"&&s.id&&!fields.includes(s.id)&&!byId.has(s.id),"Duplicate study identity");
    if(isNetwork(s.kind)) networkOptions(s);
    else if(isContract(s.kind)) contractOptions(s);
    else if(isDelta(s.kind)) deltaOptions(s);
    else check(kinds.includes(s.kind)&&Number.isInteger(s.n)&&s.n>0&&s.n<=500,"Invalid study parameters");
    if(isBooker(s.kind)){
      check(s.source==="close","Booker studies use chart bars");
      bookerOptions(s.kind,s.n,s.booker);
    }
    if(s.params!==undefined)parameters(s.kind,s.n,s.params);
    byId.set(s.id,s);
  }
  function visit(id){
    if(done.has(id))return;
    check(!path.has(id),"Circular study source");
    const study=byId.get(id);
    check(study,"Missing source study · "+id);
    path.add(id);
    const ref=sourceBinding(study.source);
    if(ref.kind==="study")visit(ref.id);
    if(ref.kind==="pine")check(available(study.source,ref),"Missing source plot · "+ref.id+" · "+ref.title);
    path.delete(id);done.add(id);order.push(study);
  }
  for(const id of byId.keys())visit(id);
  return order;
}
// Provider corrections and sampled intrabars have no point-in-time replay tape.
export function historicalStudies(studies) {
  const ids=new Set(studies.filter(s=>isNetwork(s.kind)||isDelta(s.kind)||isContract(s.kind)).map(s=>s.id));
  for(let pass=0;pass<studies.length;pass++){
    const size=ids.size;
    for(const s of studies) if(ids.has(s.source)) ids.add(s.id);
    if(size===ids.size)break;
  }
  return studies.filter(s=>!ids.has(s.id));
}
export function layers(studies,bars,external={},daily,context={}){
  const map=new Map(Object.entries(external));
  for(const s of studyOrder(studies,key=>map.has(key))){
    if(isContract(s.kind)){
      check(typeof context.contract==="function","Perpetual studies are available on charts only");
      const points=context.contract(s);
      check(Array.isArray(points)&&points.length===bars.length,"Misaligned perpetual values");
      map.set(s.id,points.map(p=>p.value??p.close??null));
      continue;
    }
    if(isDelta(s.kind)){
      check(typeof context.delta==="function","Volume delta is available on charts only");
      const points=context.delta(s);
      check(Array.isArray(points)&&points.length===bars.length,"Misaligned volume delta");
      map.set(s.id,points.map(p=>p.close??null));
      continue;
    }
    if(isNetwork(s.kind)){
      check(typeof daily==="function","Network metrics are available on charts only");
      const values=daily(s);
      check(Array.isArray(values)&&values.length===bars.length,"Misaligned daily values");
      map.set(s.id,values);
      continue;
    }
    const source=map.get(s.source)??s.source;
    check(!Array.isArray(source)||source.length===bars.length,"Misaligned study input");
    const options={seconds:context.seconds,booker:s.booker,params:s.params};
    if(context.visuals&&(isBooker(s.kind)||s.shiftStyle?.project&&/^(Ichimoku span |Alligator )/.test(s.kind))){
      options.visual={};
      context.visuals.set(s.id,options.visual);
    }
    map.set(s.id,study(s.kind,bars,s.n,source,options));
  }
  return studies.map(s=>({...s,values:map.get(s.id)}));
}
export function runStrategy(bars, fast, slow, capital, feeBps, slipBps) {
  check(
    [fast, slow, capital, feeBps, slipBps].every(finite) &&
      fast < slow &&
      capital > 0 &&
      feeBps >= 0 &&
      slipBps >= 0 &&
      feeBps < 10000 &&
      slipBps < 10000,
    "Invalid strategy parameters",
  );
  const a = study("EMA", bars, fast),
    b = study("EMA", bars, slow);
  let cash = capital,
    qty = 0,
    peak = capital,
    drawdown = 0,
    fees = 0,
    entry = 0,
    wins = 0,
    exits = 0;
  const fills = [],
    curve = [];
  for (let i = 0; i < bars.length; i++) {
    const bar = bars[i];
    check(
      bar.open > 0 && bar.close > 0 && (!i || bar.time > bars[i - 1].time),
      "Invalid history order",
    );
    if (finite(b[i - 2]) && finite(b[i - 1])) {
      const buy = a[i - 2] <= b[i - 2] && a[i - 1] > b[i - 1] && !qty;
      const sell = a[i - 2] >= b[i - 2] && a[i - 1] < b[i - 1] && qty > 0;
      if (buy || sell) {
        const price = bar.open * (1 + ((buy ? 1 : -1) * slipBps) / 10000);
        if (buy) {
          entry = cash;
          qty = cash / (price * (1 + feeBps / 10000));
        }
        const fee = (qty * price * feeBps) / 10000;
        fees += fee;
        fills.push({
          time: bar.time,
          side: buy ? "Buy" : "Sell",
          price,
          qty,
          fee,
        });
        if (buy) cash = 0;
        else {
          cash = qty * price - fee;
          qty = 0;
          exits++;
          if (cash > entry) wins++;
        }
      }
    }
    const equity = cash + qty * bar.close;
    peak = Math.max(peak, equity);
    drawdown = Math.max(drawdown, 1 - equity / peak);
    curve.push({ time: bar.time, value: equity });
  }
  return {
    curve,
    fills,
    drawdown,
    fees,
    qty,
    exits,
    wins,
    equity: curve.at(-1)?.value ?? capital,
  };
}
