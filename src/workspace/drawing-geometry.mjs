import {gann,impulse,fib} from "./drawings.mjs";

export const calibrated=d=>Number.isFinite(d.barSeconds)&&d.barSeconds>0&&Number.isFinite(d.priceUnit)&&d.priceUnit>0;
export function levelAt(d,time,ratio=1){
  if(!calibrated(d)||!Number.isFinite(time)||!Number.isFinite(ratio))return null;
  const [a,b]=d.anchors;
  if(!b)return null;
  const offset=(time-a.time)/1000/d.barSeconds*Math.sign(b.time-a.time||1);
  return gann(a.price,offset,d.priceUnit,ratio*Math.sign(b.price-a.price||1));
}
export function fibLevel(d,k){
  const [a,b,c]=d.anchors.map(o=>o.price);
  const log=d.style?.logLevels;
  if(!Number.isFinite(b)||log&&Math.min(a,b,c??Infinity)<=0)return null;
  if(d.type==="Fib retracement")return fib(b,a,k,log);
  if(!Number.isFinite(c))return null;
  return log?c*fib(a,b,k,true)/a:c+(b-a)*k;
}
export function waveWarning(type,values){
  if(type==="Elliott impulse wave"&&values.length===6&&!impulse(values))
    return "Invalid impulse · check overlap, length and pivots";
  if(type==="Elliott correction"&&values.length===4){
    const sign=Math.sign(values[1]-values[0]);
    const [a,b,c,d]=values.map(x=>x*sign);
    if(!(a<c&&c<b&&b<d))return "Invalid zigzag · B must retrace A and C must pass A";
  }
  return "";
}
export function harmonicLegs(values,targets=[],tolerance=.05){
  return values.slice(2).map((end,i)=>{
    const first=values[i+1]-values[i],second=end-values[i+1],target=targets[i];
    const ratio=first?Math.abs(second/first):null;
    const ok=first*second<0&&(target==null||Math.abs(ratio-target)<=tolerance+Number.EPSILON*8*Math.max(1,Math.abs(target)));
    return {ratio,ok};
  });
}

// Project each calibrated ray through market space. The painter and hit tester consume
// the same path, including the nonlinear scale and gaps between candles.
export function gannRay(d,m,width,ratio){
  const [a,b]=d.anchors,direction=Math.sign(b.time-a.time||1);
  const start=a.time/1000,end=m.timeAt(direction>0?width:0);
  const near=m.timeAt(direction>0?0:width);
  if(![end,near].every(Number.isFinite)||(end-start)*direction<=0)return [];
  const from=(near-start)*direction>0?near:start;
  const points=[],steps=Math.max(1,Math.ceil(width/5));
  for(let i=0;i<=steps;i++){
    const time=from+(end-from)*i/steps;
    const point=[m.x(time),m.y(levelAt(d,time*1000,ratio))];
    if(point.every(Number.isFinite))points.push(point);
  }
  return points;
}
