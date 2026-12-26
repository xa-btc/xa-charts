import { loadMarketCaps } from "./market-caps.js";
import {edition, appPort, workspacePath, local, diagnostic, fixtureDestinations} from "./app-config.js";
import {dataSources,referenceId} from "./data-sources.js";
import {recoverCoinbaseTrades} from "./pine-coinbase-recovery.js";
import {sourceRequest} from "./source-controls.js";
import {workspaceEngine} from "./workspace-engine.js";
import {dayCache,dayHistory,scheduleDaySamples} from "./market-day.js";
import {customHistory,intervalBase} from "./workspace/session-bars.mjs";
import {marketCapabilities} from "./workspace/capabilities.mjs";
import {headlineSources} from "./feeds.js";
import {historyBackup} from "./history-backup.js";
import {rateHistory} from "./rate-history.js";
import {usdSnapshot,spotVenues} from "./usd-markets.js";
import "./prepare-pine.js";
import { parseSequence } from "./trade-sequence.js";
import { marketProduct } from "./market-decimals.js";
import { publicationChecks } from "./publication-checks.js";
import { serviceVersion } from "./service-version.js";
import { fetchPublishedIndicator, fetchPublishedLibrary, loadPublishedLibraries } from "./published-libraries.js";
import {
  referenceListing,
  referenceSeries as readReference,
  referenceCatalog, referenceChartCatalog,
} from "./reference-markets.js";
import { binanceContractVenue, bitgetContractVenue, bybitContractVenue, deribitIndices, period, aggregate, heikinAshi, normalizeContractTicker, perpetualPrefixes, pineVersion } from "./pine-data.js";
import { spreadLegs, spreadSeries } from "./pine-spreads.js";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, writeFile, rename, readFile, readdir, stat } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { timingSafeEqual, createHash, randomUUID } from "node:crypto";
import { KrakenHistory } from "./kraken-history.js";
import { coinbaseSecondBars } from "./coinbase-seconds.js";
import { WebhookBars, oneSecondInMinutes } from "./webhook-bars.js";
import { createChartCandleStream } from "./chart-candle-stream.js";
import { watchlistIdPattern } from "./watchlists.js";
import { subscribeChartCandles, supportsChartCandles, subscribeChartTrades, supportsChartTrades } from "./chart-candle-feeds.js";
import { Scanner, ruleActive, ruleVenueOptions, quoteClockTolerance } from "./scanner.js";
import { createCandleRuleScheduler, pineEvaluationSeconds, scanPine, runPine } from "./pine-alerts.js";
import { createPineTickService } from "./pine-tick-service.js";
import { loadTickRequestHistory } from "./pine-tick-history.js";
import { pineWorkerRuntime, supportsRuntime } from "./pine-worker-runtime.js";
import { realtimeTypes, usesRealtimeSecurity } from "./pine-realtime-state.js";
import { currentPineAuditSalt, pineFixtureHash } from "./pine-audit-fingerprint.js";
import { checkPublicationSource, supportsPublicationCheck, indicatorDirectory, readCredits, readPineLibraries, importedSources, pineLibraryHash } from "./library.js";
import { addLayoutRules, exportRules, importRules, exportSources, importWorkspaceSources, workspaceScriptId } from "./rule-transfer.js";
import {
  candles,
  binanceSecondBars,
  products,
  bybitProducts,
  gateLiquidationContracts,
  gateContractStats, gateMetricBars,
  venues,
  intervals,
  health,
  quotes, pineTradeVenues,
  sameQuoteSubscriptions, liquidationWindowIssues, setLiquidationCatalogPending, coinbaseChartAlias,
  json,
  pineSpotHistory,
} from "./markets.js";
import {
  initNews, newsSources,
  liquidations,
  okxLiquidations,
  binanceLiquidations, bitgetLiquidations, deribitLiquidations, gateLiquidations,
  deliver, deliveryStatus,
  destinations,
} from "./feeds.js";
if (!supportsRuntime(process.versions.node)) {
  throw Error("Unsupported Node.js runtime. Install the latest patched Node.js LTS release. Node.js 26 requires 26.15.1 or later.");
}

const source = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(source);
const {version: appVersion} = JSON.parse(await readFile(path.join(root,"package.json"),"utf8"));
if (!/^[0-9]+\.[0-9]+\.[0-9]+$/.test(appVersion)) throw Error("Invalid application version");
const loadedVersion = await serviceVersion();
const serviceIdentity = {edition, appVersion, application: "XA Charts", serviceVersion: loadedVersion};
let catalogRevision = randomUUID();
const listenerPort = appPort(process.env.PORT);
const isolatedTest = !!process.env.XIEW_DATA && (process.env.XIEW_FEEDS==="off" || listenerPort!==local);
const data = workspacePath(root, isolatedTest ? process.env.XIEW_DATA : undefined);
if(!isolatedTest){
  for(const key of Object.keys(process.env)) if(key.startsWith("XIEW_WEBHOOK")||key==="XIEW_INDICATORS"||key==="XIEW_PINE_WEBHOOK_SYMBOLS"||key==="XIEW_OANDA_TOKEN"||key==="XIEW_COINMETRICS_API_KEY")delete process.env[key];
}
await mkdir(data, { recursive: true });
if (workspacePath(root,data)!==data) throw Error("Storage changed while launching");
const scanner = new Scanner(path.join(data, "workspace.sqlite")),
  db = scanner.db;
