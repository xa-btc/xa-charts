import { study } from "./studies.js";
import { average } from "./indicators.mjs";
import { median } from "./core.mjs";
import { correlation } from "./screens.mjs";

export function closedStudyCache(max = 1024) {
  const values = new Map();
  return {
    get: (key) => values.get(key),
    set(key, value) {
      if (values.size >= max) values.delete(values.keys().next().value);
      values.set(key, value);
    },
  };
}

export function volumeProfile(bars, interval, lookback = 20) {
  const slots = 1440 / interval,
    dt = interval * 60;
  if (!Number.isInteger(slots) || !bars.length) return null;
  const buckets = new Map();
  for (const b of bars) {
    if (
      b.partial ||
      b.shortSession ||
      b.holiday ||
      !Number.isFinite(b.volume) ||
      b.volume < 0 ||
      b.time % dt !== 0
    )
      continue;
    const day = Math.floor(b.time / 86400),
      index = (b.time % 86400) / dt;
    if (!buckets.has(day)) buckets.set(day, new Map());
    buckets.get(day).set(index, b.volume);
  }
  const latest = bars.at(-1).time,
    day = Math.floor(latest / 86400),
    slot = (latest % 86400) / dt;
  const sum = (batch) => {
    let n = 0;
    for (let i = 0; i <= slot; i++) {
      if (!batch?.has(i)) return null;
      n += batch.get(i);
    }
    return n;
  };
  const current = sum(buckets.get(day));
  const values = [...buckets]
    .filter(([d, b]) => d < day && b.size === slots)
    .slice(-lookback)
    .map(([, b]) => sum(b))
    .filter(Number.isFinite);
  const base = median(values),
    mad = median(values.map((x) => Math.abs(x - base)));
  const ratio = current !== null && base > 0 ? current / base : null;
  return {
    time: latest,
    current,
    base,
    n: values.length,
    ratio,
    score:
      ratio !== null && mad > 0 ? (0.67448975 * (current - base)) / mad : null,
  };
}
export function returns(bars, interval) {
  const out = new Map();
  for (let i = 1; i < bars.length; i++) {
    const a = bars[i - 1],
      b = bars[i];
    if (a.close > 0 && b.close > 0 && b.time - a.time === interval * 60)
      out.set(b.time, Math.log(b.close / a.close));
  }
  return out;
}
export function matrix(data, min = 10) {
  const keys = [...data.keys()].slice(0, 12),
    cells = new Map();
  for (let i = 0; i < keys.length; i++)
    for (let j = i; j < keys.length; j++) {
      const a = data.get(keys[i]),
        b = data.get(keys[j]);
      let count = 0, firstA, firstB, variesA = false, variesB = false;
      for (const [t,x] of a) {
        const y=b.get(t);
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        if (!count) { firstA=x; firstB=y; }
        variesA ||= x!==firstA;
        variesB ||= y!==firstB;
        count++;
      }
      const result = { count, value: count >= min && variesA && variesB ? correlation(a, b) : null };
      if (count >= 2 && (!variesA || !variesB)) result.reason="Zero variance";
      cells.set(i + "/" + j, result);
      cells.set(j + "/" + i, result);
    }
  return { keys, cells };
}
export function observations(source, interval, cutoff, forming = false) {
  const span = interval * 60000;
  return source
    .filter((b) => {
      const open = b.time * 1000,
        end = b.closeTime ?? open + span;
      return (
        Number.isFinite(open) &&
        open <= cutoff &&
        end > open &&
        (b.available ?? b.availableAt ?? open) <= cutoff &&
        ((!b.partial && end <= cutoff) || (forming && end > cutoff))
      );
    })
    .sort((a, b) => a.time - b.time);
}
// XA variant of the 26 votes described in TradingView help article 43000614331.
// A missing measurement never supplies a neutral vote or a smaller denominator.
const lengths = [10, 20, 30, 50, 100, 200];
export const ratingNames = [
  ...lengths.flatMap(n => ["SMA " + n, "EMA " + n]),
  "HMA 9", "VWMA 20", "Ichimoku 9/26/52",
  "RSI 14", "Stochastic 14/3/3", "CCI 20", "ADX 14/14", "Awesome oscillator",
  "Momentum 10", "MACD 12/26/9", "Stochastic RSI 3/3/14/14",
  "Williams %R 14", "Bull Bear Power 13", "Ultimate oscillator 7/14/28",
];
export function ratingLabel(value) {
  if (!Number.isFinite(value)) return "—";
  if (value < -.5) return "Strong Sell";
  if (value < -.1) return "Sell";
  if (value <= .1) return "Neutral";
  return value <= .5 ? "Buy" : "Strong Buy";
}

