import {requireThat as check} from "./core.mjs";

export const contractKinds=["Open Interest","Funding Rate","Mark Price","Premium Index","Liquidations"];
export const isContract=kind=>contractKinds.includes(kind);
const [interest,funding,mark,premium,liquidations]=contractKinds;
export const gate="Gate.io-Perp",bitget="Bitget-Perp";
const definitions={
  [interest]:[["contracts","Contracts"],["usd","USD notional"],["change","Contract change"],["usdChange","USD change"]],
  [funding]:[["paid","Settled rate"],["sum","Sum of settlements"],["last","Last funding rate"]],
  [mark]:[["mark","Exchange mark"]],
  [premium]:[["premium","Exchange premium close"]],
  [liquidations]:[["total","Total USD"],["long","Long USD"],["short","Short USD"],["net","Long minus short USD"]],
};
export function contractMetrics(kind,venue){
  if(!isContract(kind))return [];
  if(venue===gate)return definitions[kind];
  if(venue===bitget)return definitions[kind].filter(([k])=>["paid","sum","mark"].includes(k));
  return [];
}
export function contractGroup(metric){
  return ["mark","premium"].includes(metric)?metric:["paid","sum"].includes(metric)?"paid":"stats";
}
export const contractIntervals=group=>group==="paid"?[0]:group==="premium"?[5]:
  group==="mark"?[1,5,15,30,60,240]:group==="stats"?[5,15,30,60,240]:[];
export function contractStyles(kind){
  return kind===mark?["candle","line","histogram"]:["line","histogram"];
}
export function contractOptions(s){
  const {market,metric,minutes,style,down}=s.contract??{};
  const venue=typeof market==="string"?market.split("/")[0]:"";
  check(isContract(s.kind)&&s.source==="close"&&s.n===1&&typeof market==="string"&&
    /^(Gate\.io-Perp|Bitget-Perp)\/[A-Z0-9.]{1,30}-USDT$/.test(market)&&
    contractMetrics(s.kind,venue).some(([k])=>k===metric)&&contractIntervals(contractGroup(metric)).includes(minutes)&&
    contractStyles(s.kind).includes(style)&&typeof down==="string"&&/^#[\da-f]{6}$/i.test(down),
    "Invalid perpetual study settings");
  return {market,metric,minutes,style,down};
}
export function contractQuery(s){
  const {market,metric,minutes}=contractOptions(s);
  return {market,series:contractGroup(metric),minutes};
}
export function contractLabel(s){
  const {market,metric,minutes}=contractOptions(s);
  const label=definitions[s.kind].find(([k])=>k===metric)[1];
  return s.kind+" · "+market+(s.kind===mark||s.kind===premium?"":" · "+label)+(minutes?" · "+minutes+"m":"");
}
export function contractUnit(metric){
  if(metric==="contracts"||metric==="change")return "contracts";
  if(["paid","sum","last","premium"].includes(metric))return "%";
  return metric==="mark"?"USDT":"USD";
}
export function checkContractBar(s,minutes){
  const {minutes:source,style}=contractOptions(s);
  const seconds=minutes*60,width=source*60;
  check(Number.isSafeInteger(seconds)&&seconds>0,"Invalid chart interval");
  check(!source||seconds%width===0||width%seconds===0,"Choose a source interval that aligns with the chart");
  check(style!=="candle"||seconds>=width,"Use a smaller source interval for mark candles");
}
function sample(row,metric){
  if(metric==="total"||metric==="net"){
    if(!Number.isFinite(row.long)||!Number.isFinite(row.short))return null;
    return row.long+(metric==="total"?row.short:-row.short);
  }
  if(metric==="mark")return row.close;
  if(metric==="last"||metric==="premium")return Number.isFinite(row[metric])?row[metric]*100:null;
  return row[metric];
}
// A period bar is visible at its close. A settled payment is an instantaneous
// observation and belongs to the chart bar containing its settlement time.
export function contractPoints(s,minutes,bars,history){
  checkContractBar(s,minutes);
  const {metric,minutes:source,down,style}=s.contract;
  const step=minutes*60,width=source*60,expected=Math.max(1,width?step/width:1);
  const groups=new Map(),change=metric==="change"||metric==="usdChange";
  const sum=s.kind===liquidations||metric==="sum";
  const field=change?(metric==="change"?"contracts":"usd"):metric;
  let previous;
  for(const row of history){
    const t=row.time;
    check(Number.isSafeInteger(t)&&t>0&&(!width||t%width===0)&&(!previous||t>previous.time),"Invalid contract order or time");
    const bucket=Math.floor((width?t+width-1:t)/step)*step;
    const entry=groups.get(bucket)??{count:0,valid:true,value:0};
    groups.set(bucket,entry);
    let value=width?sample(row,field):Number.isFinite(row.rate)?row.rate*100:null;
    if(change&&entry.count===0){
      entry.base=previous?.time===t-width?previous[field]:null;
    }
    if(!Number.isFinite(value))entry.valid=false;
    else entry.value=sum?entry.value+value:value;
    if(style==="candle"){
      if(!entry.count)entry.open=row.open;
      entry.high=Math.max(entry.high??-Infinity,row.high);
      entry.low=Math.min(entry.low??Infinity,row.low);
    }
    entry.count++;
    previous=row;
  }
  let count=0,priorTime,sparse=false;
  const points=bars.map(({time})=>{
    const p=groups.get(time);
    if(time%step||!p?.valid||width&&p.count!==expected||change&&!Number.isFinite(p.base))return {time};
    const value=p.value-(change?p.base:0);
    if(!Number.isFinite(value))return {time};
    if(count&&time!==priorTime+step)sparse=true;
    priorTime=time;
    count++;
    if(style==="candle"){
      const {open,high,low}=p;
      const color=value<open?down:s.color;
      return {time,open,high,low,close:value,color,borderColor:color,wickColor:color};
    }
    return style==="histogram"?{time,value,color:value<0?down:s.color}:{time,value};
  });
  return {points,count,unit:contractUnit(metric),markers:style==="line"&&(sparse||count===1)};
}

export function contractChoices(query){
  const words=query.trim().toLowerCase().split(/\s+/);
  if(!query.trim())return [];
  const keywords=["OI outstanding crypto contracts","paid funding rate settlement","fair mark price","perpetual premium","long short liquidations"];
  return contractKinds.flatMap((kind,i)=>{
    const text=(kind+" "+keywords[i]+" TradingView XA perpetual derivatives").toLowerCase();
    return words.every(w=>text.includes(w))?[{kind,label:kind}]:[];
  });
}