const latestAlert = db.prepare("SELECT COALESCE(MAX(id),0) AS id FROM events");
const alertSubscribers = new Map();
let alertStreamTimer;
function notifyAlertSubscribers() {
  if (db.isTransaction) return;
  let id;
  try { ({id} = latestAlert.get()); }
  catch {
    for (const response of alertSubscribers.keys()) response.destroy();
    return;
  }
  const now = Date.now();
  for (const [response, client] of alertSubscribers) {
    if (response.destroyed || response.writableNeedDrain) continue;
    if (client.id !== id) {
      response.write("data: " + id + "\n\n");
      client.id = id;
    } else if (now - client.lastWrite >= 20000) {
      response.write(": keep-alive\n\n");
    } else continue;
    client.lastWrite = now;
  }
}
function openAlertStream(res) {
  res.writeHead(200, {"Content-Type":"text/event-stream","Cache-Control":"no-store, no-transform","X-Accel-Buffering":"no"});
  res.flushHeaders();
  alertSubscribers.set(res,{id:null,lastWrite:0});
  res.once("close",() => {
    alertSubscribers.delete(res);
    if (!alertSubscribers.size) {
      clearInterval(alertStreamTimer);
      alertStreamTimer = undefined;
    }
  });
  alertStreamTimer ??= setInterval(notifyAlertSubscribers,250).unref();
  notifyAlertSubscribers();
}
const pineWebhookSymbols = new Map();
const signedCandleMarkets = new Set();
const webhookCandleRevisions = new Map();
let nextCandleRevision = Date.now();
const primaryPineSymbols = new Map();
const symbolConfig = JSON.parse(process.env.XIEW_PINE_WEBHOOK_SYMBOLS || "{}");
const mappingTypes = ["crypto","forex","cfd","index","stock","futures","bond","fund","economic"];
let mappingRevision = 0;
db.exec("CREATE TABLE IF NOT EXISTS imported_pine_symbols(symbol TEXT PRIMARY KEY, venue TEXT, pair TEXT, type TEXT)");
function validateMappings(config) {
  if (!config || Array.isArray(config) || typeof config !== "object")
    throw Error("Expected Pine webhook market mappings");
  for (const [key,entry] of Object.entries(config)) {
    if (!/^[A-Z0-9_]+:[A-Z0-9_.!]+$/.test(key) ||
        typeof entry?.venue !== "string" || !/^[A-Za-z0-9][A-Za-z0-9 ._-]{0,60}$/.test(entry.venue) ||
        !/^[A-Z0-9.]+-[A-Z0-9.]+$/.test(entry.pair) ||
        !mappingTypes.includes(entry.type))
      throw Error("Invalid webhook market mapping for " + key);
  }
}
validateMappings(symbolConfig);
function registerMapping(key, {venue,pair,type}) {
  const [prefix,ticker] = key.split(":"), [basecurrency,currency] = pair.split("-");
  const identity = {prefix,ticker,tickerid:key,type,basecurrency,currency};
  const local = venue + "/" + pair;
  pineWebhookSymbols.set(key,{venue,pair,identity});
  primaryPineSymbols.set(local, primaryPineSymbols.has(local) ? null : identity);
  if (["economic","bond","index","futures","cfd"].includes(type)) signedCandleMarkets.add(local);
}
function loadMappings() {
  pineWebhookSymbols.clear();
  primaryPineSymbols.clear();
  signedCandleMarkets.clear();
  for (const row of db.prepare("SELECT * FROM imported_pine_symbols").all())
    if (!Object.hasOwn(symbolConfig,row.symbol)) registerMapping(row.symbol,row);
  for (const [key,entry] of Object.entries(symbolConfig)) registerMapping(key,entry);
}
loadMappings();
const feedBars = new WebhookBars(db, signedCandleMarkets, primaryPineSymbols);
function transferMappings(markets, scripts, inputs) {
  const selected = new Set(markets.filter(Boolean).map(m => m.venue + "/" + m.pair));
  const tickers = new Set(JSON.stringify([scripts,inputs]).toUpperCase().match(/[A-Z0-9_]+:[A-Z0-9_.!]+/g));
  // A computed ticker can select any locally configured alias at runtime.
  const dynamicRequest = /\brequest\s*\.\s*security(?:_lower_tf)?\s*\((?!\s*(?:symbol\s*=\s*)?(?:"[^"\n]*"|'[^'\n]*')\s*,)/;
  const dynamic = scripts.some(script => [script,...(script.libraries || [])].some(({source}) => dynamicRequest.test(source)));
  const result = {};
  for (const [key,{venue,pair,identity}] of pineWebhookSymbols)
    if (dynamic || selected.has(venue + "/" + pair) || tickers.has(key))
      result[key] = {venue,pair,type:identity.type};
  return result;
}
function mappedFeedStatus() {
  const groups = new Map();
  for (const [ticker,{venue,pair}] of pineWebhookSymbols) {
    const key = venue + "/" + pair;
    if (!groups.has(key)) {
      const candles = [];
      for (const interval of intervals) {
        const latest = feedBars.latestBar.get(venue,pair,interval);
        if (latest) candles.push({interval,time:latest.time});
      }
      groups.set(key,{venue,pair,tickers:[],candles});
    }
    groups.get(key).tickers.push(ticker);
  }
  return [...groups.values()];
}
// Called inside the same synchronous SQLite transaction as the sources or rules.
// Register only after commit so a failed import never changes active routing.
function saveMappings(config = {}, previous = null) {
  validateMappings(config);
  let changed = false;
  if (previous) {
    const {ticker,venue,pair,type} = previous;
    if (!db.prepare("DELETE FROM imported_pine_symbols WHERE symbol=? AND venue=? AND pair=? AND type=?").run(ticker,venue,pair,type).changes)
      fail("This ticker mapping changed. Reopen it in Feed status.",409);
    changed = true;
  }
  for (const [key,entry] of Object.entries(config)) {
    const existing = pineWebhookSymbols.get(key);
    if (existing && key !== previous?.ticker) {
      if (existing.venue !== entry.venue || existing.pair !== entry.pair || existing.identity.type !== entry.type)
        throw Error("Conflicting webhook market mapping for " + key + " on this installation");
      continue;
    }
    db.prepare("INSERT INTO imported_pine_symbols VALUES(?,?,?,?)").run(key,entry.venue,entry.pair,entry.type);
    changed = true;
  }
  return () => {
    if (!changed) return;
    loadMappings();
    for (const [venue,products] of Object.entries(feedBars.catalog)) {
      for (const product of products) {
        const identity = primaryPineSymbols.get(venue + "/" + product.pair);
        if (identity) product.pine = identity;
        else delete product.pine;
      }
    }
    catalogRevision = randomUUID();
    mappingRevision++;
  };
}
const krakenHistory = new KrakenHistory(db);
scanner.supportedVenues = [
  ...new Set([...venues, ...Object.keys(feedBars.catalog)]),
];
const channels = destinations(isolatedTest && process.env.XIEW_FEEDS==="off"?fixtureDestinations(process.env):{});
const installationName = (process.env.XIEW_INSTALLATION_NAME || "").trim();
if (installationName.length > 80 || /[\r\n\t]/.test(installationName))
  throw Error("XIEW_INSTALLATION_NAME must fit on one line of up to 80 characters");
const publicFeeds = process.env.XIEW_FEEDS !== "off";
const referenceCharts = publicFeeds ? referenceChartCatalog() : Object.create(null);
const liquidationCollection = process.env.XIEW_LIQUIDATION_COLLECTION || "on-demand";
if (!["on-demand", "continuous"].includes(liquidationCollection))
  throw Error("XIEW_LIQUIDATION_COLLECTION must be on-demand or continuous");
health["Liquidation collection"] = publicFeeds
  ? liquidationCollection === "continuous" ? "Continuous exchange subscriptions" : "On demand for viewers and enabled rules"
  : "Incoming webhooks only";
const selectedVenues = process.env.XIEW_VENUES
  ? process.env.XIEW_VENUES.split(",").map((v) => v.trim())
  : venues;
if (selectedVenues.some((v) => !venues.includes(v)))
  throw Error("Unknown exchange in XIEW_VENUES");
initNews(db);
scanner.channels = Object.keys(channels);
const catalogs = {},
  stops = {},
  cache = new Map();
const daySamples=dayHistory(db), historicalRates=rateHistory(db);
const pausedVenues=()=>publicFeeds ? [...selectedVenues,"DERIBIT",...Object.keys(referenceCharts)].filter(venue=>{
  if (feedBars.catalog[venue]) return false;
  const source=referenceCharts[venue] ? referenceId(venue) : venue;
  return !sources.enabled(source);
}) : [];
const marketDay=dayCache(undefined,daySamples);
const chartStream = createChartCandleStream({
  readQuote: key => scanner.markets.get(key),
  resolveProduct: (venue,pair) => Object.hasOwn(catalogs,venue) ? catalogs[venue].find(p => p.pair === pair) : undefined,
  supports: supportsChartCandles,
  subscribe:(venue,...args)=>sources.read(venue,()=>subscribeChartCandles(venue,...args)),
  supportsTrades:supportsChartTrades,
  subscribeTrades:(venue,...args)=>sources.read(venue,()=>subscribeChartTrades(venue,...args)),
  diagnostics:venue=>sources.meter(venue)?.enabled===true,
  clockTolerance:quoteClockTolerance,
  traceQuote:key=>{const pos=key.indexOf("/");return sources.meter(key.slice(0,pos))?.stamp(key.slice(pos+1));},
});
async function refreshMarkets(venue,signal) {
  const current = await products(venue);
  signal.throwIfAborted();
  if (!current.length) throw Error("Empty market catalog");
  scanner.catalog(venue, current);
  const changed = !sameQuoteSubscriptions(catalogs[venue], current);
  const catalogChanged = !isDeepStrictEqual(catalogs[venue], current);
  if (catalogChanged) catalogRevision = randomUUID();
  catalogs[venue] = current;
  if (catalogChanged) chartStream.refresh();
  if (venue === "Binance-Inverse") setBinanceContracts(current);
  if ((venue === "Bybit-Perp" || venue === "Bybit-Inverse") && changed) {
    bybitContracts[venue === "Bybit-Inverse" ? "inverse" : "linear"] = new Map(current.map(p => [p.pair, p.id]));
    syncLiquidations();
  }
  if (changed) {
    stops[venue]?.();
    stops[venue] = quotes(venue, current, (...args) => scanner.quote(...args), rows => scanner.quoteBatch(rows), (...args) => scanner.book(...args),
      nativePineVenues.includes(venue) ? tickService.nativeFeed : undefined);
  }
  return current.length + " markets";
}
function removeMarket(venue) {
  stops[venue]?.();
  delete stops[venue];
  delete catalogs[venue];
  delete health[venue];
  upgrade.stopFlows(venue);
  if(venue==="Coinbase")historyPolicy.clear();
  const prefix = venue + "/";
  for (const key of scanner.markets.keys()) {
    if (!key.startsWith(prefix) || scanner.webhookMarkets.has(key)) continue;
    scanner.markets.delete(key);
    const pair = key.slice(prefix.length);
    scanner.pairsByQuote.get(prefix + pair.split("-")[1])?.delete(pair);
  }
  for (const key of scanner.books.keys()) if (key.startsWith(prefix)) scanner.books.delete(key);
  for (const key of cache.keys()) if (key.startsWith(prefix)) cache.delete(key);
  if (venue === "Gate.io-Perp") gateContracts.clear();
  if (venue === "OKX-SWAP") contracts.clear();
  if (venue === "Binance-Inverse") {
    binanceContracts.clear();
    delete health["Binance inverse contract sizes"];
  }
  if (venue === "Bybit-Perp") bybitContracts.linear.clear();
  if (venue === "Bybit-Inverse") bybitContracts.inverse.clear();
  chartStream.refresh();
}
const sources = dataSources({db, scanner, online:publicFeeds, selected:selectedVenues,
  refresh:refreshMarkets, remove:removeMarket, recordFx:historicalRates.fx, changed(){
    catalogRevision=randomUUID();
    syncPineVenues();
    tickService.schedule();
    syncLiquidations();
  }});
const historyPolicy=historyBackup(db,json,()=>publicFeeds&&selectedVenues.includes("Coinbase")&&sources.enabled("Coinbase"));
if(publicFeeds)scheduleDaySamples(daySamples,scanner.markets,
  venue=>selectedVenues.includes(venue)&&sources.enabled(venue),health);
scanner.observeQuote=(venue,pair,time,sequence,price)=>{
  sources.meter(venue)?.quote(pair,time,sequence,price);
  if((pair.startsWith("USD-")||pair==="USDT-USD"||pair==="USDC-USD"||pair==="KRW-USD") &&
    selectedVenues.includes(venue) && sources.enabled(venue))
    historicalRates.observe(venue,pair,time,price);
};
function permittedRate(provider) {
  return (provider==="FX" ? selectedVenues.includes("Upbit") : selectedVenues.includes(provider)) && sources.enabled(provider);
}
function sourceSnapshot(){
  const result=sources.snapshot();
  result.time=Date.now();
  result.rssMiB=Math.round(process.memoryUsage().rss/1048576);
  for(const item of result.sources) {
    if(item.status?.detail)item.status={...item.status,detail:diagnostic(item.status.detail)};
    if(item.policy?.reason)item.policy.reason=diagnostic(item.policy.reason);
    if(item.group!=="Markets")continue;
    item.capabilities=marketCapabilities(item.id,{catalog:catalogs[item.id],journal:pineTradeVenues,
      active:selectedVenues.includes(item.id),enabled:item.enabled,headlines:headlineSources});
    if(item.id==="Coinbase")item.backup=historyPolicy.status();
    if(!item.metrics)continue;
    const stats=chartStream.stats(item.id);
    let nativeBytes=0;
    for(const [key,entry] of cache){
      if(key.startsWith(item.id+"/") && Number.isFinite(entry.valuesBytes))nativeBytes+=entry.valuesBytes;
    }
    item.metrics.cachedValueBytes=nativeBytes+item.metrics.tracked*3*8;
    item.metrics.chart={...stats,active:stats.active.map(key=>{
      const pair=key.slice(item.id.length+1),stamp=sources.meter(item.id).stamp(pair);
      const detail=chartStream.tradeDetails(key,result.time),direct=detail?.path==="chart";
      return {key,pair,rate:direct?detail.chartRate:sources.meter(item.id).symbolRate(pair,result.time),
        last:direct?detail.chartTime:stamp?.event,received:direct?detail.chartReceived:stamp?.received,
        sequence:direct?detail.chartSequence:stamp?.sequence,...detail};
    })};
  }
  return result;
}
function referenceSeries(listing,...args) {
  return sources.read(referenceId(listing.venue),() => readReference(listing,...args));
}
const bybitContracts = {linear:new Map(), inverse:new Map()};
const bybitSubscriptions = new Map();
const contracts = new Map();
const binanceContracts = new Map();
let stopOkx, stopBinance, stopBinanceInverse, stopBitget, stopDeribit, stopGate, tapeTimer, liquidationExpiryTimer;
let bitgetChannels = "", deribitChannels = "";
const gateContracts = new Map();
async function refreshGateContracts(signal) {
  const current = await gateLiquidationContracts();
  signal.throwIfAborted();
  gateContracts.clear();
  for (const [symbol,contract] of current) gateContracts.set(symbol,contract);
  syncLiquidations();
  return current.size + " perpetuals";
}
function setBinanceContracts(current) {
  binanceContracts.clear();
  for (const market of current)
    if (Number.isFinite(market.contractSize) && market.contractSize > 0) binanceContracts.set(market.id, market);
  health["Binance inverse contract sizes"] = binanceContracts.size + " perpetuals";
  syncLiquidations();
}
async function refreshOkx(signal) {
  const result = await json("https://www.okx.com/api/v5/public/instruments?instType=SWAP");
  signal.throwIfAborted();
  if (result.code !== "0") throw Error(result.msg || "OKX contract catalog unavailable");
  if (!Array.isArray(result.data) || !result.data.length)
    throw Error("Empty OKX swap catalog");
  for (const c of result.data) {
    if (!c?.instId || !c.instFamily || !c.ctValCcy || !Number.isFinite(Number(c.ctVal)) ||
        !(Number(c.ctVal) > 0) || !Number.isFinite(Number(c.ctMult || 1)) || !(Number(c.ctMult || 1) > 0))
      throw Error("Invalid OKX swap specification");
  }
  // Active subscriptions share this map. Replace it only after validation.
  contracts.clear();
  for (const c of result.data) contracts.set(c.instId, c);
  syncLiquidations();
  return contracts.size + " swaps";
}
async function refreshBybitContracts(category,signal) {
  const rows = await bybitProducts(category);
  signal.throwIfAborted();
  bybitContracts[category] = new Map(rows.map(p => [p.pair, p.id]));
  syncLiquidations();
  return rows.length + " perpetuals";
}
function syncLiquidations() {
  if (!publicFeeds) return;
  const watchAll = liquidationCollection === "continuous" || Boolean(tapeTimer);
  const now = Date.now();
  const rules = scanner.rules.filter(r => r.kind === "liquidation" && ruleActive(r, now));
  clearTimeout(liquidationExpiryTimer);
  const nextExpiry = rules.reduce((next, r) => Math.min(next, r.expiresAt ?? Infinity), Infinity);
  if (!watchAll && Number.isFinite(nextExpiry))
    liquidationExpiryTimer = setTimeout(syncLiquidations, Math.min(2147483647, nextExpiry - now)).unref();
  const wantsGate = sources.enabled("Gate.io-Perp") && (watchAll || rules.some(r => ["Any","Gate.io"].includes(r.venue)));
  setLiquidationCatalogPending("Gate.io USDT contracts","Gate.io",wantsGate && !gateContracts.size);
  if (wantsGate && gateContracts.size && !stopGate) stopGate = sources.read("Gate.io-Perp",()=>gateLiquidations(scanner,gateContracts));
  if (!wantsGate && stopGate) {
    stopGate();
    stopGate = null;
  }
  const wantsDeribit = watchAll || rules.some(r => ["Any", "DERIBIT"].includes(r.venue));
  const deribit = wantsDeribit ? ["Deribit-Perp","Deribit-USDC"].filter(sources.enabled) : [];
  if (deribit.join() !== deribitChannels) {
    stopDeribit?.();
    deribitChannels = deribit.join();
    // A combined socket has one accounting owner, the first enabled channel.
    stopDeribit = deribit.length ? sources.read(deribit[0],()=>deribitLiquidations(scanner,deribit.includes("Deribit-Perp"),deribit.includes("Deribit-USDC"))) : null;
  }
  const wantsBitget = watchAll || rules.some(r => ["Any","Bitget"].includes(r.venue));
  const bitget = wantsBitget ? [["Bitget-Perp","usdt-futures"],["Bitget-USDC","usdc-futures"],["Bitget-Inverse","coin-futures"]]
    .filter(([venue]) => sources.enabled(venue)).map(([,type]) => type) : [];
  if (bitget.join() !== bitgetChannels) {
    stopBitget?.();
    bitgetChannels = bitget.join();
    const owner=["Bitget-Perp","Bitget-USDC","Bitget-Inverse"].find(sources.enabled);
    stopBitget = bitget.length ? sources.read(owner,()=>bitgetLiquidations(scanner,bitget)) : null;
  }
  const scanBinance = watchAll || rules.some(r => ["Any", "Binance"].includes(r.venue));
  const wantsBinance = scanBinance && sources.enabled("Binance-Perp");
  const wantsInverse = scanBinance && sources.enabled("Binance-Inverse");
  if (wantsBinance && !stopBinance) stopBinance = sources.read("Binance-Perp",()=>binanceLiquidations(scanner));
  if (!wantsBinance && stopBinance) {
    stopBinance();
    stopBinance = null;
  }
  setLiquidationCatalogPending("Binance inverse contracts","Binance",wantsInverse && !binanceContracts.size);
  if (wantsInverse && binanceContracts.size && !stopBinanceInverse)
    stopBinanceInverse = sources.read("Binance-Inverse",()=>binanceLiquidations(scanner, binanceContracts));
  if ((!wantsInverse || !binanceContracts.size) && stopBinanceInverse) {
    stopBinanceInverse();
    stopBinanceInverse = null;
  }
  const wantsOkx = sources.enabled("OKX-SWAP") && (watchAll || rules.some(
    (r) =>
      ["Any", "OKX"].includes(r.venue),
  ));
  setLiquidationCatalogPending("OKX swap contracts","OKX",wantsOkx && !contracts.size);
  if (wantsOkx && contracts.size && !stopOkx)
    stopOkx = sources.read("OKX-SWAP",()=>okxLiquidations(scanner, contracts));
  if (!wantsOkx && stopOkx) {
    stopOkx();
    stopOkx = null;
  }
  const bybitRules = rules.filter(r => ["Bybit", "Any"].includes(r.venue));
  const patterns = new Set(bybitRules.map(r => r.pair));
  const hasBasePattern = [...patterns].some(pair => pair.endsWith("-*"));
  for (const [category, catalog] of Object.entries(bybitContracts)) {
    if (!sources.enabled(category === "inverse" ? "Bybit-Inverse" : "Bybit-Perp")) {
      bybitSubscriptions.get(category)?.stop();
      bybitSubscriptions.delete(category);
      setLiquidationCatalogPending("Bybit " + category + " contracts","Bybit",false);
      continue;
    }
    const allowed = category === "inverse" ? ["USD"] : ["USDC","USDT"];
    const needsCatalog = watchAll || hasBasePattern || patterns.has("*") || allowed.some(quote => patterns.has("*-" + quote));
    setLiquidationCatalogPending("Bybit " + category + " contracts","Bybit",needsCatalog && !catalog.size);
    const pairs = new Set([...patterns].filter(pair => !pair.startsWith("*") &&
      allowed.includes(pair.split("-")[1]) && (!catalog.size || catalog.has(pair))));
    for (const pair of catalog.keys()) {
      const [base,quote] = pair.split("-");
      if (watchAll || patterns.has("*") || patterns.has(base + "-*") || patterns.has("*-" + quote)) pairs.add(pair);
    }
    const key = [...pairs].sort().map(pair => pair + "/" + (catalog.get(pair) || pair.replace("-", ""))).join(",");
    const previous = bybitSubscriptions.get(category);
    if (key === (previous?.key || "")) continue;
    previous?.stop();
    bybitSubscriptions.delete(category);
    if (key) bybitSubscriptions.set(category, {key, stop:sources.read(category==="inverse"?"Bybit-Inverse":"Bybit-Perp",()=>liquidations(scanner, [...pairs], catalog, category))});
  }
}
async function periodic(fn, ms) {
  try {
    await fn();
  } catch (err) {
    console.error(diagnostic(err.message));
  } finally {
    setTimeout(() => periodic(fn, ms), ms).unref();
  }
}
import {localVariants} from "./workspace/pine-repairs.mjs";
import {classify as classifyFixture} from "./workspace/pine-fixtures.mjs";
const library = indicatorDirectory();
const scripts = new Map();
const listedScript=id=>!/^XA\/(?:ECI - .*|Binance Arb|Multi Exchange Candles)\.pine$/i.test(id);
async function index(dir, target = scripts) {
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    const f = path.join(dir, ent.name);
    if (ent.isDirectory()) await index(f, target);
    else if (ent.isFile() && ent.name.toLowerCase().endsWith(".pine"))
      target.set(path.relative(library, f).split(path.sep).join("/"), f);
  }
}
await index(library).catch((err) => (health["Pine library"] = err.message));
const credits = await readCredits(library);
const publicationResults = publicationChecks(data);
db.exec("CREATE TABLE IF NOT EXISTS imported_previews(url TEXT,sourceHash TEXT,shown INTEGER,total INTEGER,checked INTEGER,PRIMARY KEY(url,sourceHash)) WITHOUT ROWID");
const findImportedPreview = db.prepare("SELECT shown,total,checked FROM imported_previews WHERE url=? AND sourceHash=?");
function sourcePublication(url, source) {
  if (!supportsPublicationCheck(url)) return null;
  const local = publicationResults.get(url,source);
  if (local) return local;
  const saved = findImportedPreview.get(url,createHash("sha256").update(source).digest("hex"));
  return saved ? {...saved,matches:true,imported:true} : null;
}
let publications = new Map();
let pineLibraries = await readPineLibraries(library, publications);
await loadPublishedLibraries(path.join(data,"pine-libraries"), pineLibraries, publications);
function libraryCatalog(id) {
  const snapshots = scripts.get(id)?.libraries;
  return snapshots?.length ? new Map([...pineLibraries, ...snapshots.map(item => [item.key, item.source])]) : pineLibraries;
}
const librariesFor = (source, id) => importedSources(source, libraryCatalog(id));
function librarySnapshots(source, id, attachments = [], missing) {
  const scoped = new Map(scripts.get(id)?.libraries?.map(item => [item.key,item]));
  let catalog = libraryCatalog(id);
  if (attachments.length) catalog = new Map(catalog);
  for (const attachment of attachments) {
    scoped.set(attachment.key, attachment);
    catalog.set(attachment.key, attachment.source);
  }
  return Object.entries(importedSources(source, catalog, missing)).map(([key, text]) => ({
    key, source: text, ...(scoped.get(key) || publications.get(key)),
  }));
}
db.exec(
  "CREATE TABLE IF NOT EXISTS workspace_scripts(id TEXT PRIMARY KEY,source TEXT NOT NULL,credit TEXT)",
);
if (!db.prepare("PRAGMA table_info(workspace_scripts)").all().some(column => column.name === "credit"))
  db.exec("ALTER TABLE workspace_scripts ADD COLUMN credit TEXT");
db.exec("CREATE TABLE IF NOT EXISTS workspace_libraries(id TEXT PRIMARY KEY, snapshot TEXT NOT NULL)");
db.exec("CREATE INDEX IF NOT EXISTS workspace_publication_url ON workspace_scripts(json_extract(credit,'$.url')) WHERE credit IS NOT NULL");
const copiesForPublication = db.prepare("SELECT id,source FROM workspace_scripts WHERE credit IS NOT NULL AND json_extract(credit,'$.url')=? ORDER BY id");
for (const row of db.prepare("SELECT id,credit,snapshot FROM workspace_scripts LEFT JOIN workspace_libraries USING(id)").all()) {
  scripts.set(row.id, { id: row.id, libraries: row.snapshot ? JSON.parse(row.snapshot) : [] });
  if (row.credit) credits.set(row.id, JSON.parse(row.credit));
}
async function readSource(location) {
  if(location?.original)return location.source;
  return typeof location === "string"
    ? readFile(location, "utf8")
    : db
        .prepare("SELECT source FROM workspace_scripts WHERE id=?")
        .get(location.id).source;
}

function installLocalVariants(found){
  for(const [id,location] of scripts)if(location?.original){
    scripts.delete(id);credits.delete(id);
  }
  for(const [id,location] of found){
    if(scripts.has(id))continue;
    scripts.set(id,location);credits.set(id,location.credit);
  }
}
try{
  installLocalVariants(await localVariants(scripts,credits,readSource,source=>importedSources(source,pineLibraries)));
}catch(err){health["Local studies"]=err.message;}
function matchingSavedCopies(id, source, publication) {
  if (!publication?.matches || !(publication.shown < publication.total)) return [];
  const credit = credits.get(id);
  if (!credit?.url) return [];
  const normalize = text => text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const prefix = normalize(source).replace(/\n+$/, "");
  if (!prefix) return [];
  const copies = [];
  for (const row of copiesForPublication.iterate(credit.url)) {
    if (row.id === id || !isDeepStrictEqual(credits.get(row.id),credit)) continue;
    const full = normalize(row.source);
    if (!full.startsWith(prefix) || !full.slice(prefix.length).trim()) continue;
    const lines = full.split("\n").length;
    if (lines === publication.total || (full.endsWith("\n") && lines - 1 === publication.total))
      copies.push({id:row.id,lines:publication.total});
  }
  return copies;
}
const auditCache = new Map();
async function readAuditReport(filename) {
  const file = path.join(data, filename);
  try {
    const {ino,size,mtimeNs,ctimeNs} = await stat(file,{bigint:true});
    const version = [ino,size,mtimeNs,ctimeNs].join("/");
    if (auditCache.get(file)?.version !== version) {
      const report = JSON.parse(await readFile(file, "utf8"));
      auditCache.set(file, {version,report});
    }
    return auditCache.get(file).report;
  } catch (err) {
    if (err.code !== "ENOENT") health["Pine audit"] = err.message;
    return null;
  }
}
function auditReports() {
  return Promise.all([
    readAuditReport("pine-coverage.json"),
    readAuditReport("pine-live-recheck.json"),
    currentPineAuditSalt().catch(error => {health["Pine audit"] = error.message; return null;}),
  ]);
}
const auditDigest = value => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
function matchingAudit(id, source, [fixtureReport, liveReport, salt]) {
  const fixture = fixtureReport?.scripts?.[id], live = liveReport?.results?.[id];
  if (!fixture?.hash || !salt || (fixtureReport.runtimeFingerprint !== undefined && fixtureReport.runtimeFingerprint !== salt)) return null;
  const libraries = librariesFor(source,id);
  if (fixture.hash !== pineFixtureHash(salt,source,libraries)) return null;
  const sourceHash = createHash("sha256").update(source).digest("hex");
  const libraryHash = pineLibraryHash(libraries);
  if ((fixture.sourceHash !== undefined && fixture.sourceHash !== sourceHash) ||
      (fixture.libraryHash !== undefined && fixture.libraryHash !== libraryHash)) return null;
  if (!live || live.sourceHash !== sourceHash || (live.script !== undefined && live.script !== id) ||
      (live.libraryHash !== undefined && live.libraryHash !== libraryHash)) return fixture;
  const runSalt = live.runtimeFingerprint;
  if (liveReport.runtimeFingerprint !== undefined && liveReport.runtimeFingerprint !== (runSalt ?? salt)) return fixture;
  const differentRuntime = runSalt !== undefined && runSalt !== salt;
  if (differentRuntime) {
    // An old fixture hash can only authenticate these sources against the engine which produced it.
    if (!auditDigest(runSalt) || live.libraryHash !== libraryHash ||
        live.fixtureHash !== pineFixtureHash(runSalt,source,libraries)) return fixture;
  } else if (live.fixtureHash !== fixture.hash) return fixture;
  const reportVersion = liveReport.serviceVersion;
  if (live.serviceVersion !== undefined && reportVersion !== undefined && live.serviceVersion !== reportVersion) return fixture;
  const version = live.serviceVersion === undefined ? reportVersion : live.serviceVersion;
  const run = {...live,started:live.started ?? liveReport.started};
  // Reports from before service versioning retain their existing live-check behavior.
  if (!differentRuntime && (version === undefined || version === loadedVersion)) return {...fixture,live:run};
  if (auditDigest(version) && live.status === "executed" &&
      typeof live.venue === "string" && live.venue.trim() && typeof live.pair === "string" && live.pair.trim() &&
      Number.isFinite(live.interval) && live.interval > 0) {
    const buildLabel = (version === loadedVersion ? "build " : "earlier build ") + version.slice(0,12);
    const previousLiveLabel = differentRuntime ? "earlier runtime " + runSalt.slice(0,12) + " · " + buildLabel : buildLabel;
    return {...fixture,previousLive:{...run,serviceVersion:version},previousLiveLabel};
  }
  return fixture;
}
async function auditFor(id, source) {
  return matchingAudit(id, source, await auditReports());
}
function executionLabel(audit) {
  const run = audit.live ?? audit.previousLive;
  const result = run ?? audit;
  if (result.status === "executed") {
    let label = run ? "Ran on " + [result.venue, result.pair, result.interval + "m"].filter(Boolean).join(" ") : "Ran on test candles";
    if (audit.previousLive) label += " · " + audit.previousLiveLabel;
    return [label,...(result.unavailableMarketRequests ?? []).map(row => row.symbol + " " + row.timeframe + " · " + row.unavailableReason)].join(" · ");
  }
  const reason = result.reason || "";
  if (/unexpected token EOF/i.test(reason)) return "Parser reached end of file";
  if (/import .*could not be resolved/i.test(reason)) return "Missing Pine library";
  if (/OANDA candles require XIEW_OANDA_TOKEN|(?:OANDA|Coin Metrics) \S+ HTTP (?:401|403)\b/i.test(reason))
    return "Market data access required";
  const catalog = /^Market catalog unavailable for (\S+): .*?HTTP (\d{3})\b/i.exec(reason);
  if (catalog) return catalog[1] + " catalog · HTTP " + catalog[2];
  const missing = /^Market unavailable: (\S+)$/i.exec(reason);
  if (missing) return "Missing market · " + missing[1];
  if (/^Reference feed does not list |^Unsupported reference timeframe /.test(reason)) return reason;
  if (/^Pine history for .* did not reach the requested start/.test(reason)) return "Incomplete exchange history";
  if (/Additional market data required|Market catalog unavailable/i.test(reason)) return "Market data required";
  if (/^Pine evaluation (?:exceeded .*heap limit|timed out)/.test(reason)) return reason;
  if (/Failed to transpile Pine Script/.test(reason)) return "Pine compilation failed";
  return "Execution failed";
}
async function libraryChecks(items, scope = "all", matchingCopies) {
  const previewsOnly = scope === "previews" || scope === "editions";
  const reports = previewsOnly ? [] : await auditReports();
  const checks = {};
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const id = items[index++];
      const url = credits.get(id)?.url;
      if (previewsOnly && !supportsPublicationCheck(url)) continue;
      if (scope === "executed" && reports[0]?.scripts?.[id]?.status !== "executed" && reports[1]?.results?.[id]?.status !== "executed") continue;
      if (!reports[0]?.scripts?.[id] && !supportsPublicationCheck(url)) continue;
      let source;
      try { source = await readSource(scripts.get(id), "utf8"); }
      catch (err) { if (err.code === "ENOENT") continue; throw err; }
      const publication = sourcePublication(url,source);
      if (publication?.matches && publication.shown < publication.total) {
        if (scope === "executed" || (scope === "editions" && !publication.tradingViewUrl)) continue;
        checks[id] = (publication.imported ? "Imported preview" : "Publisher preview") + " · " + publication.shown + " of " + publication.total + " lines" +
          (publication.tradingViewUrl ? " · TradingView edition" : "");
        if (matchingCopies) {
          const copies = matchingSavedCopies(id,source,publication);
          if (copies.length) matchingCopies[id] = copies;
        }
        continue;
      }
      if (previewsOnly) continue;
      const audit = matchingAudit(id, source, reports);
      if (scope === "ready") {
        const latest = audit?.live ?? audit?.previousLive ?? audit;
        if (audit?.preview || (latest?.status === "failed" && !/Additional market data required|Market catalog unavailable|Market unavailable|Reference feed|OANDA candles require|HTTP (401|403)/i.test(latest.reason || ""))) checks[id] = "failed";
        continue;
      }
      if (!audit || (scope === "executed" && (audit.live ?? audit.previousLive ?? audit).status !== "executed")) continue;
      checks[id] = executionLabel(audit);
    }
  }
  await Promise.all(Array.from({length: Math.min(8, items.length)}, worker));
  return checks;
}
let indicatorCache;
async function availableIndicators() {
  if (indicatorCache?.size === scripts.size && indicatorCache.until > Date.now()) return indicatorCache.result;
  const ids = [...scripts.keys()].filter(listedScript);
  const result = libraryChecks(ids,"ready").then(excluded => new Set(ids.filter(id => !Object.hasOwn(excluded,id))));
  indicatorCache = {size:scripts.size,until:Date.now()+60000,result};
  try { return await result; }
  catch (error) { indicatorCache = null; throw error; }
}
let refreshing;
function refreshLibrary() {
  return refreshing ??= scanLibrary().finally(() => { refreshing = undefined; });
}
async function scanLibrary() {
  const found = new Map();
  try {
    await index(library, found);
    const latestCredits = await readCredits(library);
    const nextPublications = new Map();
    const nextLibraries = await readPineLibraries(library, nextPublications);
    await loadPublishedLibraries(path.join(data,"pine-libraries"), nextLibraries, nextPublications);
    const variants=await localVariants(found,latestCredits,readSource,source=>importedSources(source,nextLibraries));
    pineLibraries = nextLibraries;
    publications = nextPublications;
    for (const [id, location] of scripts)
      if (typeof location === "string" && !found.has(id)) {
        scripts.delete(id);
        credits.delete(id);
      }
    for (const [id, location] of found) {
      scripts.set(id, location);
      if (latestCredits.has(id)) credits.set(id, latestCredits.get(id));
      else credits.delete(id);
    }
    installLocalVariants(variants);
    indicatorCache = null;
    health["Pine library"] = found.size + " local files";
  } catch (err) {
    health["Pine library"] = err.message;
    throw err;
  }
}
setTimeout(() => periodic(refreshLibrary, 60000), 60000).unref();
const upgrade=workspaceEngine({scanner,body,json,sourceEnabled:venue=>selectedVenues.includes(venue)&&sources.enabled(venue),
  verifyPine:rule=>checkTickRule(rule),
  async inspectPine(o,bars){
    const {script:id,inputs,interval}=o,[venue,pair]=o.market.split("/");
    if(!scripts.has(id))throw Error("Unknown Pine script");
    const source=await readSource(scripts.get(id)),missing=new Set();
    const libraries=librarySnapshots(source,id,[],missing).map(({key,source})=>[key,source]);
    const hash=createHash("sha256").update(JSON.stringify([id,source,libraries])).digest("hex");
    if(missing.size||hash!==o.hash)throw Object.assign(Error("Pine recipe changed. Inspect again."),{review:true});
    if([source,...libraries.map(([,s])=>s)].some(s=>/\blookahead_on\b/.test(s)))throw Error("Lookahead cannot be used in confirmed alerts");
    const result=await runPine({source,libraries:Object.fromEntries(libraries),bars,venue,pair,interval,inputs,inspect:true,...marketFacts(venue,pair)},pineMarket);
    return result.inspection.series;
  },
  async pineVersion(id){
    if(!scripts.has(id))throw Error("Unknown Pine script");
    const source=await readSource(scripts.get(id)),missing=new Set();
    const libraries=librarySnapshots(source,id,[],missing).map(({key,source})=>[key,source]);
    if(missing.size)throw Error("Missing Pine libraries");
    return createHash("sha256").update(JSON.stringify([id,source,libraries])).digest("hex");
  },conversion:(unit,stamp)=>historicalRates.at(unit,stamp,permittedRate),recordingPath:path.join(data,"flow-history.sqlite"),products:venue=>catalogs[venue],feeds:publicFeeds,sourceRead:sources.read,bars:getBars,ruleChange(){tickService.schedule();syncLiquidations()}});
