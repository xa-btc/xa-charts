import {parseSequence} from "./trade-sequence.js";

export const bitgetPerpetuals = new Map([
  ["Bitget-Perp","USDT-FUTURES"], ["Bitget-USDC","USDC-FUTURES"], ["Bitget-Inverse","COIN-FUTURES"],
]);
const currencies = {"USDT-FUTURES":"USDT","USDC-FUTURES":"USDC","COIN-FUTURES":"USD"};

async function marketData(read, path, params) {
  const payload = await read("https://api.bitget.com/api/v3/market/" + path + "?" + new URLSearchParams(params));
  if (payload?.code !== "00000" || !Array.isArray(payload.data))
    throw Error("Bitget " + path + ": " + (payload?.msg || "invalid response"));
  return payload.data;
}

export async function bitgetContracts(read, category) {
  const rows = await marketData(read,"instruments",{category});
  const products = [];
  for (const row of rows) {
    if (row?.category !== category || typeof row.type !== "string" || typeof row.status !== "string")
      throw Error("Invalid Bitget " + category + " instrument");
    if (row.type !== "perpetual" || row.status !== "online") continue;
    const tick = Number(row.priceMultiplier);
    if (typeof row.symbol !== "string" || !row.symbol || typeof row.baseCoin !== "string" || !row.baseCoin ||
        row.quoteCoin !== currencies[category] || !(tick > 0) || !Number.isFinite(tick))
      throw Error("Invalid Bitget perpetual specification: " + row.symbol);
    products.push({id:row.symbol,pair:row.baseCoin + "-" + row.quoteCoin,tick});
  }
  return products;
}

// /history-candles accepts at most 100 rows and excludes its end boundary.
// Both linear and inverse candles put base-coin volume in column 5 and quote
// turnover in column 6. Inverse trade-message quantities use different units.
export async function bitgetCandleRows(read, category, symbol, minutes, before) {
  const interval = {1:"1m",3:"3m",5:"5m",15:"15m",30:"30m",60:"1H",240:"4H",1440:"1Dutc"}[minutes];
  if (!interval) throw Error("Unsupported Bitget perpetual candle interval");
  const result = new Map(), duration = minutes * 60000;
  let end = Math.ceil(before * 1000 / duration) * duration;
  do {
    const limit = end ? 100 : 300;
    const rows = await marketData(read,end ? "history-candles" : "candles",
      {category,symbol,interval,limit,...(end && {endTime:end})});
    let oldest = Infinity;
    for (const row of rows) {
      if (!Array.isArray(row) || row.length < 7) throw Error("Invalid Bitget perpetual candle");
      const time = Number(row[0]);
      if (!(time > 0) || !Number.isSafeInteger(time) || time % 1000 !== 0) throw Error("Invalid Bitget candle timestamp");
      if (end && time >= end) continue;
      oldest = Math.min(oldest,time);
      if (!before || time < before * 1000) result.set(time,[time/1000,...row.slice(1,6)]);
    }
    if (!end || rows.length < limit || !Number.isFinite(oldest)) break;
    end = oldest;
  } while (result.size < 300);
  return [...result.values()];
}

function bitgetSubscriptions(subscribe, venue, catalog, topic, receive, onSubscription) {
  const instType = venue === "Bitget" ? "spot" : bitgetPerpetuals.get(venue).toLowerCase();
  const legacySpot = venue === "Bitget" && topic === "publicTrade";
  const stops = [];
  for (let i = 0; i < catalog.length; i += 200) {
    const group = new Map(catalog.slice(i,i+200).map(p => [p.id,p.pair]));
    const channel = topic === "ticker" ? "books" : "trades";
    const label = i ? venue + " " + channel + " " + (1+i/200) : (topic === "ticker" ? venue + " books" : venue);
    const match = arg => legacySpot ? arg?.instType === "SPOT" && arg.channel === "trade" && group.has(arg.instId) :
      arg?.instType === instType && arg.topic === topic && group.has(arg.symbol);
    const key = arg => legacySpot ? arg?.instId : arg?.symbol;
    stops.push(subscribe(label,legacySpot ? "wss://ws.bitget.com/v2/ws/public" : "wss://ws.bitget.com/v3/ws/public",[...group.keys()],50,
      (ws,keys) => ws.send(JSON.stringify({op:"subscribe",args:keys.map(symbol => legacySpot ?
        {instType:"SPOT",channel:"trade",instId:symbol} : {instType,topic,symbol})})),
      msg => {
        const id = key(msg.arg);
        if (msg.event === "error") return {error:msg.msg || "Bitget subscription rejected",keys:group.has(id) ? [id] : null};
        if (match(msg.arg) || (legacySpot && !onSubscription && msg.arg?.instType == null && msg.arg?.channel === "trade" && group.has(id))) {
          if (msg.event === "subscribe") return {keys:[id]};
          if (msg.event === "unsubscribe") return {removed:[id]};
        }
      },
      msg => {
        if (onSubscription && msg.action === "update" && (!msg.arg || !key(msg.arg))) throw Error("Bitget trade update omitted its symbol");
        if (match(msg.arg)) receive(msg,group.get(key(msg.arg)));
      },ws => {
        const timer = setInterval(() => { if (ws.readyState === 1) ws.send("ping"); },25000);
        return () => clearInterval(timer);
      },onSubscription));
  }
  return () => stops.forEach(stop => stop());
}

