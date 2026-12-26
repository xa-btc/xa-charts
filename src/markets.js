import { sourceRequest, meterForRequest } from "./source-controls.js";
import { parseSequence } from "./trade-sequence.js";
import { marketProduct } from "./market-decimals.js";
import { aggregate } from "./pine-data.js";
import {bitgetPerpetuals,bitgetContracts,bitgetCandleRows,bitgetTradeStream,bitgetBookStream} from "./bitget-perps.js";

export const venues = [
  "Upbit",
  "Coinbase",
  "Kraken",
  "Bitstamp",
  "Bitget",
  ...bitgetPerpetuals.keys(),
  "Gate.io",
  "Gate.io-Perp",
  "KuCoin",
  "Binance",
  "Binance-Perp",
  "Binance-Inverse",
  "Bybit",
  "Bybit-Perp",
  "Bybit-Inverse",
  "Deribit-Perp",
  "Deribit-USDC",
  "Binance.US",
  "OKX",
  "OKX-SWAP",
];
export const intervals = [1, 3, 5, 15, 30, 60, 240, 1440];
const bybitCategories = new Map([["Bybit","spot"], ["Bybit-Perp","linear"], ["Bybit-Inverse","inverse"]]);
const bases = {
  Binance: "https://data-api.binance.vision/api/v3",
  "Binance.US": "https://api.binance.us/api/v3",
  "Binance-Perp": "https://fapi.binance.com/fapi/v1",
  "Binance-Inverse": "https://dapi.binance.com/dapi/v1",
};
export const health = {};
const limits = new Map();
const queues = new Map();
export async function json(url, method = "GET", headers) {
  const host = new URL(url).host;
  const previous = queues.get(host) || Promise.resolve();
  const slot = previous.then(async () => {
    if (Date.now() < (limits.get(host) || 0))
      throw Error(host + " is rate limited");
    await new Promise((r) => setTimeout(r, 180));
  });
  queues.set(
    host,
    slot.catch(() => {}),
  );
  await slot;
  const res = await sourceRequest(url, { method, headers, signal: AbortSignal.timeout(12000) });
  if (!res.ok) {
    if ([429, 418].includes(res.status))
      limits.set(
        host,
        Date.now() + 1000 * (Number(res.headers.get("retry-after")) || 60),
      );
    throw Error(host + " HTTP " + res.status);
  }
  // Preserve exact oversized trade IDs before JSON converts them into doubles.
  if(url.includes("/v1/trades/ticks?"))return exactTradeIds(await res.text(),"sequential_id");
  if(url.includes("/spot/market/fills?"))return exactTradeIds(await res.text(),"tradeId");
  if(url.includes("/market/histories?"))return exactTradeIds(await res.text(),"time");
  return res.json();
}
// Additional spot history for Pine request.security. These feeds do not
// advertise scanner or streaming support.
export async function pineSpotHistory(exchange,base,minutes,before=0,load=json){
  const finex=exchange==="BITFINEX";
  if(!["BITFINEX","COINEX"].includes(exchange)||!/^[A-Z0-9]{1,20}$/.test(base)||!intervals.includes(minutes))
    throw Error("Unsupported Pine spot market or timeframe");
  const native=finex&&minutes===3?1:minutes;
  let rows;
  if(finex){
    const tf=({60:"1h",240:"4h",1440:"1D"})[native]||native+"m";
    const ticker="t"+base+(base.length>3?":":"")+"USD";
    const query=new URLSearchParams({limit:900,sort:-1});
    if(before)query.set("end",before*1000-1);
    rows=await load("https://api-pub.bitfinex.com/v2/candles/trade:"+tf+":"+ticker+"/hist?"+query);
  }else{
    const period=({60:"1hour",240:"4hour",1440:"1day"})[native]||native+"min";
    const query=new URLSearchParams({market:base+"USDT",period,limit:900});
    if(before)query.set("end_time",before*1000-1);
    const result=await load("https://api.coinex.com/v2/spot/kline?"+query);
    if(result.code!==0)throw Error("CoinEx candles unavailable");
    rows=result.data;
  }
  if(!Array.isArray(rows))throw Error("Invalid "+exchange+" candle response");
  const bars=new Map();
  for(const row of rows){
    const [ms,open,close,high,low,volume]=(finex?row:[row.created_at,row.open,row.close,row.high,row.low,row.volume]).map(candleNumber);
    const time=ms/1000;
    if(!Number.isSafeInteger(time)||time<=0||![open,close,high,low,volume].every(Number.isFinite)||
       low<=0||volume<0||high<Math.max(open,close)||low>Math.min(open,close))
      throw Error("Invalid "+exchange+" candle");
    if(!before||time<before)bars.set(time,{time,open,high,low,close,volume});
  }
  const sorted=[...bars.values()].sort((a,b)=>a.time-b.time);
  return native===minutes?sorted:aggregate(sorted,{minutes});
}

export async function gateContractStats(contract, minutes, before = 0) {
  const interval = new Map([[5,"5m"],[15,"15m"],[30,"30m"],[60,"1h"],[240,"4h"],[1440,"1d"]]).get(minutes);
  if (!interval) throw Error("Gate.io contract statistics are available at 5m, 15m, 30m, 1h, 4h and 1d");
  const query = new URLSearchParams({contract, interval, limit:"300"});
  if (before) {
    query.set("from", String(Math.max(0, before - 300 * minutes * 60)));
    query.set("to", String(before - 1));
  }
  const rows = await json("https://api.gateio.ws/api/v4/futures/usdt/contract_stats?" + query);
  if (!Array.isArray(rows)) throw Error("Invalid Gate.io contract statistics");
  const samples = new Map();
  for (const row of rows) {
    const time = Number(row?.time);
    if (!Number.isSafeInteger(time) || time <= 0) throw Error("Invalid Gate.io observation time");
    if (!before || time < before) samples.set(time,row);
  }
  return [...samples.values()].sort((a,b) => a.time - b.time);
}
export function gateMetricBars(samples, metric) {
  const bars = [];
  for (const sample of samples) {
    let value;
    if (metric === "FR") value = candleNumber(sample.last_funding_rate);
    else if (metric === "LSR") {
      value = candleNumber(sample.lsr_account);
      if (value < 0) throw Error("Invalid Gate.io account ratio observation");
    } else if (metric === "LA" || metric === "SA") {
      const longs = candleNumber(sample.long_users), shorts = candleNumber(sample.short_users);
      if (![longs,shorts].every(n => Number.isSafeInteger(n) && n >= 0))
        throw Error("Invalid Gate.io account counts");
      if (longs + shorts === 0) continue;
      value = (metric === "LA" ? longs : shorts) / (longs + shorts);
    } else throw Error("Unknown Gate.io derivative metric");
    if (!Number.isFinite(value)) throw Error("Missing or invalid Gate.io " + metric + " observation");
    bars.push({time:Number(sample.time),open:value,high:value,low:value,close:value,volume:null});
  }
  return bars;
}
export async function gateAccountRatios(contract, minutes, before = 0) {
  return gateMetricBars(await gateContractStats(contract, minutes, before), "LSR");
}
export async function bybitProducts(category) {
  const markets = new Map();
  const seenCursors = new Set();
  const hasText = value => typeof value === "string" && value.trim().length > 0;
  let cursor = "";
  do {
    const spot = category === "spot";
    const q = new URLSearchParams(spot ? {category} : {category, status: "Trading", limit: 1000, cursor});
    const data = await json("https://api.bybit.com/v5/market/instruments-info?" + q);
    if (data.retCode !== 0) throw Error(data.retMsg || "Bybit catalog request failed");
    if (!Array.isArray(data.result?.list)) throw Error("Invalid Bybit catalog page");
    for (const x of data.result.list) {
      if (!hasText(x?.status) || (!spot && !hasText(x.contractType))) throw Error("Invalid Bybit contract");
      if (x.status !== "Trading" || (!spot && x.contractType !== (category === "inverse" ? "InversePerpetual" : "LinearPerpetual"))) continue;
      const rawTick = x.priceFilter?.tickSize;
      const tick = Number(rawTick);
      if (![x.symbol, x.baseCoin, x.quoteCoin].every(hasText) ||
          !(hasText(rawTick) || typeof rawTick === "number") || !Number.isFinite(tick) || tick <= 0)
        throw Error("Invalid Bybit contract details");
      const pair = x.baseCoin + "-" + x.quoteCoin;
      const existing = markets.get(x.symbol);
      if (existing && (existing.pair !== pair || existing.tick !== tick))
        throw Error("Conflicting Bybit contract details for " + x.symbol);
      markets.set(x.symbol, {id: x.symbol, pair, tick});
    }
    const {nextPageCursor = ""} = data.result;
    if (spot && nextPageCursor) throw Error("Unexpected Bybit spot catalog cursor");
    if (nextPageCursor !== "" && !hasText(nextPageCursor)) throw Error("Invalid Bybit catalog cursor");
    if (seenCursors.has(nextPageCursor)) throw Error("Repeated Bybit catalog cursor");
    seenCursors.add(nextPageCursor);
    cursor = nextPageCursor;
  } while (cursor);
  if (!markets.size) throw Error(category === "spot" ? "Empty Bybit spot catalog" : "Empty Bybit perpetual catalog");
  return [...markets.values()];
}
// Validate the fields used to decide membership before filtering. Silently dropping
// a malformed row would make its repair look like a market returning to the venue.
function catalogRows(venue, rows, textFields, booleanFields = []) {
  if (!Array.isArray(rows) || !rows.length) throw Error("Empty or invalid " + venue + " catalog");
  for (const row of rows) {
    for (const field of textFields)
      if (typeof row?.[field] !== "string" || !row[field].trim()) throw Error("Invalid " + venue + " catalog field: " + field);
    for (const field of booleanFields)
      if (typeof row?.[field] !== "boolean") throw Error("Invalid " + venue + " catalog field: " + field);
  }
  return rows;
}
async function kucoinData(path, method) {
  const result = await json("https://api.kucoin.com/api/" + path, method);
  if (result.code !== "200000") throw Error(result.msg || "KuCoin market data unavailable");
  return result.data;
}
async function bitgetData(path, query) {
  const response = await json("https://api.bitget.com/api/v2/spot/" + path + (query ? "?" + query : ""));
  if (response.code !== "00000" || !Array.isArray(response.data))
    throw Error(response.msg || "Invalid Bitget response");
  return response.data;
}
let krakenPairKeys = new Map();
export const krakenTickerKey = id => krakenPairKeys.get(id) ?? id;
export async function gateLiquidationContracts() {
  const rows = await json("https://api.gateio.ws/api/v4/futures/usdt/contracts");
  const contracts = new Map();
  for (const row of catalogRows("Gate.io USDT futures",rows,["name","type","quanto_multiplier"])) {
    const match = /^(.+)_USDT$/.exec(row.name);
    const multiplier = candleNumber(row.quanto_multiplier);
    if (!match || row.type !== "direct" || !Number.isFinite(multiplier) || multiplier <= 0)
      throw Error("Invalid Gate.io USDT contract specification: " + row.name);
    contracts.set(row.name,{pair:match[1]+"-USDT",multiplier});
  }
  return contracts;
}
// Coinbase's BTC-USDC spot chart shares the BTC-USD order book and historical
// candles. The exchange trade catalog must retain its actual product IDs.
export function coinbaseChartAlias(products, pair = "BTC-USDC") {
  if (pair !== "BTC-USDC" || !products || products.some(p => p.pair === pair)) return;
  const source = products.find(p => p.id === "BTC-USD" && p.pair === "BTC-USD" && !p.source);
  if (source) return {pair, id:pair, tick:source.tick, reference:true, historyPair:source.pair,
    pine:{source:"Coinbase",sourceSymbol:source.id}};
}

