import {mergeCandlePage} from "./market-price.js";

export const candleChartKey = ({venue,pair,interval}) => [venue,pair,interval].join("/");

// Keep a private copy of the wire data, isolated from gap repair, chart
// transforms and incoming trades. Bound both the number and size of pages.
export function candlePages(api) {
  const pages = new Map();
  let characters = 0;
  function forget(url) {
    const cached = pages.get(url);
    if (cached) {
      characters -= cached.history.length;
      pages.delete(url);
    }
  }
  return async function read(url, options = {}) {
    if (/[?&](facts|earlier|before|usd)(?:=|&|$)/.test(url)) return api(url,options);
    const prior = pages.get(url);
    const reply = await api(url,{...options,headers:{"X-XA-Candle-Page":prior?.prefix ?? "start"}});
    if (options.signal?.aborted) throw options.signal.reason;
    if (reply?.reuse !== undefined) {
      if (prior && reply.reuse === prior.prefix && reply.tail?.time === prior.time) {
        if (pages.get(url) === prior) {
          pages.delete(url);
          pages.set(url,prior);
        }
        const bars = JSON.parse(prior.history);
        bars.push(reply.tail);
        return bars;
      }
      // A stale or incompatible response must never become a one-row page.
      forget(url);
      return api(url,options);
    }
    forget(url);
    const bars = reply?.bars;
    if (Array.isArray(bars) && bars.length > 1 && typeof reply.prefix === "string" && /^[A-Za-z0-9_-]{43}$/.test(reply.prefix)) {
      const history = JSON.stringify(bars.slice(0,-1));
      if (history.length <= 262144) {
        while (pages.size >= 64 || characters + history.length > 4194304)
          forget(pages.keys().next().value);
        pages.set(url,{history,prefix:reply.prefix,time:bars.at(-1).time});
        characters += history.length;
      }
    }
    return reply?.prefix && bars ? bars : reply;
  };
}

// Share quotes already received by visible charts with the watchlist. Keep
// exchange and pair together, and never let a slow bulk reply rewind a tick.
export function watchQuotes(){
  const quotes=new Map();
  function record(key,q,now){
    if(!Number.isFinite(now)||!Number.isFinite(q?.price)||q.price<=0||
       !Number.isFinite(q.time)||q.time>now||now-q.time>=15000)return false;
    const prior=quotes.get(key);
    if(olderQuote(q,prior)||prior?.time===q.time&&prior.price===q.price&&prior.sequence===q.sequence)return false;
    quotes.delete(key);
    quotes.set(key,{price:q.price,time:q.time,sequence:q.sequence});
    if(quotes.size>64)quotes.delete(quotes.keys().next().value);
    return true;
  }
  function get(key,stats,now){
    const q=quotes.get(key);
    if(!q||q.time>now||now-q.time>=15000||stats?.time>q.time)return stats;
    return {...stats,last:q.price,time:q.time};
  }
  return {record,get};
}

export function olderQuote(next,prior){
  if(!prior||!next)return false;
  if(next.time!==prior.time)return next.time<prior.time;
  if(next.sequence==null||prior.sequence==null)return false;
  return BigInt(next.sequence)<BigInt(prior.sequence);
}