export function bitgetTradeStream(subscribe, venue, catalog, acceptBatch, sizedTrade, onSubscription) {
  const spot = venue === "Bitget";
  return bitgetSubscriptions(subscribe,venue,catalog,"publicTrade",(msg,pair) => {
    if (msg.action !== "update") return;
    if (!Array.isArray(msg.data)) {
      sizedTrade?.(pair,NaN);
      return;
    }
    const ticks = [];
    for (const trade of msg.data) {
      const id = spot ? trade?.tradeId : trade?.i, stamp = spot ? trade?.ts : trade?.T;
      const rawPrice = spot ? trade?.price : trade?.p;
      const price = typeof rawPrice === "number" && Number.isFinite(rawPrice) ? rawPrice : tickerNumber(rawPrice);
      const time = typeof stamp === "number" || typeof stamp === "string" && /^\d+$/.test(stamp) ? Number(stamp) : NaN;
      let sequence = null;
      if (typeof id === "string" && /^(?:0|[1-9]\d{0,19})$/.test(id)) {
        try { sequence = parseSequence(id); } catch { /* An out-of-range fill cannot be journaled. */ }
      }
      const quoteValid = price > 0 && time > 0 && Number.isSafeInteger(time);
      if (!quoteValid || sequence === null) {
        sizedTrade?.(pair,NaN);
        // Spot quotes have historically accepted a price/time without a fill ID.
        if (!spot || !quoteValid) continue;
      }
      ticks.push({price,time,sequence,size:spot ? trade.size : trade.v});
    }
    if (!ticks.length) return;
    const spotQuotes = spot && ticks.map(t => [venue,pair,t.price,t.time]);
    if (spot && !sizedTrade) return acceptBatch(spotQuotes);
    // Sort on the exchange's execution ID, never its link ID or publication time.
    ticks.sort((a,b) => {
      if (a.time !== b.time) return a.time-b.time;
      const left = BigInt(a.sequence ?? 0), right = BigInt(b.sequence ?? 0);
      return left < right ? -1 : left > right ? 1 : 0;
    });
    for (const t of ticks) if (t.sequence !== null) sizedTrade?.(pair,t.price,t.size,t.time,t.sequence);
    acceptBatch(spotQuotes || ticks.map(t => [venue,pair,t.price,t.time,t.sequence]));
  },onSubscription);
}

function tickerNumber(value) {
  if (typeof value !== "string" || !/^\d+(?:\.\d+)?$/.test(value)) return 0;
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function bitgetBookStream(subscribe, venue, catalog, acceptBook) {
  return bitgetSubscriptions(subscribe,venue,catalog,"ticker",(msg,pair) => {
    if (msg.action !== "snapshot" || !Array.isArray(msg.data) || !Number.isSafeInteger(msg.ts) || msg.ts <= 0) return;
    for (const row of msg.data) {
      if (!row) continue;
      const bid = tickerNumber(row.bid1Price), ask = tickerNumber(row.ask1Price);
      if (bid > 0 && ask >= bid && tickerNumber(row.bid1Size) > 0 && tickerNumber(row.ask1Size) > 0)
        acceptBook(venue,pair,bid,ask,msg.ts);
    }
  });
}
