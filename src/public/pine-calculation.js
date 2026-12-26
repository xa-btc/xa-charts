import {period,closeTime} from "../pine-data.js";

// Replay only the exact series used by the displayed calculation. A new
// request on a different branch must never fall back to current market data.
export function closedCandlePage(series,timeframe,cutoff){
  const tf=period(timeframe);
  const bars=series.bars.filter(bar=>{
    const end=bar.closeTime??closeTime(bar.time,tf);
    return Number.isFinite(end)&&end>bar.time*1000&&end<=cutoff&&
      !bar.partial&&bar.final!==false&&bar.formingUntil==null;
  });
  return {...series,bars};
}
export function comparePlotValues(full,prefix,time){
  const rows=new Map();
  for(const [index,plots] of [full,prefix].entries()){
    for(const plot of plots){
      const point=plot.points.find(p=>p.time===time);
      for(const field of ["value","open","high","low","close"]){
        const value=point?.[field];
        if(!Number.isFinite(value))continue;
        const key=JSON.stringify([plot.layer,plot.plotId,plot.name,field]);
        if(!rows.has(key))rows.set(key,{layer:plot.layer,name:plot.name+(field==="value"?"":" · "+field)});
        rows.get(key)[index?"atClose":"full"]=value;
      }
    }
  }
  return [...rows.values()];
}
// Measure observed coverage, without assuming that both exchanges were open.
// Both inputs are ordered by opening time, with closeTime in milliseconds.
export function intrabarCoverage(chart,interval,rows,timeframe,now=Date.now()){
  let tf;
  try{tf=period(timeframe);}catch{return null;}
  if(!(tf.minutes>0&&tf.minutes<interval&&interval<=1440))return null;
  const counts={full:0,partial:0,empty:0};
  const final=bar=>!bar.partial&&bar.final!==false&&bar.formingUntil==null;
  let cursor=0;
  for(const bar of chart){
    const start=bar.time*1000,end=bar.closeTime??start+interval*60000;
    if(!final(bar)||!(end>start&&end<=now))continue;
    while(cursor<rows.length&&rows[cursor].time<bar.time)cursor++;
    let until=start,gap=false,any=false;
    for(let i=cursor;i<rows.length&&rows[i].time*1000<end;i++){
      const row=rows[i],open=row.time*1000,close=row.closeTime??closeTime(row.time,tf);
      if(!final(row)||!(close>open&&close<=end))continue;
      if(open!==until)gap=true;
      until=close;
      any=true;
    }
    if(!any)counts.empty++;
    else if(gap||until!==end)counts.partial++;
    else counts.full++;
  }
  return counts.full+counts.partial+counts.empty?counts:null;
}
function sharedMarket(batch,query,readSnapshot) {
  const url = "/api/pine-market?" + query;
  let page = batch.get(url);
  if (page) return page;
  const controller = new AbortController();
  page = {controller,readers:0,done:false};
  const read=readSnapshot ? Promise.resolve().then(()=>readSnapshot(url,query)) :
    fetch(url,{signal:controller.signal}).then(async response => {
      const data = await response.json();
      if (!response.ok) throw Error(data.error || response.statusText);
      return data;
    });
  page.promise = read.catch(error => {
    if (batch.get(url) === page) batch.delete(url);
    throw error;
  }).finally(() => { page.done = true; });
  batch.set(url,page);
  return page;
}

