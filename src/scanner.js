import {tones,durations,patterns} from "./public/tones.js";
import {spotVenues,median,usdSnapshot,representatives} from "./usd-markets.js";
import { DatabaseSync } from "node:sqlite";
import { readSequence, storeSequence } from "./trade-sequence.js";
import { MarketDecimal, marketProduct } from "./market-decimals.js";
import {intervalBase} from "./workspace/session-bars.mjs";
import { venues, intervals, liquidationWindowIssues } from "./markets.js";
import { referenceChartCatalog } from "./reference-markets.js";
import { deribitIndices } from "./pine-data.js";
import { displayPremium, formatQuoteAmount } from "./premium.js";
import { headlineSources } from "./feeds.js";
import { AlertWatchlists, watchlistIdPattern } from "./watchlists.js";
const referenceCharts = referenceChartCatalog();
export function ruleActive(rule, now = Date.now()) {
  return rule.enabled !== false && (rule.expiresAt == null || now < rule.expiresAt);
}
export const quoteClockTolerance = 1000;
function premiumWindow(seconds = 15) {
  const value = Number(seconds);
  if (!Number.isInteger(value) || value < 1 || value > 60)
    throw Error("Maximum quote age must be a whole number from 1 to 60 seconds");
  return value * 1000;
}
function percentChange(price, baseline, conversion, inverse = false) {
  let a = new MarketDecimal(price), b = new MarketDecimal(baseline);
  if (conversion) {
    if (inverse) b = b.times(conversion.price);
    else a = a.times(conversion.price);
  }
  return a.minus(b).times(100).div(b).toNumber();
}
function premiumScope(rule, venue, pair) {
  const scoped = rule.pair.startsWith("*-");
  const [base, quote] = pair.split("-");
  const higherQuote = scoped ? rule.pair.slice(2) : (rule.pair === "*" ? quote : rule.pair.split("-")[1]);
  const lowerQuote = rule.referencePair?.split("-")[1] || higherQuote;
  const conversionVenue = rule.conversionSide === "higher" ? rule.venue : rule.reference;
  const fxTick = venue === conversionVenue && higherQuote !== lowerQuote &&
    (pair === higherQuote + "-" + lowerQuote || pair === lowerQuote + "-" + higherQuote);
  const target = scoped ? base + "-" + higherQuote : rule.pair === "*" ? pair : rule.pair;
  const compare = target.split("-")[0] + "-" + lowerQuote;
  if (!fxTick && !(venue === rule.venue && pair === target) && !(venue === rule.reference && pair === compare)) return;
  return {higherQuote,lowerQuote,conversionVenue,target,allTargets:scoped && fxTick};
}
const rangeKinds = ["price enters range", "price exits range"];
const priceKinds = ["price above", "price below", "price crossing", ...rangeKinds];
export const watchlistRuleKinds = [...priceKinds,"volatility"];
const quoteRuleKinds = new Set([...priceKinds, "arbitrage", "volatility"]);
function comparableTimes(now, window, ...times) {
  const earliest = Math.min(...times), latest = Math.max(...times);
  return earliest >= now - window && latest <= now + quoteClockTolerance &&
    latest - earliest <= window;
}
export const candleCloseKinds = ["candle close moves up", "candle close moves down", "candle close above", "candle close below", "candle close crosses above", "candle close crosses below"];
export const layoutRuleKinds = [...priceKinds,...candleCloseKinds,"volatility","Pine signal"];
export const kinds = [
  ...candleCloseKinds,
  ...priceKinds,
  "arbitrage",
  "market deviation",
  "volatility",
  "listing",
  "news",
  "liquidation",
  "Pine signal",
];
export function ruleVenueOptions(supportedVenues, eventVenues, configuredRules = [], webhookVenues = []) {
  const marketVenues = [...supportedVenues,...webhookVenues];
  const prices = [...new Set([...marketVenues, ...(eventVenues.quote || [])])];
  const unique = (values) => [...new Set(values)];
  const pricesAndIndices = unique(["Any", ...prices, "DERIBIT"]);
  const options = {
    ...Object.fromEntries(priceKinds.map(kind => [kind,[...pricesAndIndices]])),
    volatility: [...pricesAndIndices],
    "market deviation": unique(["Any",...prices.filter(v=>spotVenues.has(v))]),
    arbitrage: unique([...prices,...(eventVenues.book || [])]),
    listing: unique(["Any", ...marketVenues, ...(eventVenues.listing || [])]),
    news: unique(["Any", ...headlineSources, ...(eventVenues.news || [])]),
    liquidation: unique(["Any", "Bybit", "OKX", "Binance", "Bitget", "DERIBIT", "Gate.io", ...webhookVenues, ...(eventVenues.liquidation || [])]),
    "Pine signal": unique([...marketVenues, "DERIBIT", ...Object.keys(referenceCharts)]),
  };
  for (const kind of candleCloseKinds) options[kind] = [...options["Pine signal"]];
  for (const r of configuredRules) {
    if (!kinds.includes(r.kind)) continue;
    const list = options[r.kind];
    for (const venue of r.kind === "arbitrage" ? [r.venue, r.reference] : [r.venue])
      if (typeof venue === "string" && venue.trim() && venue.length <= 128 && venue !== "Any" && !list.includes(venue))
        list.push(venue);
  }
  return options;
}
function plotDescriptor(series) {
  if (!series || !Number.isSafeInteger(series.index) || series.index < 0 || typeof series.title !== "string" ||
      (series.component !== undefined && !["open","high","low","close"].includes(series.component)))
    throw Error("Choose a numeric indicator plot");
  return {index:series.index,title:series.title,...(series.component !== undefined && {component:series.component})};
}
function validatePlotCondition(plot) {
  if (!plot || !["above","below","crosses_above","crosses_below","crosses"].includes(plot.operator))
    throw Error("Choose a plot comparison");
  const series = plotDescriptor(plot.series);
  const byPlot = Object.hasOwn(plot,"compare");
  if (byPlot === Object.hasOwn(plot,"value") || (!byPlot && !Number.isFinite(plot.value)))
    throw Error("Choose one comparison plot or enter a finite numeric level");
  return {series,operator:plot.operator,...(byPlot ? {compare:plotDescriptor(plot.compare)} : {value:plot.value})};
}
export function validateRule(input, supportedVenues = venues, eventVenues = {}, configuredRules = [], webhookVenues = []) {
  const unsupportedScope = Object.entries(input).some(([key,value]) => {
    if (key === "watchlistId") return false;
    if (key !== "listingScope" && /watch[-_]?list|scope|^(?:layout|members|member_?list|charts|markets|symbols|pairs|venues)$/i.test(key)) return true;
    return value !== null && typeof value === "object" && !["destinations","inputs","pinePlot"].includes(key);
  });
  if (unsupportedScope) {
    throw Error("Choose one market or a saved watchlist, or use POST /api/rules/layout with concrete charts");
  }
  const { kind, venue, reference } = input;
  if (Object.hasOwn(input,"watchlistId") && (!watchlistRuleKinds.includes(kind) || venue !== "Any" || input.pair !== "*" ||
      typeof input.watchlistId !== "string" || !watchlistIdPattern.test(input.watchlistId))) {
    throw Error("Choose a saved watchlist for a price or volatility rule with venue Any and pair *");
  }
  if (input.pinePlot !== undefined && (kind !== "Pine signal" || input.signal !== "plot"))
    throw Error("Plot settings require a Pine plotted-value rule");
  if (kind !== "Pine signal" && ["pineTiming","pineTickSource","pineConditionFrequency"].some(key => input[key] !== undefined))
    throw Error("Intrabar settings require a Pine signal rule");
  const market = String(input.pair || "*")
    .trim()
    .toUpperCase();
  const baseListing = kind === "listing" && /^[A-Z0-9.]{1,30}(?:-\*)?$/.test(market);
  const pair = baseListing ? market.split("-")[0] + "-*" : market;
  const allowed = ruleVenueOptions(supportedVenues, eventVenues, configuredRules, webhookVenues)[kind];
  if (!kinds.includes(kind) || !allowed.includes(venue))
    throw Error("Invalid rule or venue");
  const quotePattern = ["market deviation", "volatility", "arbitrage", "liquidation"].includes(kind) && /^\*-[A-Z0-9.]{1,15}$/.test(pair);
  const acceptsBasePattern = ["market deviation","volatility", "liquidation"].includes(kind);
  const basePattern = acceptsBasePattern && /^[A-Z0-9.]{1,30}-\*$/.test(pair);
  const candleClose = candleCloseKinds.includes(kind);
  const index = [...candleCloseKinds, "Pine signal", ...priceKinds, "volatility"].includes(kind) &&
    (venue === "DERIBIT" || venue === "Any") && deribitIndices.has(pair);
  const referenceChart = (candleClose || kind === "Pine signal") && Object.hasOwn(referenceCharts,venue) && referenceCharts[venue].some(p => p.pair === pair);
  if (kind !== "news" && !referenceChart && !index && !quotePattern && !baseListing && !basePattern && !/^([A-Z0-9.]{1,30}-[A-Z0-9.]{1,15}|\*)$/.test(pair))
    throw Error(kind === "listing" ? "Use a base asset, BASE-QUOTE or *" : acceptsBasePattern ? "Use BASE-QUOTE, BASE-*, *-QUOTE or *" : kind === "arbitrage" ? "Use BASE-QUOTE, *-QUOTE or *" : "Use BASE-QUOTE or *");
  if (
    kind === "arbitrage" &&
    (!allowed.includes(reference) || reference === venue)
  )
    throw Error("Choose two different exchanges");
  const referencePair = String(input.referencePair || "")
    .trim()
    .toUpperCase();
  if (
    kind === "arbitrage" &&
    referencePair &&
    (!(quotePattern ? /^\*-[A-Z0-9.]{1,15}$/ : /^[A-Z0-9.]+-[A-Z0-9.]+$/).test(referencePair) ||
      referencePair.split("-")[0] !== pair.split("-")[0])
  )
    throw Error("Reference pair must have the same base asset");
  const title = String(input.title || "").trim();
  if (kind === "arbitrage" && !["lower", "higher"].includes(input.conversionSide ?? "lower"))
    throw Error("Choose the higher or lower exchange for currency conversion");
  if (kind === "arbitrage" && !["last","bidAsk"].includes(input.priceBasis ?? "last")) throw Error("Invalid premium price basis");
  const quoteAge = ["market deviation","arbitrage"].includes(kind) ? premiumWindow(input.maxQuoteAgeSeconds) / 1000 : 15;
  const cooldown = Number(input.cooldown || 0);
  const destinations = input.destinations ?? null;
  if (
    title.length > 100 ||
    !Number.isInteger(cooldown) ||
    cooldown < 0 ||
    cooldown > 86400
  )
    throw Error("Invalid name or cooldown");
  if (
    destinations !== null &&
    (!Array.isArray(destinations) ||
      destinations.some(
        (ch) => !["Discord", "Telegram", "TeamSpeak"].includes(ch),
      ))
  )
    throw Error("Invalid notification channel");
  const sound = input.sound ?? "", toast = input.toast ?? "", note = input.notificationNote ?? "";
  const duration=input.soundDuration,level=input.soundLevel;
  const pattern=input.soundPattern;
  const clip=input.soundClip??"",group=input.soundGroup??"",pitch=input.soundPitch;
  if(typeof clip!=="string"||clip&&!/^(builtin|[0-9a-f]{64})$/.test(clip))throw Error("Invalid audio clip ID");
  if(typeof group!=="string"||group.length>48||/[\x00-\x1f]/.test(group))throw Error("Invalid sound group");
  if(pitch!=null&&pitch!==""&&(!Number.isFinite(+pitch)||+pitch<.5||+pitch>2))throw Error("Use a pitch between 0.5 and 2");
  if(pattern!=null&&pattern!==""&&!Object.hasOwn(patterns,pattern))throw Error("Invalid sound pattern");
  if(duration!=null&&duration!==""&&!Object.hasOwn(durations,String(duration)))throw Error("Invalid sound duration");
  if(level!=null&&level!==""&&(!Number.isInteger(+level)||+level<0||+level>100))throw Error("Invalid sound level");
  if (typeof sound!=="string" || (sound!==""&&sound!=="Off"&&!Object.hasOwn(tones,sound)) || !["","Show","Hide"].includes(toast))
    throw Error("Invalid browser notification settings");
  if (typeof note !== "string" || note.length > 300) throw Error("Use up to 300 characters for the alert message");
  const frequency = input.frequency ?? "repeat";
  if (!["once","repeat"].includes(frequency)) throw Error("Invalid alert frequency");
  const expiresAt = input.expiresAt;
  if (expiresAt != null && (!Number.isSafeInteger(expiresAt) || expiresAt < 0 || expiresAt > 253402300799999))
    throw Error("Invalid expiration timestamp");
  const options = {
    ...(expiresAt != null && {expiresAt}),
    ...(frequency === "once" && {frequency}),
    ...(pattern?{soundPattern:pattern}:duration!=null&&duration!==""?{soundDuration:+duration}:{}),
    ...(level!=null&&level!==""&&{soundLevel:+level}),
    ...(clip&&{soundClip:clip}),...(group.trim()&&{soundGroup:group.trim()}),
    ...(pitch!=null&&pitch!==""&&{soundPitch:+pitch}),
    ...(sound && {sound}), ...(toast && {toast}),
    ...(note.trim() && {notificationNote:note.trim()}),
    title,
    cooldown,
    destinations: destinations === null ? null : [...new Set(destinations)],
  };
  if (kind === "news") {
    if (typeof (input.keyword ?? "") !== "string" || (input.keyword || "").length > 160)
      throw Error("Choose a news source and enter up to 160 characters of headline text");
    if (!["all","listing","delisting"].includes(input.newsTopic ?? "all")) throw Error("Unknown news topic");
    return {...options, kind, venue, pair: "*", ...(input.newsTopic && input.newsTopic !== "all" && {newsTopic:input.newsTopic}), keyword: (input.keyword || "").trim(), created: Date.now()};
  }
  if (candleClose) {
    const interval = Number(input.interval), threshold = Number(input.threshold);
    if (pair === "*" || venue === "Any" || !intervalBase(venue,interval) || input.threshold == null ||
        String(input.threshold).trim() === "" || !Number.isFinite(threshold))
      throw Error("Choose one market, candle interval and closing price");
    const created = Date.now();
    const move = kind.startsWith("candle close moves ");
    const lookback = Number(input.lookback ?? 1);
    if (move && (threshold <= 0 || !Number.isInteger(lookback) || lookback < 1 || lookback > 100))
      throw Error("Choose a positive percentage and 1 to 100 completed candles");
    return {...options,kind,venue,pair,interval,threshold,created,activeFrom:created,...(move && {lookback})};
  }
  if (kind === "Pine signal") {
    if (
      pair === "*" ||
      !(input.pineTiming==="ticks"?intervals.includes(Number(input.interval)):intervalBase(venue,Number(input.interval))) ||
      typeof input.script !== "string"
    )
      throw Error("Choose one market, interval and indicator");
    const signal = input.signal ?? "";
    if (typeof signal !== "string" || (signal && !["alert", "fill", "fill+alert", "plot"].includes(signal) && !/^alertcondition_\d+:/.test(signal)))
      throw Error("Invalid Pine alert condition");
    const timing = input.pineTiming === undefined ? "close" : input.pineTiming;
    if (!["close","ticks"].includes(timing)) throw Error("Choose closed candles or intrabar updates");
    const ticks = timing === "ticks", condition = signal === "plot" || signal.startsWith("alertcondition_");
    if (ticks && (referenceChart || index || !/^[A-Z0-9.]{1,30}-[A-Z0-9.]{1,15}$/.test(pair)))
      throw Error("Intrabar updates require a trade or webhook BASE-QUOTE market");
    if (ticks && ["fill","fill+alert"].includes(signal))
      throw Error("Strategy order fills require closed-candle evaluation");
    if (ticks && !signal) throw Error("Choose alert() calls, a plotted value or one declared alertcondition for intrabar updates");
    const tickSource = input.pineTickSource === undefined ? "trades" : input.pineTickSource;
    if (input.pineTickSource !== undefined && (!ticks || !["trades","candle-updates"].includes(tickSource)))
      throw Error("Choose trades or webhook candle updates for an intrabar Pine rule");
    const conditionFrequency = input.pineConditionFrequency === undefined ? "once_per_bar" : input.pineConditionFrequency;
    if (input.pineConditionFrequency !== undefined &&
        (!ticks || !condition || !["once_per_bar","all","once_per_bar_close"].includes(conditionFrequency)))
      throw Error("Choose a supported frequency for an intrabar alertcondition or plot rule");
    const inputs = input.inputs ?? {};
    if(Object.values(inputs).some(value=>typeof value==="string"&&value.startsWith("@xa.source/v1/")))
      throw Error("This rule needs a standalone Pine source. Chart-linked input plots are unavailable to scanner rules.");
    if (
      typeof inputs !== "object" ||
      Array.isArray(inputs) ||
      Object.keys(inputs).length > 250 ||
      Object.entries(inputs).some(
        ([key, value]) =>
          ["__proto__", "prototype", "constructor"].includes(key) ||
          !["number", "boolean", "string"].includes(typeof value),
      )
    )
      throw Error("Invalid indicator inputs");
    return {
      ...options,
      inputs,
      signal,
      ...(signal === "plot" && {pinePlot:validatePlotCondition(input.pinePlot)}),
      ...(ticks && {pineTiming:"ticks",pineTickSource:tickSource}),
      ...(ticks && condition && {pineConditionFrequency:conditionFrequency}),
      kind,
      venue,
      pair,
      script: input.script,
      interval: Number(input.interval),
      created: Date.now(),
    };
  }
  const listingScope = input.listingScope ?? "pair";
  if (kind === "listing" && !["pair", "firstPair", "asset"].includes(listingScope))
    throw Error("Invalid listing scope");
  const liquidationSide = input.liquidationSide ?? "Any";
  const liquidationMode = input.liquidationMode ?? "single";
  if (kind === "liquidation" && !["single", "total", "combined"].includes(liquidationMode))
    throw Error("Invalid liquidation measurement");
  if (kind === "liquidation" && liquidationMode === "combined" && venue !== "Any")
    throw Error("Combined liquidation totals require all exchanges");
  if (kind === "liquidation" && !["Any", "Long", "Short"].includes(liquidationSide))
    throw Error("Invalid liquidated position side");
  const windowMode = input.windowMode ?? "start";
  const direction = input.direction ?? "either";
  if (["market deviation","price crossing", "volatility"].includes(kind) && !["either", "up", "down"].includes(direction))
    throw Error("Invalid " + kind + " direction");
  if (kind === "volatility" && !["start", "extreme"].includes(windowMode))
    throw Error("Invalid volatility comparison");
  const threshold = Number(kind === "listing" ? input.threshold ?? 0 : input.threshold),
    minutes = Number(input.minutes || 5);
  const upperThreshold = Number(input.upperThreshold);
  if (rangeKinds.includes(kind) && (![input.threshold,input.upperThreshold].every(value =>
      typeof value === "number" || (typeof value === "string" && value.trim() !== "")) ||
      !Number.isFinite(upperThreshold) || upperThreshold <= threshold))
    throw Error("Enter a lower price and a higher upper price");
  if (
    !Number.isFinite(threshold) ||
    (kind === "market deviation" && threshold <= 0) ||
    threshold < 0 ||
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 1440
  )
    throw Error("Invalid threshold or window");
  return {
    ...options,
    kind,
    pair,
    venue,
    reference: kind === "arbitrage" ? reference : null,
    ...(kind === "arbitrage" && input.priceBasis === "bidAsk" && {priceBasis:"bidAsk"}),
    ...(quoteAge !== 15 && {maxQuoteAgeSeconds:quoteAge}),
    ...(kind === "arbitrage" && referencePair ? { referencePair } : {}),
    ...(kind === "arbitrage" && input.conversionSide === "higher" ? {conversionSide:"higher"} : {}),
    threshold,
    minutes,
    ...(kind === "listing" ? { listingScope, created:Date.now() } : {}),
    ...(kind === "market deviation" && {direction}),
    ...(kind === "volatility" ? { windowMode, direction } : {}),
    ...(kind === "price crossing" ? { direction } : {}),
    ...(rangeKinds.includes(kind) && {upperThreshold}),
    ...(input.watchlistId && {watchlistId:input.watchlistId}),
    ...((input.watchlistId || rangeKinds.includes(kind)) && {activeFrom:Date.now()}),
    ...(kind === "liquidation" ? { liquidationSide, liquidationMode } : {}),
  };
}
export class Scanner {
  constructor(file) {
    this.db = new DatabaseSync(file);
    this.db.exec("CREATE TABLE IF NOT EXISTS scanner_blocked_pairs(pair TEXT PRIMARY KEY)");
    this.blockedPairs=new Set(this.db.prepare("SELECT pair FROM scanner_blocked_pairs").all().map(row=>row.pair));
    this.db.aggregate("decimal_total", {
      start: () => new MarketDecimal(0),
      step: (sum, amount) => sum.plus(amount),
      result: sum => sum.toString(),
    });
    this.db.function("decimal_at_least", (amount, minimum) => Number(new MarketDecimal(amount).gte(minimum)));
    this.db.exec(`PRAGMA journal_mode=WAL;
      CREATE TABLE IF NOT EXISTS rules(id INTEGER PRIMARY KEY, body TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS states(rule INTEGER, market TEXT, active INTEGER, PRIMARY KEY(rule,market));
      CREATE TABLE IF NOT EXISTS price_crossings(rule INTEGER, market TEXT, side INTEGER, time INTEGER, PRIMARY KEY(rule,market)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS volatility_points(rule INTEGER,market TEXT,side INTEGER,time INTEGER,price REAL,expires INTEGER,PRIMARY KEY(rule,market,side,time)) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS volatility_point_price ON volatility_points(rule,market,side,price);
      CREATE INDEX IF NOT EXISTS volatility_point_expiry ON volatility_points(expires);
      CREATE TABLE IF NOT EXISTS volatility_latest(venue TEXT,pair TEXT,time INTEGER,price REAL,sequence INTEGER,PRIMARY KEY(venue,pair)) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS volatility_latest_time ON volatility_latest(time);
      CREATE TABLE IF NOT EXISTS mover_opens(minute INTEGER,market TEXT,price REAL NOT NULL,PRIMARY KEY(minute,market)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS liquidation_windows(rule INTEGER, venue TEXT, pair TEXT, expires INTEGER, amount REAL);
      CREATE INDEX IF NOT EXISTS liquidation_window_market ON liquidation_windows(rule,venue,pair);
      CREATE INDEX IF NOT EXISTS liquidation_window_expiry ON liquidation_windows(expires);
      CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, time INTEGER, kind TEXT, venue TEXT, pair TEXT, message TEXT, external TEXT UNIQUE);
      CREATE TABLE IF NOT EXISTS event_references(event INTEGER PRIMARY KEY,venue TEXT NOT NULL,pair TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS catalog(venue TEXT PRIMARY KEY,body TEXT);
      CREATE TABLE IF NOT EXISTS market_listings(venue TEXT,pair TEXT,time INTEGER NOT NULL,source TEXT NOT NULL,PRIMARY KEY(venue,pair)) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS market_listings_recent ON market_listings(time DESC,venue,pair);
      CREATE TABLE IF NOT EXISTS fired(rule INTEGER,market TEXT,time INTEGER,PRIMARY KEY(rule,market));
      CREATE TABLE IF NOT EXISTS event_venues(kind TEXT, venue TEXT, PRIMARY KEY(kind,venue));
      CREATE TABLE IF NOT EXISTS webhook_prices(venue TEXT,pair TEXT,price REAL NOT NULL,time INTEGER NOT NULL,PRIMARY KEY(venue,pair)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS receipts(id TEXT PRIMARY KEY,time INTEGER);
      CREATE TABLE IF NOT EXISTS delivered_events(event INTEGER,channel TEXT,accepted INTEGER NOT NULL,PRIMARY KEY(event,channel)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS delivery_leases(channel TEXT PRIMARY KEY,owner TEXT NOT NULL,expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS delivery_status(channel TEXT PRIMARY KEY,attempted INTEGER,success INTEGER,error TEXT,retryAfter INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS deliveries(event INTEGER,channel TEXT,tries INTEGER DEFAULT 0,next INTEGER DEFAULT 0,PRIMARY KEY(event,channel));`);
    for (const column of ["messageId", "link"])
      if (!this.db.prepare("PRAGMA table_info(delivered_events)").all().some(row => row.name === column))
        this.db.exec("ALTER TABLE delivered_events ADD COLUMN " + column + " TEXT");
    if (!this.db.prepare("PRAGMA table_info(deliveries)").all().some(column => column.name === "queued"))
      this.db.exec("ALTER TABLE deliveries ADD COLUMN queued INTEGER");
    for (const [name,type] of [["lastAttempt","INTEGER"],["lastError","TEXT"],["failedAt","INTEGER"]])
      if (!this.db.prepare("PRAGMA table_info(deliveries)").all().some(column => column.name === name))
        this.db.exec("ALTER TABLE deliveries ADD COLUMN " + name + " " + type);
    this.db.exec(`CREATE TABLE IF NOT EXISTS delivery_attempts(
      event INTEGER NOT NULL,channel TEXT NOT NULL,attempt INTEGER NOT NULL,started INTEGER NOT NULL,
      finished INTEGER,outcome TEXT NOT NULL,reason TEXT,PRIMARY KEY(event,channel,attempt)) WITHOUT ROWID;`);
    if (!this.db.prepare("PRAGMA table_info(events)").all().some(column => column.name === "interval"))
      this.db.exec("ALTER TABLE events ADD COLUMN interval INTEGER");
    if (!this.db.prepare("PRAGMA table_info(events)").all().some(column => column.name === "candleTime"))
      this.db.exec("ALTER TABLE events ADD COLUMN candleTime INTEGER");
    if (!this.db.prepare("PRAGMA table_info(events)").all().some(column => column.name === "pineObservation"))
      this.db.exec("ALTER TABLE events ADD COLUMN pineObservation TEXT");
    if (!this.db.prepare("PRAGMA table_info(events)").all().some(column => column.name === "liquidationSources"))
      this.db.exec("ALTER TABLE events ADD COLUMN liquidationSources TEXT");
    if (!this.db.prepare("PRAGMA table_info(events)").all().some(column => column.name === "liquidationConnectionIssues"))
      this.db.exec("ALTER TABLE events ADD COLUMN liquidationConnectionIssues TEXT");
    if (!this.db.prepare("PRAGMA table_info(liquidation_windows)").all().some(column => column.name === "source"))
      this.db.exec("ALTER TABLE liquidation_windows ADD COLUMN source TEXT");
    if (!this.db.prepare("PRAGMA table_info(event_references)").all().some(column => column.name === "observation"))
      this.db.exec("ALTER TABLE event_references ADD COLUMN observation TEXT");
    if (!this.db.prepare("PRAGMA table_info(events)").all().some(column => column.name === "ruleKey"))
      this.db.exec("ALTER TABLE events ADD COLUMN ruleKey TEXT");
    if (!this.db.prepare("PRAGMA table_info(rules)").all().some(column => column.name === "historyKey"))
      this.db.exec("ALTER TABLE rules ADD COLUMN historyKey TEXT");
    this.db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS rule_history_key ON rules(historyKey);
      CREATE TRIGGER IF NOT EXISTS assign_rule_history AFTER INSERT ON rules WHEN NEW.historyKey IS NULL
        BEGIN UPDATE rules SET historyKey=lower(hex(randomblob(16))) WHERE id=NEW.id; END;
      UPDATE rules SET historyKey=lower(hex(randomblob(16))) WHERE historyKey IS NULL;
      CREATE INDEX IF NOT EXISTS event_market_time ON events(venue,pair,time,id);
      CREATE INDEX IF NOT EXISTS event_rule_page ON events(ruleKey,id) WHERE ruleKey IS NOT NULL;
      CREATE INDEX IF NOT EXISTS event_rule_time ON events(ruleKey,time) WHERE ruleKey IS NOT NULL;`);
    this.ruleActivity = this.db.prepare(`SELECT id,historyKey,
      (SELECT max(time) FROM events WHERE ruleKey=rules.historyKey) AS lastTriggered FROM rules`);
    if (!this.db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='listed_assets'").get()) {
      this.db.exec("SAVEPOINT migrate_assets");
      try {
        this.db.exec("CREATE TABLE listed_assets(venue TEXT,base TEXT,PRIMARY KEY(venue,base)) WITHOUT ROWID");
        const seed = this.db.prepare("INSERT OR IGNORE INTO listed_assets VALUES(?,?)");
        for (const { venue, body } of this.db.prepare("SELECT venue,body FROM catalog").all())
          for (const pair of JSON.parse(body)) seed.run(venue, pair.split("-")[0]);
        this.db.exec("RELEASE migrate_assets");
      } catch (error) {
        this.db.exec("ROLLBACK TO migrate_assets; RELEASE migrate_assets");
        throw error;
      }
    }
    if (!this.db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='asset_listings'").get()) {
      this.db.exec("SAVEPOINT migrate_asset_listings");
      try {
        this.db.exec(`CREATE TABLE IF NOT EXISTS asset_listings(id INTEGER PRIMARY KEY,venue TEXT NOT NULL,base TEXT NOT NULL,time INTEGER NOT NULL,source TEXT NOT NULL,pairs TEXT NOT NULL,UNIQUE(venue,base));
          CREATE INDEX IF NOT EXISTS asset_listings_venue ON asset_listings(venue,id);
          INSERT OR IGNORE INTO listed_assets(venue,base)
            SELECT venue,substr(pair,1,instr(pair,'-')-1) FROM market_listings WHERE instr(pair,'-')>1;
          RELEASE migrate_asset_listings`);
      } catch (error) {
        this.db.exec("ROLLBACK TO migrate_asset_listings; RELEASE migrate_asset_listings");
        throw error;
      }
    }
    if (!this.db.prepare("PRAGMA table_info(market_listings)").all().some(column => column.name === "returned")) {
      this.db.exec("SAVEPOINT migrate_listing_pairs");
      try {
        this.db.exec(`ALTER TABLE market_listings ADD COLUMN returned INTEGER NOT NULL DEFAULT 0;
          CREATE TABLE seen_pairs(venue TEXT,pair TEXT,inCatalog INTEGER NOT NULL,PRIMARY KEY(venue,pair)) WITHOUT ROWID;
          INSERT INTO seen_pairs SELECT venue,pair,source='catalog' FROM market_listings;
          INSERT OR REPLACE INTO seen_pairs SELECT c.venue,j.value,1 FROM catalog c,json_each(c.body) j;
          RELEASE migrate_listing_pairs`);
      } catch (error) {
        this.db.exec("ROLLBACK TO migrate_listing_pairs; RELEASE migrate_listing_pairs");
        throw error;
      }
    }
    this.seenPair = this.db.prepare("SELECT inCatalog FROM seen_pairs WHERE venue=? AND pair=?");
    this.markPair = this.db.prepare(`INSERT INTO seen_pairs VALUES(?,?,?)
      ON CONFLICT(venue,pair) DO UPDATE SET inCatalog=1 WHERE excluded.inCatalog=1 AND seen_pairs.inCatalog=0`);
    this.recordListing = this.db.prepare(`INSERT INTO market_listings(venue,pair,time,source,returned) VALUES(?,?,?,?,?)
      ON CONFLICT(venue,pair) DO UPDATE SET time=excluded.time,source=excluded.source,returned=excluded.returned WHERE excluded.time>=market_listings.time`);
    this.recordAssetListing = this.db.prepare("INSERT INTO asset_listings(venue,base,time,source,pairs) VALUES(?,?,?,?,?)");
    this.recordAsset = this.db.prepare("INSERT OR IGNORE INTO listed_assets VALUES(?,?)");
    this.crossingState = this.db.prepare("SELECT side,time FROM price_crossings WHERE rule=? AND market=?");
    this.readEdge = this.db.prepare("SELECT active FROM states WHERE rule=? AND market=?");
    this.saveEdge = this.db.prepare("INSERT OR REPLACE INTO states VALUES(?,?,?)");
    this.saveCrossing = this.db.prepare("INSERT OR REPLACE INTO price_crossings VALUES(?,?,?,?)");
    this.db.exec("CREATE TABLE IF NOT EXISTS liquidation_tape(id INTEGER PRIMARY KEY,time INTEGER,venue TEXT,pair TEXT,side TEXT,price REAL,size REAL,amount REAL)");
    this.db.exec("CREATE INDEX IF NOT EXISTS liquidation_tape_time ON liquidation_tape(time)");
    if (!this.db.prepare("PRAGMA table_info(liquidation_tape)").all().some(column => column.name === "tradeId"))
      this.db.exec("ALTER TABLE liquidation_tape ADD COLUMN tradeId TEXT");
    this.db.exec("CREATE UNIQUE INDEX IF NOT EXISTS liquidation_trade ON liquidation_tape(venue,pair,side,tradeId) WHERE tradeId IS NOT NULL");
    this.recordLiquidation = this.db.prepare(`INSERT INTO liquidation_tape(time,venue,pair,side,price,size,amount,tradeId) VALUES(?,?,?,?,?,?,?,?)
      ON CONFLICT(venue,pair,side,tradeId) WHERE tradeId IS NOT NULL DO NOTHING`);
    // Identified reports must remain deduplicated throughout the longest rule window.
    const liquidationExpiry = "time + CASE WHEN tradeId IS NULL THEN 3600000 ELSE 86400000 END";
    this.db.exec("CREATE INDEX IF NOT EXISTS liquidation_tape_expiry ON liquidation_tape(" + liquidationExpiry + ")");
    this.trimLiquidations = this.db.prepare("DELETE FROM liquidation_tape INDEXED BY liquidation_tape_expiry WHERE " + liquidationExpiry + " < ? AND id <= ?");
    this.expireWindow = this.db.prepare("DELETE FROM liquidation_windows WHERE expires < ?");
    this.windowTotal = this.db.prepare("SELECT count(*) AS count,total(amount) AS amount FROM liquidation_windows WHERE rule=? AND venue=? AND pair=?");
    this.decimalWindowTotal = this.db.prepare("SELECT decimal_total(amount) AS amount FROM liquidation_windows WHERE rule=? AND venue=? AND pair=?");
    this.appendWindow = this.db.prepare("INSERT INTO liquidation_windows(rule,venue,pair,expires,amount,source) VALUES(?,?,?,?,?,?)");
    this.windowSources = this.db.prepare("SELECT source AS venue,count(*) AS reports,decimal_total(amount) AS amount FROM liquidation_windows WHERE rule=? AND venue=? AND pair=? GROUP BY source ORDER BY source");
    this.supportedVenues = [...venues];
    this.webhookVenues = [];
    this.db.exec("CREATE TABLE IF NOT EXISTS book_quotes(venue TEXT, pair TEXT, bid REAL, ask REAL, time INTEGER, sequence, PRIMARY KEY(venue,pair))");
    this.saveBook = this.db.prepare("INSERT OR REPLACE INTO book_quotes VALUES(?,?,?,?,?,?)");
    this.books = new Map();
    for (const {venue,pair,bid,ask,time,sequence} of this.db.prepare("SELECT * FROM book_quotes WHERE time >= ?").all(Date.now()-60000))
      this.books.set(venue+"/"+pair,{bid,ask,time,sequence:readSequence(sequence)});
    this.eventVenues = { listing: [], liquidation: [], quote: [] };
    for (const row of this.db.prepare("SELECT kind,venue FROM event_venues ORDER BY venue").all())
      (this.eventVenues[row.kind] ??= []).push(row.venue);
    this.markets = new Map();
    this.pairsByQuote = new Map();
    this.webhookMarkets = new Set();
    if (!this.db.prepare("PRAGMA table_info(webhook_prices)").all().some(c => c.name === "sequence"))
      this.db.exec("ALTER TABLE webhook_prices ADD COLUMN sequence INTEGER");
    this.saveQuote = this.db.prepare("INSERT OR REPLACE INTO webhook_prices(venue,pair,price,time,sequence) VALUES(?,?,?,?,?)");
    for (const {venue, pair, price, time, sequence} of this.db.prepare("SELECT * FROM webhook_prices").iterate()) {
      this.webhookMarkets.add(venue + "/" + pair);
      this.rememberQuote(venue, pair, price, time, readSequence(sequence));
    }
    this.minuteOpens = new Map();
    // Candle history accepts corrections of any age. Its receipt must outlive a
    // superseding correction so an old retry cannot replace the newer OHLCV.
    const expires = "CASE WHEN json_valid(id) THEN json_extract(id,'$[1]') END IS NOT 'candle'";
    this.db.exec("CREATE INDEX IF NOT EXISTS receipts_expiry ON receipts(time) WHERE " + expires);
    this.expireMarketReceipts = this.db.prepare("DELETE FROM receipts WHERE time < ? AND " + expires);
    this.recordMoverOpen = this.db.prepare("INSERT OR IGNORE INTO mover_opens VALUES(?,?,?)");
    this.readMoverOpen = this.db.prepare("SELECT price FROM mover_opens WHERE minute=? AND market=?");
    this.expireMoverOpens = this.db.prepare("DELETE FROM mover_opens WHERE minute < ?");
    this.expireMoverOpens.run(Math.floor(Date.now() / 60000) - 61);
    for (const {minute, market, price} of this.db.prepare("SELECT * FROM mover_opens").iterate()) {
      if (!this.minuteOpens.has(minute)) this.minuteOpens.set(minute, new Map());
      this.minuteOpens.get(minute).set(market, price);
    }
    if (!this.db.prepare("PRAGMA table_info(volatility_latest)").all().some(c => c.name === "sequence"))
      this.db.exec("ALTER TABLE volatility_latest ADD COLUMN sequence INTEGER");
    this.recordAlertQuote = this.db.prepare("INSERT OR REPLACE INTO volatility_latest(venue,pair,time,price,sequence) VALUES(?,?,?,?,?)");
    this.expireAlertQuotes = this.db.prepare("DELETE FROM volatility_latest WHERE time < ?");
    this.expireVolatilityPoints = this.db.prepare("DELETE FROM volatility_points WHERE expires < ?");
    this.volatilityOpen = this.db.prepare("SELECT price FROM volatility_points WHERE rule=? AND market=? AND side=0 AND time=?");
    this.volatilityExtreme = this.db.prepare("SELECT price FROM volatility_points WHERE rule=? AND market=? AND side=? AND time>=? ORDER BY time LIMIT 1");
    this.recordVolatilityPoint = this.db.prepare("INSERT OR IGNORE INTO volatility_points VALUES(?,?,?,?,?,?)");
    this.dropHigherLows = this.db.prepare("DELETE FROM volatility_points WHERE rule=? AND market=? AND side=-1 AND price>=?");
    this.dropLowerHighs = this.db.prepare("DELETE FROM volatility_points WHERE rule=? AND market=? AND side=1 AND price<=?");
    this.trimVolatility(Date.now());
    for (const {venue, pair, time, price, sequence} of this.db.prepare("SELECT * FROM volatility_latest").iterate()) {
      if (!(this.markets.get(venue + "/" + pair)?.time >= time))
        this.rememberQuote(venue, pair, price, time, readSequence(sequence));
    }
    this.watchlists = new AlertWatchlists(this.db);
    this.reload();
  }
  get rules() {
    // A trigger may be part of an outer webhook, quote batch or Pine transaction.
    // Recheck after that transaction ends, including if its caller rolled back.
    if (this.checkOnceRules) {
      this.reload();
      this.checkOnceRules = this.db.isTransaction;
    }
    return this.loadedRules;
  }
  reload(invalidatedId) {
    // Keep unchanged rules identifiable while their asynchronous scans are running.
    const previous = this.ruleRows;
    this.ruleRows = new Map();
    this.loadedRules = this.db.prepare("SELECT id,body,historyKey FROM rules ORDER BY id").all().map(row => {
      const cached = previous?.get(row.id);
      if (row.id !== invalidatedId && cached?.body === row.body && cached.historyKey === row.historyKey) {
        this.ruleRows.set(row.id, cached);
        return cached.rule;
      }
      const rule = {id: row.id, ...JSON.parse(row.body)};
      this.ruleRows.set(row.id, {...row, rule});
      return rule;
    });
  }
  validateStoredRule(input) {
    const rule = validateRule(input, this.supportedVenues, this.eventVenues, this.rules, this.webhookVenues);
    if (rule.watchlistId && !this.watchlists.has(rule.watchlistId)) throw Error("Unknown alert watchlist");
    return rule;
  }
  add(input) {
    const rule = this.validateStoredRule(input);
    this.db
      .prepare("INSERT INTO rules(body) VALUES(?)")
      .run(JSON.stringify(rule));
    this.reload();
  }
  clearState(id) {
    this.db.prepare("DELETE FROM liquidation_windows WHERE rule=?").run(id);
    this.db.prepare("DELETE FROM price_crossings WHERE rule=?").run(id);
    this.db.prepare("DELETE FROM fired WHERE rule=?").run(id);
    this.db.prepare("DELETE FROM states WHERE rule=?").run(id);
    this.db.prepare("DELETE FROM volatility_points WHERE rule=?").run(id);
  }
  edit(id, input) {
    const rule = this.validateStoredRule(input),
      old = this.rules.find((r) => r.id === id);
    if (!old) throw Error("Unknown rule");
    rule.enabled = old.enabled !== false;
    if (rule.kind === "liquidation" || quoteRuleKinds.has(rule.kind)) rule.activeFrom = Date.now();
    this.db.exec("BEGIN");
    try {
      this.db
        .prepare("UPDATE rules SET body=? WHERE id=?")
        .run(JSON.stringify(rule), id);
      this.clearState(id);
      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
    this.reload(id);
  }
  remove(id) {
    this.db.exec("SAVEPOINT remove_rule");
    try {
      this.db.prepare("DELETE FROM rules WHERE id=?").run(id);
      this.clearState(id);
      this.db.exec("RELEASE remove_rule");
    } catch (error) {
      this.db.exec("ROLLBACK TO remove_rule; RELEASE remove_rule");
      throw error;
    }
    this.reload();
  }
  toggle(id, enabled) {
    const rule = this.rules.find((r) => r.id === id);
    if (!rule || typeof enabled !== "boolean")
      throw Error("Invalid rule or state");
    this.applyRuleState([rule], enabled);
  }
  toggleAll(enabled, now = Date.now()) {
    if (typeof enabled !== "boolean") throw Error("Invalid rule state");
    const changes = this.rules.filter(rule =>
      (rule.expiresAt == null || rule.expiresAt > now) && (rule.enabled !== false) !== enabled);
    if (changes.length) this.applyRuleState(changes, enabled, now);
    return changes.length;
  }
  applyRuleState(rules, enabled, now = Date.now()) {
    const update = this.db.prepare("UPDATE rules SET body=? WHERE id=?");
    this.db.exec("SAVEPOINT toggle_rule");
    try {
      for (const rule of rules) {
        const { id, ...body } = rule;
        body.enabled = enabled;
        if (enabled && rule.enabled === false) body.activeFrom = now;
        update.run(JSON.stringify(body), id);
        if (enabled && rule.enabled === false && rule.frequency === "once") this.clearState(id);
        if (!enabled && (rule.kind === "price crossing" || rangeKinds.includes(rule.kind)))
          this.db.prepare("DELETE FROM price_crossings WHERE rule=?").run(id);
        if (!enabled && ["total","combined"].includes(rule.liquidationMode))
          this.db.prepare("DELETE FROM liquidation_windows WHERE rule=?").run(id);
      }
      this.db.exec("RELEASE toggle_rule");
    } catch (error) {
      this.db.exec("ROLLBACK TO toggle_rule; RELEASE toggle_rule");
      throw error;
    }
    this.reload(rules.length === 1 ? rules[0].id : undefined);
  }
  log(
    kind,
    venue,
    pair,
    message,
    external = null,
    time = Date.now(),
    channels = this.channels || [],
    reference = null,
    interval = null,
    ruleId = null,
    liquidationSources = null,
    connectionIssues = null,
    pineEvent = null,
  ) {
    this.db.exec("SAVEPOINT append_event");
    try {
      const row = this.db
        .prepare(
          "INSERT OR IGNORE INTO events(time,kind,venue,pair,message,external,interval,ruleKey,liquidationSources,liquidationConnectionIssues,candleTime,pineObservation) VALUES(?,?,?,?,?,?,?,(SELECT historyKey FROM rules WHERE id=?),?,?,?,?)",
        )
        .run(time, kind, venue, pair, message, external, interval, ruleId, liquidationSources ? JSON.stringify(liquidationSources) : null,
          connectionIssues?.length ? JSON.stringify(connectionIssues) : null,pineEvent?.candleTime ?? null,
          pineEvent?.snapshot ? JSON.stringify(pineEvent.snapshot) : null);
      if (row.changes && reference)
        this.db.prepare("INSERT INTO event_references(event,venue,pair,observation) VALUES(?,?,?,?)")
          .run(row.lastInsertRowid, reference.venue, reference.pair, reference.observation ? JSON.stringify(reference.observation) : null);
      if (row.changes)
        for (const channel of channels)
          this.db
            .prepare("INSERT INTO deliveries(event,channel,queued) VALUES(?,?,?)")
            .run(row.lastInsertRowid, channel, Date.now());
      this.db.exec("RELEASE append_event");
      return Boolean(row.changes);
    } catch (err) {
      this.db.exec("ROLLBACK TO append_event; RELEASE append_event");
      throw err;
    }
  }
  blockPair(pair,blocked) {
    if(typeof pair!=="string"||!/^[A-Z0-9.]{1,40}-[A-Z0-9.]{1,30}$/.test(pair)||typeof blocked!=="boolean")
      throw Error("Choose an exact market pair");
    this.db.prepare(blocked?"INSERT OR IGNORE INTO scanner_blocked_pairs VALUES(?)":"DELETE FROM scanner_blocked_pairs WHERE pair=?").run(pair);
    if(blocked)this.blockedPairs.add(pair);else this.blockedPairs.delete(pair);
    return [...this.blockedPairs];
  }
  fire(rule, venue, pair, message, external = null, time = Date.now(), observation, connectionIssues) {
    if (!ruleActive(rule) || (rule.expiresAt != null && time >= rule.expiresAt)) return false;
    if(this.blockedPairs.has(pair)&&rule.kind!=="news")return false;
    if(rule.kind==="arbitrage"&&rule.referencePair){
      const other=rule.referencePair.startsWith("*-")?pair.split("-")[0]+rule.referencePair.slice(1):rule.referencePair;
      if(this.blockedPairs.has(other))return false;
    }
    const market = rule.kind === "news" ? venue : venue + "/" + pair;
    if (rule.cooldown) {
      const last = this.db
        .prepare("SELECT time FROM fired WHERE rule=? AND market=?")
        .get(rule.id, market);
      if (last && time - last.time < rule.cooldown * 1000) return false;
    }
    const channels = rule.destinations ?? this.channels ?? [];
    this.db.exec("SAVEPOINT fire_rule");
    try {
      if (rule.frequency === "once" && !this.db.prepare("SELECT 1 FROM rules WHERE id=? AND coalesce(json_extract(body,'$.enabled'),1)=1").get(rule.id)) {
        this.db.exec("RELEASE fire_rule");
        return false;
      }
      const variables = {exchange:venue, ticker:pair, condition:rule.kind};
      const note = rule.notificationNote?.replace(/{{(exchange|ticker|condition)}}/g,(_,key)=>variables[key]);
      const inserted = this.log(
        rule.kind,
        venue,
        pair,
        [rule.title,note,message].filter(Boolean).join(" · "),
        external,
        time,
        channels,
        rule.kind === "arbitrage" ? { venue: rule.reference, pair: rule.referencePair?.startsWith("*-") ? pair.split("-")[0] + rule.referencePair.slice(1) : rule.referencePair || pair, observation } : null,
        rule.kind === "Pine signal" || candleCloseKinds.includes(rule.kind) ? rule.interval : null,
        rule.id,
        rule.liquidationMode === "combined" ? observation : null,
        connectionIssues,
        rule.kind === "Pine signal" ? observation : null,
      );
      if (inserted && rule.frequency === "once") {
        this.db.prepare("UPDATE rules SET body=json_set(body,'$.enabled',json('false')) WHERE id=?").run(rule.id);
        this.checkOnceRules = true;
        if (rule.kind === "liquidation" && this.onLiquidationRulesChanged && !this.pendingLiquidationRefresh) {
          this.pendingLiquidationRefresh = true;
          queueMicrotask(() => {
            this.pendingLiquidationRefresh = false;
            this.onLiquidationRulesChanged();
          });
        }
      }
      if (inserted && rule.cooldown)
        this.db
          .prepare("INSERT OR REPLACE INTO fired VALUES(?,?,?)")
          .run(rule.id, market, time);
      this.db.exec("RELEASE fire_rule");
      return inserted;
    } catch (err) {
      this.db.exec("ROLLBACK TO fire_rule; RELEASE fire_rule");
      throw err;
    }
  }
  headline(source, title, url, published, topic, topicOnly = false) {
    for (const rule of this.rules) {
      if (rule.kind !== "news" || !ruleActive(rule) || (rule.venue !== "Any" && rule.venue !== source) ||
          (topicOnly && !rule.newsTopic) || (rule.newsTopic && rule.newsTopic !== topic) || published < (rule.activeFrom ?? rule.created) ||
          !title.toLowerCase().includes(rule.keyword.toLowerCase())) continue;
      this.fire(rule, source, title, url, null, published);
    }
  }
  listing(venue, pair, id = null, time = Date.now()) {
    const known = this.seenPair.get(venue, pair);
    const catalog = id === null;
    const returned = catalog && Boolean(known?.inCatalog);
    this.markPair.run(venue, pair, Number(catalog));
    this.recordListing.run(venue, pair, time, catalog ? "catalog" : "webhook", Number(returned));
    for (const rule of this.rules)
      if (
        ruleActive(rule) &&
        rule.kind === "listing" && rule.listingScope !== "asset" &&
        time >= (rule.activeFrom ?? rule.created ?? 0) &&
        (rule.listingScope !== "firstPair" || !known) &&
        this.matches(rule, venue, pair)
      )
        this.fire(
          rule,
          venue,
          pair,
          returned ? "Trading pair returned to exchange catalog" : "New exchange listing",
          id ? JSON.stringify([id, rule.id]) : null,
          time,
        );
  }
  observeListedAsset(venue, base, pairs, announce, time = Date.now(), source = "catalog") {
    const first = this.recordAsset.run(venue, base).changes;
    if (!first || !announce) return;
    this.recordAssetListing.run(venue,base,time,source,JSON.stringify(pairs));
    for (const rule of this.rules) {
      if (!ruleActive(rule) || rule.kind !== "listing" || rule.listingScope !== "asset" ||
          time < (rule.activeFrom ?? rule.created ?? 0)) continue;
      const pair = pairs.find(pair => this.matches(rule, venue, pair));
      if (pair) this.fire(rule, venue, pair, "First observed listing of " + base + " on " + venue, null, time);
    }
  }
  matches(rule, venue, pair) {
    return (
      (rule.venue === "Any" || rule.venue === venue) &&
      (rule.pair === "*" || rule.pair === pair ||
        (["listing","liquidation"].includes(rule.kind) && rule.pair === pair.split("-")[0] + "-*") ||
        (rule.kind === "liquidation" && rule.pair.startsWith("*-") && pair.endsWith(rule.pair.slice(1))))
    );
  }
  comparison(now, higher, lower, reference, from, to, eventTime, window, book = false) {
    if (!comparableTimes(now, window, higher.time, lower.time, eventTime)) return;
    if (from === to) return { premium:percentChange(higher.price, lower.price) };
    let conversion;
    for (const [pair, inverse] of [[from + "-" + to, false], [to + "-" + from, true]]) {
      const snapshot = (book ? this.books : this.markets).get(reference + "/" + pair);
      const trade = book && snapshot ? {...snapshot, price:inverse ? snapshot.ask : snapshot.bid} : snapshot;
      if (!trade || !comparableTimes(now, window, higher.time, lower.time, eventTime, trade.time)) continue;
      if (!conversion || trade.time > conversion.time)
        conversion = {venue:reference, pair, ...trade, rate:inverse ? 1 / trade.price : trade.price};
    }
    if (conversion) return {premium:percentChange(higher.price, lower.price, conversion, conversion.pair === to + "-" + from), conversion};
  }
  edge(rule, venue, pair, active, message, time, observation) {
    this.signalEdges(rule, venue, pair, Number(active), [[1, message]], time, observation);
  }
  signalEdges(rule, venue, pair, active, signals, time, observation) {
    const key = venue + "/" + pair;
    const previous = this.readEdge.get(rule.id, key)?.active || 0;
    if (previous === active) return;
    this.db.exec("SAVEPOINT transition");
    try {
      // Older volatility rules stored one active bit for both directions.
      const entered = rule.kind === "volatility" && previous === 1 ? 0 : active & ~previous;
      for (const [flag, message] of signals)
        if (entered & flag) this.fire(rule, venue, pair, message, null, time, observation);
      this.saveEdge.run(rule.id, key, active);
      this.db.exec("RELEASE transition");
    } catch (err) {
      this.db.exec("ROLLBACK TO transition; RELEASE transition");
      throw err;
    }
  }
  scanDeviations(now = Date.now()) {
    const snapshots = new Map();
    for (const rule of this.rules) {
      if (rule.kind !== "market deviation" || !ruleActive(rule,now)) continue;
      const seconds = rule.maxQuoteAgeSeconds ?? 15;
      if (!snapshots.has(seconds)) snapshots.set(seconds,usdSnapshot(this.markets,now,seconds,this.fx));
      const {groups,sources} = snapshots.get(seconds);
      const [asset,unit] = rule.pair.split("-");
      for (const [base,rows] of groups) {
        if (asset !== "*" && asset !== base) continue;
        const best = representatives(rows);
        if (best.length < 3) continue;
        for (const target of unit && unit!=="*" ? rows.filter(r=>r.unit===unit) : best) {
          const {venue,pair,usd} = target;
          if (rule.venue !== "Any" && venue !== rule.venue) continue;
          const others = best.filter(r=>r.venue!==venue);
          const mid = median(others.map(r=>r.usd));
          const delta = Number(((usd-mid)*100/mid).toPrecision(12));
          const flag = delta>=rule.threshold && rule.direction!=="down" ? 1 :
            delta<=-rule.threshold && rule.direction!=="up" ? 2 : 0;
          if (!flag && !this.readEdge.get(rule.id,venue+"/"+pair)?.active) continue;
          const money = n=>"$"+Number(n.toPrecision(8));
          const legs = [...new Set([target,...others].map(r=>sources[r.unit]))].join(", ");
          const message = "Arbitrage Opportunity · "+base+"USD on "+venue+" is trading "+
            (delta>0?"+":"")+Number(delta.toFixed(5))+"% "+(delta>0?"over":"under")+" other markets · "+
            pair+" "+money(usd)+" vs median "+money(mid)+" · "+others.map(r=>r.venue+" "+money(r.usd)).join(", ")+" · "+legs;
          this.signalEdges(rule,venue,pair,flag,[[flag,message]],now);
        }
      }
    }
  }
  rememberQuote(venue, pair, price, time, sequence) {
    const key = venue + "/" + pair;
    if (!this.markets.has(key)) {
      const group = venue + "/" + pair.split("-")[1];
      if (!this.pairsByQuote.has(group)) this.pairsByQuote.set(group, new Set());
      this.pairsByQuote.get(group).add(pair);
    }
    const observation=sequence == null ? {price,time} : {price,time,sequence};
    Object.defineProperty(observation,"arrived",{value:Date.now()});
    this.markets.set(key, observation);
  }
  // Only webhook-fed markets need a durable quote. Native ticks on those markets share its ordering.
  webhookQuote(venue, pair, price, time, commit, sequence) {
    const key = venue + "/" + pair;
    const previous = this.markets.get(key);
    const tracked = this.webhookMarkets.has(key);
    const minute = Math.floor(time / 60000);
    const oldOpen = this.minuteOpens.get(minute)?.get(key);
    try {
      this.webhookMarkets.add(key);
      if (!tracked && previous) this.saveQuote.run(venue, pair, previous.price, previous.time, storeSequence(previous.sequence));
      this.quote(venue, pair, price, time, sequence);
      commit();
    } catch (error) {
      if (!tracked) this.webhookMarkets.delete(key);
      this.restoreQuote(venue, pair, previous, minute, oldOpen);
      throw error;
    }
  }
  restoreQuote(venue, pair, previous, minute, oldOpen) {
    const key = venue + "/" + pair;
    if (previous) this.markets.set(key, previous);
    else {
      this.markets.delete(key);
      this.pairsByQuote.get(venue + "/" + pair.split("-")[1])?.delete(pair);
    }
    if (oldOpen === undefined) this.minuteOpens.get(minute)?.delete(key);
  }
  quoteBatch(rows) {
    if (rows.length < 2) {
      if (rows.length) this.quote(...rows[0]);
      return;
    }
    // Group ticks already received together in one exchange message. Each
    // volatility observation has its own savepoint, so a later bad tick
    // cannot undo earlier accepted ticks in the message.
    this.db.exec("SAVEPOINT quote_batch");
    try {
      for (const row of rows) this.quote(...row);
    } finally {
      this.db.exec("RELEASE quote_batch");
    }
  }
  quote(venue, pair, price, time, sequence = null) {
    const now = Date.now();
    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isFinite(time) ||
      time < now - 60000 || time > now + quoteClockTolerance
    )
      return;
    const key = venue + "/" + pair;
    const previous = this.markets.get(key);
    if (previous?.time > time || (previous?.time === time && previous.sequence != null &&
        sequence != null && BigInt(sequence) <= BigInt(previous.sequence))) return;
    if (this.operations) this.operations.quotes++;
    this.rememberQuote(venue, pair, price, time, sequence);
    this.observeQuote?.(venue,pair,time,sequence,price);
    const minute = Math.floor(time / 60000);
    const newMinute = !this.minuteOpens.has(minute);
    if (newMinute) {
      const oldest = Math.floor(now / 60000) - 61;
      for (const bucket of this.minuteOpens.keys())
        if (bucket < oldest) this.minuteOpens.delete(bucket);
      this.minuteOpens.set(minute, new Map());
    }
    const opens = this.minuteOpens.get(minute);
    const oldOpen = opens.get(key);
    if (oldOpen === undefined) opens.set(key, price);
    const rules = this.rules.filter(
      (r) =>
        quoteRuleKinds.has(r.kind) && r.priceBasis !== "bidAsk" &&
        ruleActive(r, now) &&
        (r.watchlistId === undefined || this.watchlists.tracks(r.watchlistId,venue,pair,time)) &&
        (r.pair === "*" ||
          r.pair === pair ||
          (r.kind === "volatility" && r.pair.endsWith("-*") && pair.startsWith(r.pair.slice(0,-1))) ||
          (["volatility", "arbitrage"].includes(r.kind) && r.pair.startsWith("*-") && pair.endsWith(r.pair.slice(1))) ||
          (r.referencePair && (r.reference === venue || (r.conversionSide === "higher" && r.venue === venue)))) &&
        (r.venue === "Any" || r.venue === venue || r.reference === venue),
    );
    // Keep the last quote used by an active alert in the same transaction as its
    // edge state. A delayed native tick can arrive immediately after a restart.
    const watched = rules.length > 0;
    if (!watched && oldOpen !== undefined) {
      if (this.webhookMarkets.has(key)) this.saveQuote.run(venue, pair, price, time, storeSequence(sequence));
      this.evaluateQuoteRules(rules, venue, pair, price, time, now, key);
      this.observeNext?.(key,this.markets.get(key));
      return;
    }
    this.db.exec("SAVEPOINT quote_observation");
    try {
      if (newMinute) this.expireMoverOpens.run(Math.floor(now / 60000) - 61);
      if (oldOpen === undefined && !this.recordMoverOpen.run(minute, key, price).changes)
        opens.set(key, this.readMoverOpen.get(minute, key).price);
      if (watched && now >= this.nextVolatilityTrim) this.trimVolatility(now);
      if (this.webhookMarkets.has(key)) this.saveQuote.run(venue, pair, price, time, storeSequence(sequence));
      else if (watched) this.recordAlertQuote.run(venue, pair, time, price, storeSequence(sequence));
      this.evaluateQuoteRules(rules, venue, pair, price, time, now, key);
      this.observeNext?.(key,this.markets.get(key));
      this.db.exec("RELEASE quote_observation");
    } catch (error) {
      this.db.exec("ROLLBACK TO quote_observation; RELEASE quote_observation");
      this.restoreQuote(venue, pair, previous, minute, oldOpen);
      throw error;
    }
  }
  evaluateQuoteRules(rules, venue, pair, price, time, now, key) {
    for (const r of rules) {
      if (time < (r.activeFrom ?? 0)) continue;
      if (r.kind === "price crossing" || rangeKinds.includes(r.kind)) {
        const previous = this.crossingState.get(r.id, key);
        if (previous && previous.time > time) continue;
        let side, message;
        if (r.kind === "price crossing") {
          side = Math.sign(price - r.threshold) || previous?.side || 0;
          const direction = side > 0 ? "up" : "down";
          if (previous?.side && side !== previous.side && (r.direction === "either" || r.direction === direction))
            message = "Crossed " + direction + " through " + r.threshold + " at " + price;
        } else {
          const inside = price >= r.threshold && price <= r.upperThreshold;
          side = inside ? 1 : -1;
          if (previous && side !== previous.side && inside === (r.kind === "price enters range"))
            message = (inside ? "Entered" : "Exited") + " range [" + r.threshold + ", " + r.upperThreshold + "] at " + price;
        }
        // The enclosing quote observation commits the alert and its new side together.
        if (message) this.fire(r,venue,pair,message,null,time);
        this.saveCrossing.run(r.id,key,side,time);
        continue;
      }
      if (r.kind === "arbitrage") {
        this.checkPremium(r, venue, pair, time, now);
        continue;
      } else if (r.kind === "volatility") {
        this.observeVolatility(r, venue, pair, price, time);
        continue;
      } else if (!["price above", "price below"].includes(r.kind)) continue;
      this.edge(
        r,
        venue,
        pair,
        r.kind === "price below" ? price <= r.threshold : price >= r.threshold,
        String(price),
        time,
      );
    }
  }
  trimVolatility(now) {
    // The scanner accepts quotes delayed by up to one minute.
    this.expireVolatilityPoints.run(now - 60000);
    this.expireAlertQuotes.run(now - 60000);
    this.nextVolatilityTrim = now + 60000;
  }
  observeVolatility(rule, venue, pair, price, time) {
    const key = venue + "/" + pair, duration = rule.minutes * 60000;
    if (rule.windowMode === "extreme") {
      const low = this.volatilityExtreme.get(rule.id, key, -1, time - duration)?.price;
      const high = this.volatilityExtreme.get(rule.id, key, 1, time - duration)?.price;
      // A newer low or high outlives every earlier candidate it dominates.
      // At equal timestamps INSERT OR IGNORE keeps the better candidate.
      this.dropHigherLows.run(rule.id, key, price);
      this.dropLowerHighs.run(rule.id, key, price);
      for (const side of [-1, 1])
        this.recordVolatilityPoint.run(rule.id, key, side, time, price, time + duration);
      const rise = low === undefined ? 0 : percentChange(price,low);
      const fall = high === undefined ? 0 : -percentChange(price,high);
      const crosses = percent => Number.isFinite(percent) && percent > 0 && percent >= rule.threshold;
      const flat = low !== undefined && rule.threshold === 0 && !rise && !fall && !["up","down"].includes(rule.direction);
      const up = (rule.direction !== "down" && crosses(rise)) || flat;
      const down = rule.direction !== "up" && crosses(fall);
      this.signalEdges(rule, venue, pair, (up ? 2 : 0) | (down ? 4 : 0), [
        [2, "Up " + displayPremium(rise) + "% from " + low + " to " + price + " within " + rule.minutes + "m"],
        [4, "Down " + displayPremium(fall) + "% from " + high + " to " + price + " within " + rule.minutes + "m"],
      ], time);
    } else {
      const bucket = Math.floor(time / 60000) * 60000;
      this.recordVolatilityPoint.run(rule.id, key, 0, bucket, price, bucket + duration + 60000);
      const start = this.volatilityOpen.get(rule.id, key, bucket - duration)?.price;
      const change = start === undefined ? NaN : percentChange(price,start), value = Math.abs(change);
      const matchesDirection = rule.direction === "up" ? change > 0 : rule.direction === "down" ? change < 0 : true;
      const flag = change < 0 ? 4 : 2;
      const active = Number.isFinite(value) && matchesDirection && value >= rule.threshold;
      const label = (change > 0 ? "Up " : change < 0 ? "Down " : "") + displayPremium(value) +
        "% from " + start + " to " + price + " over " + rule.minutes + "m";
      this.signalEdges(rule, venue, pair, active ? flag : 0, active ? [[flag, label]] : [], time);
    }
  }
  book(venue, pair, bid, ask, time, sequence = null, commit) {
    const now = Date.now(), key = venue + "/" + pair;
    const previous = this.books.get(key);
    if (!Number.isFinite(bid) || !Number.isFinite(ask) || bid <= 0 || ask < bid ||
        !Number.isSafeInteger(time) || time < now-60000 || time > now+quoteClockTolerance ||
        previous?.time > time || (previous?.time === time && previous.sequence != null &&
          sequence != null && BigInt(sequence) < BigInt(previous.sequence))) {
      commit?.();
      return;
    }
    const rules = [];
    for (const rule of this.rules) {
      if (rule.priceBasis !== "bidAsk" || !ruleActive(rule,now) || rule.activeFrom > time ||
          (rule.venue !== venue && rule.reference !== venue)) continue;
      const scope = premiumScope(rule,venue,pair);
      if (scope) rules.push([rule,scope]);
    }
    if (this.operations) this.operations.books++;
    const snapshot = {bid,ask,time,sequence};
    if (!commit && !rules.length) {
      this.books.set(key,snapshot);
      return;
    }
    if (!commit) this.db.exec("SAVEPOINT book_update");
    try {
      this.books.set(key,snapshot);
      this.saveBook.run(venue,pair,bid,ask,time,storeSequence(sequence));
      for (const [rule,scope] of rules) this.checkPremium(rule,venue,pair,time,now,scope);
      if (commit) commit(); else this.db.exec("RELEASE book_update");
    } catch (error) {
      if (previous) this.books.set(key,previous); else this.books.delete(key);
      if (!commit) this.db.exec("ROLLBACK TO book_update; RELEASE book_update");
      throw error;
    }
  }
  checkPremium(rule, venue, pair, time, now, scope = premiumScope(rule,venue,pair)) {
    const book = rule.priceBasis === "bidAsk";
    const observations = book ? this.books : this.markets;
    if (!scope) return;
    const {higherQuote,lowerQuote,conversionVenue} = scope;
    let targets = [scope.target];
    if (scope.allTargets) {
      if (book) {
        targets = [];
        for (const key of this.books.keys()) {
          const separator = key.lastIndexOf("/");
          if (key.slice(0,separator) === rule.venue && key.endsWith("-"+higherQuote)) targets.push(key.slice(separator+1));
        }
      } else targets = this.pairsByQuote.get(rule.venue + "/" + higherQuote) || [];
    }
    for (const target of targets) {
      const compare = target.split("-")[0] + "-" + lowerQuote;
      const sell = observations.get(rule.venue + "/" + target), buy = observations.get(rule.reference + "/" + compare);
      if (!sell || !buy) continue;
      const a = book ? {...sell,price:sell.bid} : sell, b = book ? {...buy,price:buy.ask} : buy;
      const comparison = this.comparison(now, a, b, conversionVenue, higherQuote, lowerQuote, time, (rule.maxQuoteAgeSeconds ?? 15) * 1000, book);
      if (!comparison) continue;
      const {premium, conversion} = comparison;
      if (!Number.isFinite(premium)) continue;
      let label = rule.venue + " " + target + " trades " + displayPremium(premium) + "% above " + rule.reference + " " + compare;
      if (book) label = rule.venue + " " + target + " bid " + a.price + " is " + displayPremium(premium) + "% above " + rule.reference + " " + compare + " ask " + b.price;
      if (conversion) label += ` · ${a.price} ${higherQuote} vs ${b.price} ${lowerQuote}, using ${conversion.venue} ${conversion.pair} at ${conversion.price}`;
      const observed = Math.max(a.time, b.time, conversion?.time ?? 0);
      this.edge(rule, rule.venue, target, premium > 0 && premium >= rule.threshold, label, observed,
        {...(book && {priceBasis:"bidAsk"}), higher:{price:a.price,time:a.time}, lower:{price:b.price,time:b.time}, premium, ...(conversion && {conversion})});
    }
  }
  movers(minutes, now = Date.now(), {venue = "", base = "", quote = "", direction = "either", minimum = 0} = {}) {
    const rows = [];
    for (const [key, {price, time}] of this.markets) {
      if (!comparableTimes(now, 15000, time)) continue;
      const baseline = this.minuteOpens.get(Math.floor(time / 60000) - minutes)?.get(key);
      if (baseline === undefined) continue;
      const change = percentChange(price,baseline);
      if (!Number.isFinite(change) || change === 0) continue;
      const split = key.lastIndexOf("/");
      const exchange = key.slice(0, split), pair = key.slice(split + 1);
      if ((venue && venue !== exchange) || (base && !pair.startsWith(base + "-")) || (quote && !pair.endsWith("-" + quote)) ||
          (direction === "up" && change < 0) || (direction === "down" && change > 0)) continue;
      const magnitude = Math.abs(change);
      if (magnitude < minimum) continue;
      rows.push({venue: exchange, pair, baseline, price, change, time});
    }
    return rows.sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
  }
  premiums(now = Date.now(), higherVenue = "", lowerVenue = "", conversionSide = "lower", maxQuoteAgeSeconds = 15, minimum = 0, priceBasis = "last") {
    const book = priceBasis === "bidAsk";
    const window = premiumWindow(maxQuoteAgeSeconds);
    if (!Number.isFinite(minimum) || minimum < 0) throw Error("Invalid minimum premium");
    const bases = new Map();
    const priceVenues = new Set([...this.supportedVenues, ...this.eventVenues.quote,...(this.eventVenues.book || [])]);
    for (const [key, quote] of (book ? this.books : this.markets)) {
      if (!comparableTimes(now, window, quote.time)) continue;
      const separator = key.lastIndexOf("/");
      const venue = key.slice(0, separator), pair = key.slice(separator + 1);
      if (!priceVenues.has(venue)) continue;
      const [base, currency] = pair.split("-");
      const group = bases.get(base) || [];
      group.push({ venue, pair, currency, ...quote });
      bases.set(base, group);
    }
    const rows = new Map();
    for (const group of bases.values()) {
      for (const sell of group) {
        const higher = book ? {...sell,price:sell.bid} : sell;
        if (higherVenue && higher.venue !== higherVenue) continue;
        for (const buy of group) {
          const lower = book ? {...buy,price:buy.ask} : buy;
          if (lowerVenue && lower.venue !== lowerVenue) continue;
          if (higher.venue === lower.venue) continue;
          if (higher.currency === lower.currency && higher.price <= lower.price) continue;
          const conversionVenue = conversionSide === "higher" ? higher.venue : lower.venue;
          const comparison = this.comparison(now, higher, lower, conversionVenue, higher.currency, lower.currency, higher.time, window, book);
          if (!comparison) continue;
          const {premium} = comparison;
          if (!Number.isFinite(premium) || premium <= 0 || premium < minimum) continue;
          const key = higher.pair + "/" + lower.pair;
          if (premium > (rows.get(key)?.premium ?? 0))
            rows.set(key, {...(book && {priceBasis:"bidAsk"}),pair: higher.pair, higher, lower, premium, conversion: comparison.conversion});
        }
      }
    }
    return [...rows.values()].sort((a, b) => b.premium - a.premium);
  }
  catalog(venue, products) {
    if (!products.length) throw Error("Empty product catalog");
    const saved = this.db
      .prepare("SELECT body FROM catalog WHERE venue=?")
      .get(venue);
    const previous = new Set(saved ? JSON.parse(saved.body) : []);
    const pairs = [...new Set(products.map(x => x.pair))];
    this.db.exec("SAVEPOINT replace_catalog");
    try {
      const additions = new Map();
      for (const pair of pairs) {
        if (previous.has(pair)) continue;
        const base = pair.split("-")[0];
        if (!additions.has(base)) additions.set(base, []);
        additions.get(base).push(pair);
        if (saved) this.listing(venue, pair);
        else this.markPair.run(venue, pair, 1);
      }
      for (const [base, markets] of additions)
        this.observeListedAsset(venue, base, markets.sort(), Boolean(saved));
      this.db
        .prepare("INSERT OR REPLACE INTO catalog VALUES(?,?)")
        .run(venue, JSON.stringify(pairs));
      this.db.exec("RELEASE replace_catalog");
    } catch (err) {
      this.db.exec("ROLLBACK TO replace_catalog; RELEASE replace_catalog");
      throw err;
    }
  }
  liquidation(venue, pair, side, price, size, time, amount = marketProduct(price, size), tradeId = null, contract = null) {
    if (!pair || !["Long", "Short"].includes(side) || !(price > 0 && size > 0) || !Number.isFinite(price) || !Number.isFinite(size) || !Number.isFinite(amount) || amount <= 0 || !Number.isFinite(time))
      return;
    this.db.exec("SAVEPOINT record_liquidation");
    try {
      const {lastInsertRowid, changes} = this.recordLiquidation.run(time, venue, pair, side, price, size, amount, tradeId);
      if (!changes) {
        this.db.exec("RELEASE record_liquidation");
        return;
      }
      this.captureLiquidation?.({time,venue,pair,side,price,size,amount,tradeId,contract});
      if (lastInsertRowid > 2000) this.trimLiquidations.run(Date.now(), Number(lastInsertRowid) - 2000);
      for (const rule of this.rules) {
        if (!ruleActive(rule) || rule.kind !== "liquidation" || time < (rule.activeFrom ?? 0) || !this.matches(rule, venue, pair) ||
            (rule.liquidationSide && rule.liquidationSide !== "Any" && rule.liquidationSide !== side)) continue;
        if (["total","combined"].includes(rule.liquidationMode)) {
          this.rollingLiquidation(rule, venue, pair, amount, time);
        } else if (time >= Date.now() - 60000 && amount >= rule.threshold) {
          this.fire(
            rule,
            venue,
            pair,
            side +
              " liquidation · " +
              formatQuoteAmount(amount, "en-US") +
              " " +
              pair.split("-")[1],
            null,
            time,
          );
        }
      }
      this.db.exec("RELEASE record_liquidation");
    } catch (error) {
      this.db.exec("ROLLBACK TO record_liquidation; RELEASE record_liquidation");
      throw error;
    }
  }
  rollingLiquidation(rule, venue, pair, amount, time) {
    const group = rule.liquidationMode === "combined" ? "Any" : venue;
    const now = Date.now(), expires = Math.min(time, now) + rule.minutes * 60000;
    if (expires < now || time > now + quoteClockTolerance) return;
    this.db.exec("SAVEPOINT sum_liquidations");
    try {
      this.expireWindow.run(now);
      const prior = this.windowTotal.get(rule.id, group, pair);
      let total = prior.amount + amount;
      let crossed = (!prior.count || prior.amount < rule.threshold) && total >= rule.threshold;
      // Most reports are far from the threshold. Read decimal amounts when
      // rounding could change either comparison, or when reporting a crossing.
      const nearThreshold = value => Math.abs(value - rule.threshold) <= Number.EPSILON * Math.max(value, rule.threshold) * 4;
      if (crossed || nearThreshold(total) || nearThreshold(prior.amount)) {
        const before = new MarketDecimal(this.decimalWindowTotal.get(rule.id, group, pair).amount);
        const after = before.plus(amount);
        crossed = (!prior.count || before.lt(rule.threshold)) && after.gte(rule.threshold);
        total = after.toNumber();
      }
      this.appendWindow.run(rule.id, group, pair, expires, amount, venue);
      if (crossed) {
        const position = rule.liquidationSide === "Any" ? "" : rule.liquidationSide + " ";
        let message = position + "Liquidation total · " + formatQuoteAmount(total, "en-US") +
          " " + pair.split("-")[1] + " from " + (prior.count + 1) + (prior.count ? " reports within " : " report within ") + rule.minutes + "m" +
          (rule.liquidationMode === "combined" ? " across exchanges (latest report from " + venue + ")" : "");
        const issues = liquidationWindowIssues(rule.minutes,group,now);
        if (issues.length) message += " · Partial feed window: " + [...new Set(issues.map(feed=>feed.venue))].join(", ");
        const sources = rule.liquidationMode === "combined" ? this.windowSources.all(rule.id, group, pair) : null;
        this.fire(rule, group, pair, message, null, now, sources, issues);
      }
      this.db.exec("RELEASE sum_liquidations");
    } catch (error) {
      this.db.exec("ROLLBACK TO sum_liquidations; RELEASE sum_liquidations");
      throw error;
    }
  }
}