export async function products(venue) {
  if (venue === "Upbit") {
    const rows = await json("https://api.upbit.com/v1/market/all");
    return rows.filter(r=>/^KRW-[A-Z0-9.]+$/.test(r.market)).map(({market:id})=>({id,pair:id.slice(4)+"-KRW"}));
  }
  if (bitgetPerpetuals.has(venue)) return bitgetContracts(json,bitgetPerpetuals.get(venue));
  if (venue === "Gate.io-Perp") {
    const rows = await json("https://api.gateio.ws/api/v4/futures/usdt/contracts");
    return catalogRows(venue,rows,["name","type","status","order_price_round","quanto_multiplier"],["in_delisting"])
      .filter(row=>row.type === "direct" && row.status === "trading" && !row.in_delisting)
      .map(row=>{
        const match = /^(.+)_USDT$/.exec(row.name);
        const tick = candleNumber(row.order_price_round), multiplier = candleNumber(row.quanto_multiplier);
        if (!match || !Number.isFinite(tick) || tick <= 0 || !Number.isFinite(multiplier) || multiplier <= 0)
          throw Error("Invalid Gate.io perpetual contract: " + row.name);
        return {id:row.name,pair:match[1]+"-USDT",tick,multiplier};
      });
  }
  if (venue === "Gate.io") {
    const rows = await json("https://api.gateio.ws/api/v4/spot/currency_pairs");
    return catalogRows(venue,rows,["id","base","quote","trade_status"])
      .filter(row=>{
        if (!["tradable","untradable","buyable","sellable"].includes(row.trade_status)) throw Error("Invalid Gate.io trading status");
        return row.trade_status === "tradable";
      })
      .map(row=>{
        if (!Number.isInteger(row.precision) || row.precision < 0 || row.precision > 100)
          throw Error("Invalid Gate.io price precision");
        return {id:row.id,pair:row.base+"-"+row.quote,tick:10 ** -row.precision};
      });
  }
  if (venue === "KuCoin") {
    const result = await kucoinData("v2/symbols");
    return catalogRows(venue, result, ["symbol","baseCurrency","quoteCurrency"], ["enableTrading"])
      .filter(product => product.enableTrading)
      .map(product => {
        const tick = candleNumber(product.priceIncrement);
        if (!Number.isFinite(tick) || tick <= 0) throw Error("Invalid KuCoin price increment");
        return {id: product.symbol, pair: product.baseCurrency + "-" + product.quoteCurrency, tick};
      });
  }
  if (venue === "Bitget") {
    const rows = await bitgetData("public/symbols");
    return catalogRows(venue, rows, ["symbol","baseCoin","quoteCoin","status"])
      .filter(row => row.status === "online")
      .map(row => {
        if (!/^\d+$/.test(row.pricePrecision) || Number(row.pricePrecision) > 100)
          throw Error("Invalid Bitget price precision");
        return {id: row.symbol, pair: (row.baseCoin + "-" + row.quoteCoin).toUpperCase(), tick: 10 ** -row.pricePrecision};
      });
  }
  if (venue === "Deribit-Perp" || venue === "Deribit-USDC") {
    const linear = venue === "Deribit-USDC", currency = linear ? "USDC" : "USD";
    const {result} = await json("https://www.deribit.com/api/v2/public/get_instruments?kind=future&expired=false&currency=" + (linear ? "USDC" : "any"));
    return catalogRows(venue, result, ["instrument_name","instrument_type","settlement_period","base_currency","quote_currency"], ["is_active"])
      .filter(p => p.is_active && p.instrument_type === (linear ? "linear" : "reversed") && p.settlement_period === "perpetual" &&
        p.quote_currency === currency && p.instrument_name === p.base_currency + (linear ? "_USDC-PERPETUAL" : "-PERPETUAL"))
      .map(p => ({id:p.instrument_name, pair:p.base_currency + "-" + currency, tick:p.tick_size}));
  }
  if (bybitCategories.has(venue)) return bybitProducts(bybitCategories.get(venue));
  if (venue === "Bitstamp") {
    const markets = await json("https://www.bitstamp.net/api/v2/markets/");
    return catalogRows(venue, markets, ["market_type","trading","matching","market_symbol","base_currency","counter_currency"])
      .filter(m => m.market_type === "SPOT" && m.trading === "Enabled" && m.matching === "Enabled")
      .map(m => ({ pair: m.base_currency + "-" + m.counter_currency, id: m.market_symbol, tick: 10 ** -m.counter_decimals }));
  }
  if (venue === "OKX" || venue === "OKX-SWAP") {
    const swap = venue === "OKX-SWAP";
    const result = await json(
      "https://www.okx.com/api/v5/public/instruments?instType=" +
        (swap ? "SWAP" : "SPOT"),
    );
    if (result.code !== "0") throw Error(result.msg);
    return catalogRows(venue, result.data, swap ? ["state","instId","uly"] : ["state","instId"])
      .filter(
        (p) => p.state === "live" && (!swap || p.instId === p.uly + "-SWAP"),
      )
      .map((p) => ({
        pair: swap ? p.uly : p.instId,
        id: p.instId,
        tick: Number(p.tickSz),
      }));
  }
  if (venue === "Coinbase") {
    const rows = await json("https://api.exchange.coinbase.com/products");
    return catalogRows(venue, rows, ["id","status"], ["trading_disabled"])
      .filter((x) => x.status === "online" && !x.trading_disabled)
      .map((x) => ({ pair: x.id, id: x.id, tick: Number(x.quote_increment) }));
  }
  if (venue === "Kraken") {
    const { result, error } = await json(
      "https://api.kraken.com/0/public/AssetPairs",
    );
    if (error.length) throw Error(error.join(", "));
    const entries = Object.entries(result);
    const markets = catalogRows(venue, entries.map(([,row])=>row), ["status","altname","wsname"])
      .filter(
        (x) => x.status === "online" && x.wsname && !x.altname.endsWith(".d"),
      )
      .map((x) => ({
        pair: x.wsname
          .split("/")
          .map((s) => (s === "XBT" ? "BTC" : s === "XDG" ? "DOGE" : s))
          .join("-"),
        id: x.altname,
        tick: Number(x.tick_size) || 10 ** -x.pair_decimals,
      }));
    krakenPairKeys = new Map(entries.map(([key,pair]) => [pair.altname,key]));
    return markets;
  }
  const { symbols } = await json(bases[venue] + "/exchangeInfo");
  const identity = ["symbol","baseAsset","quoteAsset"];
  if (venue === "Binance-Inverse") catalogRows(venue, symbols, [...identity,"contractStatus","contractType"]);
  else if (venue === "Binance-Perp") catalogRows(venue, symbols, [...identity,"status","contractType"]);
  else catalogRows(venue, symbols, [...identity,"status"], ["isSpotTradingAllowed"]);
  if (venue === "Binance-Inverse") {
    return symbols.filter(x => x.contractStatus === "TRADING" && x.contractType === "PERPETUAL" &&
      x.quoteAsset === "USD" && x.symbol === x.baseAsset + "USD_PERP")
      .map(x => ({pair: x.baseAsset + "-USD", id: x.symbol, contractSize:Number(x.contractSize),
        tick: Number(x.filters?.find(f => f.filterType === "PRICE_FILTER")?.tickSize)}));
  }
  return symbols
    .filter((x) => x.status === "TRADING" && (venue === "Binance-Perp"
      ? x.contractType === "PERPETUAL" && x.symbol === x.baseAsset + x.quoteAsset : x.isSpotTradingAllowed))
    .map((x) => ({
      pair: x.baseAsset + "-" + x.quoteAsset,
      id: x.symbol,
      tick: Number(
        x.filters?.find((f) => f.filterType === "PRICE_FILTER")?.tickSize,
      ),
    }));
}
function candleNumber(value) {
  return typeof value === "number" || (typeof value === "string" && value.trim()) ? Number(value) : NaN;
}
function candleRow(venue, row) {
  const values = row.map(candleNumber);
  const [time,open,high,low,close,volume] = values;
  if (values.length !== 6 || !values.every(Number.isFinite) || !Number.isSafeInteger(time) || time < 0 ||
      low <= 0 || low > Math.min(open,close) || high < Math.max(open,close) || volume < 0)
    throw Error("Invalid " + venue + " candle data");
  return values;
}
async function krakenSeries(id, endpoint, params) {
  const { result, error } = await json("https://api.kraken.com/0/public/" + endpoint + "?" + params);
  if (error.length) throw Error(error.join(", "));
  const keys = Object.keys(result).filter(key=>key!=="last");
  if (keys.length !== 1) throw Error("Unexpected Kraken " + endpoint + " market count for " + id);
  const [key] = keys;
  if (key !== id && !krakenPairKeys.has(id)) {
    // A standalone history reader may start before the catalog is loaded.
    const lookUp = await json("https://api.kraken.com/0/public/AssetPairs?" + new URLSearchParams({pair:id}));
    if (lookUp.error.length) throw Error(lookUp.error.join(", "));
    if (lookUp.result?.[key]?.altname === id) krakenPairKeys.set(id,key);
  }
  if (key !== id && krakenPairKeys.get(id) !== key) throw Error("Kraken " + endpoint + " market mismatch for " + id);
  const series = result[key];
  if (!Array.isArray(series) || !series.length) throw Error("Kraken returned no " + endpoint + " data");
  return series;
}
export function krakenTrades(id) {
  return krakenSeries(id,"Trades",new URLSearchParams({pair:id,count:1000}));
}
export async function krakenRows(id, interval, since, includeCount = false) {
  const params = new URLSearchParams({ pair: id, interval });
  if (since !== undefined) params.set("since", since);
  const series = await krakenSeries(id,"OHLC",params);
  return series.map(([t, o, h, l, c, , v, count]) => {
    const row = candleRow("Kraken",[t, o, h, l, c, v]);
    if (includeCount) {
      if (!Number.isSafeInteger(count) || count < 0) throw Error("Invalid Kraken OHLC trade count");
      row.push(count);
    }
    return row;
  });
}
export async function candles(venue, id, interval, before = 0, multiplier) {
  if (venue === "Deribit-Perp" || venue === "Deribit-USDC") {
    const duration = interval * 60000;
    const now = Date.now();
    const sessionOffset = interval === 1440 ? 8 * 3600000 : 0;
    const end = before ? Math.min(now, Math.ceil((before * 1000 - sessionOffset) / duration) * duration + sessionOffset - 1) : now;
    const start = Math.floor((end - sessionOffset) / duration) * duration + sessionOffset - 299 * duration;
    const resolution = interval === 240 ? 60 : interval === 1440 ? "1D" : interval;
    const q = new URLSearchParams({instrument_name: id, resolution, start_timestamp: start, end_timestamp: end});
    const {result} = await json("https://www.deribit.com/api/v2/public/get_tradingview_chart_data?" + q);
    if (result?.status === "no_data") return [];
    if (result?.status !== "ok") throw Error("Deribit perpetual candle history unavailable");
    const {ticks,open,high,low,close,volume} = result;
    if (!Array.isArray(ticks) || ![open,high,low,close,volume].every(values=>Array.isArray(values) && values.length===ticks.length))
      throw Error("Incomplete Deribit perpetual candle history");
    const bars = [];
    for (let i=0;i<ticks.length;i++) {
      const ms = ticks[i];
      if (!Number.isSafeInteger(ms) || (i && ms<=ticks[i-1]) ||
          ![open[i],high[i],low[i],close[i],volume[i]].every(Number.isFinite) ||
          low[i]<=0 || high[i]<Math.max(open[i],close[i]) || low[i]>Math.min(open[i],close[i]) || volume[i]<0)
        throw Error("Invalid Deribit perpetual candle history");
      if (ms>=start && ms<=end)
        bars.push({time:ms/1000,open:open[i],high:high[i],low:low[i],close:close[i],volume:volume[i]});
    }
    return (interval === 240 ? aggregate(bars, {minutes: interval}) : bars).slice(-300);
  }
  let rows;
  if (venue === "Upbit") {
    const query = new URLSearchParams({market:id,count:200});
    if (before) query.set("to",new Date(before*1000).toISOString());
    const path = interval===1440 ? "days" : "minutes/"+interval;
    rows = (await json("https://api.upbit.com/v1/candles/"+path+"?"+query)).map(r=>[
      Date.parse(r.candle_date_time_utc+"Z")/1000,r.opening_price,r.high_price,r.low_price,r.trade_price,r.candle_acc_trade_volume]);
  } else if (bitgetPerpetuals.has(venue)) {
    rows = await bitgetCandleRows(json,bitgetPerpetuals.get(venue),id,interval,before);
  } else if (venue === "Gate.io" || venue === "Gate.io-Perp") {
    const futures = venue === "Gate.io-Perp";
    const resolution = {60:"1h",240:"4h",1440:"1d"}[interval] || interval+"m";
    const query = new URLSearchParams({[futures ? "contract" : "currency_pair"]:id,interval:resolution});
    if (before) {
      const span = interval*60, to = before-1;
      query.set("from",Math.max(0,(Math.floor(to/span)-299)*span));
      query.set("to",to);
    } else query.set("limit",300);
    const path = futures ? "futures/usdt" : "spot";
    const page = await json("https://api.gateio.ws/api/v4/"+path+"/candlesticks?"+query,"GET",futures ? {"X-Gate-Size-Decimal":"1"} : undefined);
    if (futures) {
      if (multiplier === undefined) {
        const contract = await json("https://api.gateio.ws/api/v4/futures/usdt/contracts/"+encodeURIComponent(id));
        multiplier = candleNumber(contract.quanto_multiplier);
      }
      if (!Number.isFinite(multiplier) || multiplier <= 0) throw Error("Invalid Gate.io perpetual multiplier");
      rows = page.map(bar=>[bar.t,bar.o,bar.h,bar.l,bar.c,marketProduct(candleNumber(bar.v),multiplier)]);
    } else rows = page.map(([time,,close,high,low,open,baseVolume])=>[time,open,high,low,close,baseVolume]);
  } else if (venue === "KuCoin") {
    const type = {60: "1hour", 240: "4hour", 1440: "1day"}[interval] || interval + "min";
    const span = interval * 60;
    const endAt = before ? before - 1 : Math.floor(Date.now() / 1000);
    const startAt = Math.max(0, Math.floor(endAt / span) * span - 299 * span);
    const query = new URLSearchParams({symbol: id, type, startAt, endAt});
    const page = await kucoinData("v1/market/candles?" + query);
    rows = page.map(([time,open,close,high,low,volume]) => [time,open,high,low,close,volume]);
  } else if (venue === "Bitget") {
    const granularity = {60: "1h", 240: "4h", 1440: "1Dutc"}[interval] || interval + "min";
    const history = new Map();
    let end = before * 1000;
    do {
      const limit = end ? Math.min(200, 300 - history.size) : 300;
      const query = new URLSearchParams({symbol: id, granularity, limit});
      if (end) query.set("endTime", end);
      const page = await bitgetData("market/" + (end ? "history-candles" : "candles"), query);
      let earliest = Infinity;
      for (const [stamp, open, high, low, close, volume] of page) {
        const time = candleNumber(stamp);
        const row = candleRow(venue, [time / 1000, open, high, low, close, volume]);
        if (end && time >= end) continue;
        history.set(time, row);
        earliest = Math.min(earliest, time);
      }
      if (!end || page.length < limit || earliest === Infinity) break;
      end = earliest;
    } while (history.size < 300);
    rows = [...history.values()];
  } else if (bybitCategories.has(venue)) {
    const inverse = venue === "Bybit-Inverse";
    const q = new URLSearchParams({category: bybitCategories.get(venue), symbol: id, interval: interval === 1440 ? "D" : interval, limit: 300});
    if (before) q.set("end", before * 1000 - 1);
    const data = await json("https://api.bybit.com/v5/market/kline?" + q);
    if (data.retCode !== 0) throw Error(data.retMsg);
    rows = data.result.list.map(([ms, o, h, l, c, volume, turnover]) => [candleNumber(ms) / 1000, o, h, l, c, inverse ? turnover : volume]);
  } else if (venue === "Bitstamp") {
    const q = new URLSearchParams({step: interval * 60, limit: 300});
    if (before) q.set("end", before - 1);
    const result = await json("https://www.bitstamp.net/api/v2/ohlc/" + encodeURIComponent(id) + "/?" + q);
    rows = result.data.ohlc.map(b => [b.timestamp, b.open, b.high, b.low, b.close, b.volume]);
  } else if (venue === "OKX" || venue === "OKX-SWAP") {
    const api = before ? "history-candles" : "candles",
      tf = { 60: "1H", 240: "4H", 1440: "1Dutc" }[interval] || interval + "m";
    const q = new URLSearchParams({ instId: id, bar: tf, limit: "300" });
    if (before) q.set("after", before * 1000);
    const result = await json(
      "https://www.okx.com/api/v5/market/" + api + "?" + q,
    );
    if (result.code !== "0") throw Error(result.msg);
    rows = result.data.map(([ms, o, h, l, c, vol, volCcy]) => [
      candleNumber(ms) / 1000,
      o,
      h,
      l,
      c,
      venue === "OKX" ? vol : volCcy,
    ]);
  } else if (venue === "Coinbase" && (interval === 30 || interval === 240)) {
    const seconds = interval * 60;
    const end = before ? Math.ceil(before / seconds) * seconds - 1 : Math.floor(Date.now() / 1000);
    const start = Math.max(0, (Math.floor(end / seconds) - 299) * seconds);
    const q = new URLSearchParams({start, end, limit: 300, granularity: interval === 30 ? "THIRTY_MINUTE" : "FOUR_HOUR"});
    const data = await json("https://api.coinbase.com/api/v3/brokerage/market/products/" + encodeURIComponent(id) + "/candles?" + q);
    rows = data.candles.map(b => [b.start, b.open, b.high, b.low, b.close, b.volume]);
  } else if (venue === "Coinbase") {
    const seconds = interval * 60;
    const end = before ? before - 1 : Math.floor(Date.now() / 1000);
    const start = (Math.floor(end / seconds) - 299) * seconds;
    const q = new URLSearchParams({
      granularity: seconds,
      start: new Date(start * 1000).toISOString(),
      end: new Date(end * 1000).toISOString(),
    });
    rows = (
      await json(
        "https://api.exchange.coinbase.com/products/" +
          encodeURIComponent(id) +
          "/candles?" +
          q,
      )
    ).map(([t, l, h, o, c, v]) => [t, o, h, l, c, v]);
  } else if (venue === "Kraken") {
    rows = await krakenRows(id, interval);
  } else {
    const tf = { 60: "1h", 240: "4h", 1440: "1d" }[interval] || interval + "m";
    rows = (
      await json(
        bases[venue] +
          "/klines?symbol=" +
          encodeURIComponent(id) +
          "&interval=" +
          tf +
          "&limit=300" +
          (before ? "&endTime=" + (before * 1000 - 1) : ""),
      )
    ).map(row => [candleNumber(row[0]) / 1000, ...row.slice(1, 5), row[venue === "Binance-Inverse" ? 7 : 5]]);
  }
  return rows
    .map(row => candleRow(venue,row))
    .filter(row => !before || row[0] < before)
    .sort((a, b) => a[0] - b[0])
    .slice(-300)
    .map(([time, open, high, low, close, volume]) => ({
      time,
      open,
      high,
      low,
      close,
      volume,
    }));
}
// Binance spot publishes native one-second klines. Request aligned, closed
// windows and omit any output candle whose source history has a gap.
export async function binanceSecondBars(id, seconds, end) {
  const result = [];
  let bar, count = 0, previousTime = -1;
  for (let start = end - 300 * seconds; start < end; start += 1000) {
    const stop = Math.min(start + 1000, end);
    const params = new URLSearchParams({symbol: id, interval: "1s", limit: 1000,
      startTime: start * 1000, endTime: stop * 1000 - 1});
    const rows = await json(bases.Binance + "/klines?" + params);
    for (const row of rows) {
      const [stamp, open, high, low, close, volume] = candleRow("Binance",row.slice(0, 6));
      const time = stamp / 1000;
      if (!Number.isInteger(time) || time < start || time >= stop || time <= previousTime) continue;
      previousTime = time;
      const bucket = Math.floor(time / seconds) * seconds;
      if (bar?.time !== bucket) {
        count = 0;
        bar = {time: bucket, open, high, low, close, volume};
      } else {
        bar.high = Math.max(bar.high, high);
        bar.low = Math.min(bar.low, low);
        bar.close = close;
        bar.volume += volume;
      }
      if (++count === seconds) result.push(bar);
    }
  }
  return result;
}
const liquidationConnections = new Map();
export const liquidationCoverage=()=>[...liquidationConnections.values()].map(r=>({...r}));
export function setLiquidationCatalogPending(name, venue, pending) {
  if (!pending) liquidationConnections.delete(name);
  else if (!liquidationConnections.has(name)) liquidationConnections.set(name,{name,venue,status:"awaiting contract catalog",since:Date.now()});
}

