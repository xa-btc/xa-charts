import {candleRow, quoteSubscriptions, quotes} from "./markets.js";

const binanceUrls = new Map([
  ["Binance","wss://data-stream.binance.vision/ws"],
  ["Binance.US","wss://stream.binance.us:9443/ws"],
  ["Binance-Perp","wss://fstream.binance.com/market/ws"],
  ["Binance-Inverse","wss://dstream.binance.com/ws"],
]);
const binancePeriods = new Map([[1,"1m"],[3,"3m"],[5,"5m"],[15,"15m"],[30,"30m"],[60,"1h"],[240,"4h"],[1440,"1d"]]);
const krakenPeriods = new Set([1,5,15,30,60,240,1440]);
let nextSocket = 0;

// Match the scanner's native trade IDs. No tick journal, book or scanner
// callbacks are installed here. Candle volume still comes from the bar feed.
export function supportsChartTrades(venue,product) {
  return (venue==="Coinbase"||binanceUrls.has(venue))&&!!product?.id&&!!product.pair&&
    !product.reference&&!product.historyPair;
}
export function subscribeChartTrades(venue,products,emit) {
  if(!products.length||products.length>100||products.some(p=>!supportsChartTrades(venue,p)))
    throw Error("Unsupported visible chart subscription");
  return quotes(venue,products,(_venue,pair,price,time,id)=>emit(pair,price,time,id),
    undefined,undefined,undefined,venue+" chart trades");
}

export function supportsChartCandles(venue, interval, product) {
  if (venue === "Coinbase") {
    // Advanced Trade aliases most USDC books to USD. Preserve the chart's market identity.
    const id = product?.id;
    return interval === 5 && (!id?.endsWith("-USDC") || id === "USDT-USDC" || id === "EURC-USDC");
  }
  if (venue === "Kraken") return krakenPeriods.has(interval);
  return binanceUrls.has(venue) && binancePeriods.has(interval);
}

function coinbaseSocket(connect, publish) {
  return connect("wss://advanced-trade-ws.coinbase.com",
    (ws,product_ids) => ws.send(JSON.stringify({type:"subscribe",channel:"candles",product_ids})),
    message => {
      if (message.type === "error" || message.channel === "error") return {error:message.message || "Coinbase candle subscription rejected"};
      if (message.channel !== "subscriptions") return;
      const keys = message.events?.flatMap(event => event.subscriptions?.candles || []);
      if (keys?.length) return {keys,activeTrades:new Set(keys)};
    },
    message => {
      if (message.channel !== "candles") return;
      for (const event of message.events) {
        if (event.type === "snapshot" || event.type === "update")
          publish(event.candles, event.type === "snapshot", row => row.product_id, row => row.start);
      }
    },
    ws => ws.send(JSON.stringify({type:"subscribe",channel:"heartbeats"})),
  );
}

function krakenSocket(connect, publish, interval) {
  return connect("wss://ws.kraken.com/v2",
    (ws,symbol,id) => ws.send(JSON.stringify({method:"subscribe",req_id:id,params:{channel:"ohlc",symbol,interval,snapshot:true}})),
    message => {
      if (message.success === false) return {id:message.req_id,error:message.error || "Kraken candle subscription rejected"};
      const result = message.result;
      if (result?.channel !== "ohlc" || !result.symbol || result.interval !== interval || !message.success) return;
      if (message.method === "subscribe") return {keys:[result.symbol]};
      if (message.method === "unsubscribe") return {removed:[result.symbol]};
    },
    message => {
      if (message.channel === "ohlc" && (message.type === "snapshot" || message.type === "update"))
        publish(message.data, message.type === "snapshot", row => row.interval === interval ? row.symbol : null,
          row => Date.parse(row.interval_begin) / 1000);
    },
  );
}

function binanceSocket(connect, publish, venue) {
  return connect(binanceUrls.get(venue),
    (ws,params,id) => ws.send(JSON.stringify({method:"SUBSCRIBE",params,id})),
    message => message.code !== undefined ? {id:message.id,error:message.msg || "Binance candle subscription rejected"} :
      message.result === null && message.id != null ? {id:message.id} : null,
    message => {
      const k = message.k;
      if (message.e !== "kline" || !k?.s || message.s !== k.s) return;
      // COIN-M reports contract count in v and traded base-asset quantity in q.
      const row = {open:k.o,high:k.h,low:k.l,close:k.c,volume:venue === "Binance-Inverse" ? k.q : k.v};
      publish([row], false, () => k.s.toLowerCase() + "@kline_" + k.i, () => Number.isSafeInteger(k.t) ? k.t / 1000 : NaN);
    },
  );
}

export function subscribeChartCandles(venue, products, emit, onInvalidate) {
  const groups = new Map();
  for (const {product,interval} of products) {
    if (!product?.id || !product.pair || !supportsChartCandles(venue,interval,product)) continue;
    // Kraken assigns one interval to an entire subscribe request.
    const groupId = venue === "Kraken" ? interval : 0;
    if (!groups.has(groupId)) groups.set(groupId,new Map());
    const key = venue === "Kraken" ? product.pair.replace("-","/") : venue === "Coinbase" ? product.id :
      product.id.toLowerCase() + "@kline_" + binancePeriods.get(interval);
    groups.get(groupId).set(key,{pair:product.pair,interval});
  }
  const stops = [];
  let stopped = false;
  for (const [groupId,group] of groups) {
    const entries = [...group];
    for (let start = 0; start < entries.length; start += 100) {
      const members = new Map(entries.slice(start,start+100)), lastTimes = new Map(), liveKeys = new Set();
      function invalidate(key) {
        if (liveKeys.delete(key) && !stopped) onInvalidate?.(members.get(key).pair,members.get(key).interval);
      }
      function publish(rows, snapshot, keyFor, timeFor) {
        // Coinbase and Kraken include past candles in initial snapshots. History comes from REST.
        const latest = new Map();
        for (const row of rows) {
          if (stopped) return;
          const key = keyFor(row), member = members.get(key);
          if (!member) continue;
          const [time,open,high,low,close,volume] = candleRow(venue,[timeFor(row),row.open,row.high,row.low,row.close,row.volume]);
          if (time % (member.interval * 60)) throw Error("Misaligned " + venue + " candle");
          if (time < (lastTimes.get(key) ?? -1)) continue;
          const bar = {time,open,high,low,close,volume};
          lastTimes.set(key,time);
          liveKeys.add(key);
          if (snapshot) latest.set(key,bar);
          else emit(member.pair,member.interval,bar);
        }
        for (const [key,bar] of latest) {
          if (stopped) return;
          const member = members.get(key);
          emit(member.pair,member.interval,bar);
        }
      }
      function connect(url,send,ack,receive,open) {
        return quoteSubscriptions(venue + " chart candles " + ++nextSocket,url,[...members.keys()],100,
          send,ack,receive,ws => {
            open?.(ws);
            // A snapshot may arrive before acknowledgement. Invalidate it when the
            // stream retires, before the replacement can publish its own snapshot.
            return () => {
              let failed=false;
              for (const key of liveKeys) {
                try { invalidate(key); } catch { failed=true; }
              }
              if (failed) throw Error("Candle invalidation failed");
            };
          },(key,active) => active ? liveKeys.add(key) : invalidate(key));
      }
      const stop = venue === "Coinbase" ? coinbaseSocket(connect,publish) :
        venue === "Kraken" ? krakenSocket(connect,publish,groupId) : binanceSocket(connect,publish,venue);
      stops.push(stop);
    }
  }
  return () => {
    stopped = true;
    for (const stop of stops) stop();
  };
}
