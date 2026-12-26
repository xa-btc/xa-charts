import { sourceRequest } from "./source-controls.js";
import { json, stream } from "./markets.js";
import { period, bucketStart, closeTime, aggregate, deribitIndices } from "./pine-data.js";

const listings = new Map();
const purrPerpetual = {
  venue:"HIP3XYZ", ticker:"PURRDATUSDC.P", feed:"xyz:PURRDAT", source:"Hyperliquid",
  type:"crypto", currency:"USDC", tick:0.000001, minmove:1, pricescale:1000000,
  timezone:"Etc/UTC", session:"24x7",
};
listings.set("HIP3XYZ:PURRDATUSDC.P", purrPerpetual);
for (const [ticker, multiplier] of Object.entries({WALCL:1e6, WTREGEN:1e6, RRPONTSYD:1e9, M2SL:1e9}))
  listings.set("FRED:" + ticker, {venue:"FRED", ticker, feed:ticker, unit:"USD", multiplier});
for (const ticker of ["DFII10", "SOFR", "UNRATE", "BAMLH0A0HYM2"])
  listings.set("FRED:" + ticker, {venue:"FRED", ticker, feed:ticker, unit:"percent"});
listings.set("ECONOMICS:USM2", {venue:"ECONOMICS", ticker:"USM2", feed:"M2SL", unit:"USD", multiplier:1e9});
for (const [ticker, feed, unit] of [
  ["BTC_MVRV", "CapMVRVCur", "ratio"], ["BTC_MVRVZ", "CapMVRVZ", "z-score"],
  ["BTC_MARKETCAPREAL", "CapRealUSD", "USD"],
]) listings.set("COINMETRICS:" + ticker, {venue:"COINMETRICS", ticker, feed, unit});
for (const [ticker, currency] of deribitIndices)
  listings.set("DERIBIT:" + ticker, {venue: "DERIBIT", ticker, feed: currency});
function add(venue, ticker, feed, aliases = [], details = {}) {
  const market = { venue, ticker, feed, ...details };
  for (const key of [venue + ":" + ticker, ticker, ...aliases])
    listings.set(key, market);
}
add("CBOE", "VIX", "^VIX", ["TVC:VIX"]);
add("CBOE", "VIX3M", "^VIX3M");
add("CBOE", "VIX9D", "^VIX9D");
add("CBOE", "VIX1D", "^VIX1D");
add("CBOE", "SKEW", "^SKEW");
add("CBOE", "VVIX", "^VVIX");
for (const ticker of ["GVZ", "VXN", "VXD", "OVX"])
  add("CBOE", ticker, "^" + ticker);
add("SP", "SPX", "^GSPC", ["TVC:SPX"]);
listings.set("NYSE:NYA", {venue:"NYSE", ticker:"NYA", feed:"^NYA", indexExchange:"NYS", tick:0.01});
for (const [venue,ticker,feed,indexExchange,currency] of [
  ["NASDAQ","NDX","^NDX","NIM","USD"],
  ["NASDAQ","SOX","^SOX","NIM","USD"],
  ["PHLX","SOX","^SOX","NIM","USD"],
  ["XETR","DAX","^GDAXI","GER","EUR"],
  ["TVC","NI225","^N225","OSA","JPY"],
  ["HSI","HSI","^HSI","HKG","HKD"],
  ["HKEX","HSI","^HSI","HKG","HKD"],
]) listings.set(venue + ":" + ticker, {venue,ticker,feed,indexExchange,currency,tick:0.01});
add("TVC", "DXY", "DX-Y.NYB");
for (const [ticker, feed] of [["US05Y","^FVX"], ["US10Y","^TNX"], ["US30Y","^TYX"]])
  listings.set("TVC:" + ticker, {venue:"TVC", ticker, feed, indexExchange:"CGI", unit:"percent", type:"bond", tick:0.001});
for (const [ticker, feed] of [["NIFTY","^NSEI"],["CNX500","^CRSLDX"]])
  add("NSE", ticker, feed, [], {indexExchange:"NSI",currency:"INR",tick:0.05,minmove:5,pricescale:100,
    timezone:"Asia/Kolkata",session:"0915-1530"});
add("NSE", "INDIAVIX", "^INDIAVIX");
add("NSE", "NIFTY500", "^CRSLDX");
for (const ticker of ["RELIANCE","HDFCBANK","ICICIBANK","INFY","TCS","ITC","LT","AXISBANK","SBIN","BHARTIARTL"])
  listings.set("NSE:" + ticker, {venue:"NSE",ticker,feed:ticker + ".NS",type:"stock",
    equityExchange:"NSI",currency:"INR",timezone:"Asia/Kolkata"});
