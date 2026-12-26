// Each subscription owner records traffic once, independently of the number of viewers.
// Rates use completed wall-clock seconds. Timings use monotonic process clocks.
export function sourceMeter(initial=true) {
  const series=new Map(), windows=Array(11),groups=new Set();
  let enabled=initial, updates=0, lastQuote=0, lastMessage=0, lastSuccess=0, requests=0, bytes=0,
    unknownSize=0, sockets=0, subscriptions=0, active=0, timed=0, samples=0, cpuMicros=0, next=0, lastPair,
    generation=0, since=Math.floor(Date.now()/1000);
  function bucket(now=Date.now()) {
    const at=Math.floor(now/1000), index=at%11;
    if(windows[index]?.at!==at)
      windows[index]={at,counts:new Map(),updates:0,bytes:0,requests:0,cpu:0,ms:0,samples:0};
    return windows[index];
  }
  function recent(now) {
    const sec=Math.floor(now/1000);
    return windows.filter(w=>w && w.at>=sec-10 && w.at<sec);
  }
  function seconds(now) {
    return Math.min(10,Math.max(1,Math.floor(now/1000)-since));
  }
  function quote(pair,time,sequence,price) {
    if (!enabled || !Number.isFinite(time)) return;
    const previous=series.get(pair);
    if (previous?.event>time || (previous?.event===time && previous?.id===sequence && price===previous.price)) return;
    const now=Date.now();
    const row={event:time,id:sequence,price,received:now,sequence:(previous?.sequence||0)+1};
    if (series.size>=10000 && !previous) series.delete(series.keys().next().value);
    series.set(pair,row);
    if(time>=lastQuote){lastQuote=time;lastPair=pair;}
    updates++;
    const w=bucket(now);
    w.updates++;
    if(w.counts.size<10000 || w.counts.has(pair))w.counts.set(pair,(w.counts.get(pair)||0)+1);
    return row;
  }
  function traffic(size) {
    if(size!==null && size!==undefined && Number.isFinite(+size) && +size>=0){
      bytes+=+size;
      bucket().bytes+=+size;
    } else unknownSize++;
  }
  function message(size) {
    if(!enabled)return;
    lastMessage=Date.now();
    traffic(size);
  }
  function request() {
    if (!enabled) return ()=>{};
    const owner=generation;
    requests++;
    bucket().requests++;
    active++;
    let settled=false;
    return (ok,length) => {
      if(settled)return;
      settled=true;
      active--;
      if (!enabled || owner!==generation) return;
      if (ok) lastSuccess=Date.now();
      traffic(length);
    };
  }
  function topics(count) {
    subscriptions+=count;
    let live=true;
    return ()=>{if(live){subscriptions-=count;live=false;}};
  }
  function socket() {
    sockets++;
    let closed=false;
    return ()=>{if(!closed){sockets--;closed=true;}};
  }
  // These counts include delayed wire trades that will be too old for the
  // alert scanner. They exclude book updates and initial last-trade snapshots.
  function tradeGroup(index,products) {
    const group={index,products};
    groups.add(group);
    return {
      record(time,now=Date.now()) {
        if(!enabled||!groups.has(group)||!Number.isSafeInteger(time)||time<=0)return;
        const age=now-time;
        const row=group.values??={trades:0,late:0,expired:0,negativeClock:0};
        row.trades++;
        if(age<0)row.negativeClock++;
        if(age>15000)row.late++;
        if(age>60000)row.expired++;
        row.received=now;
        row.event=time;
      },
      recover(now) {
        if(!enabled||!groups.has(group)||!group.values)return;
        const row=group.values;
        row.recoveries=(row.recoveries??0)+1;
        row.lastRecovery=now;
      },
      stop:()=>groups.delete(group)
    };
  }
  function measure(){
    if (!enabled || (next++%64)!==0) return;
    const start=performance.now(), owner=generation;
    const cpu=process.cpuUsage();
    return ()=>{
      if(!enabled || generation!==owner)return;
      const used=process.cpuUsage(cpu), elapsed=performance.now()-start, w=bucket();
      cpuMicros+=used.user+used.system;
      timed+=elapsed;
      samples++;
      w.cpu+=used.user+used.system;
      w.ms+=elapsed;
      w.samples++;
    };
  }
  function symbolRate(pair,now=Date.now()){
    if(!enabled)return null;
    return recent(now).reduce((sum,w)=>sum+(w.counts.get(pair)||0),0)/seconds(now);
  }
  function snapshot(now=Date.now()){
    if (!enabled) return null;
    const rows=recent(now), span=seconds(now);
    const sum=key=>rows.reduce((n,w)=>n+w[key],0);
    return {updates,rate:sum("updates")/span,lastQuote,lastPair,lastMessage,lastSuccess,requests,bytes,unknownSize,
      ...(groups.size&&{tradeGroups:[...groups].map(({index,products,values})=>({index,products,...values}))}),
      sockets,subscriptions,active,samples,cpuMicros:Math.round(cpuMicros),handlingMs:Math.round(timed*10)/10,
      recent:{seconds:span,bytes:sum("bytes"),requests:sum("requests"),samples:sum("samples"),
        processingMs:Math.round(sum("ms")*10)/10,cpuMicros:Math.round(sum("cpu"))},
      stale:!!lastQuote && now-lastQuote>15000, tracked:series.size};
  }
  function clearQuotes(){
    generation++;
    for(const group of groups)delete group.values;
    series.clear();lastQuote=0;lastPair=undefined;
    for(const w of windows)if(w){w.counts.clear();w.updates=0;}
  }
  function enable(on) {
    if(enabled===on)return;
    enabled=on;
    since=Math.floor(Date.now()/1000);
    if (!on) {
      clearQuotes();
      windows.fill(undefined);
      updates=lastMessage=lastSuccess=requests=bytes=unknownSize=samples=cpuMicros=timed=next=0;
    }
  }
  return {enable,topics,symbolRate,quote,message,socket,tradeGroup,measure,request,snapshot,stamp:pair=>series.get(pair),clearQuotes,
    get enabled(){return enabled;}};
}