scanner.observeNext=upgrade.observe;
periodic(upgrade.scan,15000);
periodic(upgrade.signalScan,1000);
const languageIndex=JSON.parse(await readFile(path.join(source,"workspace/lang/index.json"),"utf8"));
const languageFiles=new Map(languageIndex.map(([code])=>[code,"workspace/lang/"+code+".json"]));
const languageFile=path.join(data,"language.txt");
const assets = new Map(
  Object.entries({
    "/studio": "public/studio.html",
    ...Object.fromEntries([...languageFiles.values()].map(file=>["/"+file,file])),
    "/workspace/booker.mjs":"workspace/booker.mjs",
    "/workspace/financials.mjs":"workspace/financials.mjs",
    "/workspace/contract-studies.mjs":"workspace/contract-studies.mjs",
    "/workspace/contract-panel.js":"workspace/contract-panel.js",
    "/workspace/volume-delta.mjs":"workspace/volume-delta.mjs",
    "/workspace/delta-panel.js":"workspace/delta-panel.js",
    ...Object.fromEntries(["core.mjs","venue-panel.js","signal-panel.js","liquidation-panel.js","flow-view.mjs","flow-panel.js","funding-panel.js","capabilities.mjs","indicators.mjs","native-studies.mjs","network-metrics.mjs","network-panel.js","session-bars.mjs","markets.mjs","screens.mjs","xa.mjs","chart.mjs","drawings.mjs","lists.mjs","list-files.mjs","list-history.js","columns.mjs","quote-screen.js","technical-panel.js","technical.mjs","conditions.mjs","condition-panel.js","replay-clock.mjs","replay-panel.js","replay-account.js","simulated-session.mjs","strategy-program.mjs","recovery.mjs","layout-copies.mjs","windows.js","layout-panel.js","pref-panel.js","pref-sync.mjs","study-plans.mjs","history.mjs","drawing-properties.mjs","drawing-geometry.mjs","object-tree.mjs","drawing-scope.mjs","rule-panel.js","inbox.mjs","legends.mjs","data-window.mjs","interface.mjs","workspace-controls.js","context.js","studies.js","desk.js","desk.css","views.js","research.js","order-editor.js","trading.js","events.js","editor.js"].map(name=>["/workspace/"+name,"workspace/"+name])),
    "/xa.png":"public/xa.png",
    "/alert-clips.js": "public/alert-clips.js",
    "/market-price.js": "public/market-price.js",
    "/pine-input.js": "public/pine-input.js",
    "/library-filter.js": "public/library-filter.js",
    "/pine-calculation.js": "public/pine-calculation.js",
    "/pine-imports.js": "public/pine-imports.js",
    "/drawing-tools.js":"public/drawing-tools.js",
    "/drawing-shapes.js":"public/drawing-shapes.js",
    "/workspace-drawings.js": "public/workspace-drawings.js",
    "/chart-layouts.js": "public/chart-layouts.js",
    "/chart-stream.js": "public/chart-stream.js",
    "/watchlists.js": "public/watchlists.js",
    "/desktop-alerts.js": "public/desktop-alerts.js",
    "/studio.js": "public/studio.js",
    "/": "public/index.html",
    "/app.js": "public/app.js",
    "/xa-indicators.js":"public/xa-indicators.js",
    "/volume-profile.js":"public/volume-profile.js",
    "/chart-styles.js":"public/chart-styles.js",
    "/paper.js":"public/paper.js",
    "/tones.js":"public/tones.js",
    "/chart-tools.js": "public/chart-tools.js",
    "/workspace.js": "public/workspace.js",
    "/chart-history.js":"public/chart-history.js",
    "/chart-timing.js":"public/chart-timing.js",
    "/data-sources.js": "public/data-sources.js",
    "/premium.js": "premium.js",
    "/style.css": "public/style.css",
    "/pine-data.js": "pine-data.js",
    "/pine-worker.js": "public/pine-worker.js",
    "/charts.js":
      "node_modules/lightweight-charts/dist/lightweight-charts.standalone.production.mjs",
    "/pine.js": "node_modules/pinets/dist/xiew-browser.mjs",
  }),
);
// Tabs opened before an upgrade can still request the previous static paths.
for (const [route, file] of [...assets]) {
  if (route.startsWith("/workspace/")) assets.set("/next/" + route.slice(11), file);
}
function fail(message, status = 400) {
  throw Object.assign(Error(message), { status });
}
async function body(req, limit = 65536) {
  let chunks = [],
    n = 0;
  for await (const chunk of req) {
    n += chunk.length;
    if (n > limit) fail("Body too large", 413);
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks));
  } catch {
    fail("Expected JSON");
  }
}
const hash = (value) => createHash("sha256").update(value).digest();
const webhookTokens = [];
function addWebhookToken(venue, token) {
  if (typeof token !== "string" || !token.trim() || token !== token.trim())
    throw Error("Webhook bearer tokens must be nonempty with no surrounding whitespace");
  const digest = hash("Bearer " + token);
  if (webhookTokens.some(entry => timingSafeEqual(entry.digest, digest)))
    throw Error("Each configured webhook token must be unique");
  webhookTokens.push({venue, digest});
}
if (process.env.XIEW_WEBHOOK_TOKEN) addWebhookToken(null, process.env.XIEW_WEBHOOK_TOKEN);
if (process.env.XIEW_WEBHOOK_VENUE_TOKENS) {
  let entries;
  try { entries = JSON.parse(process.env.XIEW_WEBHOOK_VENUE_TOKENS); }
  catch { throw Error("XIEW_WEBHOOK_VENUE_TOKENS must be a JSON object mapping venue names to tokens"); }
  if (!entries || typeof entries !== "object" || Array.isArray(entries))
    throw Error("XIEW_WEBHOOK_VENUE_TOKENS must map venue names to tokens");
  for (const [venue, token] of Object.entries(entries)) {
    if (!venue.trim() || venue !== venue.trim() || venue.length > 128) throw Error("Invalid configured webhook venue");
    addWebhookToken(venue, token);
  }
}
scanner.webhookVenues = webhookTokens.map(entry=>entry.venue).filter(venue=>venue !== null && venue !== "Any");
const sharedWebhook = webhookTokens.some(entry => entry.venue === null);
const nativePineVenues = [];
function syncPineVenues() {
  nativePineVenues.splice(0, nativePineVenues.length,
    ...selectedVenues.filter(venue => pineTradeVenues.includes(venue) && sources.enabled(venue)));
}
syncPineVenues();
const tickRuntime = await pineWorkerRuntime();
async function tickScript(id) {
  const location = scripts.get(id);
  if (!location) throw Error("Pine source is unavailable for " + id);
  const source = await readSource(location);
  if (!["4","5","6"].includes(source.match(pineVersion)?.[1])) throw Error("Intrabar rules require Pine v4, v5 or v6");
  const missing = new Set(), snapshots = librarySnapshots(source,id,[],missing);
  if (missing.size) throw Error("Missing Pine library: " + [...missing].join(", "));
  const libraries = Object.fromEntries(snapshots.map(({key,source})=>[key,source]));
  realtimeTypes(source,libraries);
  const publications = {credit:credits.get(id) ?? null,
    libraries:Object.fromEntries(snapshots.map(({key,sha256,credit})=>[key,{sha256,credit:credit ?? null}]))};
  return {source,...(snapshots.length && {libraries}),publications};
}
const tickService = createPineTickService({scanner,runtime:tickRuntime,nativeVenues:nativePineVenues,
  hasWebhook:venue => sharedWebhook || scanner.webhookVenues.includes(venue),health,
  recoverTrades:(product,after,before,options) => sources.read("Coinbase",() =>
    recoverCoinbaseTrades(product,after,before,{...options,request:sourceRequest})),
  async loadSeed(rule,first) {
    const script = await tickScript(rule.script);
    const native = tickService.sourceFor(rule) === "native";
    const opening = first.bar.time;
    const product = (native ? catalogs : feedBars.catalog)[rule.venue]?.find(p => p.pair === rule.pair);
    if (native && !product) throw Error("Waiting for native product " + rule.venue + " " + rule.pair);
    const read = (interval,before) => native ? nativeBars(rule.venue,product,interval,before) :
      feedBars.read(rule.venue,rule.pair,interval,before);
    const rows = await read(rule.interval,opening);
    const market = {venue:rule.venue,pair:rule.pair,interval:rule.interval,tick:product?.tick,
      pine:product?.pine ?? (!native ? primaryPineSymbols.get(rule.venue + "/" + rule.pair) : undefined)};
    const history = rows.filter(b =>
      (b.closeTime ?? (b.time+rule.interval*60)*1000) <= opening*1000).slice(-300)
      .map(({time,open,high,low,close,volume,closeTime}) => ({time,open,high,low,close,volume,closeTime}));
    return {...script,market,history,...(usesRealtimeSecurity(script.source,script.libraries) && {
      loadRequestHistory:timeframe => loadTickRequestHistory(market,history[0]?.time ?? opening,timeframe,read,native ? null : feedBars)
    })};
  }});