for (const ticker of [
  "SPY",
  "DIA",
  "XLU",
  "XLF",
  "XLK",
  "IWM",
  "XLE",
  "GLD",
  "XLV",
  "XLY",
  "XLRE",
  "XLB",
  "XLC",
  "XLI",
  "XLP",
])
  add("AMEX", ticker, ticker);
for (const ticker of [
  "CRWD",
  "NFLX",
  "AVGO",
  "INTC",
  "MU",
  "PANW",
  "WMT",
  "NVDA",
  "TLT",
  "AMD",
  "QQQ",
  "AAPL",
  "MSFT",
  "GOOGL",
  "GOOG",
  "PLTR",
  "AMZN",
  "META",
  "TSLA",
])
  add("NASDAQ", ticker, ticker);
add("TSX", "VFV", "VFV.TO");
add("TSX", "ZGLD", "ZGLD.TO");
// IGV moved from NYSE Arca to Bats BZX in August 2017. Pine publications use both venue names.
for (const [venue,ticker,aliases] of [
  ["BATS","IGV",["AMEX:IGV","CBOE:IGV"]],
  ["BATS","MAGS",["CBOE:MAGS"]],
  ["BATS","FBTC",["CBOE:FBTC"]],
  ["NASDAQ","SOXX",[]],
]) add(venue, ticker, ticker, aliases, {type:"fund", currency:"USD", tick:0.01,
  timezone:"America/New_York", session:"0930-1600"});
