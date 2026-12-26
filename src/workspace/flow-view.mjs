import {tickBars,tape,profile} from "./markets.mjs";
import {requireThat as check,positive} from "./core.mjs";

export function bins(book,side,tick,width,limit=30) {
  check(positive(tick)&&Number.isSafeInteger(width)&&width>=1,"Invalid price increments");
  const grouped=new Map(),bid=side==="bid";
  for(const [price,size] of book){
    const index=Math.round(price/tick);
    check(Number.isSafeInteger(index)&&index>0&&positive(size),"Invalid depth price");
    const bin=(bid?Math.floor(index/width):Math.ceil(index/width))*width;
    grouped.set(bin,(grouped.get(bin)??0)+size);
  }
  return [...grouped].sort(([a],[b])=>bid?b-a:a-b).slice(0,limit)
    .map(([k,size])=>[Number((tick*k).toPrecision(15)),size]);
}
export function valueArea(levels,percent=70){
  check(percent>0&&percent<=100,"Value area must be 1–100%");
  const rows=[...levels].sort(([a],[b])=>a-b);
  if(!rows.length)return null;
  let max=0,total=0;
  rows.forEach((r,i)=>{total+=r[1];if(r[1]>rows[max][1])max=i;});
  let left=max,right=max,included=rows[max][1];
  while(included<total*percent/100&&(left>0||right<rows.length-1)){
    if(right===rows.length-1||left>0&&rows[left-1][1]>=rows[right+1][1])included+=rows[--left][1];
    else included+=rows[++right][1];
  }
  return {poc:rows[max][0],low:rows[left][0],high:rows[right][0],total,included,percent};
}
function summarize(v,min){
  v.total=v.buy+v.sell+v.unknown;
  v.coverage=v.total?(v.buy+v.sell)/v.total:0;
  v.delta=v.coverage>=min&&v.coverage>0?v.buy-v.sell:null;
  return v;
}
const empty=()=>({buy:0,sell:0,unknown:0});
export function footprints(rows,tick,width,{min=.7,ratio=3,stack=3,minutes=0,count=0,offset=0}={}){
  check(positive(tick)&&Number.isSafeInteger(width)&&width>=1&&min>=0&&min<=1&&ratio>=1&&ratio<=100&&
    Number.isInteger(stack)&&stack>=1&&stack<=50&&Number.isSafeInteger(minutes)&&minutes>=0&&minutes<=1440&&
    Number.isSafeInteger(count)&&count>=0,"Invalid footprint settings");
  const groups=new Map();
  const span=minutes*60000;
  for(const [index,t] of rows.entries()){
    const day=Math.floor(t.time/86400000)*86400000;
    const key=span?day+Math.floor((t.time-day)/span)*span:count?Math.floor((index+offset)/count):0;
    const k=Math.floor(t.ticks/width)*width;
    check(Number.isSafeInteger(k),"Invalid footprint price");
    if(!groups.has(key))groups.set(key,{key,id:t.id,time:span?key:t.time,levels:new Map(),...empty()});
    const g=groups.get(key);
    if(!g.levels.has(k))g.levels.set(k,{k,price:Number((k*tick).toPrecision(15)),...empty()});
    const side=t.aggressor==="buy"||t.aggressor==="sell"?t.aggressor:"unknown";
    g[side]+=t.size;
    g.levels.get(k)[side]+=t.size;
  }
  return [...groups.values()].map(g=>{
    summarize(g,min);
    const ordered=[...g.levels.values()].sort((a,b)=>a.k-b.k);
    for(const v of ordered)summarize(v,min);
    for(const side of ["buy","sell"]){
      let run=[];
      for(const v of ordered){
        const other=g.levels.get(v.k+(side==="buy"?-width:width));
        const denominator=other?.[side==="buy"?"sell":"buy"];
        const qualifies=g.delta!=null&&v.delta!=null&&other?.delta!=null&&denominator>0&&v[side]>=ratio*denominator;
        if(qualifies){
          v[side+"Ratio"]=v[side]/denominator;
          if(run.at(-1)?.k!==v.k-width)run=[];
          run.push(v);
          if(run.length===stack)for(const r of run)r[side+"Stack"]=true;
          if(run.length>stack)v[side+"Stack"]=true;
        }else run=[];
      }
    }
    g.levels=ordered.reverse();
    return g;
  });
}
export function tapeRows(rows,{size=0,ms=0}={}){
  check(size>=0&&Number.isFinite(size)&&[0,100,1000,5000].includes(ms),"Invalid tape filters");
  const result=new Map();
  for(const row of rows){
    if(row.size<size)continue;
    const key=ms?[Math.floor(row.time/ms),row.aggressor,row.ticks].join("/"):row.id;
    const prior=result.get(key);
    if(!prior)result.set(key,{...row,count:1});
    else {
      prior.count++;prior.size+=row.size;
      prior.endId=row.id;prior.endTime=row.time;
    }
  }
  return [...result.values()];
}
export function flowView(source,n,width,from=0,to=Infinity,options={}){
  const rows=tape(source,Math.max(1,source.length)).rows.filter(t=>t.time>=from&&t.time<to);
  const {offset=0,percent=70,min=.7,ratio=3,stack=3,minutes=0,tick,byBar=false}=options;
  const bars=tickBars(rows,n,offset).slice(-500);
  const slice=rows.slice(-500);
  const levels=profile(rows,width,from,to);
  const footprint=footprints(rows,tick,width,{min,ratio,stack,minutes,offset,count:byBar?n:0});
  const cursor=rows.reduce((last,t)=>Math.max(last,t.ordinal??0),0);
  return {prints:slice,first:rows[0]?.time,last:rows.at(-1)?.time,total:rows.length,cursor,
    bars,area:valueArea(levels,percent),basis:"Captured trades",profile:[...levels].sort((a,b)=>b[1]-a[1]||a[0]-b[0]),
    footprint:footprint.at(-1)?.levels??[],candles:footprint.slice(-250)};
}