function vote(values, rule) {
  return values.every(Number.isFinite) ? rule(...values) : null;
}
const choose = (buy, sell) => buy ? 1 : sell ? -1 : 0;
const cross = (a, b) => choose(a > b, a < b);
const turning = (lo, hi) => (value, prior) =>
  choose(value < lo && value > prior, value > hi && value < prior);
const stochastic = (k, d) =>
  choose(k < 20 && d < 20 && k > d, k > 80 && d > 80 && k < d);

export function ratingSummary(votes) {
  if (votes.length !== 26 || votes.some(v => v !== null && ![-1, 0, 1].includes(v)))
    throw Error("Expected 26 technical votes");
  const score = group => group.includes(null) ? null : group.reduce((s,v) => s+v, 0) / group.length;
  const MAs = score(votes.slice(0, 15)), Oscillators = score(votes.slice(15));
  const All = MAs == null || Oscillators == null ? null : (MAs + Oscillators) / 2;
  return { All, MAs, Oscillators, votes };
}

function ratingsForSegment(bars) {
  const run = (name, n) => study(name, bars, n);
  const averages = lengths.flatMap(n => [run("SMA", n), run("EMA", n)]);
  averages.push(run("HMA", 9), run("VWMA", 20));
  const conversion = run("Ichimoku conversion", 9), base = run("Ichimoku base", 26),
    spanA = run("Ichimoku span A", 1), spanB = run("Ichimoku span B", 52);
  const rsi = run("RSI", 14), k = average(run("Stochastic %K", 14), 3), d = average(k, 3),
    cci = run("CCI", 20), adx = run("ADX", 14), plus = run("DMI +DI", 14), minus = run("DMI −DI", 14),
    ao = run("Awesome oscillator", 5), mom = run("Momentum", 10),
    macd = run("MACD", 12), signal = run("MACD signal", 12),
    rk = run("Stochastic RSI %K", 14), rd = run("Stochastic RSI %D", 14),
    wr = run("Williams %R", 14), ema = run("EMA", 13), uo = run("Ultimate oscillator", 7);
  return bars.map(({time, close, low, high}, i) => {
    const prior = bars[i-1];
    // The public rules do not specify a trend filter. Use the slope of EMA 13.
    const trend = vote([ema[i], ema[i-1]], cross);
    const votes = averages.map(line => vote([close, line[i]], cross));
    votes.push(
      vote([conversion[i], base[i], spanA[i], spanB[i]], (fast, slow, a, b) => choose(
        a > b && slow > a && fast > slow && close > fast,
        a < b && slow < a && fast < slow && close < fast)),
      vote([rsi[i], rsi[i-1]], turning(30, 70)),
      vote([k[i], d[i]], stochastic),
      vote([cci[i], cci[i-1]], turning(-100, 100)),
      vote([adx[i], adx[i-1], plus[i], minus[i]], (now, prev, pos, neg) =>
        choose(pos > neg && now > 20 && now > prev, pos < neg && now > 20 && now < prev)),
      vote([ao[i], ao[i-1], ao[i-2]], (now, prev, older) => choose(
        now > 0 && (prev <= 0 || (now > prev && prev < older)),
        now < 0 && (prev >= 0 || (now < prev && prev > older)))),
      vote([mom[i], mom[i-1]], cross),
      vote([macd[i], signal[i]], cross),
      vote([rk[i], rd[i], trend], (fast, slow, direction) => {
        const side = stochastic(fast, slow);
        return side * direction < 0 ? side : 0;
      }),
      vote([wr[i], wr[i-1]], turning(-80, -20)),
      vote([trend, ema[i], ema[i-1]], (direction, current, prev) => choose(
        direction > 0 && low < current && low-current > prior.low-prev,
        direction < 0 && high > current && high-current < prior.high-prev)),
      vote([uo[i]], v => choose(v > 70, v < 30)),
    );
    return {time, ...ratingSummary(votes)};
  });
}

