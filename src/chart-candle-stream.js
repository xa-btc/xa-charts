import {parseSequence} from "./trade-sequence.js";
import {sourceMeter} from "./source-metrics.js";

const flushMs = 50;
const heartbeatMs = 20000;
const maxPendingBars = 128;

function validCandle(bar) {
  return bar && Number.isSafeInteger(bar.time) && bar.time >= 0 && bar.time <= 253402300799 &&
    [bar.open,bar.high,bar.low,bar.close,bar.volume].every(Number.isFinite) &&
    bar.high >= Math.max(bar.open,bar.close) && bar.low <= Math.min(bar.open,bar.close) && bar.volume >= 0;
}

function frame(event, data) {
  return "event: " + event + "\ndata: " + JSON.stringify(data) + "\n\n";
}

export function createChartCandleStream({resolveProduct,subscribe,supports,readQuote,traceQuote,
  subscribeTrades,supportsTrades,diagnostics=()=>true,clockTolerance=1000}) {
  const viewers = new Set(), charts = new Map(), markets = new Map(), subscriptions = new Map();
  const tradeFeeds=new Map();
  let heartbeat, quoteTimer, closed = false;

  // Keep the dedicated cache out of the scanner and tick journal. A bulk
  // trade can win during connection setup, reconnects and quiet periods.
  function latest(key) {
    const direct=markets.get(key)?.direct, bulk=readQuote?.(key);
    if(!direct)return bulk;
    if(!bulk||direct.time>bulk.time)return direct;
    if(direct.time<bulk.time)return bulk;
    if(bulk.sequence!=null&&BigInt(bulk.sequence)>BigInt(direct.sequence))return bulk;
    return direct;
  }
  function tradeDetails(key,now=Date.now()){
    const market=markets.get(key),feed=tradeFeeds.get(market?.venue);
    if(!feed?.entries.has(key))return;
    syncDiagnostics(market.venue);
    if(!feed.meter.enabled)return;
    const q=latest(key),direct=market.direct;
    return {path:!q?"waiting":q===direct?"chart":"scanner",chartTime:direct?.time,
      scannerTime:readQuote?.(key)?.time,chartRate:feed.meter.symbolRate(market.pair,now),
      chartReceived:direct?.trace?.received,chartSequence:direct?.trace?.sequence};
  }
  function syncDiagnostics(venue){
    const feed=tradeFeeds.get(venue);
    if(!feed)return;
    const enabled=diagnostics(venue);
    if(enabled===feed.meter.enabled)return;
    feed.meter.enable(enabled);
    for(const {market} of feed.entries.values())if(market.direct)market.direct.trace=undefined;
  }
  function refreshTrades() {
    if(!subscribeTrades)return;
    const groups=new Map();
    for(const market of markets.values()){
      const {venue,pair,key}=market, product=resolveProduct(venue,pair);
      if(!product||product.pair!==pair||!supportsTrades(venue,product)){
        market.direct=market.productId=undefined;
        continue;
      }
      if(!groups.has(venue))groups.set(venue,new Map());
      const entries=groups.get(venue);
      // Each venue has at most one extra socket. Excess windows keep the
      // normal stream until space becomes available on the shared socket.
      if(entries.size>=100){market.direct=market.productId=undefined;continue;}
      if(market.productId!==product.id)market.direct=undefined;
      market.productId=product.id;
      entries.set(key,{market,product,id:product.id});
    }
    for(const [venue,feed] of tradeFeeds){
      const next=groups.get(venue);
      if(next?.size===feed.entries.size && [...next].every(([key,item])=>{
        const old=feed.entries.get(key);
        return old?.market===item.market&&old.id===item.id;
      })){
        groups.delete(venue);
        continue;
      }
      tradeFeeds.delete(venue);
      clearTimeout(feed.timer);
      feed.stop?.();
    }
    for(const [venue,entries] of groups){
      const feed={entries,meter:sourceMeter(diagnostics(venue))};
      tradeFeeds.set(venue,feed);
      const receive=(pair,price,time,id)=>{
        if(tradeFeeds.get(venue)!==feed)return;
        const market=entries.get(venue+"/"+pair)?.market;
        const now=Date.now();
        if(!market||!Number.isFinite(price)||price<=0||!Number.isSafeInteger(time)||
          time<=0||now-time>=60000||time>now+clockTolerance)return;
        let sequence;
        try{sequence=parseSequence(id);}catch{return;}
        const previous=market.direct;
        if(previous&&(time<previous.time||time===previous.time&&BigInt(sequence)<=BigInt(previous.sequence)))return;
        syncDiagnostics(venue);
        const quote={price,time,sequence};
        Object.defineProperty(quote,"trace",{value:feed.meter.quote(pair,time,sequence,price),writable:true});
        market.direct=quote;
      };
      // Debounce arrow-key navigation. Cancel immediately on last viewer
      // exit or opt-out, including while a subscription is still pending.
      feed.timer=setTimeout(()=>{
        if(tradeFeeds.get(venue)!==feed)return;
        try{
          const stop=subscribeTrades(venue,[...entries.values()].map(e=>e.product),receive);
          if(tradeFeeds.get(venue)===feed)feed.stop=stop;
          else stop();
        }catch{
          if(tradeFeeds.get(venue)===feed){
            tradeFeeds.delete(venue);
            for(const {market} of entries.values())market.direct=undefined;
          }
        }
      },150).unref();
    }
  }

  function remove(viewer) {
    if (!viewers.delete(viewer)) return;
    const {res, disconnect, drain} = viewer;
    for (const event of ["close","finish","error"]) res.off(event,disconnect);
    res.off("drain",drain);
    clearTimeout(viewer.flushTimer);
    for (const entry of viewer.charts) {
      entry.viewers.delete(viewer);
      if (!entry.viewers.size) charts.delete(entry.key);
    }
    for (const market of viewer.markets) {
      market.viewers.delete(viewer);
      if (!market.viewers.size) markets.delete(market.key);
    }
    viewer.pending.clear();
    viewer.invalid.clear();
    if (!viewers.size) {
      clearInterval(heartbeat);
      heartbeat = undefined;
      clearInterval(quoteTimer);
      quoteTimer = undefined;
    }
    if (!closed) refresh();
  }

  function write(viewer, message) {
    const {res} = viewer;
    if (res.destroyed || res.writableEnded) {
      remove(viewer);
      return false;
    }
    try {
      viewer.lastWrite = Date.now();
      if (res.write(message)) return true;
      viewer.blocked = true; // write(false) accepted this frame into Node's output buffer.
    } catch {
      remove(viewer);
      res.destroy();
    }
    return false;
  }

  function flush(viewer) {
    if (viewer.blocked || !viewers.has(viewer)) return;
    for (const [key,message] of viewer.invalid) {
      viewer.invalid.delete(key);
      if (!write(viewer,message)) return;
    }
    for (const [key,item] of viewer.pending) {
      viewer.pending.delete(key);
      if (!write(viewer,item.message)) return;
    }
  }

  function schedule(viewer) {
    if (viewer.blocked || viewer.flushTimer !== undefined) return;
    viewer.flushTimer = setTimeout(() => {
      viewer.flushTimer = undefined;
      flush(viewer);
    },flushMs).unref();
  }

  function queueInvalidate(viewer, market) {
    for (const [key,item] of viewer.pending) {
      if (item.market === market) viewer.pending.delete(key);
    }
    viewer.invalid.set(market.key,market.invalidate);
    schedule(viewer);
  }

  function invalidate(venue, pair) {
    const market = markets.get(venue + "/" + pair);
    if (market) for (const viewer of market.viewers) queueInvalidate(viewer,market);
  }

  function receive(entry, bar) {
    if (!validCandle(bar)) return;
    const {venue,pair,interval,market} = entry;
    const {time,open,high,low,close,volume} = bar;
    const previous = entry.latestTime;
    if (entry.resyncOnNextBar) {
      entry.resyncOnNextBar = false;
      entry.latestTime = time;
      invalidate(venue,pair);
      return;
    }
    if (previous === undefined || time > previous) entry.latestTime = time;
    // Refresh missing or corrected history. A forward jump also carries a valid
    // new candle, which may be the only update on a thinly traded market.
    if (previous !== undefined && (time < previous || time > previous + interval * 60)) {
      invalidate(venue,pair);
      if (time < previous) return;
    }
    const key = entry.key + "/" + time;
    const item = {market,message:frame("candle",{venue,pair,interval,bar:{time,open,high,low,close,volume}})};
    for (const viewer of entry.viewers) {
      // Fast viewers receive the refresh notice before newly observed bars.
      // Slow viewers recover by reading history once their response drains.
      if (viewer.blocked && viewer.invalid.has(market.key)) continue;
      if (viewer.pending.size >= maxPendingBars && !viewer.pending.has(key)) {
        queueInvalidate(viewer,market);
        continue;
      }
      viewer.pending.set(key,item);
      schedule(viewer);
    }
  }

  function refresh() {
    if (closed) return;
    refreshTrades();
    const wanted = new Map();
    for (const chart of charts.values()) {
      const {venue,pair,interval} = chart, product = resolveProduct(venue,pair);
      if (!product || !supports(venue,interval,product)) continue;
      if (!wanted.has(venue)) wanted.set(venue,new Map());
      // The native adapter uses the symbol ID and pair; quote/tick metadata does not change a subscription.
      wanted.get(venue).set(chart.key,{chart,product,interval,id:product.id,pair:product.pair});
    }
    for (const [venue,current] of subscriptions) {
      const next = wanted.get(venue);
      if (next?.size === current.entries.size && [...next].every(([key,item]) => {
        const prior = current.entries.get(key);
        return prior && prior.id === item.id && prior.pair === item.pair;
      })) {
        wanted.delete(venue);
        continue;
      }
      subscriptions.delete(venue);
      current.stop();
      for (const [key,prior] of current.entries) {
        if (charts.get(key) !== prior.chart || prior.chart.latestTime === undefined) continue;
        // Replacing a socket can miss the final update to a bucket even without a timestamp gap.
        prior.chart.resyncOnNextBar = true;
        const replacement = next?.get(key);
        if (!replacement || replacement.id !== prior.id || replacement.pair !== prior.pair) invalidate(venue,prior.chart.pair);
      }
    }
    for (const [venue,entries] of wanted) {
      const selectedPairs = new Set([...entries.values()].map(item => item.chart.pair));
      const current = {entries,stop:() => {}};
      subscriptions.set(venue,current);
      const onCandle = (pair,interval,bar) => {
        if (subscriptions.get(venue) !== current) return;
        const item = entries.get(venue + "/" + pair + "/" + interval);
        if (item) receive(item.chart,bar);
      };
      const onInvalidate = (pair,interval) => {
        if (subscriptions.get(venue) !== current || !selectedPairs.has(pair)) return;
        for (const item of entries.values()) {
          const chart = item.chart;
          if (chart.pair === pair && (interval === undefined || chart.interval === interval))
            chart.resyncOnNextBar = true;
        }
        invalidate(venue,pair);
      };
      try {
        const stop = subscribe(venue,[...entries.values()].map(({product,interval}) => ({product,interval})),onCandle,onInvalidate);
        if (subscriptions.get(venue) === current) current.stop = stop;
        else stop();
      } catch {
        if (subscriptions.get(venue) !== current) continue;
        subscriptions.delete(venue); // A later refresh can retry this venue.
        for (const pair of selectedPairs) invalidate(venue,pair);
      }
    }
  }

  function keepAlive() {
    const now = Date.now();
    for (const viewer of viewers) {
      const idleMs = now - viewer.lastWrite;
      if (viewer.res.destroyed || viewer.res.writableEnded) remove(viewer);
      else if (viewer.blocked && idleMs >= 3 * heartbeatMs) {
        remove(viewer);
        viewer.res.destroy();
      } else if (!viewer.blocked && idleMs >= heartbeatMs) write(viewer,": keep-alive\n\n");
    }
  }

  // Only sample subscribed markets. Slow clients catch up from the latest cache
  // after drain, without queuing a backlog of obsolete prices.
  function publishQuotes() {
    const time = Date.now();
    for (const viewer of viewers) {
      if (viewer.blocked) continue;
      const quotes = [];
      for (const market of viewer.markets) {
        const {key}=market,q=latest(key),prior=viewer.sent.get(key);
        if (!q || time - q.time >= 60000 || prior===q || prior?.time>q.time) continue;
        if(prior&&prior.time===q.time&&prior.sequence!=null&&q.sequence!=null&&
          BigInt(q.sequence)<=BigInt(prior.sequence))continue;
        viewer.sent.set(key,q);
        const row=[key,q.price,q.time];
        const direct=q===market.direct;
        const stamp=direct?(diagnostics(market.venue)?q.trace:null):traceQuote?.(key,q);
        if(stamp && stamp.event===q.time && stamp.price===q.price) {
          row.push({sequence:stamp.sequence,event:stamp.event,received:stamp.received,sent:time,...(direct&&{path:"chart"})});
        }
        // This is an exchange trade ID, independent of the optional local
        // diagnostic counter. Send it losslessly across snapshot/stream races.
        if(market.productId&&q.sequence!=null)row[4]=q.sequence;
        quotes.push(row);
      }
      if (quotes.length) write(viewer,frame("quotes",{time,quotes}));
    }
  }

  function open(res, selections) {
    if (closed || res.destroyed || res.writableEnded) { res.end(); return; }
    res.writeHead(200,{"Content-Type":"text/event-stream","Cache-Control":"no-store, no-transform","X-Accel-Buffering":"no"});
    res.flushHeaders();
    const viewer = {res,sent:new Map(),charts:new Set(),markets:new Set(),pending:new Map(),invalid:new Map(),blocked:false};
    viewer.disconnect = () => remove(viewer);
    viewer.drain = () => { viewer.blocked = false; flush(viewer); };
    for (const event of ["close","finish","error"]) res.once(event,viewer.disconnect);
    res.on("drain",viewer.drain);
    viewers.add(viewer);
    for (const {venue,pair,interval} of selections) {
      const marketKey = venue + "/" + pair, key = marketKey + "/" + interval;
      if (!markets.has(marketKey)) markets.set(marketKey,{key:marketKey,venue,pair,viewers:new Set(),invalidate:frame("invalidate",{venue,pair})});
      const market = markets.get(marketKey);
      if (!charts.has(key)) charts.set(key,{key,venue,pair,interval,market,viewers:new Set()});
      const chart = charts.get(key);
      chart.viewers.add(viewer);
      viewer.charts.add(chart);
      market.viewers.add(viewer);
      viewer.markets.add(market);
    }
    write(viewer,": connected\n\n");
    if (!viewers.has(viewer)) return;
    if (readQuote||subscribeTrades) quoteTimer ??= setInterval(publishQuotes,10).unref();
    heartbeat ??= setInterval(keepAlive,heartbeatMs).unref();
    refresh();
  }

  function close() {
    if (closed) return;
    closed = true;
    for(const [venue,feed] of tradeFeeds){
      tradeFeeds.delete(venue);
      clearTimeout(feed.timer);
      feed.stop?.();
    }
    for (const [venue,current] of subscriptions) {
      subscriptions.delete(venue);
      current.stop();
    }
    for (const viewer of viewers) {
      remove(viewer);
      viewer.res.end();
    }
  }

  function stats(venue) {
    let consumers=0,queued=0;
    const active=[];
    for(const [key,market] of markets) {
      if(!key.startsWith(venue+"/"))continue;
      consumers+=market.viewers.size;
      active.push(key);
    }
    for(const viewer of viewers)
      for(const item of viewer.pending.values())if(item.market.key.startsWith(venue+"/"))queued++;
    return {consumers,queued,active:active.slice(0,32),subscriptions:subscriptions.get(venue)?.entries.size||0};
  }
  return {open,invalidate,refresh,close,stats,latest,tradeDetails,syncDiagnostics};
}