for (const ticker of ["JPM", "XOM", "ORCL"]) add("NYSE", ticker, ticker);
// Yahoo's rolling front contracts have their own rollover dates and session calendar.
for (const [venue, exchange, root, tick, pointvalue] of [
  ["CME_MINI", "CME", "ES", 0.25, 50],
  ["CME_MINI", "CME", "MES", 0.25, 5],
  ["CME_MINI", "CME", "NQ", 0.25, 20],
  ["CME_MINI", "CME", "MNQ", 0.25, 2],
  ["CME_MINI", "CME", "RTY", 0.10, 50],
  ["CBOT_MINI", "CBT", "YM", 1, 5],
  ["CBOT_MINI", "CBT", "MYM", 1, 0.5],
  ["COMEX", "CMX", "GC", 0.10, 100],
  ["COMEX", "CMX", "SI", 0.005, 5000],
  ["COMEX", "CMX", "HG", 0.0005, 25000],
  ["COMEX_MINI", "CMX", "MGC", 0.10, 10],
  ["NYMEX", "NYM", "CL", 0.01, 1000],
]) {
  const ticker = root + "1!";
  const aliases = [venue + "_DL:" + ticker];
  if (venue === "CME_MINI") aliases.push(exchange + ":" + ticker);
  add(venue, ticker, root + "=F", aliases, {contract:{exchange, root, tick, pointvalue}});
}
const currencies = ["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "CHF", "NZD"];
// OANDA lists one direction for each conventional FX pair.
for (const feed of ("AUD_CAD AUD_CHF AUD_JPY AUD_NZD AUD_USD CAD_CHF CAD_JPY CHF_JPY " +
  "EUR_AUD EUR_CAD EUR_CHF EUR_GBP EUR_JPY EUR_NZD EUR_USD GBP_AUD GBP_CAD GBP_CHF GBP_JPY GBP_NZD GBP_USD " +
  "NZD_CAD NZD_CHF NZD_JPY NZD_USD USD_CAD USD_CHF USD_CNH USD_JPY XAU_USD XAG_USD XPT_USD " +
  "AU200_AUD BCO_USD DE30_EUR EU50_EUR HK33_HKD JP225_USD NAS100_USD NATGAS_USD SPX500_USD UK100_GBP US2000_USD US30_USD WTICO_USD").split(" ")) {
  const [base, currency] = feed.split("_"), ticker = base + currency;
  listings.set("OANDA:" + ticker, {venue:"OANDA", ticker, feed, base, currency,
    type:currencies.includes(base) ? "forex" : "cfd"});
}
for (const base of currencies) {
  for (const quote of currencies) {
    if (base === quote) continue;
    const ticker = base + quote;
    const feed = ["USDEUR", "USDGBP"].includes(ticker) ? quote : ticker;
    add("YAHOO", ticker, feed + "=X");
  }
}
add("YAHOO", "USDSEK", "SEK=X");
const exchangeCodes = new Map([
  ["NASDAQ", ["NMS", "NGM", "NCM"]],
  ["NYSE", ["NYQ"]],
  ["AMEX", ["ASE", "PCX"]],
  ["BATS", ["BTS"]],
  ["TSX", ["TOR"]],
]);

export function referenceListing(symbol, defaultVenue) {
  const name = String(symbol).toUpperCase();
  // Use only the explicit TradingView alias. Bare DVOL can denote NYSE down volume.
  if (name === "COINBASE:DVOL") return listings.get("DERIBIT:DVOL");
  const qualifiedName = defaultVenue && !name.includes(":") ? String(defaultVenue).toUpperCase() + ":" + name : name;
  const known = listings.get(qualifiedName) ?? listings.get(name);
  if (known) return known;
  const qualified = /^([A-Z]+):([A-Z][A-Z0-9]{0,7}(?:\.[A-Z])?)$/.exec(qualifiedName);
  if (!qualified || !exchangeCodes.has(qualified[1])) return;
  const [, venue, ticker] = qualified;
  return {
    venue,
    ticker,
    feed: ticker.replace(".", "-") + (venue === "TSX" ? ".TO" : ""),
  };
}
export function referenceChartCatalog() {
  const catalog = Object.create(null);
  for (const listing of new Set(listings.values())) {
    if (!listing.contract && !listing.indexExchange && listing.type !== "fund" && listing !== purrPerpetual) continue;
    const {venue,ticker,feed,contract,unit} = listing;
    const tick = contract?.tick ?? listing.tick;
    const pine = {ticker, type:listing.type ?? (contract ? "futures" : "index"),
      currency:unit === "percent" ? "" : listing.currency ?? "USD", source:listing.source ?? "Yahoo Finance", sourceSymbol:feed};
    if (contract) Object.assign(pine,{root:contract.root,pointvalue:contract.pointvalue});
    if (listing.timezone) Object.assign(pine,{timezone:listing.timezone,session:listing.session});
    if (listing.pricescale) Object.assign(pine,{minmove:listing.minmove,pricescale:listing.pricescale});
    if (unit) pine.unit = unit;
    (catalog[venue] ||= []).push({id:ticker,pair:ticker,tick,reference:true,pine});
  }
  return catalog;
}
export function referenceCatalog() {
  const catalog = {};
  for (const { venue, ticker } of new Set(listings.values()))
    (catalog[venue] ||= []).push({ pair: ticker });
  return catalog;
}
const responses = new Map();
const observations = new Map();
async function coinMetricsObservations(series) {
  const key = process.env.XIEW_COINMETRICS_API_KEY;
  const origin = key ? "https://api.coinmetrics.io" : "https://community-api.coinmetrics.io";
  const query = new URLSearchParams({assets:"btc", metrics:series, frequency:"1d", page_size:"10000"});
  if (key) query.set("api_key", key);
  const bars = [], cursors = new Set();
  while (true) {
    const response = await sourceRequest(origin + "/v4/timeseries/asset-metrics?" + query,
      {signal:AbortSignal.timeout(12000), redirect:"error"});
    if (!response.ok) throw Error("Coin Metrics " + series + " HTTP " + response.status +
      (response.status === 403 ? " (requires an entitled Coin Metrics API key)" : ""));
    const page = await response.json();
    if (!Array.isArray(page.data)) throw Error("Invalid Coin Metrics observations");
    for (const row of page.data) {
      const time = Date.parse(row.time) / 1000, raw = row[series];
      if (row.asset !== "btc" || !Number.isFinite(time) || time % 86400 ||
          time <= (bars.at(-1)?.time ?? -Infinity)) throw Error("Invalid Coin Metrics observation date or asset");
      if (raw === null) continue;
      const value = Number(raw);
      if (typeof raw !== "string" || !raw.trim() || !Number.isFinite(value)) throw Error("Invalid Coin Metrics metric value");
      bars.push({time, open:value, high:value, low:value, close:value, volume:0});
    }
    const cursor = page.next_page_token;
    if (cursor == null) break;
    if (typeof cursor !== "string" || !cursor || cursors.has(cursor)) throw Error("Invalid Coin Metrics history cursor");
    cursors.add(cursor);
    query.set("next_page_token", cursor);
  }
  if (!bars.length) throw Error("Empty Coin Metrics history for " + series);
  return bars;
}
async function dailyObservations(series, load) {
  const cached = observations.get(series);
  if (cached && cached.until > Date.now()) return cached.promise;
  const promise = load(series);
  observations.set(series, {promise, until:Date.now() + 300000});
  try { return await promise; }
  catch (error) {
    if (observations.get(series)?.promise === promise) observations.delete(series);
    throw error;
  }
}
async function fredObservations(series) {
  const response = await sourceRequest("https://fred.stlouisfed.org/graph/fredgraph.csv?id=" + encodeURIComponent(series),
    {signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw Error("FRED HTTP " + response.status);
  const [header, ...rows] = (await response.text()).trim().split(/\r?\n/);
  if (header !== "observation_date," + series) throw Error("Unexpected FRED series header for " + series);
  const bars = [];
  for (const row of rows) {
    const [date, raw] = row.split(",");
    if (!raw || raw === ".") continue;
    const value = Number(raw), time = Date.parse(date + "T00:00:00Z") / 1000;
    if (!Number.isFinite(time) || !Number.isFinite(value)) throw Error("Invalid FRED observation for " + series);
    bars.push({time,open:value,high:value,low:value,close:value,volume:0});
  }
  if (!bars.length) throw Error("Empty FRED history for " + series);
  return bars;
}
async function chart(feed, interval, range) {
  const key = [feed, interval, range].join("/");
  const hit = responses.get(key);
  if (hit && hit.until > Date.now()) return hit.promise;
  for (const [id, entry] of responses)
    if (entry.until <= Date.now()) responses.delete(id);
  if (responses.size >= 512) responses.delete(responses.keys().next().value);
  const query = new URLSearchParams({
    interval,
    range,
    includePrePost: "false",
  });
  const promise = json(
    "https://query1.finance.yahoo.com/v8/finance/chart/" +
      encodeURIComponent(feed) +
      "?" +
      query,
  ).then((payload) => {
    const result = payload.chart?.result?.[0];
    if (!result?.timestamp?.length)
      throw Error(
        payload.chart?.error?.description ||
          "Empty reference series for " + feed,
      );
    const meta = result.meta;
    if (feed.endsWith("=X")) {
      const name = feed.slice(0, -2);
      const ticker = name.length === 3 ? "USD" + name : name;
      const base = ticker.slice(0, 3), quote = ticker.slice(3);
      const pair = base + "/" + quote;
      // Yahoo may return AUD=X for USDAUD=X intraday and USDAUD=X for daily.
      const sameSymbol = meta?.symbol === ticker + "=X" || (base === "USD" && meta?.symbol === quote + "=X");
      if (!sameSymbol || meta.instrumentType !== "CURRENCY" || meta.exchangeName !== "CCY" ||
          meta.currency !== quote || ![meta.shortName, meta.longName].includes(pair))
        throw Error("Reference feed currency pair mismatch for " + pair);
    } else if (meta?.symbol !== feed) {
      throw Error("Reference feed symbol mismatch for " + feed);
    }
    return result;
  });
  responses.set(key, {
    promise,
    until: Date.now() + (interval === "1h" && range === "2y" ? 300000 : 60000),
  });
  try {
    return await promise;
  } catch (e) {
    if (responses.get(key)?.promise === promise) responses.delete(key);
    throw e;
  }
}

// Group intraday bars from the regular session open. The trailing quote that
// Yahoo appends at the closing bell is outside the half-open session.
export function referenceBars(result, calendar, minutes, limit = 300) {
  const sessions = (calendar.meta.tradingPeriods || [])
    .flat()
    .filter((s) => s.end > s.start)
    .sort((a, b) => a.start - b.start);
  if (!sessions.length)
    throw Error("Reference market session calendar is unavailable");
  const quote = result.indicators.quote[0],
    bars = [];
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: result.meta.exchangeTimezoneName,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const daily = minutes === 1440;
  const days = daily
    ? new Map(sessions.map((s) => [day.format(s.start * 1000), s]))
    : null;
  let index = 0;
  for (const [i, stamp] of result.timestamp.entries()) {
    while (index < sessions.length && stamp >= sessions[index].end) index++;
    const session = daily
      ? days.get(day.format(stamp * 1000))
      : sessions[index];
    if (!session || (!daily && (stamp < session.start || stamp >= session.end)))
      continue;
    const [open, high, low, close] = ["open", "high", "low", "close"].map(
      (k) => quote[k]?.[i],
    );
    if (![open, high, low, close].every(Number.isFinite)) continue;
    const time = daily
      ? session.start
      : session.start +
        Math.floor((stamp - session.start) / (minutes * 60)) * minutes * 60;
    const closeTime =
      (daily ? session.end : Math.min(time + minutes * 60, session.end)) * 1000;
    const volume = quote.volume?.[i] ?? null;
    const last = bars.at(-1);
    if (last?.time === time) {
      last.high = Math.max(last.high, high);
      last.low = Math.min(last.low, low);
      last.close = close;
      last.volume =
        last.volume === null || volume === null ? null : last.volume + volume;
    } else bars.push({ time, open, high, low, close, volume, closeTime });
  }
  return limit ? bars.slice(-limit) : bars;
}
// Bucket by the local session date, retaining actual exchange open/close timestamps.
export function referenceCalendarBars(daily, tf, timezone, now = Date.now()) {
  const localDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
  });
  const dayStamp = time => Date.parse(localDate.format(time) + "T00:00:00Z") / 1000;
  const groups = [];
  for (const day of daily) {
    const key = bucketStart(dayStamp(day.time * 1000), tf);
    const last = groups.at(-1);
    if (last?.key !== key) {
      groups.push({ key, bar: { ...day } });
    } else {
      const bar = last.bar;
      bar.high = Math.max(bar.high, day.high);
      bar.low = Math.min(bar.low, day.low);
      bar.close = day.close;
      bar.closeTime = day.closeTime;
      bar.volume = bar.volume === null || day.volume === null ? null : bar.volume + day.volume;
    }
  }
  if (!groups.length) return [];
  // The first session in the feed can fall in the middle of a period.
  if (dayStamp(daily[0].time * 1000) !== groups[0].key) groups.shift();
  const last = groups.at(-1);
  if (last) {
    const end = new Date(last.key * 1000);
    if (tf.months) end.setUTCMonth(end.getUTCMonth() + tf.months);
    else end.setUTCDate(end.getUTCDate() + tf.minutes / 1440);
    end.setUTCDate(end.getUTCDate() - 1);
    while ([0, 6].includes(end.getUTCDay())) end.setUTCDate(end.getUTCDate() - 1);
    // If the last weekday is a holiday, the next period confirms the prior close.
    if (last.bar.closeTime > now || (dayStamp(last.bar.closeTime) < end.getTime() / 1000 &&
        bucketStart(dayStamp(now), tf) === last.key)) groups.pop();
  }
  return groups.slice(-300).map(group => group.bar);
}
export function streamVolatilityIndices(onQuote) {
  const topics = new Map([...deribitIndices].map(([ticker, currency]) => ["deribit_volatility_index." + currency.toLowerCase() + "_usd", ticker]));
  return stream("Deribit volatility indices", "wss://www.deribit.com/ws/api/v2",
    ws => ws.send(JSON.stringify({jsonrpc: "2.0", id: 1, method: "public/subscribe", params: {channels: [...topics.keys()]}})),
    (message, ws) => {
      if (message.error) {
        ws.close();
        throw Error(message.error.message || "Deribit subscription failed");
      }
      const ticker = topics.get(message.params?.channel);
      const data = message.params?.data;
      if (ticker && data && message.params.channel === "deribit_volatility_index." + data.index_name)
        onQuote("DERIBIT", ticker, data.volatility, data.timestamp);
    });
}
async function volatilitySeries(listing, tf, before) {
  const step = [86400, 3600, 60, 1].find(seconds => Math.round(tf.minutes * 60) % seconds === 0);
  const now = before ? Math.min(Date.now(), closeTime(bucketStart(before - 1, tf), tf) - 1) : Date.now();
  const span = Math.min(10000 * step, (tf.months ? tf.months * 31 * 86400 : tf.minutes * 60) * 301);
  const start = Math.max(0, bucketStart(now / 1000 - span, tf) * 1000);
  let end = now;
  const rows = new Map();
  while (end >= start) {
    const query = new URLSearchParams({currency: listing.feed, resolution: step === 86400 ? "1D" : step,
      start_timestamp: start, end_timestamp: end});
    const result = await json("https://www.deribit.com/api/v2/public/get_volatility_index_data?" + query);
    if (!Array.isArray(result.result?.data)) throw Error("Deribit volatility history unavailable");
    for (const [time, open, high, low, close] of result.result.data) {
      if ([time, open, high, low, close].every(Number.isFinite) && time >= start && time <= now)
        rows.set(time, {time: time / 1000, open, high, low, close, volume: 0});
    }
    const next = result.result.continuation;
    if (next == null) break;
    if (!Number.isSafeInteger(next) || next >= end) throw Error("Invalid Deribit history cursor");
    end = next;
  }
  const bars = aggregate([...rows.values()].sort((a, b) => a.time - b.time), tf).slice(-300);
  if (!bars.length && !before) throw Error("No Deribit volatility candles for " + listing.ticker);
  return {bars, market: {venue: listing.venue, pair: listing.ticker, ticker: listing.ticker, type: "index",
    interval: tf.minutes, tick: 0.01, currency: "", timezone: "UTC", session: "24x7", source: "Deribit"}};
}
async function oandaSeries(listing, tf, granularity, before, environment, token) {
  const host = environment === "live" ? "api-fxtrade.oanda.com" : "api-fxpractice.oanda.com";
  const query = new URLSearchParams({granularity, count:"301", price:"M", dailyAlignment:"0",
    alignmentTimezone:"UTC", weeklyAlignment:"Monday", smooth:"false"});
  if (before) query.set("to", new Date(before * 1000).toISOString());
  const res = await sourceRequest("https://" + host + "/v3/instruments/" + listing.feed + "/candles?" + query,
    {signal:AbortSignal.timeout(12000), redirect:"error", headers:{Authorization:"Bearer " + token}});
  if (!res.ok) throw Error("OANDA " + listing.feed + " HTTP " + res.status);
  const payload = await res.json();
  if (payload.instrument !== listing.feed || payload.granularity !== granularity || !Array.isArray(payload.candles))
    throw Error("OANDA candle response mismatch for " + listing.feed);
  const bars = [];
  for (const candle of payload.candles) {
    if (candle.complete === false) continue;
    const time = Date.parse(candle.time) / 1000;
    if (before && time >= before) continue;
    const prices = ["o","h","l","c"].map(field => candle.mid?.[field]);
    if (candle.complete !== true || !Number.isSafeInteger(time) || time <= (bars.at(-1)?.time ?? -Infinity) ||
        !prices.every(p => typeof p === "string" && p.trim() && Number.isFinite(Number(p))) ||
        !Number.isSafeInteger(candle.volume) || candle.volume < 0)
      throw Error("Invalid OANDA midpoint candle for " + listing.feed);
    const [open, high, low, close] = prices.map(Number);
    if (high < Math.max(open, close, low) || low > Math.min(open, close))
      throw Error("Invalid OANDA price range for " + listing.feed);
    bars.push({time, open, high, low, close, volume:candle.volume, closeTime:closeTime(time, tf)});
  }
  if (!bars.length && !before) throw Error("No completed OANDA candles for " + listing.feed);
  return {bars:bars.slice(-300), market:{venue:"OANDA", pair:listing.ticker, interval:tf.minutes,
    currency:listing.currency, basecurrency:listing.base, type:listing.type, timezone:"UTC",
    volumetype:"tick", source:"OANDA v20 midpoint"}};
}
const hyperliquidIntervals = new Map([
  [1,"1m"],[3,"3m"],[5,"5m"],[15,"15m"],[30,"30m"],[60,"1h"],[120,"2h"],
  [240,"4h"],[480,"8h"],[720,"12h"],[1440,"1d"],[4320,"3d"],
]);
async function hyperliquidInfo(payload) {
  const res = await sourceRequest("https://api.hyperliquid.xyz/info", {method:"POST",
    headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload),
    redirect:"error", signal:AbortSignal.timeout(12000)});
  if (!res.ok) throw Error("Hyperliquid " + payload.type + " HTTP " + res.status);
  return res.json();
}
let purrIdentity;
async function purrCandles(minutes, interval, before) {
  // xyz:PURRDAT belongs to the builder-operated XYZ perp DEX. Collateral token 0 is Hyperliquid USDC.
  if (!purrIdentity || Date.now() >= purrIdentity.until) {
    const promise = hyperliquidInfo({type:"meta",dex:"xyz"}).then(meta => {
      if (meta?.collateralToken !== 0 || !Array.isArray(meta.universe) ||
          !meta.universe.some(asset => asset?.name === purrPerpetual.feed && !asset.isDelisted))
        throw Error("Hyperliquid XYZ contract or USDC collateral mismatch for " + purrPerpetual.feed);
    });
    purrIdentity = {until:Date.now()+3600000,promise};
    promise.catch(() => { if (purrIdentity?.promise === promise) purrIdentity = undefined; });
  }
  await purrIdentity.promise;
  const step = minutes*60000;
  const endTime = before ? Math.min(Date.now(),before*1000-1) : Date.now();
  const startTime = Math.max(0,Math.floor(endTime/step)*step-299*step);
  const rows = await hyperliquidInfo({type:"candleSnapshot",req:{coin:purrPerpetual.feed,interval,startTime,endTime}});
  if (!Array.isArray(rows)) throw Error("Invalid Hyperliquid candle response");
  const bars = [];
  for (const row of rows) {
    if (row?.s !== purrPerpetual.feed || row.i !== interval) throw Error("Hyperliquid candle market or interval mismatch");
    const values = [row.o,row.h,row.l,row.c,row.v];
    if (!Number.isSafeInteger(row.t) || row.t%step || row.T !== row.t+step-1 ||
        row.t < startTime || row.t > endTime || row.t/1000 <= (bars.at(-1)?.time ?? -Infinity) ||
        !values.every(v => typeof v === "string" && v.trim() && Number.isFinite(Number(v))))
      throw Error("Invalid Hyperliquid candle");
    const [open,high,low,close,volume] = values.map(Number);
    if (low <= 0 || high < Math.max(open,close,low) || low > Math.min(open,close) || volume < 0)
      throw Error("Invalid Hyperliquid price range or volume");
    bars.push({time:row.t/1000,open,high,low,close,volume,closeTime:row.T+1});
  }
  const {ticker,venue,currency,type,timezone,session,tick,minmove,pricescale,source,feed} = purrPerpetual;
  return {bars, market:{ticker,venue,pair:ticker,currency,type,timezone,session,tick,minmove,pricescale,
    volumetype:"base",pointvalue:1,interval:minutes,source,sourceSymbol:feed}};
}
export async function referenceSeries(listing, timeframe, before = 0) {
  const tf = period(timeframe);
  const { minutes } = tf;
  if (listing === purrPerpetual) {
    // The exchange's 1M candle is a fixed 30-day window, not a Pine calendar month.
    const interval = !tf.seconds && !tf.weekly && !tf.months && hyperliquidIntervals.get(minutes);
    if (!interval) throw Error("Unsupported Hyperliquid PURRDAT candle interval " + timeframe);
    const key = ["HIP3XYZ",interval,before].join("/");
    const cached = responses.get(key);
    if (cached && cached.until > Date.now()) return cached.promise;
    const promise = purrCandles(minutes,interval,before);
    if (responses.size >= 512) responses.delete(responses.keys().next().value);
    responses.set(key,{promise,until:Date.now() + (before ? 300000 : 15000)});
    try { return await promise; }
    catch (error) {
      if (responses.get(key)?.promise === promise) responses.delete(key);
      throw error;
    }
  }
  if (listing.venue === "OANDA") {
    const token = process.env.XIEW_OANDA_TOKEN;
    if (!token) throw Error("OANDA candles require XIEW_OANDA_TOKEN");
    const environment = process.env.XIEW_OANDA_ENV || "practice";
    if (!["practice", "live"].includes(environment)) throw Error("Unknown XIEW_OANDA_ENV");
    const granularity = tf.months === 1 ? "M" : minutes === 10080 ? "W" : minutes === 1440 ? "D" :
      [1,2,4,6,8,12].includes(minutes / 60) ? "H" + minutes / 60 :
      [1,2,4,5,10,15,30].includes(minutes) ? "M" + minutes :
      [5,10,15,30].includes(tf.seconds) ? "S" + tf.seconds : null;
    if (!granularity) throw Error("Unsupported OANDA candle interval " + timeframe);
    const key = ["OANDA",environment,listing.feed,granularity,before].join("/");
    const hit = responses.get(key);
    if (hit && hit.until > Date.now()) return hit.promise;
    const promise = oandaSeries(listing, tf, granularity, before, environment, token);
    if (responses.size >= 512) responses.delete(responses.keys().next().value);
    responses.set(key, {promise, until:Date.now() + Math.min(30000, minutes * 60000)});
    try { return await promise; }
    catch (error) {
      if (responses.get(key)?.promise === promise) responses.delete(key);
      throw error;
    }
  }
  const coinMetrics = listing.venue === "COINMETRICS";
  if (coinMetrics || listing.venue === "FRED" || listing.venue === "ECONOMICS") {
    const market = {venue:listing.venue, pair:listing.ticker, type:coinMetrics ? "index" : "economic", interval:minutes,
      unit:listing.unit, timezone:"UTC", source:coinMetrics ? "Coin Metrics" : "Federal Reserve Economic Data"};
    if (listing.unit === "USD") market.currency = "USD";
    if (minutes < 1440) return {market, bars:[]};
    if (!Number.isInteger(minutes / 1440) || minutes > 525600) throw Error("Unsupported " + listing.venue + " timeframe " + timeframe);
    const bars = aggregate(await dailyObservations(listing.feed, coinMetrics ? coinMetricsObservations : fredObservations), tf);
    const page = (before ? bars.filter(b => b.time < before) : bars).slice(-300);
    if (listing.multiplier) {
      for (const bar of page)
        for (const field of ["open","high","low","close"]) bar[field] = Math.round(bar[field] * listing.multiplier);
    }
    return {market, bars:page};
  }
  const calendarPeriod = tf.weekly || Boolean(tf.months);
  if (listing.venue === "DERIBIT") {
    if (!(minutes > 0 && minutes <= 525600)) throw Error("Unsupported Deribit timeframe " + timeframe);
    const key = "DERIBIT/" + listing.feed + "/" + timeframe + "/" + before;
    const cached = responses.get(key);
    if (cached && cached.until > Date.now()) return cached.promise;
    if (responses.size >= 512) responses.delete(responses.keys().next().value);
    const promise = volatilitySeries(listing, tf, before);
    responses.set(key, {promise, until: Date.now() + Math.min(60000, minutes * 60000)});
    try { return await promise; }
    catch (error) {
      if (responses.get(key)?.promise === promise) responses.delete(key);
      throw error;
    }
  }
  if (tf.seconds) {
    // Verify the listed instrument through the provider's native minute feed.
    // Its metadata is valid for seconds too, but minute bars cannot supply intrabars.
    const {market} = await referenceSeries(listing, "1");
    return {market:{...market, interval:minutes,
      unavailableReason:"Yahoo Finance does not supply " + tf.seconds + "-second candles for " + listing.venue + ":" + listing.ticker}, bars:[]};
  }
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > (calendarPeriod ? 525600 : 1440))
    throw Error("Unsupported reference timeframe " + timeframe);
  const daily = minutes === 1440 || calendarPeriod;
  const base = [60, 30, 15, 5, 2, 1].find((n) => minutes % n === 0);
  const interval = daily ? "1d" : base === 60 ? "1h" : base + "m";
  const range = daily || base === 60 ? "2y" : base === 1 ? "5d" : "1mo";
  const result = await chart(listing.feed, interval, range);
  const forex = listing.venue === "YAHOO";
  const contract = listing.contract;
  if (contract && (result.meta.exchangeName !== contract.exchange || result.meta.instrumentType !== "FUTURE" ||
      result.meta.currency !== "USD")) throw Error("Reference futures contract mismatch for " + listing.ticker);
  if (listing.indexExchange && (result.meta.instrumentType !== "INDEX" ||
      result.meta.exchangeName !== listing.indexExchange || result.meta.currency !== (listing.currency ?? "USD") ||
      (listing.timezone && result.meta.exchangeTimezoneName !== listing.timezone)))
    throw Error("Reference index mismatch for " + listing.venue + ":" + listing.ticker);
  if (listing.type === "fund" && (result.meta.instrumentType !== "ETF" ||
      result.meta.currency !== listing.currency || result.meta.exchangeTimezoneName !== listing.timezone))
    throw Error("Reference ETF mismatch for " + listing.venue + ":" + listing.ticker);
  if (listing.equityExchange && (result.meta.instrumentType !== "EQUITY" || result.meta.exchangeName !== listing.equityExchange ||
      result.meta.currency !== listing.currency || result.meta.exchangeTimezoneName !== listing.timezone))
    throw Error("Reference equity mismatch for " + listing.venue + ":" + listing.ticker);
  const allowed = !listing.indexExchange && exchangeCodes.get(listing.venue);
  if (
    allowed &&
    (!allowed.includes(result.meta.exchangeName) ||
      !["ETF", "EQUITY"].includes(result.meta.instrumentType))
  )
    throw Error(
      "Reference feed does not list " +
        listing.venue +
        ":" +
        listing.ticker +
        " on that exchange",
    );
  const calendar = daily ? await chart(listing.feed, "1h", "2y") : result;
  let bars = calendarPeriod
    ? referenceCalendarBars(referenceBars(result, calendar, 1440, 0), tf, result.meta.exchangeTimezoneName)
    : referenceBars(result, calendar, minutes, daily || before ? 0 : 300);
  if (!bars.length) throw Error("No session candles for " + listing.ticker);
  if (before) bars = bars.filter(bar => bar.time < before).slice(-300);
  const meta = result.meta,
    clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: meta.exchangeTimezoneName,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
  const regular = meta.currentTradingPeriod.regular;
  const session = [regular.start, regular.end]
    .map((t) => clock.format(t * 1000).replace(":", ""))
    .join("-");
  const market = {
    venue: listing.venue,
    pair: listing.ticker,
    ticker: listing.ticker,
    currency: listing.unit === "percent" ? "" : meta.currency,
    ...(listing.unit && {unit:listing.unit}),
    ...(listing.tick && {tick:listing.tick}),
    ...(listing.pricescale && {minmove:listing.minmove,pricescale:listing.pricescale}),
    ...(contract && {root: contract.root, tick: contract.tick, pointvalue: contract.pointvalue}),
    ...(forex ? { basecurrency: listing.ticker.slice(0, 3) } : {}),
    type: listing.type ||
      { ETF: "fund", INDEX: "index", EQUITY: "stock", CURRENCY: "forex", FUTURE: "futures" }[meta.instrumentType] ||
      "unknown",
    timezone: meta.exchangeTimezoneName,
    session,
    interval: minutes,
    source: "Yahoo Finance",
    sourceSymbol: listing.feed,
  };
  return { market, bars };
}

export async function probeReference(id) {
  let bars;
  if (id === "FRED") bars = await fredObservations("SOFR");
  else if (id === "CoinMetrics") bars = await coinMetricsObservations("CapMVRVCur");
  else if (id === "Hyperliquid") bars = (await purrCandles(60,"1h",0)).bars;
  else if (id === "DERIBIT") bars = (await volatilitySeries(referenceListing("DERIBIT:DVOL"),period("60"),0)).bars;
  else if (id === "OANDA" && process.env.XIEW_OANDA_TOKEN)
    bars = (await oandaSeries(referenceListing("OANDA:EURUSD"),period("60"),"H1",0,
      process.env.XIEW_OANDA_ENV || "practice", process.env.XIEW_OANDA_TOKEN)).bars;
  else if (id === "Yahoo") {
    const result = await json("https://query1.finance.yahoo.com/v8/finance/chart/SPY?interval=1d&range=5d");
    bars = result.chart?.result?.[0]?.indicators?.quote?.[0]?.close?.filter(Number.isFinite);
  }
  if (!bars?.length) throw Error("No reference observations");
  return bars.length+" observations";
}