export function technicalRatings(bars, interval) {
  if (!(interval > 0) || !Number.isSafeInteger(interval * 60) || bars.length > 10000)
    throw Error("Choose a valid interval and up to 10,000 candles");
  const rows = [];
  let segment = [];
  function flush() {
    if (segment.length) rows.push(...ratingsForSegment(segment));
    segment = [];
  }
  for (let i=0; i<bars.length; i++) {
    const b = bars[i], prev = bars[i-1];
    if (!Number.isSafeInteger(b.time) || (prev && b.time <= prev.time))
      throw Error("Candle times must be unique and increasing");
    if (prev && b.time - prev.time !== interval * 60) flush();
    if (![b.high, b.low, b.close].every(Number.isFinite) || b.low > b.close || b.high < b.close) {
      flush();
      rows.push({time:b.time, ...ratingSummary(Array(26).fill(null))});
    } else segment.push(b);
  }
  flush();
  return rows;
}

export function computeTechnical(bars, interval, n, lookback, ratings = false) {
  if (bars.length > 10000) throw Error("History budget exceeded");
  const last = bars.at(-1);
  if (!last) return { status: "Missing interval", count: 0 };
  const values = Object.fromEntries(
    ["EMA", "RSI", "ATR", "Relative volume"].map((kind) => [
      kind,
      study(kind, bars, n).at(-1) ?? null,
    ]),
  );
  const volume = volumeProfile(bars, interval, lookback);
  if (ratings) {
    const {All, MAs, Oscillators} = technicalRatings(bars, interval).at(-1);
    Object.assign(values, {All, MAs, Oscillators});
  }
  return {
    ...values,
    session: volume?.ratio,
    volume,
    time: last.time,
    count: bars.length,
    status:
      bars.length <= n
        ? "Warming up"
        : Object.values(values).some((v) => v == null)
          ? "Partial"
          : "OK",
  };
}
// Preserve quote units. A derivative contract count is not a spot base volume.
const spotBaseVolume = new Set([
  "Coinbase", "Kraken", "Bitstamp", "Upbit", "KuCoin", "Gate.io", "Bitget",
  "Binance", "Binance.US", "OKX", "Bybit",
]);
function breadthUnit(market) {
  const [venue, pair] = market.split("/");
  const suffix = pair?.match(/^.+-([A-Z0-9.]+)$/)?.[1];
  return spotBaseVolume.has(venue) && suffix ? suffix : "Other";
}