export function liquidationWindowIssues(minutes, venue = "", now = Date.now()) {
  const start = now - minutes * 60000;
  return [...liquidationConnections.values()]
    .filter(feed => (!venue || venue === "Any" || feed.venue === venue) &&
      (feed.status !== "connected" || feed.since > start))
    .map(feed => ({...feed}));
}

const expiredStream = Symbol("expired scanner backlog");
const requestedReconnect = Symbol("exchange requested reconnect");
export function stream(name, url, onOpen, onMessage, liquidationVenue, {persistentBackoff = false, awaitSubscription = false, reconnectOnMessageError = false} = {}) {
  function connectionState(status) {
    if (!liquidationVenue) return;
    const prior = liquidationConnections.get(name);
    if (prior?.status === status) return;
    const since = Date.now();
    const gapStart = prior?.status === "connected" ? since : prior?.gapStart;
    liquidationConnections.set(name,{name,venue:liquidationVenue,status,since,...(gapStart != null && {gapStart})});
  }
  const meter=meterForRequest();
  let release;
  let socket,
    retry,
    watchdog,
    closeSubscription,
    stopped = false,
    delay = 1500;
  function detach(){
    const cleanup=closeSubscription;
    closeSubscription=null;
    if(typeof cleanup==="function"){
      try {cleanup();}
      catch {return " · Disconnect callback failed";}
    }
    return "";
  }
  function reconnect() {
    if (stopped) return;
    delay=Math.min(60000,delay*2);
    // Only stagger installed network sessions. Direct test adapters retain their fixed clock.
    const jitter=meter?Math.floor(Math.random()*Math.min(1000,delay/5)):0;
    retry=setTimeout(connect,Math.min(60000,delay+jitter));
  }
  async function connect() {
    if (stopped) return;
    health[name] = "Connecting";
    connectionState("connecting");
    let session, connection;
    try {
      if (typeof url === "function") session = await url();
      if (stopped) return;
      connection = session?.headers ? new WebSocket(session.url,{headers:session.headers}) : new WebSocket(session?.url ?? url);
    } catch (error) {
      if (!stopped) {
        health[name] = error.message;
        connectionState("disconnected");
        reconnect();
      }
      return;
    }
    socket = connection;
    release=meter?.socket();
    const started = Date.now();
    let last = started;
    let awaitingSince;
    function confirmed() {
      awaitingSince = undefined;
      health[name] = "Connected";
      connectionState("connected");
    }
    function restart(reason) {
      if (socket !== connection) return;
      // Stop consuming frames and stop heartbeats before waiting for a close
      // handshake. The peer may already be gone.
      retire(reason);
      connection.close();
    }
    watchdog = setInterval(() => {
      if (socket !== connection) return;
      if (awaitingSince !== undefined && Date.now() - awaitingSince >= 45000) {
        restart("Disconnected · acknowledgement timeout");
      } else if (Date.now() - last > 90000) restart("Disconnected · idle timeout");
    }, 15000);
    connection.onopen = () => {
      if (socket !== connection) return;
      try {
        if (awaitSubscription) {
          awaitingSince = Date.now();
          health[name] = "Awaiting subscription acknowledgement";
          connectionState("subscribing");
        } else health[name] = "Connected";
        closeSubscription = onOpen(connection, session, restart);
        if (url === "wss://www.deribit.com/ws/api/v2")
          connection.send(JSON.stringify({jsonrpc:"2.0", id:"heartbeat", method:"public/set_heartbeat", params:{interval:30}}));
        if (!awaitSubscription) connectionState("connected");
      } catch (error) {
        restart("Disconnected · subscription error");
      }
    };
    connection.onmessage = (e) => {
      if (socket !== connection) return;
      last = Date.now();
      meter?.message(typeof e.data==="string" ? Buffer.byteLength(e.data) : e.data?.byteLength);
      const measured=meter?.measure();
      if (!persistentBackoff || last - started >= 90000) delay = 1500;
      if (e.data === "pong") { measured?.(); return; }
      try {
        const message = JSON.parse(e.data);
        if (url === "wss://www.deribit.com/ws/api/v2" && ["heartbeat","keepalive"].includes(message?.id)) {
          if (message.error) health[name] = "Heartbeat error · " + (message.error.message || "rejected");
          return;
        }
        if (url === "wss://www.deribit.com/ws/api/v2" && message?.method === "heartbeat") {
          if (message.params?.type === "test_request")
            connection.send(JSON.stringify({jsonrpc:"2.0",id:"keepalive",method:"public/test",params:{}}));
          return;
        }
        const result=onMessage(message, connection, e.data,last);
        if (result===expiredStream) restart("Reconnecting · expired trades");
        else if (result===requestedReconnect) restart("Disconnected · exchange request");
        else if (result===true && awaitingSince !== undefined) confirmed();
      } catch (err) {
        if (socket !== connection) return;
        if (liquidationVenue || reconnectOnMessageError) restart("Disconnected · message error");
        else health[name] = err.message;
      } finally { measured?.(); }
    };
    connection.onerror = () => {
      if (socket !== connection) return;
      restart("Disconnected · socket error");
    };
    function retire(reason) {
      if (socket !== connection) return;
      socket = null;
      release?.();
      clearInterval(watchdog);
      const warning=detach();
      if(stopped)return;
      health[name] = reason+warning;
      connectionState("disconnected");
      reconnect();
    }
    connection.onclose = event => {
      const code=event?.code;
      retire(Number.isInteger(code)&&code>=1000&&code<=4999 ? "Disconnected · close code "+code : "Disconnected");
    };
  }
  connect();
  return () => {
    if (stopped) return;
    stopped = true;
    clearTimeout(retry);
    clearInterval(watchdog);
    const connection = socket;
    release?.();
    socket = null;
    detach();
    delete health[name];
    if (liquidationVenue) liquidationConnections.delete(name);
    connection?.close();
  };
}

