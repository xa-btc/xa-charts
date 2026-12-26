import { loadMarketCaps } from "./market-caps.js";
import {dailyStats} from "./market-day.js";
import {sourceControls, sourceRequest} from "./source-controls.js";
import {health, json, products, pineSpotHistory} from "./markets.js";
import {headlineSources, newsHost, refreshNews} from "./feeds.js";
import {probeReference, streamVolatilityIndices} from "./reference-markets.js";

const marketHosts = {
  Upbit:"api.upbit.com", Coinbase:"api.exchange.coinbase.com", Kraken:"api.kraken.com",
  Bitstamp:"www.bitstamp.net", Bitget:"api.bitget.com", "Gate.io":"api.gateio.ws",
  KuCoin:"api.kucoin.com", Binance:"data-api.binance.vision", "Binance.US":"api.binance.us",
  "Binance-Perp":"fapi.binance.com", "Binance-Inverse":"dapi.binance.com",
  Bybit:"api.bybit.com", Deribit:"www.deribit.com", OKX:"www.okx.com"
};
const references = {
  Yahoo:"query1.finance.yahoo.com", FRED:"fred.stlouisfed.org", CoinMetrics:"community-api.coinmetrics.io",
  Hyperliquid:"api.hyperliquid.xyz", OANDA:"api-fxpractice.oanda.com"
};
export function referenceId(venue) {
  return ({DERIBIT:"DERIBIT", HIP3XYZ:"Hyperliquid", OANDA:"OANDA", ECONOMICS:"FRED",
    FRED:"FRED", COINMETRICS:"CoinMetrics"})[venue] || "Yahoo";
}
async function testMarkets(venue) {
  const rows = await products(venue);
  if (!rows.length || !rows.some(p => p.pair && p.id)) throw Error("Empty market catalog");
  const stats = await dailyStats(venue);
  if (!stats.size) throw Error("Catalog works, but no usable 24h tickers");
  return rows.length + " markets · " + stats.size + " tickers";
}
function socketStatus(venue) {
  const issue = Object.entries(health).find(([key, value]) =>
    (key === venue || key.startsWith(venue+" ") && !key.endsWith(" catalog")) &&
    /disconnect|reconnecting|error|fail|timeout|timed out|incomplete|unavailable|rejected|invalid|HTTP [45]/i.test(value));
  if (issue) return {ok:false,detail:issue.join(" · ")};
}
const loadFx = async () => {
  const data = await json("https://api.frankfurter.dev/v1/latest?base=USD&symbols=KRW");
  if (data.base !== "USD" || !Number.isFinite(data.rates?.KRW) || data.rates.KRW <= 0 || !Number.isFinite(Date.parse(data.date))) throw Error("No USD/KRW rate");
  return data;
};
export function dataSources({db, scanner, online, selected, refresh, remove, changed, recordFx}) {
  const controls = sourceControls(db,online,health,changed);
  for (const venue of selected) {
    const host = marketHosts[venue] || marketHosts[venue.split("-")[0]];
    controls.add(venue,"Markets",venue,host,() => testMarkets(venue),{
      stop:() => remove(venue), live:() => socketStatus(venue)
    });
    controls.every(venue,300000,signal => refresh(venue,signal),venue+" catalog");
  }
  // Contract metadata is also used for liquidations when normal quotes are restricted.
  for (const venue of ["Binance-Perp","Binance-Inverse","Bybit-Perp","Bybit-Inverse","Gate.io-Perp","OKX-SWAP","Bitget-Perp","Bitget-USDC","Bitget-Inverse","Deribit-Perp","Deribit-USDC"]) {
    if (!selected.includes(venue))
      controls.add(venue,"Markets",venue,marketHosts[venue] || marketHosts[venue.split("-")[0]],() => testMarkets(venue),{
        stop:() => remove(venue)
      });
  }
  for (const source of headlineSources) {
    const id = "news/"+source;
    controls.add(id,"News",source,newsHost(source),() => refreshNews(db,sourceRequest,null,{only:source,probe:true}));
    controls.every(id,300000,signal => refreshNews(db,sourceRequest,(...args) => scanner.headline(...args),
      {only:source, signal}), "News · "+source);
  }
  if (selected.includes("Upbit")) {
    controls.add("FX","Reference","USD / KRW","api.frankfurter.dev",async () => {
      const fx = await loadFx();
      return fx.rates.KRW + " KRW per USD";
    }, {stop:() => { scanner.fx = null; }});
    controls.every("FX",3600000,async signal => {
      const fx = await loadFx();
      signal.throwIfAborted();
      recordFx?.(fx);
      scanner.fx = fx;
      return fx.date;
    },"KRW reference");
  }
  controls.add("CoinPaprika","Reference","CoinPaprika market caps","api.coinpaprika.com",async () =>
    Object.keys(await loadMarketCaps()).length + " USD market caps");
  let stopIndex;
  controls.add("DERIBIT","Reference","Deribit volatility","www.deribit.com",() => probeReference("DERIBIT"),{
    start() { stopIndex = streamVolatilityIndices((...args) => scanner.quote(...args)); },
    stop() { stopIndex?.(); remove("DERIBIT"); },
    live() {
      const detail = health["Deribit volatility indices"];
      if (detail) return {ok:detail === "Connected" ? true : detail === "Connecting" ? null : false, detail};
    }
  });
  for (const [id,host] of Object.entries(references)) {
    if (id === "OANDA" && !process.env.XIEW_OANDA_TOKEN) continue;
    const actualHost = id === "CoinMetrics" && process.env.XIEW_COINMETRICS_API_KEY ? "api.coinmetrics.io" :
      id === "OANDA" && process.env.XIEW_OANDA_ENV === "live" ? "api-fxtrade.oanda.com" : host;
    controls.add(id,"Reference",({Yahoo:"Yahoo Finance",CoinMetrics:"Coin Metrics"})[id] || id,actualHost,() => probeReference(id));
  }
  for (const [id,host] of [["Bitfinex","api-pub.bitfinex.com"],["CoinEx","api.coinex.com"]])
    controls.add(id,"Reference",id+" spot",host,async () => {
      const rows = await pineSpotHistory(id.toUpperCase(),"BTC",5);
      if (!rows.length) throw Error("No BTC candles");
      return rows.length+" BTC candles";
    });
  return controls;
}