async function checkTickRule(rule, markets = [rule]) {
  if (rule?.pineTiming !== "ticks" || rule.kind !== "Pine signal") return;
  if (!tickRuntime.available) fail(tickRuntime.reason,503);
  await tickScript(rule.script);
  for (const market of markets) {
    const source = tickService.sourceFor({...rule,venue:market.venue,pair:market.pair});
    if (!source) fail("No intrabar input configured for " + market.venue);
    if (source === "native" && historyAlias(market.venue,market.pair))
      fail("No native trade stream for Coinbase BTC-USDC chart history");
  }
}
db.exec(`CREATE TABLE IF NOT EXISTS webhook_activity(venue TEXT PRIMARY KEY, kind TEXT NOT NULL, pair TEXT NOT NULL, received INTEGER NOT NULL, eventTime INTEGER, accepted INTEGER NOT NULL) WITHOUT ROWID`);
const recordWebhook = db.prepare(`INSERT INTO webhook_activity VALUES(?,?,?,?,?,1)
  ON CONFLICT(venue) DO UPDATE SET kind=excluded.kind,pair=excluded.pair,received=excluded.received,eventTime=excluded.eventTime,accepted=accepted+1`);
const readWebhookActivity = db.prepare("SELECT * FROM webhook_activity");
function webhookActivity() {
  const venues = new Map(scanner.webhookVenues.map(venue => [venue, {venue, accepted:0}]));
  for (const sender of readWebhookActivity.all()) venues.set(sender.venue, sender);
  return [...venues.values()].sort((a,b) => a.venue.localeCompare(b.venue));
}
function webhookMappingOptions() {
  const targets = new Map();
  for (const {venue} of [...webhookActivity(), ...pineWebhookSymbols.values()])
    targets.set(venue,[]);
  for (const [venue,products] of Object.entries(feedBars.catalog))
    targets.set(venue,products.map(p=>p.pair).sort());
  return {
    targets:Object.fromEntries([...targets].sort(([a],[b]) => a.localeCompare(b))),
    allowNewVenues:webhookTokens.some(entry => entry.venue === null), types:mappingTypes,
    entries:[...pineWebhookSymbols].map(([ticker,{venue,pair,identity}]) =>
      ({ticker,venue,pair,type:identity.type,environment:Object.hasOwn(symbolConfig,ticker)}))
      .sort((a,b)=>a.ticker.localeCompare(b.ticker))
  };
}
function editWebhookMapping(request) {
  if (!request || !Object.hasOwn(request,"previous") || !Object.hasOwn(request,"next") || (!request.previous && !request.next))
    fail("Supply the previous and next Pine ticker mappings");
  const {previous,next} = request;
  for (const item of [previous,next]) {
    if (item === null) continue;
    if (typeof item?.ticker !== "string" || item.ticker.length > 128 || typeof item.pair !== "string" || item.pair.length > 128)
      fail("Enter an exchange-qualified ticker and a BASE-QUOTE pair");
    validateMappings({[item.ticker]:item});
    if (Object.hasOwn(symbolConfig,item.ticker)) fail("This ticker mapping is managed by XIEW_PINE_WEBHOOK_SYMBOLS",409);
  }
  if (next) {
    if (next.ticker !== previous?.ticker && pineWebhookSymbols.has(next.ticker))
      fail("That ticker already has a mapping. Reopen it in Feed status.",409);
    const options = webhookMappingOptions();
    if (["Any","constructor","prototype","__proto__"].includes(next.venue) || next.venue !== next.venue.trim() ||
        (!options.allowNewVenues && !Object.hasOwn(options.targets,next.venue)))
      fail("Choose a webhook sender or configure a token for that venue");
  }
  if (previous) {
    const existing = pineWebhookSymbols.get(previous.ticker);
    if (!existing || existing.venue !== previous.venue || existing.pair !== previous.pair || existing.identity.type !== previous.type)
      fail("This ticker mapping changed. Reopen it in Feed status.",409);
  }
  let activate;
  db.exec("BEGIN IMMEDIATE");
  try {
    activate = saveMappings(next ? {[next.ticker]:next} : {}, previous);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  activate();
  return {ok:true};
}
const webhookRoutes = new Map();
if (process.env.XIEW_WEBHOOK_ROUTES) {
  let routes;
  try { routes = JSON.parse(process.env.XIEW_WEBHOOK_ROUTES); }
  catch { throw Error("XIEW_WEBHOOK_ROUTES must be a JSON object mapping venues to destination lists"); }
  if (!routes || typeof routes !== "object" || Array.isArray(routes)) throw Error("Invalid webhook routes");
  for (const [venue, names] of Object.entries(routes)) {
    if (!venue.trim() || venue !== venue.trim() || !Array.isArray(names) ||
        names.some(name => !["Discord", "Telegram", "TeamSpeak"].includes(name)))
      throw Error("Invalid venue or destination in XIEW_WEBHOOK_ROUTES");
    webhookRoutes.set(venue, [...new Set(names)]);
  }
}
function chartCatalog(native) {
  const available = feedBars.mergedCatalog(native);
  const alias = coinbaseChartAlias(available.Coinbase);
  if (alias && !primaryPineSymbols.has("Coinbase/" + alias.pair))
    available.Coinbase = [...available.Coinbase,alias];
  return available;
}
function historyAlias(venue, pair) {
  if (venue === "Coinbase" && pair === "BTC-USDC" && !primaryPineSymbols.has("Coinbase/" + pair) &&
      !feedBars.catalog.Coinbase?.some(p => p.pair === pair)) return coinbaseChartAlias(catalogs.Coinbase,pair);
}
function marketFacts(venue, pair) {
  const product = catalogs[venue]?.find(p => p.pair === pair) ?? feedBars.catalog[venue]?.find(p => p.pair === pair);
  const market = referenceCharts[venue]?.find(p => p.pair === pair) ?? product ?? historyAlias(venue,pair);
  return {tick:market?.tick, pine:market?.pine};
}
async function threeMinuteHistory(venue, product, before) {
  let end = before ? Math.min(Math.ceil(before / 180) * 180, Math.floor(Date.now() / 1000)) : 0;
  const minutes = [];
  for (let page = 0; page < 4; page++) {
    const rows = await nativeBars(venue, product, 1, end);
    if (!rows.length) break;
    minutes.unshift(...rows);
    end = rows[0].time;
    if (minutes.length >= 902) break;
  }
  return aggregate(minutes, {minutes: 3}).slice(-300);
}
function supportsLayoutChart(venue,pair) {
  if (primaryPineSymbols.has(venue + "/" + pair) || feedBars.catalog[venue]?.some(p => p.pair === pair) ||
      scanner.webhookVenues.includes(venue)) return true;
  if (publicFeeds && venue === "DERIBIT" && deribitIndices.has(pair)) return true;
  if (referenceCharts[venue]?.some(p => p.pair === pair) || historyAlias(venue,pair)) return true;
  // An installed native venue can accept rules before its first catalog fetch.
  // Once the catalog is available, require the selected product to exist.
  return venues.includes(venue) && (!catalogs[venue] || catalogs[venue].some(p => p.pair === pair));
}
async function getBars(venue, pair, tf, before = 0, {chartPage = false} = {}) {
  if(!intervals.includes(tf) && intervalBase(venue,tf)){
    if(!Number.isSafeInteger(before)||before<0||before>Date.now()/1000)fail("Invalid history boundary");
    const rows=await customHistory(venue,tf,before,(base,cursor)=>getBars(venue,pair,base,cursor,{chartPage}));
    if(!rows.length&&!before)fail("No eligible base candles. Choose a native interval.",422);
    return rows;
  }
  operations.barReads++;
  const index = publicFeeds && venue === "DERIBIT" && deribitIndices.has(pair);
  const referenceChart = referenceCharts[venue]?.find(p => p.pair === pair);
  const mapped = primaryPineSymbols.has(venue + "/" + pair);
  const configuredFeed = scanner.webhookVenues.includes(venue);
  if ((!index && !referenceChart && !mapped && !configuredFeed && !scanner.supportedVenues.includes(venue)) || !intervals.includes(tf))
    fail("Unsupported venue or interval");
  if (!Number.isInteger(before) || before < 0 || before > Date.now() / 1000)
    fail("Invalid history boundary");
  if (referenceChart) {
    const {bars,market} = await referenceSeries(referenceListing(venue + ":" + pair),String(tf),before);
    const {interval, ...identity} = market;
    if (!isDeepStrictEqual(referenceChart.pine,identity)) {
      referenceChart.pine = identity;
      catalogRevision = randomUUID();
    }
    return bars.slice(-300);
  }
  if (index) return (await referenceSeries(referenceListing(venue + ":" + pair), String(tf), before)).bars;
  let product = catalogs[venue]?.find((x) => x.pair === pair);
  if (!product && (mapped || feedBars.catalog[venue]?.some((p) => p.pair === pair))) {
    const history = feedBars.read(venue, pair, tf, before);
    const bars = chartPage && !before ? feedBars.chartBars(venue,pair,tf,history) : history;
    if (mapped && !before && !bars.length) fail("Awaiting webhook " + venue + " " + pair + " · " + tf + "m candles",503);
    return bars;
  }
  if (!product && publicFeeds && selectedVenues.includes(venue) && !sources.enabled(venue))
    fail(venue + " is off in Data sources",503);
  if (!product && configuredFeed && !venues.includes(venue)) fail("Awaiting webhook " + venue + " " + pair + " candles or trades",503);
  if (!product) {
    const alias = historyAlias(venue,pair);
    if (alias) product = catalogs[venue].find(p => p.pair === alias.historyPair);
  }
  if (!product)
    fail(
      catalogs[venue] ? "Unknown market" : "Market catalog unavailable",
      503,
    );
  return nativeBars(venue,product,tf,before);
}
async function nativeBars(venue,product,tf,before) {
  return sources.read(venue,() => loadNativeBars(venue,product,tf,before));
}
async function loadNativeBars(venue,product,tf,before) {
  const key = [venue, product.pair, tf, before].join("/"),
    hit = cache.get(key);
  if (hit && hit.until > Date.now()) return await hit.promise;
  const promise = tf === 3 && (venue === "Coinbase" || venue === "Kraken")
    ? threeMinuteHistory(venue, product, before)
    : venue === "Kraken" ? krakenHistory.read(product.id, tf, before)
    : venue === "Coinbase" ? historyPolicy.load(product,tf,before,()=>candles(venue,product.id,tf,before))
    : candles(venue, product.id, tf, before, product.multiplier);
  const entry = { until: Date.now() + (before ? 300000 : 15000), promise };
  cache.set(key,entry);
  try {
    const rows=await promise;
    // Estimate the six numeric OHLCV fields only. Never attribute the process heap by venue.
    entry.valuesBytes=rows.length*6*8;
    return rows;
  } catch (err) {
    if(cache.get(key)===entry)cache.delete(key);
    fail(err.message, 502);
  }
}
// One spot market per exchange. Prefer the chart pair when it is supported.
async function indicatorSpot(base,exchange,preferred,volume){
  const finex=exchange==="Bitfinex",coinex=exchange==="CoinEx";
  const extra=finex||coinex;
  if (extra && !sources.enabled(exchange)) return null;
  const units=[...new Set([preferred,"USD","USDT","USDC","KRW"])].filter(u=>u&&catalogs[exchange]?.some(p=>p.pair===base+"-"+u));
  const fresh=units.find(u=>{
    const quote=scanner.markets.get(exchange+"/"+base+"-"+u);
    return quote?.price>0&&Date.now()-quote.time<=15000;
  });
  const unit=finex?"USD":coinex?"USDT":fresh||units[0];
  if(!unit)return null;
  const pair=base+"-"+unit;
  const symbol=exchange.toUpperCase()+":"+base+unit;
  if(volume){
    const load=async before=>extra?(await pineMarketPage("Coinbase",symbol,"5",before)).bars:await getBars(exchange,pair,5,before);
    let bars=await load(0);
    const start=Math.floor(Date.now()/300000)*300-287*300;
    if(bars.length&&bars[0].time>start)bars=[...await load(bars[0].time),...bars];
    return {venue:exchange,pair,bars:bars.slice(-300)};
  }
  if(!extra){
    const q=scanner.markets.get(exchange+"/"+pair);
    if(!q||Date.now()-q.time>15000||!(q.price>0))return null;
    return {venue:exchange,pair,price:q.price};
  }
  const key="xa-ticker/"+symbol;
  let hit=cache.get(key);
  if(!hit||hit.until<Date.now()){
    const promise=sources.read(exchange,() => finex?json("https://api-pub.bitfinex.com/v2/ticker/t"+base+(base.length>3?":":"")+"USD").then(row=>Number(row[6])):
      json("https://api.coinex.com/v2/spot/ticker?market="+base+"USDT").then(row=>Number(row.data?.[0]?.last)));
    hit={promise,until:Date.now()+3000};
    cache.set(key,hit);
  }
  const price=await hit.promise;
  return price>0&&Number.isFinite(price)?{venue:exchange,pair,price}:null;
}
async function pineMarket(defaultVenue, symbol, timeframe, from = 0, before = 0, snapshot) {
  if (!Number.isSafeInteger(from) || from < 0 || from > Date.now() / 1000)
    fail("Invalid Pine history start", 400);
  if (/;heikinashi$/i.test(symbol)) {
    const base = symbol.slice(0, -";heikinashi".length);
    if (!base || base.includes(";")) fail("Invalid Heikin-Ashi ticker");
    const standard = await pineMarket(defaultVenue, base, timeframe, from, before, snapshot);
    return { ...standard, bars: heikinAshi(standard.bars) };
  }
  symbol = normalizeContractTicker(symbol, defaultVenue);
  if (symbol.indexOf(":") !== symbol.lastIndexOf(":")) {
    const spread = spreadLegs(symbol);
    if (!spread) fail("Invalid market symbol");
    const inputs = await Promise.all(spread.legs.map(leg => pineMarket(defaultVenue, leg, timeframe, from, before, snapshot)));
    return spreadSeries(symbol, spread, inputs, timeframe);
  }
  const current = await pineMarketPage(defaultVenue, symbol, timeframe, before, snapshot, from);
  if (!from || !current.bars.length || current.bars[0].time <= from) return current;
  const pages = [current.bars];
  let first = current.bars[0].time, count = current.bars.length;
  while (first > from) {
    const older = (await pineMarketPage(defaultVenue, symbol, timeframe, first, snapshot, from)).bars;
    if (!older.length) break;
    if (older.at(-1).time >= first) throw Error("Market history cursor did not advance");
    count += older.length;
    if (count > 100000) throw Error("Pine history request exceeds 100000 candles");
    pages.push(older);
    first = older[0].time;
  }
  return {...current, bars: pages.reverse().flat()};
}
function historyWindowStep(venue, pair, interval) {
  if (!["Coinbase","Deribit-Perp","Deribit-USDC","KuCoin","Gate.io","Gate.io-Perp"].includes(venue) ||
      !(catalogs[venue]?.some(p => p.pair === pair) || historyAlias(venue,pair))) return 0;
  // Coinbase 3m is assembled from a 300-minute native page.
  return (venue === "Coinbase" && interval === 3 ? 99 : 299) * interval * 60;
}
async function pineMarketPage(defaultVenue, symbol, timeframe, before, snapshot, from) {
  const qualified = symbol.includes(":");
  const [prefix, ticker] = qualified ? symbol.split(":") : [defaultVenue, symbol];
  const exactVenue = scanner.supportedVenues.find(v => v.toUpperCase() === prefix.toUpperCase());
  // Published spot tickers use BINANCEUS and GATE. Keep explicitly named local feeds and webhook mappings authoritative.
  const aliasVenue = !exactVenue && (prefix === "BINANCEUS" ? "Binance.US" : prefix === "GATE" ? "Gate.io" : undefined);
  let venue = exactVenue || aliasVenue;
  if (prefix.toUpperCase() === "GATEIO" && scanner.supportedVenues.includes("Gate.io")) venue = "Gate.io";
  const contract = ticker.toUpperCase().endsWith(".P");
  let needle = ticker.toUpperCase();
  if (contract) {
    venue = prefix === "DERIBIT" ? (ticker.endsWith("USDC.P") ? "Deribit-USDC" : "Deribit-Perp") :
      aliasVenue === "Gate.io" ? "Gate.io-Perp" : prefix.toUpperCase() === "BITGET" ? bitgetContractVenue(ticker) :
      prefix.toUpperCase() === "BINANCE" ? binanceContractVenue(ticker) : prefix.toUpperCase() === "BYBIT" ? bybitContractVenue(ticker) : [...perpetualPrefixes].find(([v, exchange]) =>
      exchange === prefix.toUpperCase() || v === venue)?.[0];
    needle = needle.slice(0, -2);
  }
  const available = chartCatalog(catalogs);
  function find(v) {
    const products = available[v];
    if (!products) return;
    let compact;
    for (const product of products) {
      if (product.pair.toUpperCase() === needle || product.id.toUpperCase() === needle) return product;
      if (product.pair.replace("-", "").toUpperCase() === needle) (compact ??= []).push(product);
    }
    if (compact?.length > 1) {
      const pairs = compact.map(product => v.toUpperCase() + ":" + product.pair + (contract ? ".P" : ""));
      fail("Ambiguous ticker " + ticker + " on " + v + ". Select a pair: " + pairs.sort().join(", "));
    }
    return compact?.[0];
  }
  const mapping = pineWebhookSymbols.get(symbol);
  const spot=qualified&&!mapping&&!venue&&publicFeeds&&/^(BITFINEX):([A-Z0-9]{1,20})USD$|^(COINEX):([A-Z0-9]{1,20})USDT$/.exec(symbol);
  if(spot){
    const exchange=spot[1]||spot[3],base=spot[2]||spot[4],finex=exchange==="BITFINEX";
    const {minutes}=period(timeframe);
    const key=["pine-spot",symbol,minutes,before].join("/");
    let hit=cache.get(key);
    if(!hit||hit.until<=Date.now()){
      const promise=sources.read(finex?"Bitfinex":"CoinEx",() => pineSpotHistory(exchange,base,minutes,before)).catch(error=>{
        cache.delete(key);
        fail(symbol+" · "+error.message,502);
      });
      hit={promise,until:Date.now()+(before?300000:15000)};
      cache.set(key,hit);
    }
    const bars=await hit.promise;
    if(!bars.length&&!before)fail("Market unavailable: "+symbol);
    return {market:{venue:finex?"Bitfinex":"CoinEx",pair:base+(finex?"-USD":"-USDT"),ticker,tickerid:symbol,interval:minutes},bars};
  }
  const gateMetric = prefix === "GATEIO" && /^(.+)\.P_(LSR|LA|SA|FR)$/.exec(needle);
  if (!mapping && publicFeeds && gateMetric) {
    const [,chartTicker,metric] = gateMetric;
    const contract = catalogs["Gate.io-Perp"]?.find(p => p.pair.replace("-", "").toUpperCase() === chartTicker);
    if (!contract) fail("Gate.io perpetual contract unavailable for " + symbol);
    const {minutes} = period(timeframe);
    const key = ["gate-contract-stats",contract.id,minutes,before].join("/");
    let hit = cache.get(key);
    if (!hit || hit.until <= Date.now()) {
      const promise = sources.read("Gate.io-Perp",() => gateContractStats(contract.id, minutes, before)).catch(error => {
        cache.delete(key);
        fail(error.message, 502);
      });
      hit = {promise, until:Date.now() + (before ? 300000 : 15000)};
      cache.set(key,hit);
    }
    const bars = gateMetricBars(await hit.promise,metric);
    return {market:{venue:"Gate.io-Perp",pair:contract.pair,ticker,tickerid:symbol,
      interval:minutes,type:"index",currency:"",volumetype:"n/a"},bars};
  }
  let product;
  if (mapping) {
    snapshot?.watchWebhook?.(mapping.venue,mapping.pair);
    venue = mapping.venue;
    product = feedBars.catalog[venue]?.find(p => p.pair === mapping.pair);
    if (!product) fail(symbol + " is awaiting webhook " + venue + " " + mapping.pair,503);
  } else {
    product = find(venue);
    // Prefer the matching inverse contract when both current and older webhook assignments exist.
    const linearVenue = {BINANCE: "Binance-Perp", BYBIT: "Bybit-Perp"}[prefix.toUpperCase()];
    if (!product && linearVenue && venue?.endsWith("-Inverse") && find(linearVenue)) {
      venue = linearVenue;
      product = find(venue);
    }
  }
  if (!product) {
    const listing = publicFeeds && referenceListing(symbol, defaultVenue);
    if (listing) return referenceSeries(listing, timeframe, before);
    if (!qualified) {
      for (const candidate of venues) {
        if (candidate === venue || perpetualPrefixes.has(candidate) !== contract) continue;
        product = find(candidate);
        if (product) {
          venue = candidate;
          break;
        }
      }
      if (!product && !contract) {
        const local = Object.keys(feedBars.catalog).filter(candidate => !venues.includes(candidate) && find(candidate));
        if (local.length > 1) fail("Ambiguous webhook ticker " + ticker + ". Select a feed: " +
          local.sort().map(candidate => candidate.toUpperCase() + ":" + ticker).join(", "));
        if (local.length === 1) {
          venue = local[0];
          product = find(venue);
        }
      }
    }
  }
  if (!product) {
    if (qualified && publicFeeds && selectedVenues.includes(venue) && !catalogs[venue]) {
      const detail = health[venue + " catalog"] || "awaiting the first exchange response";
      fail("Market catalog unavailable for " + symbol + ": " + detail, 503);
    }
    fail("Market unavailable: " + symbol);
  }
  const tf = period(timeframe);
  const webhookHistory = Boolean(mapping) || product.source === "webhook";
  if (webhookHistory && !mapping) snapshot?.watchWebhook?.(venue,product.pair);
  if (tf.seconds && !webhookHistory) {
    if (!["Coinbase","Binance"].includes(venue) || !catalogs[venue]?.some(p => p.id === product.id))
      fail("Second-based market data unavailable for " + symbol);
    const cutoff = Math.min(before || Infinity,snapshot?.before ?? Infinity,Date.now()/1000);
    const end = Math.floor(cutoff / tf.seconds) * tf.seconds;
    const market = {venue, pair:product.pair, tick:product.tick, interval:tf.minutes};
    if (venue === "Coinbase") {
      try { return {market,bars:await sources.read(venue,() => coinbaseSecondBars(product.id,tf.seconds,end))}; }
      catch (error) { fail(error.message,502); }
    }
    const key = ["seconds", product.id, tf.seconds, end].join("/");
    let hit = cache.get(key);
    if (!hit) {
      const promise = sources.read(venue,() => binanceSecondBars(product.id, tf.seconds, end)).catch(error => {
        cache.delete(key);
        throw error;
      });
      hit = {promise, until: before ? Date.now() + 300000 : (end + tf.seconds) * 1000};
      cache.set(key, hit);
    }
    return {market,bars:await hit.promise};
  }
  if (!tf.seconds && (
    !Number.isSafeInteger(tf.minutes) ||
    tf.minutes < 1 ||
    tf.minutes > 525600
  ))
    fail("Invalid timeframe");
  const native = tf.seconds ? oneSecondInMinutes : intervals.filter((i) => tf.minutes % i === 0).at(-1) || 1;
  const step = from && !webhookHistory ? historyWindowStep(venue,product.pair,native) : 0;
  async function page(cursor) {
    if (webhookHistory) return feedBars.read(venue, product.pair, native, cursor, snapshot);
    for (let attempt = 0; ; attempt++) {
      const rows = await getBars(venue, product.pair, native, cursor);
      if (rows.length || !step) return rows;
      cursor = (cursor || Math.floor(Date.now()/1000)) - step;
      if (cursor <= from) return [];
      if (attempt >= 11) fail("Pine history for " + symbol + " at " + timeframe + " did not reach the requested start after 12 empty exchange windows",502);
    }
  }
  // A newer trade inside an open second bucket cannot close that bucket early.
  let end = before;
  if (tf.seconds) {
    const cutoff = Math.min(before || Infinity, snapshot?.before ?? Infinity, Date.now() / 1000);
    end = Math.floor(cutoff / tf.seconds) * tf.seconds;
  }
  let result = await page(end);
  if (tf.seconds && !result.length && !feedBars.latestBar.get(venue,product.pair,native))
    fail(symbol + " is awaiting webhook trades for " + venue + " " + product.pair + " · second candles",503);
  if (mapping && !result.length && !feedBars.latestBar.get(venue,product.pair,native))
    fail(symbol + " is awaiting webhook " + venue + " " + product.pair + " · " + native + "m candles",503);
  // Two webhook senders can deliver the same close in either order. Give a
  // recently active secondary feed time to catch up before carrying its value.
  if (mapping && snapshot && result.length && native === tf.minutes && native === snapshot.interval &&
      (!before || before >= snapshot.before)) {
    const expected = result.at(-1).time + native * 60;
    const due = expected + native * 60;
    if (due <= snapshot.before && Date.now() < due * 1000 + 90000 &&
        feedBars.latestBar.get(venue,product.pair,native)?.time < expected)
      fail(symbol + " is awaiting webhook " + venue + " " + product.pair + " · candle opened " + new Date(expected * 1000).toISOString(),503);
  }
  if (native !== tf.minutes || tf.months || tf.weekly) {
    let earliest = result[0]?.time;
    const offset = native === 1440 && result.length ? result[0].time % 86400 : 0;
    result = aggregate(result, tf, offset);
    // Fetch until the requested interval has 300 bars, or source history runs
    // out. A page can begin partway through a bucket. Fold earlier observations
    // into its OHLCV before deciding whether that first bucket can be returned.
    let reachedLocalStart = false;
    while (earliest !== undefined && result.length - Number(result[0].time < earliest) < 300) {
      const older = (await page(earliest)).filter(bar => bar.time < earliest);
      if (!older.length) {
        // A local feed can start midweek or midmonth. Its first bucket is fully
        // accounted for once the store confirms there are no earlier candles.
        reachedLocalStart = webhookHistory;
        break;
      }
      earliest = older[0].time;
      result = aggregate([...older, ...result], tf, offset);
    }
    if (!reachedLocalStart) result = result.filter(bar => bar.time >= earliest);
  }
  if (webhookHistory && snapshot) {
    const tick = product.tick;
    snapshot.checks.push(() => product.tick === tick);
  }
  return {
    market: {
      venue,
      pair: product.pair,
      tick: product.tick,
      ...(aliasVenue && {prefix}),
      ...(mapping ? {...mapping.identity, venue:prefix, pair:ticker, source:"Webhook", sourceVenue:venue, sourcePair:product.pair}
        : product.pine && {pine:product.pine}),
      interval: tf.minutes,
    },
    bars: result.slice(-300),
  };
}
const ruleNotifications = db.prepare("SELECT json_extract(body,'$.sound') AS sound, json_extract(body,'$.soundLevel') AS soundLevel,json_extract(body,'$.soundDuration') AS soundDuration,json_extract(body,'$.soundPattern') AS soundPattern,json_extract(body,'$.soundClip') AS soundClip,json_extract(body,'$.soundPitch') AS soundPitch,json_extract(body,'$.soundGroup') AS soundGroup,CASE WHEN json_extract(body,'$.kind')='volatility' THEN json_extract(body,'$.threshold') END AS soundThreshold,json_extract(body,'$.toast') AS toast FROM rules WHERE historyKey=?");
function decodeEventDetails(events) {
  for (const event of events) {
    if (event.candleTime == null) delete event.candleTime;
    if (event.pineObservation) event.pineObservation = JSON.parse(event.pineObservation);
    else delete event.pineObservation;
    if (event.liquidationSources) event.liquidationSources = JSON.parse(event.liquidationSources);
    else delete event.liquidationSources;
    if (event.liquidationConnectionIssues) event.liquidationConnectionIssues = JSON.parse(event.liquidationConnectionIssues);
    else delete event.liquidationConnectionIssues;
  }
  return events;
}
function attachNotifications(events) {
  if (!events.length) return;
  const byId = new Map(events.map(event => [event.id, event]));
  const slots = events.map(() => "?").join(",");
  const rows = db.prepare(`SELECT event,channel,accepted,0 AS tries,messageId,link,NULL AS lastAttempt,NULL AS lastError,0 AS next,0 AS channelAfter,NULL AS failedAt FROM delivered_events WHERE event IN (${slots})
    UNION ALL SELECT d.event,d.channel,NULL,d.tries,NULL,NULL,d.lastAttempt,d.lastError,d.next,coalesce(s.retryAfter,0),d.failedAt
    FROM deliveries d LEFT JOIN delivery_status s ON s.channel=d.channel WHERE d.event IN (${slots}) ORDER BY channel`)
    .all(...byId.keys(), ...byId.keys());
  for (const {event, channel, accepted, tries, messageId, link, lastAttempt, lastError, next, channelAfter,failedAt} of rows) {
    const status = accepted !== null ? "accepted" : failedAt!==null ? "failed" : !channels[channel] ? "unconfigured" : tries ? "retrying" : "queued";
    const retry = tries ? {failedAttempts:tries, lastAttempt, lastError:diagnostic(lastError)} : {};
    if(failedAt!==null)retry.failedAt=failedAt;
    if (accepted === null && failedAt===null && channels[channel] && (tries || channelAfter > Date.now()))
      retry.retryAt = Math.max(next, channelAfter);
    if (status === "retrying" && next > Math.max(Date.now(),channelAfter)) retry.canRetrySooner = true;
    (byId.get(event).notifications ||= []).push({channel, status, accepted, ...retry, ...(messageId && {messageId}), ...(link && {link})});
  }
}
const operations = {requests:0,barReads:0,scans:0,quotes:0,books:0,pineRuns:0};
scanner.operations = operations;
function monitorSnapshot(diagnostics=false) {
  const now = Date.now(), venues = Object.create(null);
  let fresh = 0;
  for (const [key,row] of scanner.markets) {
    const venue = key.split("/",1)[0];
    const info = venues[venue] ||= {markets:0,fresh:0,latest:0};
    info.markets++;
    if (row.time>info.latest) {
      info.latest=row.time;
      info.pair=key.slice(venue.length+1);
      info.price=row.price;
    }
    if (row.time>=now-15000 && row.time<=now) { fresh++; info.fresh++; }
  }
  for(const [venue,info] of Object.entries(venues)){
    const sample=sources.meter(venue)?.snapshot(now);
    if(sample)Object.assign(info,{rate:sample.rate,sockets:sample.sockets,bytes:sample.bytes,lastMessage:sample.lastMessage});
  }
  // Desktop health recording uses counters from this poll. No provider reads or account data.
  const counters=diagnostics?Object.fromEntries(sources.snapshot().sources.map(({id,enabled,policy,metrics:m})=>[
    id,[enabled,policy.failures,m?.requests??null,m?.updates??null,m?.sockets??null,m?.active??null,m?.subscriptions??null,m?.lastMessage??null]
  ])):undefined;
  return {...operations,now,venues,fresh,markets:scanner.markets.size,bookMarkets:scanner.books.size,counters,
    uptime:Math.floor(process.uptime()),rss:Math.round(process.memoryUsage().rss/1048576),
    active:scanner.rules.filter(rule=>ruleActive(rule,now)).map(rule=>rule.id),
    recent:db.prepare("SELECT time,kind,venue,pair FROM events ORDER BY id DESC LIMIT 12").all()};
}
async function route(req, res) {
  operations.requests++;
  const url = new URL(req.url, "http://localhost"),
    q = url.searchParams,
    method = req.method,
    p = url.pathname;
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host || ""))
    fail("Use the local address", 403);
  if (req.headers.origin && req.headers.origin !== "http://" + req.headers.host)
    fail("Invalid origin", 403);
  if(p==="/api/language"){
    if(method==="GET"){
      const code=await readFile(languageFile,"utf8").catch(()=>null);
      return {catalogs:languageIndex,configured:languageFiles.has(code),selected:languageFiles.has(code)?code:"en"};
    }
    if(method!=="POST"||req.headers["content-type"]?.split(";")[0]!=="application/json")fail("Expected JSON",415);
    const code=(await body(req,128))?.code;
    if(!languageFiles.has(code))fail("Unknown language");
    const pack=JSON.parse(await readFile(path.join(source,languageFiles.get(code)),"utf8"));
    if(pack.code!==code||!pack.labels||!pack.notice)fail("Invalid language file");
    const tmp=languageFile+"."+randomUUID();
    await writeFile(tmp,code,{flag:"wx"});
    await rename(tmp,languageFile);
    return {selected:code};
  }
  if (p === "/api/clock" && method === "GET") return {time:Date.now()};
  if (p === "/api/sources") {
    if (method === "GET") return sourceSnapshot();
    if (method !== "POST" || !/^application\/json\b/i.test(req.headers["content-type"] || "")) fail("Expected JSON",415);
    const command = await body(req,1024);
    if(command?.backup!==undefined){
      if(command.id!=="Coinbase"||!selectedVenues.includes("Coinbase")||command.policy!==undefined||
         command.enabled!==undefined||command.check!==undefined||typeof command.backup!=="boolean")fail("Choose one history action");
      historyPolicy.set(command.backup,command.revision);
      for(const key of cache.keys())if(key.startsWith("Coinbase/"))cache.delete(key);
    }else if(command?.policy!==undefined){
      if(command.enabled!==undefined||command.check!==undefined)fail("Choose one action");
      sources.configure(command.id,command.policy,command.revision);
      chartStream.syncDiagnostics(command.id);
    } else if (command?.check === true && command.enabled === undefined) {
      await sources.check(command.id);
    } else if (command?.check === undefined && typeof command?.enabled === "boolean") {
      sources.set(command.id,command.enabled);
    } else fail("Choose a data source action");
    return sourceSnapshot();
  }
  if(p.startsWith("/api/next/")) return upgrade.route(req,p.slice(10),q);
  if (method === "GET" && assets.has(p)) {
    const file = assets.get(p);
    res.setHeader(
      "Content-Type",
      file.endsWith("html")
        ? "text/html; charset=utf-8"
        : file.endsWith("css")
          ? "text/css"
          : file.endsWith(".json") ? "application/json; charset=utf-8" : file.endsWith(".png") ? "image/png" : "text/javascript",
    );
    const content = await readFile(path.join(file.startsWith("node_modules/") ? root : source, file));
    res.end(file.endsWith(".html") ? content.toString().replaceAll("{{XA_VERSION}}",appVersion) : content);
    return;
  }
  if (method === "GET" && p === "/api/state" && q.get("version") === "1")
    return {...serviceIdentity,restartRequired: loadedVersion !== await serviceVersion()};
  if (method === "GET" && p === "/api/state")
    return {
      ...serviceIdentity,
      catalogRevision,
      ...(q.get("monitor")==="1" && {monitor:monitorSnapshot(q.get("counters")==="1")}),
      pineEvaluationSeconds,
      pineRealtime:{available:tickRuntime.available,reason:diagnostic(tickRuntime.reason),nativeVenues:nativePineVenues,
        webhookVenues:scanner.webhookVenues,webhookAvailable:webhookTokens.length>0,sharedWebhook},
      installationName,
      webhookPort,
      venues: scanner.supportedVenues,
      intervals,
      eventVenues: scanner.eventVenues,
      ruleVenues: ruleVenueOptions(scanner.supportedVenues, scanner.eventVenues, scanner.rules, scanner.webhookVenues),
      ...(q.get("catalogRevision") !== catalogRevision && {
        catalogs: chartCatalog(publicFeeds ? {...catalogs, ...referenceCharts, DERIBIT: [...deribitIndices.keys()].map(pair => ({pair, id:pair, tick:0.01}))} : catalogs),
        referenceCatalog: publicFeeds ? referenceCatalog() : {},
      }),
      ...(q.has("feeds") && {mappedFeeds:mappedFeedStatus(), webhookActivity:webhookActivity(),webhookMappings:webhookMappingOptions()}),
      health:Object.fromEntries(Object.entries(health).map(([name,value])=>[name,diagnostic(value)])),
      disabledVenues: pausedVenues(),
      networkEnabled: publicFeeds && sources.enabled("CoinMetrics"),
      newsSources: newsSources(db,scanner.eventVenues.news).map(item =>
        publicFeeds && (!item.webhook || item.polled) && !sources.enabled("news/"+item.source)
          ? {...item, disabled:true, error:null} : item.error ? {...item,error:diagnostic(item.error)} : item),
      newsEnabled: publicFeeds,
      blockedPairs:[...scanner.blockedPairs],
      rules: scanner.rules,
      ruleRevision: upgrade.ruleRevision(),
      watchlists: scanner.watchlists.list(),
      ruleActivity: scanner.ruleActivity.all(),
      channels: scanner.channels,
      deliveryStatus: deliveryStatus(db, scanner.channels).map(row=>({...row,error:diagnostic(row.error)})),
      library: scripts.size,
    };
  if (method === "POST" && p === "/api/pine-mappings") return editWebhookMapping(await body(req));
  if(method==="POST"&&p==="/api/scanner/blocked"){
    const {pair,blocked}=await body(req,1024);
    return scanner.blockPair(pair,blocked);
  }
  if (p === "/api/watchlists") {
    if (method === "GET") return scanner.watchlists.list();
    if (method === "POST") return scanner.watchlists.create(await body(req,1024 * 1024));
  }
  if ((method === "PUT" || method === "DELETE") && p.startsWith("/api/watchlists/")) {
    const id = p.slice("/api/watchlists/".length);
    if (!watchlistIdPattern.test(id)) fail("Invalid watchlist ID");
    const input = await body(req,1024 * 1024);
    if (method === "PUT") return scanner.watchlists.update(id,input);
    return scanner.watchlists.remove(id,input?.revision);
  }
  if (method === "GET" && p === "/api/pine-market")
    return pineMarket(
      q.get("venue") || "",
      q.get("symbol") || "",
      q.get("tf") || "",
      Number(q.get("from") || 0),
    );
  if (method === "GET" && p === "/api/scanner") {
    const side = q.get("conversionSide") || "lower";
    if (!["lower","higher"].includes(side)) fail("Unknown conversion exchange", 400);
    const minimum = Number(q.get("minimum") || 0);
    if (!Number.isFinite(minimum) || minimum < 0) fail("Invalid minimum premium",400);
    const basis = q.get("priceBasis") || "last";
    if (!["bidAsk","last"].includes(basis)) fail("Invalid premium price basis",400);
    return scanner.premiums(Date.now(), q.get("higher"), q.get("lower"), side, q.get("maxQuoteAgeSeconds") ?? 15, minimum, basis);
  }
  if (method === "GET" && p === "/api/scanner/assets") {
    const before = q.has("before") ? Number(q.get("before")) : Number.MAX_SAFE_INTEGER;
    if (!Number.isSafeInteger(before) || before <= 0) fail("Invalid asset listing cursor",400);
    const term = (q.get("q") || "").trim().toLowerCase(), venue = q.get("venue") || "";
    const conditions = ["id < ?"], args = [before];
    if (venue) { conditions.push("venue=?"); args.push(venue); }
    if (term) {
      conditions.push("instr(lower(venue || ' ' || base || ' ' || pairs),?) > 0");
      args.push(term);
    }
    const rows = db.prepare("SELECT id,venue,base,time,source,pairs FROM asset_listings WHERE " +
      conditions.join(" AND ") + " ORDER BY id DESC LIMIT 151").all(...args);
    const assets = rows.slice(0,150).map(row => ({...row,pairs:JSON.parse(row.pairs)}));
    return {assets,nextBefore:rows.length > assets.length ? assets.at(-1).id : null};
  }
  if (method === "GET" && p === "/api/scanner/listings") {
    const term = (q.get("q") || "").trim().toLowerCase();
    return db.prepare(`SELECT venue,pair,time,source,returned FROM market_listings
      WHERE instr(lower(venue || ' ' || pair), ?) > 0 ORDER BY time DESC,venue,pair LIMIT 150`).all(term);
  }
  if (method === "GET" && p === "/api/scanner/movers") {
    const minutes = Number(q.get("minutes") ?? 5);
    if (![1, 5, 15, 60].includes(minutes)) fail("Choose a 1, 5, 15 or 60 minute window", 400);
    const direction = q.get("direction") || "either", quote = (q.get("quote") || "").trim().toUpperCase();
    const base = (q.get("base") || "").trim().toUpperCase();
    const minimum = Number(q.get("minimum") || 0);
    if (!["either", "up", "down"].includes(direction) || !/^[A-Z0-9.]{0,30}$/.test(base) || !/^[A-Z0-9.]{0,15}$/.test(quote) ||
        !Number.isFinite(minimum) || minimum < 0) fail("Invalid price-mover filters", 400);
    return scanner.movers(minutes, Date.now(), {venue: q.get("venue"), base, quote, direction, minimum});
  }
  if (method === "GET" && (p === "/api/liquidations" || p === "/api/liquidations/page")) {
    const paged = p.endsWith("/page");
    const minimum = Number(q.get("min") || 0);
    if (!Number.isFinite(minimum) || minimum < 0) fail("Invalid minimum liquidation value", 400);
    const base = (q.get("base") || "").trim().toUpperCase();
    if (!/^[A-Z0-9.]{0,30}$/.test(base)) fail("Invalid liquidation base asset", 400);
    const quote = (q.get("quote") || "").trim().toUpperCase();
    if (!/^[A-Z0-9.]{0,15}$/.test(quote)) fail("Invalid liquidation quote currency", 400);
    const side = q.get("side") || "", venue = q.get("venue") || "";
    if (side && !["Long", "Short"].includes(side)) fail("Invalid liquidation side", 400);
    const minutes = q.has("minutes") ? Number(q.get("minutes")) : null;
    if (minutes !== null && ![1, 5, 15, 60].includes(minutes)) fail("Invalid liquidation window", 400);
    if (paged && minutes !== null) fail("Pagination requires individual liquidation reports");
    const grouping = q.get("group") ?? "venue";
    if (!["venue","combined"].includes(grouping) || (grouping === "combined" && (minutes === null || venue)))
      fail("Combined liquidation totals require a time window and all exchanges", 400);
    const cursorFields = ["beforeTime", "beforeId", "throughId"];
    const hasCursor = cursorFields.some(field => q.has(field));
    const [beforeTime, beforeId, throughId] = cursorFields.map(field => Number(q.get(field)));
    if (hasCursor && (!paged || !cursorFields.every(field => /^[1-9]\d*$/.test(q.get(field)) &&
        Number.isSafeInteger(Number(q.get(field)))) || beforeId > throughId)) fail("Invalid liquidation history cursor");
    if (publicFeeds) {
      const wasWatching = Boolean(tapeTimer);
      clearTimeout(tapeTimer);
      tapeTimer = setTimeout(() => { tapeTimer = null; syncLiquidations(); }, 30000).unref();
      if (!wasWatching) syncLiquidations();
    }
    const conditions = "(?='' OR side=?) AND (?='' OR venue=?) AND instr(upper(pair),upper(?))>0 AND (?='' OR substr(pair,1,instr(pair,'-')-1)=?) AND (?='' OR substr(pair,instr(pair,'-')+1)=?)";
    const filters = [side, side, venue, venue, (q.get("pair") || "").trim(), base, base, quote, quote];
    if (minutes !== null) {
      const now = Date.now();
      const combined = grouping === "combined";
      const totals = db.prepare(`SELECT ${combined ? "'Any' AS venue,json_group_array(DISTINCT venue ORDER BY venue) AS exchanges" : "venue"},pair,MAX(time) AS time,COUNT(*) AS reports,CAST(decimal_total(amount) AS REAL) AS amount,
        CAST(decimal_total(amount) FILTER (WHERE side='Long') AS REAL) AS longs,
        CAST(decimal_total(amount) FILTER (WHERE side='Short') AS REAL) AS shorts
        FROM liquidation_tape WHERE time BETWEEN ? AND ? AND ${conditions}
        GROUP BY ${combined ? "pair" : "venue,pair"} HAVING decimal_at_least(decimal_total(amount),?) ORDER BY time DESC,venue,pair LIMIT 150`)
        .all(now - minutes * 60000, now, ...filters, minimum);
      const items = combined ? totals.map(row => ({...row, exchanges:JSON.parse(row.exchanges)})) : totals;
      if (q.get("coverage") === "1") return {items, connectionIssues:liquidationWindowIssues(minutes,venue,now)};
      return items;
    }
    const snapshotId = paged && (hasCursor ? throughId : db.prepare("SELECT MAX(id) AS id FROM liquidation_tape").get().id ?? 0);
    const boundary = hasCursor ? "AND (time,id)<(?,?)" : "";
    const rows = db.prepare(`SELECT * FROM liquidation_tape WHERE amount>=? AND ${conditions} ${boundary} ${paged ? "AND id<=?" : ""}
      ORDER BY time DESC,id DESC LIMIT ?`).all(minimum, ...filters,
        ...(hasCursor ? [beforeTime,beforeId] : []), ...(paged ? [snapshotId] : []), paged ? 151 : 150);
    if (!paged) return rows;
    const items = rows.slice(0,150), last = items.at(-1);
    const next = rows.length > items.length ? {beforeTime:last.time, beforeId:last.id,
      throughId:snapshotId} : null;
    return {items, next};
  }
  if (method === "GET" && p === "/api/charts/stream") {
    const keys = q.getAll("chart");
    if (!keys.length || keys.length > 64) fail("Choose 1 to 64 charts");
    const charts = [...new Set(keys)].map(key => {
      const match = /^([^/\r\n]{1,128})\/([^/\r\n]{1,128})\/([1-9]\d{0,3})$/u.exec(key);
      if (!match || !intervalBase(match[1],Number(match[3]))) fail("Choose a venue, market and supported chart interval");
      return {venue:match[1],pair:match[2],interval:Number(match[3])};
    });
    return chartStream.open(res,charts);
  }
  if(method==="GET"&&p==="/api/xa-spot"){
    const base=q.get("base"),exchange=q.get("exchange"),volume=q.get("volume")==="1",preferred=q.get("unit");
    const exchanges=[...spotVenues,"Bitfinex","CoinEx"];
    if(!publicFeeds||!/^[A-Z0-9]{1,20}$/.test(base||"")||!(exchanges.includes(exchange)||volume&&["All","Selected"].includes(exchange)))
      fail("Unsupported spot market",400);
    const targets=[...new Set(exchange==="All"?exchanges:exchange==="Selected"?q.getAll("venue"):[exchange])];
    if(!targets.length||!targets.every(name=>exchanges.includes(name)))fail("Choose at least one supported exchange",400);
    const results=await Promise.allSettled(targets.map(venue=>indicatorSpot(base,venue,preferred,volume)));
    const {rates}=usdSnapshot(scanner.markets,Date.now(),30,scanner.fx,base);
    const rows=results.flatMap(r=>r.status==="fulfilled"&&r.value?[r.value]:[]);
    return {rows,rates,targets};
  }
  if (method === "GET" && p === "/api/comparison") {
    const base = q.get("base");
    if (!/^[A-Z0-9.]{1,30}$/.test(base || "")) throw Error("Invalid comparison asset");
    const {groups,rates,sources,paths} = usdSnapshot(scanner.markets,Date.now(),15,scanner.fx,base);
    return {rows:groups.get(base)||[],rates,sources,paths,venues:[...spotVenues]};
  }
  if (method === "GET" && p === "/api/market-caps") {
    if (!publicFeeds || !sources.enabled("CoinPaprika")) return {};
    return sources.read("CoinPaprika", loadMarketCaps);
  }
  if (method === "GET" && p === "/api/market-day") {
    const venue=q.get("venue");
    if (publicFeeds && Object.hasOwn(catalogs,venue) && venues.includes(venue))
      return sources.read(venue,() => marketDay(venue,catalogs[venue],scanner.markets));
    return Object.fromEntries([...scanner.markets].filter(([key])=>key.startsWith(venue+"/"))
      .map(([key,row])=>[key.slice(venue.length+1),{last:row.price,time:row.time}]));
  }
  if (method === "GET" && p === "/api/prices") {
    const chart=q.get("chart")==="1"&&q.get("snapshot")==="1";
    const prices = Object.fromEntries(
      q
        .getAll("market")
        .slice(0, 64)
        .map((key) => [key, (chart?chartStream.latest(key):scanner.markets.get(key)) || null]),
    );
    if (q.get("snapshot") !== "1") return prices;
    const time = Date.now(), candleCloses = Object.create(null), candleRevisions = Object.create(null), candleTicks = Object.create(null);
    for (const [key,quote] of Object.entries(prices)) {
      const [venue,pair] = key.split("/");
      const revision = webhookCandleRevisions.get(key);
      const product = feedBars.catalog[venue]?.find(p => p.pair === pair);
      if (!product || catalogs[venue]?.some(p => p.pair === pair)) continue;
      if (product.tick > 0) candleTicks[key] = product.tick;
      if (revision) candleRevisions[key] = revision;
      if (quote && time - quote.time < 60000) continue;
      const close = feedBars.latestClose.get(venue,pair);
      if (close && (!quote || close.time > quote.time)) candleCloses[key] = close;
    }
    const books=Object.create(null);
    if(q.get("books")==="1")for(const key of Object.keys(prices)){
      const b=scanner.books.get(key);
      if(b&&time-b.time<60000)books[key]={bid:b.bid,ask:b.ask};
    }
    return {time, prices, candleCloses, candleRevisions, candleTicks,...(q.get("books")==="1"&&{books})};
  }
  if (method === "GET" && p === "/api/log/stream") return openAlertStream(res);
  if (method === "GET" && p === "/api/log")
    return decodeEventDetails(db
      .prepare("SELECT * FROM events WHERE id<? ORDER BY id DESC LIMIT 150")
      .all(Number(q.get("before")) || Number.MAX_SAFE_INTEGER));
  if (method === "GET" && p === "/api/deliveries/status") {
    const ids = [...new Set(q.getAll("event").map(Number))];
    if (!ids.length || ids.length > 150 || ids.some(id => !Number.isSafeInteger(id) || id <= 0))
      fail("Invalid notification event selection",400);
    const events = ids.map(id => ({id}));
    attachNotifications(events);
    return events;
  }
  if(method==="GET"&&p==="/api/log/candle"){
    const from=Number(q.get("from")),to=Number(q.get("to")),venue=q.get("venue"),pair=q.get("pair");
    if(!venue||!pair||![from,to].every(Number.isSafeInteger)||to<=from||to-from>366*86400000)fail("Invalid alert candle",400);
    const ids=db.prepare("SELECT id FROM events WHERE venue=? AND pair=? AND time>=? AND time<? ORDER BY time,id LIMIT 500").all(venue,pair,from,to);
    return {ids:ids.map(v=>v.id)};
  }
  if (method === "GET" && p === "/api/log/page") {
    const before = q.has("before") ? Number(q.get("before")) : Number.MAX_SAFE_INTEGER;
    if (!Number.isSafeInteger(before) || before <= 0) fail("Invalid alert cursor", 400);
    const after = Number(q.get("after") ?? 0);
    if (!Number.isSafeInteger(after) || after < 0) fail("Invalid alert history boundary", 400);
    const key = q.get("rule");
    if (key !== null && !/^[a-f0-9]{32}$/.test(key)) fail("Invalid rule history key", 400);
    const term = (q.get("q") || "").trim();
    const channel = q.get("channel") || "", status = q.get("status") || "";
    if (channel && !["Discord","Telegram","TeamSpeak"].includes(channel)) fail("Invalid alert destination",400);
    if (status && !["accepted","queued","retrying","unconfigured","local","failed"].includes(status)) fail("Invalid delivery status",400);
    const clauses = ["e.id < $before","e.id > $after"], args = {before,after};
    if (key) { clauses.push("e.ruleKey=$key"); args.key=key; }
    if (term) {
      const words = [...term.matchAll(/"([^"]+)"|(\S+)/g)].map(match => match[1] ?? match[2]);
      const fields = ["e.pair","e.venue","e.kind","e.message","r.venue","r.pair"];
      const matches = fields.map(field => `instr(lower(coalesce(${field},'')),lower(word.value)) > 0`);
      matches.push("EXISTS (SELECT 1 FROM json_each(e.liquidationSources) source WHERE instr(lower(json_extract(source.value,'$.venue')),lower(word.value)) > 0)");
      clauses.push("NOT EXISTS (SELECT 1 FROM json_each($words) word WHERE NOT (" + matches.join(" OR ") + "))");
      args.words = JSON.stringify([...new Set(words)]);
    }
    if (channel || status) {
      if (channel) args.channel = channel;
      const destination = channel ? " AND d.channel=$channel" : "";
      const accepted = "EXISTS (SELECT 1 FROM delivered_events d WHERE d.event=e.id" + destination + ")";
      let pending = "EXISTS (SELECT 1 FROM deliveries d WHERE d.event=e.id" + destination;
      if(status==="failed")pending+=" AND d.failedAt IS NOT NULL";
      if (["queued","retrying","unconfigured"].includes(status)) {
        pending+=" AND d.failedAt IS NULL";
        args.configured = JSON.stringify(Object.keys(channels));
        pending += " AND d.channel " + (status === "unconfigured" ? "NOT IN" : "IN") + " (SELECT value FROM json_each($configured))";
        if (status !== "unconfigured") pending += status === "queued" ? " AND d.tries=0" : " AND d.tries>0";
      }
      pending += ")";
      if (status === "local") {
        if (channel) fail("A log-only alert has no delivery destination",400);
        clauses.push("NOT " + accepted,"NOT " + pending);
      } else if (!status) clauses.push("(" + accepted + " OR " + pending + ")");
      else clauses.push(status === "accepted" ? accepted : pending);
    }
    const rows = db.prepare("SELECT e.*,r.venue AS referenceVenue,r.pair AS referencePair,r.observation FROM events e LEFT JOIN event_references r ON r.event=e.id WHERE " + clauses.join(" AND ") + " ORDER BY e.id DESC LIMIT 151").all(args);
    const events = decodeEventDetails(rows.slice(0, 150));
    for (const event of events) {
      if (event.ruleKey) {
        const prefs = ruleNotifications.get(event.ruleKey);
        if (prefs?.sound) event.sound = prefs.sound;
        if(prefs?.soundLevel!=null)event.soundLevel=prefs.soundLevel;
        if(prefs?.soundDuration!=null)event.soundDuration=prefs.soundDuration;
        if(prefs?.soundPattern)event.soundPattern=prefs.soundPattern;
        for(const key of ["soundClip","soundPitch","soundGroup","soundThreshold"])if(prefs?.[key]!=null)event[key]=prefs[key];
        if (prefs?.toast) event.toast = prefs.toast;
      }
      if (event.observation) event.observation = JSON.parse(event.observation);
      else delete event.observation;
    }
    attachNotifications(events);
    const page = {events, nextBefore:rows.length > events.length ? events.at(-1).id : null};
    if (q.has("readThrough")) {
      const through = Number(q.get("readThrough"));
      if (!Number.isSafeInteger(through) || through < 0 || before !== Number.MAX_SAFE_INTEGER || key || term || channel || status)
        fail("Invalid unread alert cursor", 400);
      const unreadAfter = Math.max(through,after);
      page.readThrough = through;
      page.newerCount = !page.nextBefore || events.at(-1).id <= unreadAfter
        ? events.filter(event => event.id > unreadAfter).length
        : db.prepare("SELECT count(*) AS n FROM events WHERE id>?").get(unreadAfter).n;
    }
    return page;
  }
  if (method === "GET" && (p === "/api/news" || p === "/api/news/page")) {
    const paged = p.endsWith("/page");
    const topic = q.get("topic") || "all";
    if (!["all","listing","delisting"].includes(topic)) fail("Unknown news topic", 400);
    const source = q.get("source") || "", term = q.get("q") || "";
    const before = q.get("before"), afterUrl = q.get("afterUrl");
    const afterSource = q.get("afterSource");
    const hasCursor = paged && (before !== null || afterUrl !== null || afterSource !== null);
    if (hasCursor && (!before || !Number.isSafeInteger(Number(before)) || !afterUrl))
      fail("Invalid news cursor", 400);
    const hours = q.get("hours");
    if (hours !== null && !["1","24","168"].includes(hours)) fail("Invalid news time window",400);
    let until = hours === null ? null : Date.now();
    let since = hours === null ? null : until - Number(hours) * 3600000;
    if (q.has("since") || q.has("until")) {
      const bounds = [q.get("since"), q.get("until")];
      if (hours !== null || bounds.some(value => !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))))
        fail("Invalid news publication window",400);
      [since, until] = bounds.map(Number);
      if (until < since) fail("Invalid news publication window",400);
    }
    const rows = db.prepare(`SELECT * FROM news WHERE ${since === null ? "" : "time BETWEEN ? AND ? AND"} (?='all' OR topic=?) AND (?='' OR source=?)
      AND (?='' OR instr(lower(title),lower(?))>0 OR instr(lower(source),lower(?))>0)
      ${hasCursor ? "AND (time < ? OR (time = ? AND (url > ? OR (url = ? AND source > ?))))" : ""}
      ORDER BY time DESC,url,source LIMIT ?`).all(...(since === null ? [] : [since,until]), topic, topic, source, source, term, term, term,
        ...(hasCursor ? [Number(before), Number(before), afterUrl, afterUrl, afterSource] : []), paged ? 101 : 100);
    if (!paged) return rows;
    const items = rows.slice(0, 100), last = items.at(-1);
    return { items, next: rows.length > items.length ? {before: last.time, afterUrl: last.url, afterSource: last.source, ...(since !== null && {since,until})} : null };
  }
  if (p === "/api/library/folders" && (method === "GET" || method === "POST")) {
    if (method === "POST") {
      if (req.headers["content-type"]?.split(";")[0] !== "application/json") fail("Expected JSON",415);
      await body(req,128);
      try { await refreshLibrary(); }
      catch { fail("Unable to refresh the indicator library",500); }
    }
    const folders = new Set();
    let nested = false;
    for (const [id,location] of scripts) {
      if (typeof location !== "string" || !listedScript(id) || !id.includes("/")) continue;
      folders.add(id.split("/",1)[0]);
      if (id.startsWith("TradingView/LonesomeTheBlue/")) nested = true;
    }
    return {folders:[...folders].sort(),nested};
  }
  if (method === "GET" && p === "/api/library/page") {
    const terms = (q.get("q") || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const scope = q.get("scope") || "all";
    if (!["all","executed","previews","editions","ready"].includes(scope)) fail("Invalid library filter",400);
    const folder = q.get("folder");
    const ready = scope === "ready" ? await availableIndicators() : null;
    const favorites = new Set(q.getAll("favorite"));
    let matches = [...scripts.keys()].filter(id => {
      if (ready && (!ready.has(id) || (favorites.size && !favorites.has(id)))) return false;
      if (!listedScript(id))return false;
      if (folder && id.split("/")[0] !== folder) return false;
      const credit = credits.get(id);
      const text = [id, credit?.title, credit?.author].join(" ").toLowerCase();
      return terms.every(term => text.includes(term));
    }).sort();
    const matchingCopies = q.get("checks") === "1" ? {} : null;
    const checks = scope === "all" || ready ? null : await libraryChecks(matches,scope,matchingCopies);
    if (checks) matches = matches.filter(id => Object.hasOwn(checks,id));
    const after = q.get("after");
    const remaining = after === null ? matches : matches.filter(id => id > after);
    const items = remaining.slice(0, 200);
    const pageChecks = ready ? {} : matchingCopies && (checks ? Object.fromEntries(items.map(id=>[id,checks[id]])) : await libraryChecks(items,scope,matchingCopies));
    const labels = q.get("labels") === "1" ? Object.fromEntries(items.map(id => {
      const credit = credits.get(id);
      return [id,{title:credit?.title,author:credit?.author}];
    })) : null;
    return {items, total:matches.length, next:remaining.length > items.length ? items.at(-1) : null,
      ...(labels && {labels}),
      ...(matchingCopies && {checks:pageChecks,matchingCopies:Object.fromEntries(items.filter(id=>matchingCopies[id]).map(id=>[id,matchingCopies[id]]))})};
  }
  if (method === "GET" && p === "/api/library")
    return [...scripts.keys()].filter(listedScript)
      .filter((x) => x.toLowerCase().includes((q.get("q") || "").toLowerCase()))
      .slice(0, 200);
  if (method === "GET" && p === "/api/pine-library") return {source: libraryCatalog(q.get("script")).get(q.get("path")) ?? null};
  if (method === "POST" && p === "/api/publication-source") {
    const {id, source} = await body(req, 4 * 1024 * 1024);
    if (!scripts.has(id)) fail("Unknown script", 404);
    if (typeof source !== "string") fail("Missing Pine source", 400);
    const url = credits.get(id)?.url;
    const result = await checkPublicationSource(url, source);
    if (source === await readSource(scripts.get(id))) publicationResults.save(url,source,result);
    return result;
  }
  if (method === "GET" && p === "/api/script") {
    const id = q.get("id"),
      f = scripts.get(id);
    if (!f) fail("Unknown script", 404);
    const source = await readSource(f);
    const missing = new Set();
    if (q.has("dependencies")) importedSources(source, libraryCatalog(id), missing);
    const availableCopies = {};
    if (missing.size) for (const [script, location] of scripts) {
      for (const {key,sha256} of location.libraries || []) {
        if (missing.has(key)) (availableCopies[key] ||= []).push({script,sha256});
      }
    }
    const publicationCheck = sourcePublication(credits.get(id)?.url,source);
    const audit=await auditFor(id,source);
    const state=audit?classifyFixture(audit):null;
    const help=state==="legacy"?"Obtain an authorized v4, v5 or v6 edition before adding this indicator.":
      state==="setup"||state==="market"?audit.reason:
      state==="runtime"&&Array.from(scripts.values()).some(location=>location.original===id)?"Search the XA group for the local variant.":"";
    return {
      source,
      ...(q.has("dependencies") ? {missing: [...missing], availableCopies} : {}),
      ...(q.has("imports") ? {libraries: librariesFor(source, id)} : {}),
      audit,...(help?{setup:help}:{}),...(f?.original?{original:f.original}:{}),
      publicationCheck,
      matchingCopies: matchingSavedCopies(id,source,publicationCheck),
      canCheckPublication: supportsPublicationCheck(credits.get(id)?.url),
      credit: credits.get(id) || null,
    };
  }
  if (method === "POST" && p === "/api/workspace-scripts/export") {
    const request = await body(req, 32 * 1024 * 1024);
    if (!Array.isArray(request) && !Array.isArray(request?.cells)) fail("Expected workspace charts");
    const sources = await exportSources(Array.isArray(request) ? request : request.ids, scripts, credits, readSource, librarySnapshots, sourcePublication);
    if (Array.isArray(request)) return sources;
    return {scripts:sources, mappings:transferMappings(request.cells,sources,[request.inputs,request.cells])};
  }
  if (method === "POST" && p === "/api/workspace-scripts/publication") {
    const {url} = await body(req);
    if (typeof url !== "string") fail("Enter a TradingView script publication URL");
    const {source,credit} = await fetchPublishedIndicator(url.trim());
    const libraries = librarySnapshots(source);
    const id = workspaceScriptId(credit.title,source,credit,libraries);
    const mapping = await importWorkspaceSources({ids:[id],scripts:[{id,source,credit,libraries}]},db,scripts,credits,readSource);
    return {id:mapping[id]};
  }
  if (method === "POST" && p === "/api/workspace-scripts/library") {
    const {script, key, text, fromScript, publicationUrl} = await body(req, 4 * 1024 * 1024);
    if (!scripts.has(script)) fail("Unknown indicator", 404);
    const source = await readSource(scripts.get(script)), missing = new Set();
    importedSources(source, libraryCatalog(script), missing);
    if (!missing.has(key)) fail("Select a missing library requested by this indicator", 400);
    let attachments;
    if (publicationUrl !== undefined) {
      if (text !== undefined || fromScript !== undefined || typeof publicationUrl !== "string")
        fail("Select one source for the requested library");
      attachments = [await fetchPublishedLibrary(key, publicationUrl)];
    } else if (fromScript !== undefined) {
      const saved = scripts.get(fromScript)?.libraries || [];
      const selected = saved.find(item => item.key === key);
      if (!selected || text !== undefined) fail("Select one saved copy of the requested library", 400);
      const nested = importedSources(selected.source, new Map(saved.map(item => [item.key,item.source])));
      attachments = saved.filter(item => item.key === key || Object.hasOwn(nested,item.key));
      const existing = librariesFor(source, script);
      for (const item of attachments)
        if (Object.hasOwn(existing,item.key) && existing[item.key] !== item.source)
          fail("This copy conflicts with the indicator's existing dependency " + item.key, 409);
    } else {
      if (typeof text !== "string" || !pineVersion.test(text)) fail("Select a versioned Pine library source", 400);
      attachments = [{key, source:text, sha256:createHash("sha256").update(text).digest("hex"), credit:null}];
    }
    const libraries = librarySnapshots(source, script, attachments);
    const mapping = await importWorkspaceSources({ids:[script], scripts:[{id:script, source,
      credit:credits.get(script) || null, libraries}]}, db, scripts, credits, readSource);
    return {id:mapping[script]};
  }
  if (method === "POST" && (p === "/api/workspace-scripts/import" || p === "/api/workspace-scripts/plan"))
    return importWorkspaceSources(await body(req, 32 * 1024 * 1024), db, scripts, credits, readSource, saveMappings,
      {preview:p.endsWith("/plan"), expected:req.headers["x-workspace-revision"]});
  if (method === "POST" && p === "/api/workspace-scripts") {
    const { title, source, parent, libraryParent = parent } = await body(req, 1048576);
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 120 ||
      typeof source !== "string" ||
      !pineVersion.test(source)
    )
      fail("A title and versioned Pine script are required");
    const credit = credits.get(parent) || null;
    const libraries = librarySnapshots(source, libraryParent);
    const id = workspaceScriptId(title, source, credit);
    const mapping = await importWorkspaceSources({ids: [id], scripts: [{id, source, credit, libraries}]}, db, scripts, credits, readSource);
    return {id: mapping[id]};
  }
  if (method === "GET" && p === "/api/candles") {
    const venue = q.get("venue"),
      pair = q.get("pair"),
      tf = Number(q.get("interval"));
    let before = Number(q.get("before") ?? 0);
    if (!q.has("earlier")) {
      const bars = await getBars(venue,pair,tf,before,{chartPage:true});
      if(q.get("usd")==="1"){
        if(!spotVenues.has(venue))fail("Only spot market comparisons support USD conversion",400);
        return historicalRates.convert(bars,pair,tf,permittedRate);
      }
      if (q.has("facts")) return {bars,...marketFacts(venue,pair)};
      // Always read the authoritative page first, including source permissions.
      // Only omit rows if every field of the prior history is still identical.
      const base = req.headers["x-xa-candle-page"];
      if (base && !q.has("before") && bars.length > 1) {
        res.setHeader("Cache-Control","no-store");
        const tail = bars.at(-1);
        const prefix = createHash("sha256")
          .update(JSON.stringify([venue,pair,tf,tail.time,bars.slice(0,-1)])).digest("base64url");
        return base === prefix ? {reuse:prefix,tail} : {prefix,bars};
      }
      return bars;
    }
    if (!Number.isSafeInteger(before) || before <= 0) fail("Expected a positive history boundary",400);
    // These native endpoints search bounded time windows. An empty window
    // cannot establish the start of history. The local store searches all rows.
    const step = historyWindowStep(venue,pair,intervalBase(venue,tf)??tf);
    for (let page = 0; page < 4; page++) {
      const bars = (await getBars(venue,pair,tf,before)).filter(bar=>bar.time<before);
      if (bars.length || !step) return {bars,nextBefore:null};
      before -= step;
      if (before <= 0) return {bars:[],nextBefore:null};
    }
    return {bars:[],nextBefore:before};
  }
  if (method === "POST" && p === "/api/pine-conditions") {
    const { script, venue, pair, interval, inputs } = await body(req);
    if (!scripts.has(script)) fail("Choose an indexed Pine script");
    const bars = await getBars(venue, pair, Number(interval));
    if (!bars.length) fail("No candles available to inspect this indicator");
    const source = await readSource(scripts.get(script));
    const result = await runPine({ source, libraries: librariesFor(source, script), bars, venue, pair, interval: Number(interval), inputs, ...marketFacts(venue, pair) }, pineMarket);
    return q.has("details") ? { conditions: result.conditions, strategy: result.strategy, plotSeries: result.plotSeries } : result.conditions;
  }
  if (method === "GET" && p === "/api/rules/export") {
    const bundle = await exportRules(scanner, scripts, credits, readSource, librarySnapshots, sourcePublication);
    const markets = bundle.rules.concat((bundle.watchlists || []).flatMap(list => list.markets));
    const mappings = transferMappings(markets,bundle.scripts,bundle.rules);
    return Object.keys(mappings).length ? {...bundle,version:Math.max(2,bundle.version),mappings} : bundle;
  }
  if (method === "POST" && p === "/api/deliveries/retry") {
    const {event,channel,failedAttempts} = await body(req);
    if (!Number.isSafeInteger(event) || event <= 0 || !Number.isSafeInteger(failedAttempts) || failedAttempts <= 0 ||
        typeof channel !== "string" || !Object.hasOwn(channels,channel)) fail("Choose a failed notification on a configured channel",400);
    const now = Date.now();
    const changed = db.prepare(`UPDATE deliveries SET next=? WHERE failedAt IS NULL AND event=? AND channel=? AND tries=? AND next>?
      AND next>coalesce((SELECT retryAfter FROM delivery_status WHERE channel=?),0)`)
      .run(now,event,channel,failedAttempts,now,channel).changes;
    return {scheduled:Boolean(changed)};
  }
  if (method === "POST" && p === "/api/rules/import") {
    const result = await importRules(await body(req, 32 * 1024 * 1024), scanner, scripts, credits, readSource, saveMappings,librarySnapshots);
    tickService.schedule();
    syncLiquidations();
    return result;
  }
  if (method === "POST" && p === "/api/rules/layout") {
    const input = await body(req);
    if (Array.isArray(input?.charts)) await checkTickRule(input.rule,input.charts);
    const result = addLayoutRules(input,scanner,scripts,supportsLayoutChart);
    tickService.schedule();
    return result;
  }
  if (method === "POST" && p === "/api/rules") {
    const rule = await body(req);
    if (rule.kind === "Pine signal" && !scripts.has(rule.script))
      fail("Choose an indexed Pine script");
    await checkTickRule(rule);
    scanner.add(rule);
    tickService.schedule();
    syncLiquidations();
    return { ok: true };
  }
  if (method === "DELETE" && /^\/api\/rules\/\d+$/.test(p)) {
    scanner.remove(Number(p.split("/").pop()));
    tickService.schedule();
    syncLiquidations();
    return { ok: true };
  }
  if (method === "PATCH" && /^\/api\/rules\/\d+$/.test(p)) {
    scanner.toggle(Number(p.split("/").pop()), (await body(req)).enabled);
    tickService.schedule();
    syncLiquidations();
    return { ok: true };
  }
  if (method === "PUT" && /^\/api\/rules\/\d+$/.test(p)) {
    const rule = await body(req);
    if (rule.kind === "Pine signal" && !scripts.has(rule.script))
      fail("Choose an indexed Pine script");
    await checkTickRule(rule);
    scanner.edit(Number(p.split("/").pop()), rule);
    tickService.schedule();
    syncLiquidations();
    return { ok: true };
  }
  if (method === "POST" && p === "/api/webhook") return receiveWebhook(req);
  fail("Not found", 404);
}

