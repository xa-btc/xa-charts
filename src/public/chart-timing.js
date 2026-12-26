// Elapsed durations are local. Estimate the clock difference only for bounded, short round trips.
export function chartTiming() {
  const byMarket=new Map();
  let offset=null, uncertainty=null;
  function calibrate(start,server,end) {
    const estimate=server-(start+end)/2;
    if ([start,server,end].every(Number.isFinite) && end>=start && end-start<=500) {
      offset=Math.abs(estimate)<=1000 ? estimate : null;
      uncertainty=offset===null?null:(end-start)/2;
    } else offset=uncertainty=null;
  }
  const stats=values=>{
    const sorted=values.filter(x=>Number.isFinite(x) && x>=0).sort((a,b)=>a-b);
    const p=q=>sorted.length?Math.round(sorted[Math.ceil(sorted.length*q)-1]):null;
    return {n:sorted.length,p50:p(.50),p95:p(.95),p99:p(.99)};
  };
  function frame(key,trace,start,end) {
    if(!trace || !Number.isSafeInteger(trace.sequence) || end<start)return;
    if(!byMarket.has(key) && byMarket.size>=128)byMarket.delete(byMarket.keys().next().value);
    const row=byMarket.get(key) || {frames:[],count:0,coalesced:0};
    row.count++;
    if(row.sequence && trace.path===row.path && trace.sequence>row.sequence)row.coalesced+=trace.sequence-row.sequence-1;
    row.path=trace.path;
    row.sequence=trace.sequence;
    const network=trace.received-trace.event;
    const eventValid=Number.isFinite(trace.event) && network>=0 && network<=60000;
    const total=offset===null || !eventValid ? null : end+offset-trace.event;
    row.frames.push({paint:end-start,total,network:eventValid?network:null,
      queue:trace.sent-trace.received,transit:offset===null?null:start+offset-trace.sent});
    if(row.frames.length>240)row.frames.shift();
    byMarket.set(key,row);
  }
  function snapshot(key){
    const r=byMarket.get(key);
    if(!r)return null;
    const result={frames:r.count,sequence:r.sequence,coalesced:r.coalesced,uncertainty};
    for(const name of ["total","network","queue","transit","paint"])
      result[name]=stats(r.frames.map(f=>f[name]));
    return result;
  }
  return {calibrate,frame,snapshot,clear:key=>byMarket.delete(key)};
}
