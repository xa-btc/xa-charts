import {edition, appPort} from "../src/app-config.js";
import { pineLibraryHash } from "../src/library.js";
import { currentPineAuditSalt, pineFixtureHash } from "../src/pine-audit-fingerprint.js";
import { serviceVersion } from "../src/service-version.js";
import { createHash, randomUUID } from "node:crypto";
import { readFile, writeFile, rename, unlink } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { runPine } from "../src/pine-alerts.js";
import { referenceListing } from "../src/reference-markets.js";
import { intervals } from "../src/markets.js";
import { binanceContractVenue, bybitContractVenue, closeTime, period, pineSymbolInfo, runtimeSource } from "../src/pine-data.js";
const root = fileURLToPath(new URL("../",import.meta.url));
const data = process.env.XIEW_DATA || path.join(root, "data");
const fixtureFile = path.join(data,"pine-coverage.json");
const reportFile = path.join(data,"pine-live-recheck.json");
const apiBase = "http://127.0.0.1:" + appPort(process.env.PORT);
async function api(endpoint, timeout = 15000) {
  const res = await fetch(apiBase + endpoint, {
      signal: AbortSignal.timeout(timeout),
    }),
    json = await res.json();
  if (!res.ok) throw Error(json.error);
  return json;
}
async function checkService(expectedVersion) {
  const state = await api("/api/state?version=1");
  if (state?.application !== "XA Charts" || state.edition !== edition) throw Error("XA Charts is unavailable at " + apiBase);
  if (state.restartRequired !== false || state.serviceVersion !== expectedVersion)
    throw Error("The service at " + apiBase + " differs from this build. Run XA Charts.exe before rechecking Pine indicators.");
}
async function loadAudit() {
  const expectedVersion = await serviceVersion();
  await checkService(expectedVersion);
  const fixtureText = await readFile(fixtureFile,"utf8");
  const coverage = JSON.parse(fixtureText);
  const salt = await currentPineAuditSalt();
  if (coverage.runtimeFingerprint && coverage.runtimeFingerprint !== salt)
    throw Error("The Pine runtime has changed since the fixture audit. Run node scripts/audit-pine.js before the live recheck.");
  return {coverage,salt,expectedVersion,fixtureText};
}
async function checkFinalVersion({salt,expectedVersion}) {
  if (salt !== await currentPineAuditSalt()) throw Error("The Pine runtime changed during the live recheck. Rerun the fixture audit and live recheck.");
  await checkService(expectedVersion);
}
function verifySource(prior, salt, source, libraries, sourceHash) {
  if (prior.sourceHash && prior.sourceHash !== sourceHash) throw Error("Source changed since fixture audit");
  if (prior.libraryHash !== pineLibraryHash(libraries || {})) throw Error("Libraries changed since fixture audit");
  if (prior.hash !== pineFixtureHash(salt,source,libraries || {})) throw Error("Fixture fingerprint changed since the audit");
}
let started;
const cache = new Map();
function transientMarketError(error) {
  return error.name === "TimeoutError" || /\btimeout\b|timed out|fetch failed/i.test(error.message);
}
function market(venue, symbol, timeframe, from = 0) {
  const q = new URLSearchParams({ venue, symbol, tf: timeframe, from }).toString();
  if (!cache.has(q)) {
    const fetchMarket = async () => {
      const deadline = Date.now() + 15000;
      while (true) {
        try { return await api("/api/pine-market?" + q, 55000); }
        catch (error) {
          if (!/awaiting the first exchange response/i.test(error.message) || Date.now() >= deadline) throw error;
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
    };
    let retryReason;
    const pending = fetchMarket()
      .catch(async err => {
        if (!transientMarketError(err) && !/Empty reference series/i.test(err.message)) throw err;
        retryReason = err.message;
        await new Promise(resolve => setTimeout(resolve, 500));
        return fetchMarket();
      })
      .then(result => {
        const tf = period(timeframe);
        return {...result,retryReason,bars:result.bars.filter(b => (b.closeTime ?? closeTime(b.time,tf)) <= started)};
      });
    cache.set(q, pending);
    pending.catch(() => {
      if (cache.get(q) === pending) cache.delete(q);
    });
  }
  return cache.get(q);
}
// Match explicit chart requirements from the script. A requested secondary
// daily series alone says nothing about the intended primary chart interval.
function chartInterval(reason) {
  const minutes = /(?:use(?: this indicator on)?|requires?|defined on) (?:a |an )?(?:standard )?(\d+)[- ]minute (?:chart|candles)/i.exec(reason);
  if (minutes) return Number(minutes[1]);
  const minimum = /use a standard (\d+)- to \d+-minute chart/i.exec(reason);
  if (minimum) return Number(minimum[1]);
  const lower = /timeframe (\d+) is not lower than or equal to chart timeframe/i.exec(reason);
  if (lower) return Number(lower[1]);
  if (/lower timeframe must be smaller than the chart timeframe and divide it evenly|intrabar timeframe must be lower than the chart timeframe/i.test(reason)) return 60;
  if (/only (?:the daily|available for the daily)|requires a daily|use a 1D,|1D timeframe only/i.test(reason)) return 1440;
  return null;
}
function requiredChart(reason, interval, source = "") {
  const future = /\buse standard CME ([A-Z0-9]+) futures minute candles\b/i.exec(reason);
  if (future) {
    const listing = referenceListing(future[1].toUpperCase() + "1!");
    if (listing?.contract?.exchange === "CME")
      return {venue:listing.venue, pair:listing.ticker, interval:1, symbol:listing.venue + ":" + listing.ticker};
  }
  const supportedRoot = /\bsupports ([A-Z0-9]+)\/[A-Z0-9/]+\b.*\bfutures\b/.exec(reason)?.[1];
  const automaticRoot = /\bno automatic pair for\b/i.test(reason) &&
    /\bautomatic pair:\s*([A-Z0-9]+)\s*(?:\u2194|<->)\s*[A-Z0-9]+\b/i.exec(source)?.[1];
  const root = supportedRoot || automaticRoot;
  if (root) {
    const listing = referenceListing(root.toUpperCase() + "1!");
    if (listing?.contract) return {venue:listing.venue,pair:listing.ticker,interval,symbol:listing.venue + ":" + listing.ticker};
  }
  const match = /\b(?:Use|Reference market:)\s+(BINANCE|BYBIT|OKX|COINBASE|KRAKEN|GATEIO):([A-Z0-9]+?)(USDT|USDC|USD)(\.P)?,\s*(\d+)[ -]minutes?\b/i.exec(reason);
  if (!match) {
    const required = /\bonly available for ([A-Z][A-Z0-9_]*):([A-Z0-9]+(?:[_.-][A-Z0-9]+)*!?)(?=[\s,.)]|$)/.exec(reason);
    if (!required) return null;
    const [, venue, pair] = required;
    return {venue, pair, interval, symbol:venue + ":" + pair};
  }
  const [, exchange, base, quote, perpetual, minutes] = match;
  const venue = (perpetual ? {BINANCE:binanceContractVenue(quote), BYBIT:bybitContractVenue(quote), OKX:"OKX-SWAP", GATEIO:"Gate.io-Perp"} :
    {BINANCE:"Binance", BYBIT:"Bybit", OKX:"OKX", COINBASE:"Coinbase", KRAKEN:"Kraken", GATEIO:"Gate.io"})[exchange.toUpperCase()];
  if (!venue || Number(minutes) <= 0) return null;
  return {venue, pair:(base + "-" + quote).toUpperCase(), interval:Number(minutes),
    symbol:(exchange + ":" + base + quote + (perpetual || "")).toUpperCase()};
}
// An always-open chart may consist entirely of bars after the equity session
// closed. An empty array alone is insufficient reason to select another chart.
function equitySessionChart(reason, interval, primaryStart, secondary) {
  if (reason !== "Index 0 is out of bounds, array size is 0." || !Number.isFinite(primaryStart)) return null;
  const equities = new Map();
  let session;
  let commonStart = -Infinity, commonEnd = Infinity;
  for (const {market,bars} of secondary) {
    const info = pineSymbolInfo(market);
    const last = bars.at(-1);
    const end = last && (last.closeTime ?? (last.time + interval * 60) * 1000);
    if (!["stock","index","fund"].includes(info.type) || market.interval !== interval ||
        !market.timezone || !market.session || bars.length < 2 || !Number.isFinite(end) || end > primaryStart * 1000) return null;
    const calendar = market.timezone + "/" + market.session;
    if (session && session !== calendar) return null;
    session = calendar;
    commonStart = Math.max(commonStart,bars[0].time);
    commonEnd = Math.min(commonEnd,last.time);
    if (info.type === "stock")
      equities.set(info.tickerid,{venue:market.venue,pair:market.pair,symbol:info.tickerid,interval});
  }
  return equities.size >= 2 && commonStart < commonEnd ? equities.values().next().value : null;
}
function unavailableReason({market,bars}) {
  return !bars.length && typeof market.unavailableReason === "string" ? market.unavailableReason : undefined;
}
async function currentReport() {
  try { return await readFile(reportFile,"utf8"); }
  catch (error) { if (error.code === "ENOENT") return null; throw error; }
}
function priorReport(text,expectedVersion) {
  if (text === null) return null;
  const prior = JSON.parse(text);
  if (!prior?.results || typeof prior.results !== "object" || Array.isArray(prior.results) ||
      prior.serviceVersion !== expectedVersion || !Number.isFinite(Date.parse(prior.started)))
    throw Error("Incompatible Pine market report. Run verify-pine-market.js without --missing for a full refresh.");
  return prior;
}
async function publishReport(report, original, audit) {
  const temp = reportFile + "." + randomUUID() + ".tmp";
  try {
    await writeFile(temp,JSON.stringify(report,null,2),{flag:"wx"});
    await checkFinalVersion(audit);
    // Serialize the compare-and-rename across verifier processes. SQLite's file
    // lock is released by the OS even if the process exits during publication.
    const lock = new DatabaseSync(reportFile + ".lock");
    try {
      lock.exec("PRAGMA busy_timeout=5000; BEGIN EXCLUSIVE");
      if (await currentReport() !== original || await readFile(fixtureFile,"utf8") !== audit.fixtureText)
        throw Error("The Pine fixture or market report changed during verification. Retry against the current reports.");
      await rename(temp,reportFile);
    } finally { lock.close(); }
  } finally {
    await unlink(temp).catch(error => { if (error.code !== "ENOENT") throw error; });
  }
}
async function verifyAll(audit,missingOnly) {
  const {coverage,salt,expectedVersion} = audit;
  const original = await currentReport();
  const previous = missingOnly ? priorReport(original,expectedVersion) : null;
  const runDate = new Date(started).toISOString();
  const failures = Object.entries(coverage.scripts).filter(([,r]) => r.status !== "executed");
  const results = Object.create(null);
  let index = 0, completed = 0, skippedIncompleteSources = 0, reused = 0, newlyEvaluated = 0;
  let verificationError;
  async function worker() {
    while (!verificationError && index < failures.length) {
      const [id, prior] = failures[index++];
      let interval = chartInterval(prior.reason) ?? 5;
      let initialAttempt;
      let sourceHash;
      let verified = false;
      const recoveredRequests = new Map();
      const unavailableRequests = new Map();
      let venue = "Coinbase", pair = "BTC-USD", symbol = "COINBASE:BTCUSD";
      const required = requiredChart(prior.reason, interval);
      if (required) ({venue, pair, interval, symbol} = required);
      try {
        const {source, libraries} = await api("/api/script?imports=1&id=" + encodeURIComponent(id));
        sourceHash = createHash("sha256").update(source).digest("hex");
        verifySource(prior,salt,source,libraries,sourceHash);
        verified = true;
        if (prior.preview?.shown < prior.preview?.total &&
            /^Failed to transpile Pine Script version \d+: Unexpected token (?:EOF|DEDENT)\b/.test(prior.reason)) {
          // This exact excerpt failed during parsing, before market data was read.
          skippedIncompleteSources++;
          continue;
        }
        const row = previous?.results[id];
        const rowDate = row?.started ?? previous?.started;
        if (row && ["executed","failed"].includes(row.status) &&
            row.fixtureHash === prior.hash && row.sourceHash === sourceHash &&
            !Object.hasOwn(row,"inputs") && !Object.hasOwn(row,"chart") &&
            (row.serviceVersion === undefined || row.serviceVersion === expectedVersion) && Number.isFinite(Date.parse(rowDate))) {
          results[id] = {...row,started:rowDate};
          reused++;
          continue;
        }
        newlyEvaluated++;
        // Binance has the longer second-bar history. Use it for chart-relative requests only.
        // Coinbase can still evaluate the same study on its own recent trade history.
        const chartSeconds = !required && /^Additional market data required for COINBASE:BTCUSD at (?:1|5|10|15|30|45)S$/.test(prior.reason) &&
          /\brequest\s*\.\s*security(?:_lower_tf)?\s*\(\s*syminfo\s*\.\s*tickerid\b/.test(source);
        if (chartSeconds) {
          venue = "Binance";
          pair = "BTC-USDT";
          symbol = "BINANCE:BTCUSDT";
        }
        if (/Additional market data required for COINBASE:BTCUSD_LSR at /.test(prior.reason) &&
            /cryptoDerivativeMetric\(\s*syminfo\.tickerid\s*,\s*"Long\/Short Ratio Accounts"/.test(source)) {
          initialAttempt = {venue, pair, interval, reason:prior.reason};
          venue = "Gate.io-Perp";
          pair = "BTC-USDT";
          symbol = "GATEIO:BTCUSDT.P";
          interval = 60;
        }
        let alternateAllowed = chartSeconds, chartFailure, primaryStart;
        const secondary = [];
        async function evaluate() {
          chartFailure = undefined;
          primaryStart = undefined;
          secondary.length = 0;
          unavailableRequests.clear();
          const chartSymbol = symbol;
          async function loadForChart(venue, requestedSymbol, timeframe, from) {
            try {
              const {retryReason, ...result} = await market(venue, requestedSymbol, timeframe, from);
              if (retryReason) recoveredRequests.set(JSON.stringify([venue,requestedSymbol,timeframe,from]), {
                venue,symbol:requestedSymbol,timeframe,reason:retryReason,
              });
              return result;
            } catch (err) {
              if (requestedSymbol === chartSymbol && (timeframe === String(interval) || /^\d+S$/.test(timeframe)) &&
                  transientMarketError(err)) chartFailure = err.message;
              throw err;
            }
          }
          const primary = await loadForChart(venue, symbol, String(interval));
          if (!primary.bars.length) throw Error("No closed primary candles available");
          primaryStart = primary.bars[0].time;
          const identity = primary.market.pine ?? primary.market;
          return runPine({rawErrors:true,source, libraries, bars: primary.bars, tick: primary.market.tick, pine:identity, venue, pair, interval}, async (venue,symbol,timeframe,from) => {
            const result = await loadForChart(venue,symbol,timeframe,from);
            secondary.push(result);
            const reason = unavailableReason(result);
            if (reason) unavailableRequests.set(JSON.stringify([venue,symbol,timeframe]),{symbol,timeframe,bars:0,unavailableReason:reason});
            return result;
          });
        }
        let r;
        const attempts = new Set();
        while (!r) {
          attempts.add(symbol + "/" + interval);
          try {
            r = await evaluate();
          } catch (err) {
            let chart = requiredChart(err.message, interval, source);
            if (!chart && !required && !initialAttempt && attempts.size === 1 && symbol === "COINBASE:BTCUSD")
              chart = equitySessionChart(err.message, interval, primaryStart, secondary);
            if (chart) alternateAllowed = false;
            if (alternateAllowed && venue === "Binance" && chartFailure === err.message) {
              chart = {venue:"Coinbase",pair:"BTC-USD",symbol:"COINBASE:BTCUSD",interval};
              alternateAllowed = false;
            }
            const nextInterval = chart?.interval ?? chartInterval(err.message);
            // On a minute chart a multi-timeframe study can take its equal/higher-timeframe
            // branches without retaining several intrabar histories for each primary candle.
            if (!nextInterval && interval > 1 && !attempts.has(symbol + "/1") &&
                /^Pine evaluation (?:exceeded .*heap limit|timed out)/.test(err.message) &&
                /\brequest\s*\.\s*security_lower_tf\s*\(/.test(source)) {
              const previous = interval;
              interval = 1;
              try { r = await evaluate(); }
              catch { interval = previous; throw err; }
              initialAttempt ??= {venue, pair, interval:previous, reason:err.message};
              continue;
            }
            if (!nextInterval || attempts.size >= 3 || attempts.has((chart?.symbol ?? symbol) + "/" + nextInterval)) throw err;
            initialAttempt ??= {venue, pair, interval, reason: err.message};
            if (chart) ({venue, pair, symbol} = chart);
            interval = nextInterval;
          }
        }
        results[id] = {
          status: "executed",
          interval,
          plots: r.plots,
          alerts: r.alerts.length,
          ...(unavailableRequests.size && {unavailableMarketRequests:[...unavailableRequests.values()]}),
        };
      } catch (err) {
        if (missingOnly && !verified) {
          verificationError ??= Error("Cannot verify current source for " + id + ": " + err.message + ". The report was not replaced.");
          return;
        }
        results[id] = { status: "failed", interval, reason: err.message };
      } finally {
        if (++completed % 25 === 0) console.log(completed + " of " + failures.length + " indicators reviewed");
      }
      Object.assign(results[id], { venue, pair, sourceHash, fixtureHash: prior.hash });
      if (missingOnly) results[id].started = runDate;
      if (initialAttempt) results[id].initialAttempt = initialAttempt;
      if (recoveredRequests.size) results[id].recoveredMarketRequests = [...recoveredRequests.values()];
    }
  }
  await Promise.all([worker(), worker()]);
  if (verificationError) throw verificationError;
  const passed = Object.values(results).filter(
    (r) => r.status === "executed",
  ).length;
  const summary = {
    fixturePassed: coverage.summary.executed,
    rechecked: failures.length - skippedIncompleteSources,
    ...(missingOnly && {newlyEvaluated,reused}),
    ...(skippedIncompleteSources && {skippedIncompleteSources}),
    additionalExecuted: passed,
    remaining: failures.length - passed,
  };
  if (coverage.summary.knownPreviews !== undefined) {
    summary.knownPreviews = coverage.summary.knownPreviews;
    summary.executedPreviews = coverage.summary.executedPreviews +
      Object.entries(results).filter(([id,row]) => row.status === "executed" && coverage.scripts[id].preview).length;
    summary.executedWithoutKnownPreview = summary.fixturePassed + passed - summary.executedPreviews;
  }
  await publishReport({started:reused ? previous.started : runDate,
    ...(missingOnly && {updated:runDate}),serviceVersion:expectedVersion,summary,results},original,audit);
  console.log(JSON.stringify(summary));
}

async function scopedOptions(args) {
  const {values,tokens} = parseArgs({args,tokens:true,options:{
    script:{type:"string"},chart:{type:"string"},interval:{type:"string"},"inputs-file":{type:"string"},
  }});
  if (tokens.length !== Object.keys(values).length || !values.script?.trim() || !values.chart || !values.interval)
    throw Error("Supply --script <indexed id>, --chart <qualified ticker> and --interval <minutes> exactly once each");
  const chart = values.chart.toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9._-]*:[A-Z0-9][A-Z0-9._-]*!?$/.test(chart)) throw Error("Expected an exchange-qualified chart ticker");
  const interval = Number(values.interval);
  if (String(interval) !== values.interval || !intervals.includes(interval))
    throw Error("Supported chart intervals in minutes: " + intervals.join(", "));
  const options = {script:values.script,chart,interval};
  if (values["inputs-file"] !== undefined) {
    if (!values["inputs-file"].trim()) throw Error("Supply a JSON file path for --inputs-file");
    const contents = await readFile(values["inputs-file"],"utf8");
    let inputs;
    try { inputs = JSON.parse(contents.replace(/^\uFEFF/,"")); }
    catch (error) { throw Error("Invalid JSON in --inputs-file: " + error.message); }
    if (!inputs || typeof inputs !== "object" || Array.isArray(inputs) || Object.keys(inputs).length > 250 ||
        Object.entries(inputs).some(([k,v]) => ["__proto__","constructor","prototype"].includes(k) ||
          !["string","number","boolean"].includes(typeof v) || (typeof v === "number" && !Number.isFinite(v))))
      throw Error("Expected --inputs-file to contain an object of at most 250 indicator input keys with string, finite number or boolean values");
    options.inputs = inputs;
  }
  return options;
}

async function scopedInputValues(source,libraries,inputs) {
  const {Indicator} = await import("../node_modules/pinets/dist/xiew-node.mjs");
  const indicator = new Indicator(runtimeSource(source));
  await indicator.resolveImports(key => libraries?.[key] ?? null);
  const fields = indicator.getInputsMeta();
  const result = Object.create(null);
  for (const [key,value] of Object.entries(inputs)) {
    const id = fields.find(f => f.id === key);
    const matches = id ? [id] : fields.filter(f => f.varId === key || f.title === key || f.name === key);
    if (matches.length !== 1) throw Error(matches.length ? "Ambiguous input " + key + ". Use its input ID." : "Unknown indicator input " + key);
    const [field] = matches;
    if (Object.hasOwn(result,field.id)) throw Error("Duplicate override for indicator input " + field.id);
    // The same PineTS descriptors power the rule editor; its input setter validates types, bounds and choices.
    indicator.input[field.id] = value;
    if (field.type === "source" && field.options?.length && !field.options.includes(value))
      throw Error("Invalid source choice for input " + key);
    const step = field.step ?? (field.type === "time" ? 1 : 0);
    if (!field.options?.length && step > 0 && typeof value === "number") {
      const n = (value - (field.minval ?? 0)) / step;
      const tolerance = Math.min(1e-6,4 * Number.EPSILON * Math.max(1,Math.abs(n)));
      if (!Number.isFinite(n) || Math.abs(n - Math.round(n)) > tolerance) throw Error("Invalid step for indicator input " + key);
    }
    result[field.id] = value;
  }
  return result;
}

async function verifyOne(report,audit) {
  const {script,chart,interval} = report;
  const {coverage,salt,expectedVersion} = audit;
  if (!Object.hasOwn(coverage.scripts,script)) throw Error("No fixture audit for indexed script " + script);
  const prior = coverage.scripts[script];
  const {source,libraries} = await api("/api/script?imports=1&id=" + encodeURIComponent(script));
  report.sourceHash = createHash("sha256").update(source).digest("hex");
  report.fixtureHash = prior.hash;
  report.libraryHash = pineLibraryHash(libraries || {});
  report.runtimeFingerprint = salt;
  report.serviceVersion = expectedVersion;
  verifySource(prior,salt,source,libraries,report.sourceHash);
  const inputs = report.inputs && await scopedInputValues(source,libraries,report.inputs);

  const primary = await market(chart.split(":")[0],chart,String(interval));
  const resolved = primary.market;
  function describe({market,bars}) {
    return {venue:market.venue,pair:market.pair,tickerid:pineSymbolInfo(market).tickerid,source:market.source ?? market.pine?.source,
      sourceSymbol:market.sourceSymbol ?? market.pine?.sourceSymbol,sourceVenue:market.sourceVenue,sourcePair:market.sourcePair,
      bars:bars.length,firstBar:bars[0]?.time,lastBar:bars.at(-1)?.time};
  }
  report.market = describe(primary);
  if (!primary.bars.length) throw Error("No closed primary candles available");
  if (resolved.interval !== interval) throw Error("Primary market returned a different chart interval");
  const requests = new Map();
  async function secondary(venue,symbol,timeframe,from) {
    const key = JSON.stringify([venue,symbol,timeframe,from]);
    try {
      const series = await market(venue,symbol,timeframe,from);
      requests.set(key,{symbol,timeframe,...describe(series),unavailableReason:unavailableReason(series)});
      return series;
    } catch (error) {
      requests.set(key,{symbol,timeframe,reason:error.message});
      throw error;
    }
  }
  try {
    const result = await runPine({rawErrors:true,source,libraries,inputs,bars:primary.bars,tick:resolved.tick,pine:resolved.pine ?? resolved,
      venue:resolved.venue,pair:resolved.pair,interval},secondary);
    return {plots:result.plots,alerts:result.alerts.length};
  } finally {
    report.secondary = [...requests.values()];
  }
}

const missingOnly = process.argv.length === 3 && process.argv[2] === "--missing";
if (process.argv.length > 2 && !missingOnly) {
  const report = {};
  try {
    Object.assign(report,await scopedOptions(process.argv.slice(2)));
    const audit = await loadAudit();
    started = Date.now();
    let result;
    try { result = await verifyOne(report,audit); }
    finally { await checkFinalVersion(audit); }
    Object.assign(report,result,{status:"executed"});
  } catch (error) {
    Object.assign(report,{status:"failed",reason:error.message});
    process.exitCode = 1;
  }
  console.log(JSON.stringify(report));
} else {
  const audit = await loadAudit();
  started = Date.now();
  await verifyAll(audit,missingOnly);
}