// Aggregate as each request finishes. No additional downloads or full-market tape.
function breadthPlan(universe, frames) {
  const groups = new Map();
  for (const market of universe) {
    const unit = breadthUnit(market);
    for (const interval of frames) {
      const key = interval + "/" + unit;
      if (!groups.has(key)) groups.set(key, {interval, unit, total:0, times:new Map()});
      groups.get(key).total++;
    }
  }
  return groups;
}
function addBreadth(groups, market, interval, bars, cutoff) {
  const unit = breadthUnit(market), group = groups.get(interval + "/" + unit);
  const step = interval * 60, end = Math.floor(cutoff/1000/step)*step;
  const seen = new Set(), duplicates = new Set();
  for (const {time} of bars) {
    if (seen.has(time)) duplicates.add(time);
    seen.add(time);
  }
  for (let i=1; i<bars.length; i++) {
    const b = bars[i], p = bars[i-1], time = b.time;
    if (!Number.isSafeInteger(time) || time % step !== 0 || time < end-300*step || time >= end ||
        time-p.time !== step || duplicates.has(time) || duplicates.has(p.time) ||
        p.partial || b.partial || p.holiday || b.holiday || p.shortSession || b.shortSession ||
        (b.closeTime ?? (time+step)*1000) !== (time+step)*1000 ||
        (p.closeTime ?? time*1000) !== time*1000 ||
        ![p.close,b.close].every(v => Number.isFinite(v) && v>0)) continue;
    let row = group.times.get(time);
    if (!row) {
      row = {time, advances:0, declines:0, flat:0, upVolume:0, downVolume:0, missingVolume:0};
      group.times.set(time, row);
    }
    if (b.close === p.close) { row.flat++; continue; }
    const up = b.close > p.close;
    row[up ? "advances" : "declines"]++;
    const amount = b.volume*b.close;
    if (unit === "Other" || !Number.isFinite(b.volume) || b.volume < 0 || !Number.isFinite(amount))
      row.missingVolume++;
    else row[up ? "upVolume" : "downVolume"] += amount;
  }
}

export function breadthHistory(group, requireAll = true) {
  const {interval, unit, total, times} = group;
  let line = 0, cvi = 0, last;
  return [...times.values()].sort((a,b) => a.time-b.time).map(row => {
    const {time, advances, declines, flat, upVolume, downVolume, missingVolume} = row;
    const count = advances + declines + flat;
    const included = count > 0 && (!requireAll || total === count);
    const volume = included && !missingVolume && unit !== "Other" && Number.isFinite(upVolume-downVolume);
    const gap = last != null && time-last !== interval*60;
    if (gap) line = cvi = 0;
    line = included ? line + advances-declines : 0;
    cvi = volume ? cvi + upVolume-downVolume : 0;
    last = time;
    return {...row, count, total, gap, line:included ? line : null,
      ratio:included && declines ? advances/declines : null,
      cvi:volume ? cvi : null, net:volume ? upVolume-downVolume : null};
  });
}

