import {requireThat as check} from "./core.mjs";

export const deltaKinds=["Volume Delta","Cumulative Volume Delta"];
export const isDelta=kind=>deltaKinds.includes(kind);
export const deltaSources=["auto","1","3","5","15","30","60","240","ticks"];
export const deltaAnchors=["1h","4h","Day","Week","Month"];
export function deltaOptions(s){
  const {resolution,anchor,style,down}=s.delta??{};
  check(isDelta(s.kind)&&s.source==="volume"&&s.n===1&&deltaSources.includes(resolution)&&
    deltaAnchors.includes(anchor)&&["candle","histogram","line"].includes(style)&&
    typeof down==="string"&&/^#[a-f\d]{6}$/i.test(down),"Invalid volume delta settings");
  return {resolution,anchor,style,down};
}

export function deltaInterval(s,minutes){
  const {resolution,anchor}=deltaOptions(s);
  const sub=resolution==="auto"?(minutes<1440?1:minutes===1440?5:60):
    resolution==="ticks"?0:Number(resolution);
  check(Number.isSafeInteger(minutes*60)&&minutes>0,"Invalid chart interval");
  check(!sub||sub<=minutes&&minutes%sub===0,"Choose a smaller interval that divides the chart bar, or sampled trades");
  if(s.kind===deltaKinds[1]){
    const unit=anchor==="1h"?60:anchor==="4h"?240:anchor==="Week"?10080:1440;
    check(Number.isInteger(unit/minutes),"Choose a longer UTC reset period that aligns with the chart");
  }
  return sub;
}
export function deltaLabel(s){
  const {resolution,anchor}=deltaOptions(s);
  const name=s.kind===deltaKinds[1]?"CVD · "+anchor+" UTC":"Volume Delta";
  return name+" · "+(resolution==="ticks"?"sampled trades":(resolution==="auto"?"auto":resolution+"m")+" estimate");
}
function resetAt(t,anchor){
  if(anchor==="Month"){
    const d=new Date(t*1000);
    return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)/1000;
  }
  const span=anchor==="Week"?604800:anchor==="4h"?14400:anchor==="1h"?3600:86400;
  const offset=anchor==="Week"?4*86400:0; // Monday UTC
  return Math.floor((t-offset)/span)*span+offset;
}
const positive=n=>Number.isFinite(n)&&n>0;
function tradeSide(t,previous,side){
  if(t.aggressor==="buy"||t.aggressor==="sell")return t.aggressor==="buy"?1:-1;
  // Only a quote stamped on this trade can inform its classification.
  if(positive(t.bid)&&positive(t.ask)&&t.ask>t.bid){
    const distance=Math.abs(t.price-t.bid)-Math.abs(t.price-t.ask);
    if(distance)return Math.sign(distance);
  }
  return previous==null?1:Math.sign(t.price-previous)||side;
}
// Time in seconds for candles and milliseconds for prints. Never prorate
// volume, bridge a missing lower bar, or infer a side from a later close.
export function deltaCandles(s,minutes,bars,rows,asOf){
  const step=deltaInterval(s,minutes)*60,span=minutes*60;
  const cumulative=s.kind===deltaKinds[1],anchor=s.delta.anchor;
  check(Number.isFinite(asOf)&&Array.isArray(rows),"Invalid delta sample");
  const buckets=new Map(),seen=step?null:new Set();
  let prior,price,side=0;
  for(const r of rows){
    const time=step?r.time:r.time/1000;
    check(Number.isFinite(time)&&time>=0&&(prior==null||time>=prior),"Unordered delta history");
    if(time>asOf)break;
    const volume=step?r.volume:r.size;
    if(step){
      check(time%step===0&&time!==prior,"Duplicate or misaligned lower bar");
      if(prior!==time-step){price=undefined;side=0;}
      check(positive(r.open)&&positive(r.close),"Invalid lower price");
      side=Math.sign(r.close-r.open)||(price!=null?Math.sign(r.close-price)||side:0);
      price=r.close;
    }else{
      check(r.id!=null&&positive(r.price)&&positive(volume),"Invalid sampled trade");
      if(seen.has(r.id))continue;
      seen.add(r.id);
      side=tradeSide(r,price,side);
      price=r.price;
    }
    prior=time;
    const key=Math.floor(time/span)*span;
    let b=buckets.get(key);
    if(!b)buckets.set(key,b={count:0,high:0,low:0,close:0,valid:true});
    b.count++;
    if(r.partial||!Number.isFinite(volume)||volume<0||(!side&&volume>0)){b.valid=false;continue;}
    b.close+=side*volume;
    check(Number.isFinite(b.close),"Delta exceeds numeric range");
    b.high=Math.max(b.high,b.close);b.low=Math.min(b.low,b.close);
  }
  let priorTime,priorAnchor,close=0,gaps=0,rebased=0,count=0,forming=false;
  const points=bars.map(({time,partial})=>{
    check(Number.isSafeInteger(time)&&time%span===0&&(priorTime==null||time>priorTime),"Use UTC aligned chart candles");
    const b=buckets.get(time),openBar=time+span>asOf;
    const expected=step?Math.min(span/step,Math.floor((asOf-time)/step)+1):0;
    if(time>asOf||!b?.valid||step&&(b.count!==expected||partial&&!openBar)){
      gaps++;
      return {time};
    }
    const start=cumulative?resetAt(time,anchor):time;
    check(!cumulative||resetAt(time+span-1,anchor)===start,"Chart candle spans a reset boundary");
    const resume=cumulative&&priorAnchor===start&&priorTime===time-span;
    if(cumulative&&!resume&&time!==start)rebased++;
    const open=resume?close:0;
    close=open+b.close;
    check([close,open+b.low,open+b.high].every(Number.isFinite),"Cumulative delta exceeds numeric range");
    priorAnchor=start;priorTime=time;
    const color=b.close<0?s.delta.down:s.color;
    count++;forming=openBar;
    return {time,open,high:open+b.high,low:open+b.low,close,color,borderColor:color,wickColor:color};
  });
  return {points,count,gaps,rebased,forming};
}