// Each update carries the complete exchange candle. Keep the latest version of
// each bucket so a slower history response cannot undo a tick received after it began.
export function chartCandleStream({onUpdate, onQuotes, connect = url => new EventSource(url), delay = 200}) {
  let source, subscription = "", timer, version = 0;
  let markets = new Map(), pending = new Map(), invalidated = new Set();
  const history = new Map();
  const liveBars = new WeakSet();
  function schedule() {
    timer ??= setTimeout(() => {
      timer = undefined;
      const updates = pending, refresh = invalidated;
      pending = new Map();
      invalidated = new Set();
      onUpdate(updates,refresh);
    }, delay);
  }
  function setCharts(charts) {
    const next = new Map(charts.map(market => [candleChartKey(market),market.venue + "/" + market.pair]));
    const query = new URLSearchParams([...next.keys()].sort().map(key => ["chart",key])).toString();
    if (query === subscription) return;
    subscription = query;
    source?.close();
    source = undefined;
    for (const key of history.keys()) if (!next.has(key)) history.delete(key);
    for (const key of pending.keys()) if (!next.has(key)) pending.delete(key);
    markets = next;
    invalidated.clear();
    if (!query) {
      clearTimeout(timer);
      timer = undefined;
      return;
    }
    let stream;
    try { stream = connect("/api/charts/stream?" + query); }
    catch { return; } // The existing history timer also works without EventSource.
    source = stream;
    stream.addEventListener("error", () => {
      if (source !== stream) return;
      history.clear();
      pending.clear();
    });
    stream.addEventListener("open", () => {
      if (source !== stream) return;
      history.clear();
      pending.clear();
      for (const market of markets.values()) invalidated.add(market);
      schedule();
    });
    function listen(type, receive) {
      stream.addEventListener(type,event => {
        if (source !== stream) return;
        let data;
        try { data = JSON.parse(event.data); } catch { return; }
        if (data && typeof data === "object") receive(data);
      });
    }
    if (onQuotes) listen("quotes", ({time,quotes}) => {
      if (!Number.isFinite(time) || !Array.isArray(quotes)) return;
      const wanted = new Set(markets.values()), changes = new Map();
      for (const row of quotes) {
        if (!Array.isArray(row)) continue;
        const [key,price,stamp,trace,sequence] = row;
        if(sequence!=null&&!(Number.isSafeInteger(sequence)&&sequence>=0)&&
           !(typeof sequence==="string"&&/^\d{1,20}$/.test(sequence)))continue;
        if (wanted.has(key) && Number.isFinite(price) && Number.isFinite(stamp) && time-stamp<60000){
          const next={price,time:stamp,...(trace && {trace}),...(sequence!=null&&{sequence})};
          if(!olderQuote(next,changes.get(key)))changes.set(key,next);
        }
      }
      if (changes.size) onQuotes(changes,time);
    });
    listen("invalidate", ({venue,pair}) => {
      const market = venue + "/" + pair;
      if (![...markets.values()].includes(market)) return;
      for (const [key, name] of markets) if (name === market) {
        history.delete(key);
        pending.delete(key);
      }
      invalidated.add(market);
      schedule();
    });
    listen("candle", data => {
      const key = candleChartKey(data), bar = data.bar;
      if (!markets.has(key) || !bar || !Number.isSafeInteger(bar.time) ||
          ![bar.open,bar.high,bar.low,bar.close,bar.volume].every(Number.isFinite)) return;
      const records = history.get(key) ?? new Map();
      history.set(key,records);
      liveBars.add(bar);
      records.set(bar.time,{version:++version,bar});
      if (!pending.has(key)) pending.set(key,new Map());
      pending.get(key).set(bar.time,bar);
      if (records.size > 256) records.delete(Math.min(...records.keys()));
      schedule();
    });
  }
  function since(key, start, restTail, timeScale = 1) {
    const interval = Number(key.slice(key.lastIndexOf("/") + 1));
    const now = Date.now()/1000;
    const tailTime = restTail && restTail.time/timeScale;
    return [...(history.get(key)?.values() ?? [])].filter(({version,bar}) => {
      if (bar.time === tailTime && restTail.volume > bar.volume) return false;
      if (version > start) return true;
      // REST candle pages can be cached. Protect only the still-open,
      // higher-volume or absent tail from observations made before the request.
      return restTail && bar.time <= now && now < bar.time + interval*60 &&
        (bar.time > tailTime || bar.time === tailTime && bar.volume > restTail.volume);
    }).sort((a,b) => a.bar.time-b.bar.time).map(({bar}) => {
      if (timeScale === 1) return bar;
      const converted = {...bar,time:bar.time*timeScale};
      liveBars.add(converted);
      return converted;
    });
  }
  return {
    setCharts,
    close() { setCharts([]); },
    get connected() { return Boolean(source); },
    get version() { return version; },
    since,
    reconcile(key, start, current, page, timeScale = 1) {
      const tail = page.at(-1);
      const newer = since(key,start,tail,timeScale);
      // An invalidation or disconnect releases unconfirmed stream-only bars.
      // Keep all older loaded history. Fresh REST can then correct the tail.
      let end = current.length;
      while (end && current[end-1].time > tail.time && liveBars.has(current[end-1])) end--;
      const retained = end === current.length ? current : current.slice(0,end);
      return mergeCandlePage(mergeCandlePage(retained,page,true),newer);
    },
  };
}
