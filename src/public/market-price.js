export function marketPriceFormat(tick) {
  if (!(Number.isFinite(tick) && tick > 0)) return {
    quote: new Intl.NumberFormat(undefined, {maximumSignificantDigits: 16}),
    series: {type: "price", precision: 6, minMove: 0.000001, base: 1000000},
  };
  const [coefficient, exponent = 0] = String(tick).split("e");
  const digits = Math.max(0, (coefficient.split(".")[1]?.length || 0) - Number(exponent));
  const options = digits > 20 ? {notation: "scientific", maximumSignificantDigits: 16} :
    {minimumFractionDigits: digits, maximumFractionDigits: digits};
  const axis = new Intl.NumberFormat(undefined, {...options, useGrouping: false});
  // Decimal scale bases work for fractional steps whose reciprocal is not an integer.
  return {
    quote: new Intl.NumberFormat(undefined, options),
    series: {type: "custom", minMove: tick, base: 10 ** Math.min(digits, 308), formatter: axis.format},
  };
}

export function priceAtTick(price, tick) {
  if (!Number.isFinite(price)) return NaN;
  if (!(Number.isFinite(tick) && tick > 0)) return price;
  const steps = Math.round(price / tick);
  if (!Number.isSafeInteger(steps)) return price;
  const rounded = Number((steps * tick).toPrecision(15));
  return Number.isFinite(rounded) ? rounded : price;
}

// The exchange increment takes precedence over a cosmetic precision override.
export function chartTick(t) {
  const tick=Number(t.tick??t.market?.tick);
  if(Number.isFinite(tick)&&tick>0)return tick;
  const precision=t.appearance?.precision;
  return precision!=null&&precision!=="Auto"?10**-Number(precision):t.series.options?.().priceFormat?.minMove??1e-6;
}

export function chartAlertLevel(price, tick) {
  if (!Number.isFinite(price) || price <= 0) return null;
  if (!(Number.isFinite(tick) && tick > 0)) return Number(price.toPrecision(12));
  const level = priceAtTick(price,tick);
  return level > 0 ? level : null;
}

const quoteLevelKinds = new Set(["price above","price below","price crossing","price enters range","price exits range"]);
const closeLevelKinds = new Set(["candle close above","candle close below","candle close crosses above","candle close crosses below"]);

export function supportsWatchlist(kind) {
  return quoteLevelKinds.has(kind) || kind === "volatility";
}

export function chartRuleLevels(rules,market,ruleVenues,now = Date.now(),watchlists = []) {
  const byPrice = new Map();
  let expires = Infinity;
  for (const rule of rules) {
    if (rule.enabled === false || rule.expiresAt != null && rule.expiresAt <= now ||
        !ruleVenues?.[rule.kind]?.includes(market.venue)) continue;
    if (rule.watchlistId && !watchlists.find(list => list.id === rule.watchlistId)?.markets
        .some(member => member.venue === market.venue && member.pair === market.pair)) continue;
    if (closeLevelKinds.has(rule.kind)) {
      if (rule.venue !== market.venue || rule.pair !== market.pair || rule.interval !== market.interval) continue;
    } else if (!quoteLevelKinds.has(rule.kind) || rule.venue !== "Any" && rule.venue !== market.venue ||
        rule.pair !== "*" && rule.pair !== market.pair) continue;
    if (rule.expiresAt != null) expires = Math.min(expires,rule.expiresAt);
    const range = rule.kind === "price enters range" || rule.kind === "price exits range";
    for (const price of range ? [rule.threshold,rule.upperThreshold] : [rule.threshold]) {
      if (!Number.isFinite(price)) continue;
      let level = byPrice.get(price);
      if (!level) byPrice.set(price,level={price,ids:[],label:rule.title || rule.kind});
      level.ids.push(rule.id);
      if (level.ids.length > 1) level.label = level.ids.length + " alerts";
    }
  }
  return {levels:[...byPrice.values()],expires};
}

export function ruleIdsAtChartY(levels,project,y,top,bottom) {
  if (!Number.isFinite(y) || y < top || y >= bottom) return [];
  const ids = new Set();
  for (const level of levels) {
    const row = project(level.price);
    if (Number.isFinite(row) && row >= top && row < bottom && Math.abs(row-y) <= 5)
      for (const id of level.ids) ids.add(id);
  }
  return [...ids];
}