// Share results only within this refresh. Equal bar references prove the tiles
// received the same candles, including any historical corrections or footprints.
export async function calculateLayers(t, batch, layers, bars, market, evaluationSeconds = 30) {
  const variableTime = /\btimenow\b|\brandom\s*\(/;
  const independent = !!t.readSnapshot || layers.some(layer => [layer.source,...Object.values(layer.libraries || {})]
    .some(source => variableTime.test(source)));
  const key = "pine:" + JSON.stringify([!!t.inspectMarkets,market,layers.map(({id,inputs}) => [id,inputs])]);
  const jobs = independent ? [] : batch.get(key) || [];
  if (!independent) batch.set(key,jobs);
  let job = jobs.find(other => other.bars.length === bars.length &&
    (other.bars === bars || bars.every((bar,i) => bar === other.bars[i])));
  if (!job) {
    const worker = new Worker("/pine-worker.js", {type:"module"});
    let complete;
    const promise = new Promise(resolve => { complete = resolve; });
    job = {bars,promise,users:0,done:false};
    jobs.push(job);
    let remaining = evaluationSeconds*1000*layers.length, resumed = performance.now(), pending = 0;
    const expire = () => finish({error:"Indicator calculation timed out"});
    let timeout = setTimeout(expire,remaining);
    const deadline = setTimeout(() => finish({error:"Indicator and market data request timed out"}),remaining+48000);
    const subscriptions = new Set();
    // Pine Studio can inspect the same replies consumed by Pine. Keep only
    // per-layer metadata and never hold a second copy of the candles.
    const marketInterval=market.interval;
    const markets = t.inspectMarkets ? new Map() : null;
    function finish(result) {
      if (job.done) return;
      job.done = true;
      clearTimeout(timeout);
      clearTimeout(deadline);
      for (const release of subscriptions) release();
      worker.terminate();
      complete(markets && result ? {...result,markets:[...markets.values()]} : result);
    }
    job.cancel = () => finish(null);
    worker.onerror = event => finish({error:event.message});
    worker.onmessage = ({data}) => {
      if (job.done) return;
      if (data.marketRequest === "started") {
        if (pending++ === 0) {
          remaining -= performance.now()-resumed;
          clearTimeout(timeout);
          if (remaining <= 0) expire();
        }
        if (data.query && !job.done) {
          let request;
          if(markets){
            const query=new URLSearchParams(data.query);
            request={layer:data.layer,symbol:query.get("symbol"),tf:query.get("tf"),error:"Request did not finish"};
            markets.set(JSON.stringify([data.layer,request.symbol,request.tf]),request);
          }
          const page = sharedMarket(batch,data.query,t.readSnapshot);
          page.readers++;
          function release() {
            if (!subscriptions.delete(release)) return;
            if (--page.readers === 0 && !page.done) {
              batch.delete("/api/pine-market?" + data.query);
              page.controller.abort();
            }
          }
          subscriptions.add(release);
          page.promise.then(series => {
            if (job.done) return;
            if(request){
              const {market,bars}=series??{};
              request.source=[market?.sourceVenue??market?.venue,market?.sourcePair??market?.pair].filter(Boolean).join(" ");
              request.provider=[market?.source,market?.sourceSymbol].filter(Boolean).join(" ");
              request.count=Array.isArray(bars)?bars.length:0;
              if(request.count&&!t.readSnapshot)
                request.intrabars=intrabarCoverage(job.bars,marketInterval,bars,request.tf);
              request.first=request.count?bars[0]?.time:undefined;
              request.last=Array.isArray(bars)?bars.at(-1)?.time:undefined;
              // A prior close can be valid during a market holiday. Report the
              // coverage separately so Pine and replay can still use the page.
              const last=request.count?bars.at(-1):null;
              if(last&&Number.isFinite(last.time)&&Number.isFinite(job.bars[0]?.time)){
                let end=last.closeTime;
                if(end==null){
                  try{
                    const tf=period(request.tf);
                    if(tf.minutes>0&&(tf.minutes<1440||
                      (market?.timezone==="UTC"&&market?.session==="24x7")))
                      end=closeTime(last.time,tf);
                  }catch{ /* A custom resolution has no inferred close. */ }
                }
                if(Number.isFinite(end)&&end>last.time*1000){
                  request.endsAt=end;
                  if(end<=job.bars[0].time*1000)request.priorOnly=true;
                }
              }
              const reason=market?.unavailableReason;
              request.error=request.count?"":typeof reason==="string"&&reason.trim()?reason:"No candles returned for this interval";
            }
            worker.postMessage({marketResponse:data.id,series});
          },error => {
            if (job.done) return;
            if(request)request.error=error.message||"Request failed";
            worker.postMessage({marketResponse:data.id,error:error.message});
          }).finally(release);
        }
      } else if (data.marketRequest === "finished") {
        if (pending > 0 && --pending === 0) {
          resumed = performance.now();
          timeout = setTimeout(expire,remaining);
        }
      } else finish(data);
    };
    try { worker.postMessage({layers,bars,market,inspectPlots:!!markets}); }
    catch (error) { finish({error:error.message}); }
  }
  job.users++;
  let detach;
  const cancelled = new Promise(resolve => { detach = resolve; });
  const cancel = () => {
    detach(null);
    if (--job.users === 0 && !job.done) {
      jobs.splice(jobs.indexOf(job),1);
      job.cancel();
    }
    t.cancelWorker = null;
  };
  t.cancelWorker = cancel;
  try { return await Promise.race([job.promise,cancelled]); }
  finally {
    if (t.cancelWorker === cancel) {
      job.users--;
      t.cancelWorker = null;
    }
  }
}
// Indicators can wait on an exchange for many seconds. Limit their work
// independently so every tile can still paint and refresh its primary candles.
export function createPlotQueue(render, limit = 8) {
  const pending = new Map(), active = new Set();
  async function run(tile,job) {
    try { job.resolve(await render(tile,job.batch)); }
    catch (error) { job.reject(error); }
    finally {
      active.delete(tile);
      pump();
    }
  }
  function pump() {
    for (const [tile,job] of pending) {
      if (active.size >= limit) break;
      if (active.has(tile)) continue;
      pending.delete(tile);
      active.add(tile);
      run(tile,job);
    }
  }
  return {
    schedule(tile,batch) {
      const waiting = pending.get(tile);
      if (waiting) {
        waiting.batch = batch;
        return waiting.promise;
      }
      const job = {batch};
      job.promise = new Promise((resolve,reject) => {
        job.resolve = resolve;
        job.reject = reject;
      });
      pending.set(tile,job);
      pump();
      return job.promise;
    },
    cancel(tile) {
      pending.get(tile)?.resolve();
      pending.delete(tile);
    },
  };
}