function receiveNewsWebhook(m) {
  if (m.venue !== m.venue.trim() || m.venue === "Any" || /[\u0000-\u001f\u007f]/.test(m.venue)) fail("Invalid news source");
  if (m.source !== undefined && m.source !== m.venue) fail("The news source must match the webhook venue",403);
  if (typeof m.title !== "string" || !m.title.trim() || m.title.length > 1000 || /[\u0000-\u001f\u007f]/.test(m.title)) fail("Invalid news title");
  if (typeof m.url !== "string" || m.url.length > 4096 || !/^https:\/\//i.test(m.url) || /[\s\\\u0000-\u001f\u007f]/.test(m.url)) fail("Expected an absolute HTTPS article URL");
  let article;
  try { article = new URL(m.url); } catch { fail("Expected an absolute HTTPS article URL"); }
  if (!article.hostname || article.username || article.password) fail("Expected an HTTPS article URL without credentials");
  const now = Date.now();
  if (!Number.isSafeInteger(m.time) || m.time <= 0 || m.time > now + quoteClockTolerance) fail("Expected the news publication time in Unix milliseconds");
  if (m.topic !== undefined && !["listing","delisting"].includes(m.topic)) fail("Expected news topic listing or delisting, or omit topic");
  const source = m.venue, url = article.href, topic = m.topic ?? null;
  const sources = scanner.eventVenues.news ?? [];
  db.exec("BEGIN IMMEDIATE");
  try {
    if (db.prepare("SELECT 1 FROM news_webhook_receipts WHERE source=? AND id=?").get(source,m.id)) {
      db.exec("COMMIT");
      return {inserted:false};
    }
    const previous = db.prepare("SELECT title,time,topic FROM news WHERE source=? AND url=?").get(source,url);
    const topicOnly = Boolean(previous && topic && topic !== previous.topic && previous.topic !== "delisting");
    if (!previous) db.prepare("INSERT INTO news(url,source,title,time,topic) VALUES(?,?,?,?,?)").run(url,source,m.title.trim(),m.time,topic);
    else if (topicOnly) db.prepare("UPDATE news SET topic=? WHERE source=? AND url=?").run(topic,source,url);
    if (!previous || topicOnly) {
      scanner.headline(source,previous?.title ?? m.title.trim(),url,previous?.time ?? m.time,topic,topicOnly);
      recordWebhook.run(source,"news","",now,m.time);
    }
    db.prepare("INSERT INTO news_webhook_receipts(source,id,url,webhook_only,received) VALUES(?,?,?,?,?)").run(source,m.id,url,Number(!previous),now);
    if (!sources.includes(source)) db.prepare("INSERT OR IGNORE INTO event_venues(kind,venue) VALUES('news',?)").run(source);
    db.exec("COMMIT");
    if (!sources.includes(source)) scanner.eventVenues.news = [...sources,source];
    return {inserted:!previous,...(topicOnly && {updated:true})};
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  }
}
async function receiveWebhook(req) {
  const digest = hash(req.headers.authorization || "");
  const credential = webhookTokens.find(entry => timingSafeEqual(entry.digest, digest));
  if (!credential) fail("Invalid bearer token", 401);
  const m = await body(req);
  if (!m || typeof m !== "object" || Array.isArray(m)) fail("Expected a webhook event object");
  if (credential.venue !== null && credential.venue !== m?.venue) fail("Token is not authorized for that venue", 403);
  for (const key of m.type === "news" ? ["id","venue"] : ["id", "venue", "pair"])
    if (typeof m[key] !== "string" || !m[key].trim() || m[key].length > 128)
      fail("Invalid " + key);
  if (m.type === "news") return receiveNewsWebhook(m);
  if (
    ["quote", "trade", "book", "candle", "candle-update", "liquidation", "listing"].includes(m.type)
  ) {
    const market = m.pair.toUpperCase();
    if (!/^[A-Z0-9.]+-[A-Z0-9.]+$/.test(market)) fail("Expected BASE-QUOTE");
    if (!Number.isSafeInteger(m.time) || m.time < 0) fail("Expected a Unix millisecond timestamp");
    if (["trade","quote","book","candle-update"].includes(m.type) && m.sequence !== undefined) {
      try { m.sequence = parseSequence(m.sequence); }
      catch (error) { fail(error.message,400); }
    }
    if (
      !["listing", "candle", "candle-update", "book"].includes(m.type) &&
      !(Number.isFinite(m.price) && m.price > 0)
    )
      fail("Expected positive price");
    if (m.type === "book" && (!Number.isFinite(m.bid) || !Number.isFinite(m.ask) || m.bid <= 0 || m.ask < m.bid))
      fail("Expected a positive bid and an ask at or above the bid");
    let liquidationSize, liquidationAmount;
    if (m.type === "liquidation") {
      const quoteSized = m.quoteAmount !== undefined;
      if (quoteSized && m.size !== undefined) fail("Supply either base size or quoteAmount");
      liquidationSize = quoteSized ? m.quoteAmount / m.price : m.size;
      liquidationAmount = quoteSized ? m.quoteAmount : marketProduct(m.size, m.price);
      if (![liquidationSize, liquidationAmount].every(value => Number.isFinite(value) && value > 0) ||
          !["Long", "Short"].includes(m.side)) fail("Invalid liquidation");
    }
    const id = JSON.stringify([m.venue, m.type, m.id]);
    const seen = db.prepare("SELECT 1 FROM receipts WHERE id=?").get(id);
    if (seen) return { inserted: false };
    const now = Date.now();
    if (m.type !== "candle" && Math.abs(now - m.time) > 60000)
      fail("Expected an event timestamp within 60 seconds");
    if (["trade","quote","book","candle-update"].includes(m.type) && m.time > now + quoteClockTolerance)
      fail("Quote or trade timestamp is ahead of the scanner clock");
    tickService.sync();
    db.exec("BEGIN");
    try {
      let chartChanged = m.type === "trade" || m.type === "candle";
      if (m.type === "trade" || m.type === "candle") feedBars.store(m);
      if (m.type === "candle-update") chartChanged = feedBars.storeUpdate(m);
      if (chartChanged || m.type === "candle-update") tickService.webhook(m,now);
      if (m.type === "liquidation")
        scanner.liquidation(m.venue, market, m.side, m.price, liquidationSize, m.time, liquidationAmount,null,{kind:m.quoteAmount!=null?"quote amount":"base amount",quantity:m.quoteAmount??m.size,multiplier:1,settlement:"webhook"});
      if (m.type === "listing") {
        if (m.newAsset !== undefined && typeof m.newAsset !== "boolean") fail("Expected boolean newAsset");
        scanner.listing(m.venue, market, id, m.time);
        scanner.observeListedAsset(m.venue, market.split("-")[0], [market], m.newAsset === true, m.time, "webhook");
      }
      const discovered = scanner.eventVenues[m.type] ?? (m.type === "book" ? [] : undefined);
      const newVenue = discovered && !discovered.includes(m.venue);
      if (newVenue)
        db.prepare("INSERT OR IGNORE INTO event_venues(kind,venue) VALUES(?,?)").run(m.type, m.venue);
      db.prepare("INSERT INTO receipts VALUES(?,?)").run(id, now);
      recordWebhook.run(m.venue, m.type, market, now, m.time);
      if (m.type === "quote" || m.type === "trade")
        scanner.webhookQuote(m.venue, market, m.price, m.time, () => db.exec("COMMIT"), m.sequence);
      else if (m.type === "book") scanner.book(m.venue,market,m.bid,m.ask,m.time,m.sequence,() => db.exec("COMMIT"));
      else db.exec("COMMIT");
      if (newVenue) {
        discovered.push(m.venue);
        scanner.eventVenues[m.type] = discovered;
      }
      if (chartChanged) {
        if (feedBars.register(m.venue, market, m.tick)) catalogRevision = randomUUID();
        webhookCandleRevisions.set(m.venue + "/" + market, ++nextCandleRevision);
        if (!Object.hasOwn(catalogs,m.venue) || !catalogs[m.venue].some(product => product.pair === market))
          chartStream.invalidate(m.venue,market);
        if (m.type === "candle" || (m.type === "candle-update" && m.phase === "close")) {
          const fresh = now - (m.type === "candle" ? m.time + m.interval * 60000 : m.bar.time*1000 + m.interval*60000) <= 60000;
          const primary = fresh && !catalogs[m.venue]?.some(product => product.pair === market);
          scheduleCandleRules(m.venue,market,primary);
        }
        if (!scanner.supportedVenues.includes(m.venue))
          scanner.supportedVenues.push(m.venue);
      }
      if (chartChanged || m.type === "candle-update") tickService.schedule();
      return { inserted: true };
    } catch (err) {
      if (db.isTransaction) db.exec("ROLLBACK");
      upgrade.recover();
      throw err;
    }
  }
  if (m.type && m.type !== "alert") fail("Unknown webhook type");
  if (
    typeof m.message !== "string" ||
    !m.message.trim() ||
    m.message.length > 2000
  )
    fail("Invalid message");
  const received = Date.now();
  if (m.time !== undefined) {
    if (!Number.isSafeInteger(m.time) || m.time < 0) fail("Expected a Unix millisecond timestamp");
    if (m.time > received + quoteClockTolerance) fail("Alert timestamp is ahead of the scanner clock");
  }
  if (m.interval !== undefined && !intervals.includes(m.interval)) fail("Expected a supported chart interval in minutes");
  db.exec("BEGIN");
  try {
    const inserted = scanner.log(
      "webhook",
      m.venue,
      m.pair,
      m.message,
      JSON.stringify([m.venue, m.id]),
      m.time ?? received,
      webhookRoutes.get(m.venue) ?? webhookRoutes.get("*") ?? scanner.channels,
      null,
      m.interval ?? null,
    );
    if (inserted) recordWebhook.run(m.venue, "alert", m.pair, received, m.time ?? null);
    db.exec("COMMIT");
    return {inserted};
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  }
}
function listener(handler) {
  return http.createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    try {
      const value = await handler(req, res);
      if (!res.headersSent && !res.destroyed) {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(value));
      }
    } catch (err) {
      if (res.headersSent || res.destroyed) {
        res.destroy();
        return;
      }
      // Extended SQLite result codes retain the primary code in their low byte.
      const sqliteCode = err.code === "ERR_SQLITE_ERROR" ? err.errcode & 255 : 0;
      const busy = sqliteCode === 5 || sqliteCode === 6;
      if (busy) res.setHeader("Retry-After", "1");
      res.writeHead(err.status || (busy ? 503 : 400), { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: diagnostic(err.message) }));
    }
  });
}
let webhookPort = null;
if (process.env.XIEW_WEBHOOK_PORT) {
  const port = appPort(process.env.XIEW_WEBHOOK_PORT);
  if (!/^\d+$/.test(process.env.XIEW_WEBHOOK_PORT) || !Number.isSafeInteger(port) || port > 65535)
    throw Error("Invalid XIEW_WEBHOOK_PORT");
  if (!webhookTokens.length) throw Error("Configure a bearer token before enabling the webhook listener");
  const ingress = listener(req => {
    if (req.method !== "POST" || req.url !== "/api/webhook") fail("Not found", 404);
    return receiveWebhook(req);
  });
  await new Promise((resolve, reject) => {
    ingress.once("error", reject);
    ingress.listen(port, "127.0.0.1", resolve);
  });
  webhookPort = ingress.address().port;
}
const app = listener(route);
if (publicFeeds) {
  scanner.onLiquidationRulesChanged = syncLiquidations;
  syncLiquidations();
  if (!selectedVenues.includes("Binance-Inverse")) sources.every("Binance-Inverse",1800000,async signal => {
    const rows = await products("Binance-Inverse");
    signal.throwIfAborted();
    setBinanceContracts(rows);
    return binanceContracts.size + " perpetuals";
  },"Binance inverse contract sizes");
  if (!selectedVenues.includes("Bybit-Perp"))
    sources.every("Bybit-Perp",1800000,signal => refreshBybitContracts("linear",signal),"Bybit linear contract catalog");
  if (!selectedVenues.includes("Bybit-Inverse"))
    sources.every("Bybit-Inverse",1800000,signal => refreshBybitContracts("inverse",signal),"Bybit inverse catalog");
  sources.every("OKX-SWAP",1800000,refreshOkx,"OKX contracts");
  sources.every("Gate.io-Perp",1800000,refreshGateContracts,"Gate.io USDT contract sizes");
  sources.begin();
} else health["Public feeds"] = "Disabled on this installation";
for (const channel of Object.keys(channels))
  periodic(() => deliver(db, channels, channel, installationName), 5000);
const scheduleCandleRules = createCandleRuleScheduler(scanner, (rule,watchWebhook) => {
  const revision = mappingRevision;
  operations.pineRuns++;
  return scanPine(scanner, scripts, readSource, getBars, health, pineMarket, marketFacts, librariesFor,
    (rule, bars) => revision === mappingRevision && (catalogs[rule.venue]?.some(p => p.pair === rule.pair) ||
      !feedBars.catalog[rule.venue]?.some(p => p.pair === rule.pair) ||
      feedBars.matches(rule.venue, rule.pair, rule.interval, bars)),[rule],watchWebhook);
});
periodic(()=>{scanner.scanDeviations();operations.scans++;},3000);
periodic(scheduleCandleRules,15000);
periodic(tickService.wake,1000);
periodic(async () => {
  scanner.expireMarketReceipts.run(Date.now() - 86400000);
  feedBars.expireSeconds.run(Math.floor(Date.now() / 1000) - 7 * 86400);
}, 3600000);
setInterval(() => {
  for (const [k, v] of cache) if (v.until < Date.now()) cache.delete(k);
}, 60000).unref();
app.listen(listenerPort, "127.0.0.1", () =>
  console.log("XA Charts · http://127.0.0.1:" + app.address().port),
);