// A quote socket multiplexes independent markets. Retry rejected requests on
// that socket, narrowing each group and retaining every acknowledged member.
// Generic errors on protocols without request IDs retry only unconfirmed keys.
export {candleRow, quoteSubscriptions};
function quoteSubscriptions(name,url,members,batchSize,send,ack,receive,open,onSubscription) {
  const acknowledgementMs = 45000;
  let session, subscriptionIssue;
  const meter=meterForRequest();
  return stream(name,url,(ws,connectionInfo,restart) => {
    const pending = new Map(), confirmed = new Set();
    let timer, timerAt = 0, nextSend = 0, serial = 0, stopped = false, subscribed = false;
    function status() {
      if (!subscriptionIssue) return;
      if (!pending.size) { subscriptionIssue = null; health[name] = "Connected"; return; }
      const keys = [...pending.keys()];
      health[name] = "Subscription incomplete (" + keys.length + "/" + members.length + " pending: " +
        keys.slice(0,3).join(", ") + (keys.length > 3 ? ", …" : "") + ") · " + subscriptionIssue;
    }
    function request(keys,attempt) {
      const id = ++serial;
      // The adapter starts the timer when its protocol actually sends the
      // subscribe request. Market traffic and pongs cannot acknowledge it.
      const timeout = Math.min(300000,acknowledgementMs * 2 ** Math.min(Math.max(0,attempt-1),3));
      const state = {id,attempt,rejected:false,due:Date.now()+timeout};
      for (const key of keys) pending.set(key,state);
      send(ws,keys,id);
    }
    function schedule() {
      if (stopped) return;
      if (!pending.size) { clearTimeout(timer); timerAt = 0; return; }
      let when = Infinity;
      for (const entry of pending.values()) when = Math.min(when,entry.due);
      when = Math.max(when,nextSend);
      if (timerAt && timerAt <= when) return;
      clearTimeout(timer);
      timerAt = when;
      timer = setTimeout(retry,Math.max(0,when-Date.now()));
    }
    function retry() {
      timerAt = 0;
      if (stopped) return;
      let first;
      for (const entry of pending.values()) if (!first || entry.due < first.due) first = entry;
      if (first && first.due <= Date.now()) {
        if (!first.rejected && !subscriptionIssue) {
          subscriptionIssue = "Subscription acknowledgement overdue";
          status();
        }
        const keys = [];
        for (const [key,entry] of pending) if (entry === first) keys.push(key);
        // A bad native symbol cannot strand the other members of its batch.
        // Dispatch at most one retry every twelve seconds per connection.
        const half = keys.slice(0,Math.ceil(keys.length/2));
        nextSend = Date.now() + 12000;
        try { request(half,first.attempt+1); }
        catch { restart("Disconnected · subscription error"); return; }
      }
      schedule();
    }
    function subscribe() {
      if (subscribed) return;
      subscribed = true;
      for (let i=0;i<members.length;i+=batchSize) request(members.slice(i,i+batchSize),0);
      status();
      schedule();
    }
    function apply(message) {
      const result = ack(message);
      if (!result) return false;
      if (result.ready) { subscribe(); return true; }
      if (!subscribed) return false;
      if (result.removed?.some(key => confirmed.has(key)) ||
          result.activeTrades && [...confirmed].some(key => !result.activeTrades.has(key))) {
        restart("Disconnected · subscription removed");
        return true;
      }
      if (result.error) {
        const number = Number(result.id);
        const id = Number.isInteger(number) && number >= 1 && number <= serial ? number : null;
        const keys = result.keys?.length && id === null ? result.keys : pending.keys();
        let outstanding = false;
        for (const key of keys) {
          const entry = pending.get(key);
          if (!entry || (id !== null && entry.id !== id)) continue;
          outstanding = true;
          if (entry.rejected) continue;
          const delay = Math.min(300000,3000 * 2 ** Math.min(entry.attempt,7));
          entry.rejected = true;
          entry.due = Date.now()+delay;
        }
        if (outstanding) subscriptionIssue = String(result.error);
      } else if (result.keys) {
        if (onSubscription||result.activeTrades) {
          // Coinbase reports matches and ticker coverage separately. Capture
          // trades as soon as matches is acknowledged, independently of books.
          for (const key of result.tradeKeys ?? result.keys) if (pending.has(key) && !confirmed.has(key)) {
            confirmed.add(key);
            onSubscription?.(key,true);
          }
        }
        for (const key of result.keys) pending.delete(key);
      } else if (result.id != null) {
        for (const [key,entry] of pending) if (entry.id === Number(result.id)) {
          pending.delete(key);
          if (onSubscription) { confirmed.add(key); onSubscription(key,true); }
        }
      }
      status();
      schedule();
      return true;
    }
    session = apply;
    const startup=open?.(ws,connectionInfo);
    const cleanup=typeof startup==="function" ? startup : startup?.stop;
    try {
      if (startup!==false && !startup?.waitForWelcome) subscribe();
      else timer=setTimeout(()=>restart("Disconnected · welcome timeout"),acknowledgementMs);
    } catch (err) {
      cleanup?.();
      session=null;
      throw err;
    }
    const releaseTopics=meter?.topics(members.length);
    return () => {
      releaseTopics?.();
      stopped = true;
      clearTimeout(timer);
      session = null;
      let failed=false;
      try {cleanup?.();} catch {failed=true;}
      for (const key of confirmed) {
        try {onSubscription?.(key,false);}
        catch {failed=true;}
      }
      if(failed)throw Error("Disconnect callback failed");
    };
  },(m,ws,raw,received) => {
    if (!session?.(m)) return receive(m,ws,raw,received);
  },undefined,{persistentBackoff:true,reconnectOnMessageError:!!onSubscription});
}
export function bybitStreams(name, topics, receive, category = "linear", liquidationVenue, onSubscription) {
  const stops = [];
  for (let i = 0; i < topics.length; i += 200) {
    const group = topics.slice(i, i + 200);
    const label = i ? name + " " + (1 + i / 200) : name, url = "wss://stream.bybit.com/v5/public/" + category;
    const ping = ws => {
      const heartbeat = setInterval(() => {
        if (ws.readyState === 1) ws.send('{"op":"ping"}');
      }, 20000);
      return () => clearInterval(heartbeat);
    };
    if (!liquidationVenue) {
      stops.push(quoteSubscriptions(label,url,group,10,
        (ws,args,id) => ws.send(JSON.stringify({op:"subscribe",req_id:String(id),args})),
        m => m.op === "subscribe" || m.success === false
          ? (m.success === false ? {error:m.ret_msg || "Bybit subscription rejected",id:m.req_id} : {id:m.req_id}) : null,
        (m,ws,raw) => {
          if (onSubscription && m.op === "unsubscribe" && m.success === true) return ws.close();
          receive(m,ws,raw);
        },ping,onSubscription));
      continue;
    }
    stops.push(stream(label,url,ws => {
      for (let j = 0; j < group.length; j += 10)
        ws.send(JSON.stringify({op: "subscribe", args: group.slice(j, j + 10)}));
      return ping(ws);
    }, message => {
      if (message.success === false) throw Error(message.ret_msg);
      receive(message);
    },liquidationVenue));
  }
  return () => stops.forEach(stop => stop());
}
export function sameQuoteSubscriptions(previous, current) {
  if (!previous || previous.length !== current.length) return false;
  const pairs = new Map(previous.map(market => [market.id, market.pair]));
  return current.every(market => pairs.get(market.id) === market.pair);
}
function messageSequence(message, raw, field) {
  let sequence = message[field];
  // Recover numeric IDs from their original JSON digits when parsing them
  // as a JavaScript number would lose precision.
  if (typeof sequence === "number" && !Number.isSafeInteger(sequence))
    sequence = JSON.parse(raw, (key, value, context) => key === field ? context.source : value)[field];
  return sequence == null ? null : parseSequence(sequence);
}