// Locate the last candle opened at the cursor, including the open and
// excluding the close. A venue can supply a shorter or longer session.
export function candleIndexAt(bars, timeMs, intervalMinutes) {
  if (!Number.isFinite(timeMs)) return -1;
  let left = 0, right = bars.length;
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (bars[mid].time * 1000 <= timeMs) left = mid + 1;
    else right = mid;
  }
  const index = left - 1, bar = bars[index];
  if (!bar) return -1;
  return timeMs < (bar.closeTime ?? (bar.time + intervalMinutes * 60) * 1000) ? index : -1;
}

export function withoutExpiredForming(bars) {
  const expires = bars.at(-1)?.formingUntil;
  return expires !== undefined && expires <= Date.now() ? bars.slice(0,-1) : bars;
}
// Historical pages preserve overlapping data. Only a sender's explicitly
// forming candle can be withdrawn from the latest page before confirmation.
export function mergeCandlePage(current, page, latest = false) {
  current = withoutExpiredForming(current);
  page = withoutExpiredForming(page);
  const prior = current.at(-1), tail = page.at(-1);
  if (prior?.formingUntil !== undefined && (tail?.time > prior.time || latest && tail?.time !== prior.time))
    current = current.slice(0,-1);
  if (!page.length) return current;
  let left = 0, right = current.length;
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (current[mid].time < page[0].time) left = mid + 1;
    else right = mid;
  }
  let pos = left, merged, lastTime = -Infinity;
  for (const candle of page) {
    if (!Number.isFinite(candle.time) || candle.time <= lastTime) throw Error("Unordered candle page");
    lastTime = candle.time;
    while (pos < current.length && current[pos].time < candle.time) {
      if (merged) merged.push(current[pos]);
      pos++;
    }
    const old = current[pos];
    const matches = old?.time === candle.time;
    if (!merged && (!matches || old.open !== candle.open || old.high !== candle.high ||
        old.low !== candle.low || old.close !== candle.close || old.volume !== candle.volume ||
        old.revision !== candle.revision || old.final !== candle.final || old.partial !== candle.partial || old.closeTime !== candle.closeTime || old.formingUntil !== candle.formingUntil || (old.footprint !== candle.footprint &&
          JSON.stringify(old.footprint) !== JSON.stringify(candle.footprint)))) merged = current.slice(0,pos);
    if (merged) merged.push(candle);
    if (matches) pos++;
  }
  return merged ? merged.concat(current.slice(pos)) : current;
}

// A history endpoint may search a bounded time window. An empty window can
// precede another window containing trades, especially on a thin market.
export async function recoverCandleGap(gap, intervalWidth, read) {
  const page = await read(gap.before);
  if (!page) return;
  if (page.some(bar => !Number.isFinite(bar.time) || bar.time >= gap.before))
    throw Error("Candle history cursor did not advance");
  const before = page.length ? page[0].time : gap.before - 100 * intervalWidth;
  return {bars:page.filter(bar => bar.time >= gap.after), before,
    complete:before <= gap.after};
}

// Project trades only onto the open candle. Keep REST/stream OHLCV immutable
// so a preview never enters historical indicators or adds volume twice.
export function tradePreview(bar,quote,interval,previous,now) {
  if (!bar || !quote || !Number.isFinite(quote.price) || !Number.isFinite(quote.time) ||
      now-quote.time>=60000 || quote.time>now+5000) return;
  const span=interval*60000, end=bar.closeTime ?? bar.time*1000+span;
  if (quote.time<bar.time*1000) return;
  let base=bar;
  if (quote.time>=end) {
    if (bar.closeTime!=null || quote.time>=end+span || now>=end+span) return;
    base={time:end/1000,open:quote.price,high:quote.price,low:quote.price,close:quote.price};
  } else if (now>=end) return;
  const prior=previous?.time===base.time ? previous : null;
  return {time:base.time,open:base===bar?bar.open:prior?.open??quote.price,
    high:Math.max(base.high,prior?.high??quote.price,quote.price),
    low:Math.min(base.low,prior?.low??quote.price,quote.price),close:quote.price};
}