export function technicalJob({
  markets,
  intervals,
  length = 14,
  revision,
  cutoff = Date.now(),
  forming = false,
  ratings = false,
  breadth = false,
  lookback = 20,
}) {
  if (
    !Number.isInteger(length) ||
    length <= 0 ||
    length > 500 ||
    !Number.isInteger(lookback) ||
    lookback < 1 ||
    lookback > 120 ||
    !intervals.length ||
    intervals.length > 4 ||
    intervals.some((i) => !Number.isInteger(i) || i < 1) ||
    !markets.length
  )
    throw Error(
      "Choose markets, 1–4 intervals, length 1–500 and 1–120 baseline days",
    );
  const universe = Object.freeze([...new Set(markets)]),
    frames = Object.freeze([...new Set(intervals)]);
  const plan = Object.freeze({
    universe,
    frames,
    length,
    revision,
    cutoff,
    forming,
    ratings,
    breadth,
    lookback,
  });
  const work = universe.flatMap((market, i) =>
    frames.map((interval) => ({
      market,
      venue: market.split("/")[0],
      interval,
      correlate: i < 12,
    })),
  );
  return { plan, work, rows: new Map(), series: new Map(), cache: new Map(),
    breadth:breadth ? breadthPlan(universe, frames) : null };
}
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Low-priority requests reuse the chart server's native history cache. Jobs never own source switches.
export async function runTechnical(
  job,
  {
    load,
    enabled = () => true,
    signal,
    progress = () => {},
    timeout = 10000,
    pacing = 120,
  },
) {
  if (job.running) throw Error("Scan is already running");
  job.running = true;
  const { plan, rows, series, cache } = job;
  const queues = new Map();
  for (const w of job.work) {
    if (rows.has(w.market + "/" + w.interval)) continue;
    if (!queues.has(w.venue)) queues.set(w.venue, []);
    queues.get(w.venue).push(w);
  }
  const slots = new Map(),
    next = new Map();
  function take() {
    for (const [venue, queue] of queues) {
      if ((slots.get(venue) ?? 0) >= 2 || Date.now() < (next.get(venue) ?? 0))
        continue;
      slots.set(venue, (slots.get(venue) ?? 0) + 1);
      const w = queue.pop();
      if (!queue.length) queues.delete(venue);
      next.set(venue, Date.now() + pacing);
      return w;
    }
  }
  for (const queue of queues.values()) queue.reverse();
  async function worker() {
    while (queues.size && !signal.aborted) {
      const w = take();
      if (!w) {
        await delay(30);
        continue;
      }
      const { market, venue, interval } = w,
        id = market + "/" + interval;
      let result, timer, abort;
      const child = new AbortController();
      try {
        if (!enabled(venue)) throw Error("Disabled");
        const deadline = new Promise((_, reject) => {
          timer = setTimeout(() => {
            reject(Error("Timeout"));
            child.abort();
          }, timeout);
          abort = () => {
            reject(Error("Cancelled"));
            child.abort();
          };
          signal.addEventListener("abort", abort, { once: true });
        });
        const raw = await Promise.race([load(w, child.signal), deadline]);
        if (signal.aborted) return;
        if (!enabled(venue)) throw Error("Disabled");
        const bars = observations(raw, interval, plan.cutoff, plan.forming);
        const last = bars.at(-1),
          end = last?.closeTime ?? (last?.time + interval * 60) * 1000;
        const digest = JSON.stringify([
          plan.revision,
          id,
          plan.length,
          plan.lookback,
          plan.ratings,
          last?.time,
          last?.revision,
        ]);
        const samples = plan.forming
          ? null
          : JSON.stringify(
              bars.map((b) => [
                b.time,
                b.high,
                b.low,
                b.close,
                b.volume,
                b.shortSession,
                b.holiday,
              ]),
            );
        const previous = !plan.forming && cache.get(digest);
        if (previous && previous.samples === samples) result = previous.result;
        else {
          result = computeTechnical(bars, interval, plan.length, plan.lookback, plan.ratings);
          if (!plan.forming && last) cache.set(digest, { result, samples });
        }
        if (end > plan.cutoff) result = { ...result, status: "Forming" };
        else if (last && plan.cutoff - end >= interval * 60000)
          result = { ...result, status: "Stale" };
        if (w.correlate) series.set(market + "/" + interval, returns(bars, interval));
        if (job.breadth && !signal.aborted)
          addBreadth(job.breadth, market, interval, bars, plan.cutoff);
      } catch (e) {
        const message = String(e.message);
        const status =
          e.status === 429 || /429|thrott|rate limit/i.test(message)
            ? "Throttled"
            : /timeout|timed out/i.test(message)
              ? "Timeout"
              : /disabled|is off/i.test(message)
                ? "Disabled"
                : /interval|unsupported|no candles/i.test(message)
                  ? "Missing interval"
                  : "Unavailable";
        result = { status, message };
        if (status === "Throttled")
          next.set(
            venue,
            Date.now() + Math.max(2 * pacing, Number(e.retryAfterMs) || 0),
          );
      } finally {
        clearTimeout(timer);
        if (abort) signal.removeEventListener("abort", abort);
        slots.set(venue, slots.get(venue) - 1);
      }
      if (signal.aborted) return;
      rows.set(id, { ...result, key: id, market, interval });
      progress(rows.size, job.work.length);
    }
  }
  try {
    await Promise.all([worker(), worker(), worker()]);
  } finally {
    job.running = false;
  }
  return job;
}