// Only execution feeds with a known base quantity and stable exchange trade
// identity can supply cumulative candles for intrabar Pine rules.
export const pineTradeVenues = ["Coinbase","Binance","Binance.US","Binance-Perp","Kraken","Bitstamp","Bitget","Bitget-Perp","Bitget-USDC","Bybit"];

function tradeNumber(value) {
  return typeof value === "number" || typeof value === "string" && /^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(value) ?
    Number(value) : NaN;
}
function tradeTimestamp(value) {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z$/.test(value)) return NaN;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,19) === value.slice(0,19) ? time : NaN;
}
function exactTradeIds(raw, field) {
  return JSON.parse(raw,(key,v,context) => key === field && typeof v === "number" ? context.source : v);
}
function tradeId(value) {
  try { return parseSequence(value); }
  catch { return null; }
}
// The scanner rejects trades more than a minute old. A socket can receive
// continuous traffic long after it stops providing any usable observations.
// Only recover a sustained burst, never a quiet product or initial snapshot.
function scannerLag(track) {
  let latest, start, last, count=0, next=0;
  return (ws,time,now)=>{
    track?.record(time,now);
    if(ws!==latest || now<last || now-last>5000)count=0;
    latest=ws;
    last=now;
    if(!Number.isSafeInteger(time)||time<=0||now-time<=60000||now<next){
      count=0;
      return;
    }
    if(!count++)start=now;
    if(count<12 || now-start<3000)return;
    count=0;
    next=now+60000;
    track?.recover(now);
    return expiredStream;
  };
}
export function quotes(venue, catalog, accept, acceptBatch = rows => {
  for (const row of rows) accept(...row);
}, acceptBook, tickFeed, streamName=venue) {
  // Divide the high-volume spot feeds across independent sockets. Keep a
  // product's trades, book, subscription acknowledgements and journal on
  // the same connection. Chart-only subscriptions use their own small feed.
  if (!acceptBook || (venue!=="Coinbase" && venue!=="Binance" && venue!=="Bitstamp"))
    return quoteGroup(venue,catalog,accept,acceptBatch,acceptBook,tickFeed,streamName);
  // Distribute Bitstamp trades across the existing number of sockets. A small,
  // inactive last batch can otherwise leave the whole connection idle.
  const coin=venue==="Coinbase", bitstamp=venue==="Bitstamp", perSocket=bitstamp?75:coin?100:180;
  const products=[...new Map(catalog.map(p=>[p.id,p])).values()];
  const count=bitstamp?Math.ceil(products.length/perSocket):Math.max(1,Math.min(coin?6:10,Math.ceil(products.length/perSocket)),
    coin?1:Math.ceil(products.length/500));
  const groups=Array.from({length:count},()=>[]);
  products.forEach((product,i)=>groups[i%count].push(product));
  const meter=meterForRequest(),stops=[];
  let stopped=false;
  const stop=()=>{
    if(stopped)return;
    stopped=true;
    for(const close of stops)close();
  };
  try {
    groups.forEach((group,i)=>{
      if(!group.length)return;
      const name=i?streamName+" trades "+(i+1):streamName;
      const track=meter?.tradeGroup(i+1,group.length);
      if(track)stops.push(track.stop);
      stops.push(quoteGroup(venue,group,accept,acceptBatch,acceptBook,tickFeed,name,scannerLag(track)));
    });
    return stop;
  } catch (error) {
    stop();
    throw error;
  }
}
function quoteGroup(venue,catalog,accept,acceptBatch,acceptBook,tickFeed,streamName,recordTrade) {
  const ids = new Map(catalog.map((p) => [p.id, p.pair]));
  if (venue === "Upbit") {
    let stopped = false, timer;
    async function poll() {
      try {
        const rows = await json("https://api.upbit.com/v1/ticker/all?quote_currencies=KRW");
        if (stopped) return;
        const batch = rows.filter(r=>ids.has(r.market) && r.trade_price>0 && Number.isSafeInteger(r.trade_timestamp))
          .map(r=>[venue,ids.get(r.market),r.trade_price,r.trade_timestamp]);
        acceptBatch(batch);
        health[venue] = batch.length+" KRW tickers";
      } catch (err) { if (!stopped) health[venue] = err.message; }
      if (!stopped) timer = setTimeout(poll,5000);
    }
    poll();
    return ()=>{stopped=true;clearTimeout(timer);};
  }
  const livePairs = new Set();
  function sizedTrade(pair,price,quantity,time,id) {
    if (!tickFeed || !livePairs.has(pair) || !tickFeed.wants(venue,pair)) return;
    const size = tradeNumber(quantity), sequence = tradeId(id);
    if (Number.isFinite(price) && price > 0 && Number.isFinite(size) && size > 0 && Number.isSafeInteger(time) && time > 0 && sequence !== null)
      tickFeed.trade(venue,pair,price,size,time,sequence);
    else tickFeed.gap(venue,pair,"Exchange trade was missing its price, size, time or ID");
  }
  const subscription = identify => tickFeed && ((key,online) => {
    const pair = identify(key);
    if (!pair) return;
    if (online) livePairs.add(pair);
    else livePairs.delete(pair);
    tickFeed.connection(venue,pair,online);
  });
  if (venue === "Bitget" || bitgetPerpetuals.has(venue)) {
    // Bitget coin-margined fills report quote-coin quantity.
    const native = tickFeed && venue !== "Bitget-Inverse";
    const stopTrades = bitgetTradeStream(quoteSubscriptions,venue,catalog,acceptBatch,
      native ? sizedTrade : undefined,native ? subscription(key => ids.get(key)) : undefined);
    if (!acceptBook) return stopTrades;
    const stopBooks = bitgetBookStream(quoteSubscriptions,venue,catalog,acceptBook);
    return () => { stopTrades(); stopBooks(); };
  }
  if (venue === "Gate.io" || venue === "Gate.io-Perp") {
    const futures = venue === "Gate.io-Perp";
    const channel = futures ? "futures.trades" : "spot.trades";
    const url = futures ? "wss://fx-ws.gateio.ws/v4/ws/usdt" : "wss://api.gateio.ws/ws/v4/";
    const stops = [];
    for (let i=0;i<catalog.length;i+=200) {
      const group = new Map(catalog.slice(i,i+200).map(p=>[p.id,p.pair]));
      stops.push(quoteSubscriptions(i ? venue+" trades "+(1+i/200) : venue,url,[...group.keys()],50,
        (ws,payload,id) => ws.send(JSON.stringify({time:Math.floor(Date.now()/1000),id,channel,event:"subscribe",payload})),
        m => m.error ? {error:m.error.message || "Gate.io subscription rejected",id:m.id} :
          m.event === "subscribe" && m.result?.status === "success" ? {id:m.id} : null,
        message => {
          if (message.channel !== channel || message.event !== "update") return;
          const trades = futures ? message.result : [message.result];
          if (!Array.isArray(trades)) return;
          for (const trade of trades) {
            const id = futures ? trade?.contract : trade?.currency_pair;
            if (!group.has(id) || !/^\d+(?:\.\d+)?$/.test(trade.create_time_ms)) continue;
            const time = Number(String(trade.create_time_ms).split(".")[0]), price = candleNumber(trade.price);
            if (Number.isSafeInteger(time) && time>0 && Number.isFinite(price) && price>0)
              accept(venue,group.get(id),price,time,parseSequence(trade.id_market ?? trade.id));
          }
        }));
    }
    return () => stops.forEach(stop=>stop());
  }
  if (venue === "KuCoin") {
    const topic = "/market/ticker:all";
    // A reconnect needs a fresh public session, including its heartbeat interval.
    return quoteSubscriptions(venue, async () => {
      const data = await kucoinData("v1/bullet-public", "POST");
      const host = data.instanceServers?.find(s => s.protocol === "websocket" && s.encrypt && s.endpoint?.startsWith("wss://"));
      if (!host || !data.token || !Number.isSafeInteger(host.pingInterval) || host.pingInterval < 1000)
        throw Error("Invalid KuCoin WebSocket session");
      const url = new URL(host.endpoint);
      url.searchParams.set("token", data.token);
      return {url: url.href, pingInterval: host.pingInterval};
    },[topic],1,(ws,[key],id) => ws.send(JSON.stringify({id:String(id),type:"subscribe",topic:key,privateChannel:false,response:true})),
    m => m.type === "welcome" ? {ready:true} : m.type === "ack" ? {id:m.id} :
      m.type === "error" && m.id != null ? {error:"KuCoin subscription rejected " + (m.code || ""),id:m.id} : null,
    (message, ws) => {
      if (message.type === "error") { ws.close(); return; }
      if (message.type === "message" && message.topic === topic && ids.has(message.subject)) {
        const {price, time, sequence, bestBid, bestAsk} = message.data;
        if (acceptBook && bestBid != null && bestAsk != null) acceptBook(venue,ids.get(message.subject),Number(bestBid),Number(bestAsk),time,parseSequence(sequence));
        const value = candleNumber(price);
        if (Number.isFinite(value) && value > 0 && Number.isSafeInteger(time) && time > 0)
          accept(venue, ids.get(message.subject), value, time, parseSequence(sequence));
      }
    },(ws,session) => {
      const heartbeat = setInterval(() => {
        if (ws.readyState === 1) ws.send(JSON.stringify({id: String(Date.now()), type:"ping"}));
      }, Math.floor(session.pingInterval * 0.8));
      return {waitForWelcome:true,stop:()=>clearInterval(heartbeat)};
    });
  }
  if (venue === "Deribit-Perp" || venue === "Deribit-USDC") {
    const linear = venue === "Deribit-USDC";
    const channels = linear ? ["trades.future.USDC.100ms"] : [...ids.keys()].map(id => "trades." + id + ".100ms");
    return quoteSubscriptions(venue,"wss://www.deribit.com/ws/api/v2",channels,Math.max(1,channels.length),
      (ws,group,id) => ws.send(JSON.stringify({jsonrpc:"2.0",id,method:"public/subscribe",params:{channels:group}})),
      m => m.error ? {error:m.error.message || "Deribit subscription rejected",id:m.id} :
        m.id != null && Array.isArray(m.result) ? {keys:m.result} : null,
      m => {
        const rows = [];
        for (const trade of m.params?.data || [])
          if (ids.has(trade.instrument_name) && m.params.channel === (linear ? channels[0] : "trades." + trade.instrument_name + ".100ms"))
            rows.push([venue, ids.get(trade.instrument_name), trade.price, trade.timestamp, parseSequence(trade.trade_seq)]);
        acceptBatch(rows);
      });
  }
  if (bybitCategories.has(venue)) {
    const nativeSpot = venue === "Bybit" && tickFeed;
    return bybitStreams(venue, [...ids.keys()].map(id => "publicTrade." + id), message => {
      if (nativeSpot && message.type === "snapshot" && !message.topic) throw Error("Bybit trade update omitted its topic");
      if (!message.topic?.startsWith("publicTrade.")) return;
      const symbol = message.topic.slice("publicTrade.".length);
      const pair = ids.get(symbol);
      if (!pair) return;
      // Bybit labels its real-time publicTrade executions "snapshot" on every push.
      const executions = nativeSpot && message.type === "snapshot";
      if (!Array.isArray(message.data)) {
        if (executions) sizedTrade(pair,NaN);
        return;
      }
      const rows = [];
      for (const trade of message.data) {
        if (trade?.s !== symbol) {
          if (executions) sizedTrade(pair,NaN);
          continue;
        }
        if (executions) {
          const id = typeof trade.i === "string" && /^(?:0|[1-9]\d{0,19})$/.test(trade.i) ? trade.i : null;
          sizedTrade(pair,tradeNumber(trade.p),trade.v,trade.T,id);
        }
        rows.push([venue,pair,Number(trade.p),Number(trade.T)]);
      }
      acceptBatch(rows);
    },bybitCategories.get(venue),undefined,nativeSpot ? subscription(key => ids.get(key.slice("publicTrade.".length))) : undefined);
  }
  if (venue === "Bitstamp") {
    const stops = [];
    for (let i = 0; i < catalog.length; i += 75) {
      const markets = catalog.slice(i, i + 75);
      const group = new Map(markets.map(m=>["live_trades_" + m.id,m.pair]));
      stops.push(quoteSubscriptions(i ? streamName + " trades " + (1 + i / 75) : streamName,"wss://ws.bitstamp.net",
        markets.map(m => "live_trades_" + m.id),1,
        (ws,[channel]) => ws.send(JSON.stringify({event:"bts:subscribe",data:{channel}})),
        m => m.event === "bts:subscription_succeeded" ? {keys:[m.channel]} :
          m.event === "bts:unsubscription_succeeded" ? {removed:[m.channel]} :
          m.event === "bts:error" ? {error:m.data?.message || "Bitstamp subscription rejected",keys:m.channel ? [m.channel] : null} : null,
        (m, ws, raw, received) => {
          if (m.event === "bts:request_reconnect") return requestedReconnect;
          if (m.event !== "trade") return;
          if (!m.channel && tickFeed) throw Error("Bitstamp trade omitted its channel");
          const pair = group.get(m.channel);
          if (pair) {
            const data = m.data || {}, price = tradeNumber(data.price_str ?? data.price);
            const micros = typeof data.microtimestamp === "number" && !Number.isSafeInteger(data.microtimestamp) ?
              null : data.microtimestamp;
            const time = /^\d{1,20}$/.test(micros) ? Number(BigInt(micros) / 1000n) : NaN;
            const id = typeof data.id === "number" && !Number.isSafeInteger(data.id) ? exactTradeIds(raw,"id").data.id : data.id;
            sizedTrade(pair,price,data.amount_str ?? data.amount,time,id);
            accept(venue, pair, price, time);
            return recordTrade?.(ws,time,received);
          }
        },undefined,subscription(key => group.get(key))));
    }
    return () => stops.forEach(stop => stop());
  }
  if (venue === "OKX" || venue === "OKX-SWAP") {
    const stop = [];
    for (let i = 0; i < catalog.length; i += 220) {
      const keys = catalog.slice(i,i+220).map(p => p.id);
      stop.push(
        quoteSubscriptions(
          i ? venue + " trades " + (1 + i / 220) : venue,
          "wss://ws.okx.com/ws/v5/public",
          keys,60,
          (ws,group,id) => ws.send(JSON.stringify({id:String(id),op:"subscribe",args:group.map(instId => ({channel:"trades",instId}))})),
          m => m.event === "subscribe" && m.arg?.channel === "trades" ? {keys:[m.arg.instId]} :
            m.event === "error" ? {error:m.msg || "OKX subscription rejected",id:m.id} : null,
          (m) => {
            const rows = [];
            for (const trade of m.data || [])
              if (ids.has(trade.instId)) rows.push([venue, ids.get(trade.instId), Number(trade.px), Number(trade.ts)]);
            acceptBatch(rows);
          },
          (ws) => {
            const heartbeat = setInterval(() => {
              if (ws.readyState === 1) ws.send("ping");
            }, 20000);
            return () => clearInterval(heartbeat);
          },
        ),
      );
    }
    return () => stop.forEach((close) => close());
  }
  if (venue === "Coinbase") {
    const channels = acceptBook ? ["matches","ticker"] : ["matches"];
    return quoteSubscriptions(
      streamName,
      "wss://ws-feed.exchange.coinbase.com",
      [...ids.keys()],100,(ws,group) => ws.send(JSON.stringify({type:"subscribe",product_ids:group,channels})),
      m => {
        if (m.type === "error") return {error:m.reason || m.message || "Coinbase subscription rejected"};
        if (m.type !== "subscriptions" || !Array.isArray(m.channels)) return;
        const subscribed = channels.map(name => new Set(m.channels.find(c => c.name === name)?.product_ids));
        return {keys:[...subscribed[0]].filter(id => subscribed.every(set => set.has(id))),tradeKeys:subscribed[0],activeTrades:subscribed[0]};
      },
      (m, connection, raw, received) => {
        if (acceptBook && m.type === "ticker" && ids.has(m.product_id))
          acceptBook(venue,ids.get(m.product_id),Number(m.best_bid),Number(m.best_ask),Date.parse(m.time),messageSequence(m,raw,"sequence"));
        if (m.type === "match" && !m.product_id && tickFeed) throw Error("Coinbase match omitted its product");
        if ((m.type === "match" || m.type === "last_match") && ids.has(m.product_id)) {
          const pair = ids.get(m.product_id), price = tradeNumber(m.price), time = tradeTimestamp(m.time);
          const exact = typeof m.trade_id === "number" && !Number.isSafeInteger(m.trade_id) ? exactTradeIds(raw,"trade_id").trade_id : m.trade_id;
          const id = tradeId(exact);
          if (m.type === "match") {
            sizedTrade(pair,price,m.size,time,id);
          }
          accept(venue,pair,price,time,id);
          if (m.type === "match") return recordTrade?.(connection,time,received);
        }
      },undefined,subscription(key => ids.get(key)),
    );
  }
  if (venue === "Kraken") {
    const symbols = new Map(catalog.map(p => [p.pair.replace("-","/"),p.pair]));
    return quoteSubscriptions(
      venue,
      "wss://ws.kraken.com/v2",
      [...symbols.keys()],100,
      (ws,symbol,id) => ws.send(JSON.stringify({method:"subscribe",req_id:id,params:{channel:"trade",symbol}})),
      m => m.success === false ? {error:m.error || "Kraken subscription rejected",id:m.req_id} :
        m.method === "unsubscribe" && m.success && m.result?.channel === "trade" ? {removed:[m.result.symbol]} :
        m.method === "subscribe" && m.success && m.result?.symbol && (!m.result.channel || m.result.channel === "trade") ?
          {keys:[m.result.symbol]} : null,
      (m,ws,raw) => {
        if (m.channel === "trade") {
          if (!Array.isArray(m.data)) throw Error("Kraken trade frame omitted its data");
          const data = tickFeed && m.data.some(t => typeof t?.trade_id === "number" && !Number.isSafeInteger(t.trade_id)) ?
            exactTradeIds(raw,"trade_id").data : m.data;
          const rows = [];
          for (const t of data) {
            if (!t?.symbol) throw Error("Kraken trade omitted its market");
            const pair = symbols.get(t.symbol);
            if (!pair) continue;
            const price = tradeNumber(t.price), time = tradeTimestamp(t.timestamp);
            if (m.type === "update") sizedTrade(pair,price,t.qty,time,t.trade_id);
            else if (tickFeed && m.type !== "snapshot" && !("method" in m))
              throw Error("Unknown Kraken trade frame type");
            rows.push([venue,pair,price,time]);
          }
          if (rows.length) acceptBatch(rows);
        }
      },
      undefined,subscription(key => symbols.get(key)),
    );
  }
  const futures = venue === "Binance-Perp" || venue === "Binance-Inverse";
  const url = venue === "Binance-Inverse" ? "wss://dstream.binance.com" : futures ? "wss://fstream.binance.com/market" :
    venue === "Binance" ? "wss://data-stream.binance.vision" : "wss://stream.binance.us:9443";
  const event = futures ? "aggTrade" : "trade";
  const close = [];
  for (let i = 0; i < catalog.length; i += 500) {
    const group = new Map(catalog.slice(i,i+500).map(m=>[m.id,m.pair]));
    const params = catalog.slice(i, i + 500)
      .flatMap(p => {
        const symbol = p.id.toLowerCase();
        return acceptBook && !futures ? [symbol+"@"+event,symbol+"@ticker"] : [symbol+"@"+event];
      });
    close.push(
      quoteSubscriptions(
        i ? streamName + " trades " + (i / 500 + 1) : streamName,
        url + "/ws",
        params,params.length,(ws,group,id) => ws.send(JSON.stringify({method:"SUBSCRIBE",params:group,id})),
        m => m.code !== undefined ? {error:m.msg || "Binance subscription rejected",id:m.id} :
          m.result === null && m.id != null ? {id:m.id} : null,
        (m, connection, raw, received) => {
          if (m.e === event && !m.s && tickFeed) throw Error("Binance trade omitted its symbol");
          if (!group.has(m.s)) return;
          if (acceptBook && !futures && m.e === "24hrTicker")
            acceptBook(venue,ids.get(m.s),Number(m.b),Number(m.a),m.E);
          if (m.e !== event) return;
          const field = futures ? "a" : "t";
          const pair = group.get(m.s), price = tradeNumber(m.p), time = tradeNumber(m.T);
          const exact = typeof m[field] === "number" && !Number.isSafeInteger(m[field]) ? exactTradeIds(raw,field)[field] : m[field];
          const sequence = tradeId(exact);
          if (venue !== "Binance-Inverse") sizedTrade(pair,price,m.q,time,sequence);
          accept(venue,pair,price,time,sequence);
          return recordTrade?.(connection,time,received);
        },undefined,subscription(key => key.endsWith("@"+event) && group.get(key.split("@")[0].toUpperCase())),
      ),
    );
  }
  return () => close.forEach((stop) => stop());
}
