import Decimal from "decimal.js";
import {parseSequence} from "./trade-sequence.js";

const lookback = 3600;
const maxProducts = 8;
const supportedSeconds = new Set([1, 5, 10, 15, 30, 45]);

function trade(row) {
  const stamp = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.(\d{1,6}))?Z$/.exec(row?.time);
  const micros = stamp && Date.parse(stamp[1] + "Z") * 1000 + Number((stamp[2] || "").padEnd(6, "0"));
  if (!Number.isSafeInteger(micros) || micros < 0 || new Date(micros / 1000).toISOString().slice(0, 19) !== stamp[1])
    throw Error("Invalid Coinbase trade timestamp");
  if (![row.price, row.size].every(n => (typeof n === "string" || typeof n === "number") &&
      /^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(String(n)) && Number.isFinite(Number(n)) && Number(n) > 0))
    throw Error("Invalid Coinbase trade price or size");
  return {id:BigInt(parseSequence(row.trade_id)), micros, price:Number(row.price), size:new Decimal(row.size).toString()};
}
export {trade as parseCoinbaseTrade};

function checkedInsert(rows, value) {
  const prior = rows.get(value.id);
  if (prior && (prior.micros !== value.micros || prior.price !== value.price || prior.size !== value.size))
    throw Error("Conflicting Coinbase records for trade " + value.id);
  rows.set(value.id, value);
}

function candles(tape, seconds, end, cutoff) {
  const stop = Math.floor(Math.min(end, tape.through) / seconds) * seconds;
  const start = Math.max(end - 300 * seconds, tape.from, cutoff);
  const result = [];
  let bar, volume;
  for (const row of tape.rows) {
    const time = Math.floor(row.micros / (seconds * 1000000)) * seconds;
    if (time < start) continue;
    if (time >= stop) break;
    if (bar?.time !== time) {
      if (bar) bar.volume = volume.toNumber();
      bar = {time, open:row.price, high:row.price, low:row.price, close:row.price, volume:0};
      result.push(bar);
      volume = new Decimal(row.size);
    } else {
      bar.high = Math.max(bar.high, row.price);
      bar.low = Math.min(bar.low, row.price);
      bar.close = row.price;
      volume = volume.plus(row.size);
    }
  }
  if (bar) bar.volume = volume.toNumber();
  return result;
}

export function createCoinbaseSeconds({request = fetch, now = Date.now, pageSize = 1000, maxPages = 12,
  spacingMs = 200, timeoutMs = 8000} = {}) {
  const products = new Map();
  let nextRequest = 0, limitedUntil = 0;

  async function page(product, cursor, deadline) {
    if (now() < limitedUntil) throw Error("Coinbase trade history is rate limited");
    const wait = Math.max(0, nextRequest - now());
    nextRequest = now() + wait + spacingMs;
    if (wait) await new Promise(resolve => setTimeout(resolve, wait));
    deadline.throwIfAborted();
    if (now() < limitedUntil) throw Error("Coinbase trade history is rate limited");
    const url = new URL("https://api.exchange.coinbase.com/products/" + encodeURIComponent(product) + "/trades");
    url.searchParams.set("limit", pageSize);
    if (cursor !== undefined) url.searchParams.set("after", cursor);
    const requested = now();
    const response = await request(url, {signal:AbortSignal.any([deadline, AbortSignal.timeout(timeoutMs)])});
    if (!response.ok) {
      if (response.status === 429) {
        const retry = response.headers.get("retry-after");
        const delay = retry && /^\d+(\.\d+)?$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - now();
        limitedUntil = now() + Math.max(1000, Number.isFinite(delay) ? delay : 60000);
      }
      throw Error("Coinbase trade history HTTP " + response.status);
    }
    const rows = await response.json();
    if (!Array.isArray(rows) || rows.length > pageSize) throw Error("Invalid Coinbase trade page");
    // The latest public endpoint may be served from an exchange/CDN cache.
    const serverDate = Date.parse(response.headers.get("date"));
    const age = response.headers.get("age") ?? /(?:^|,)\s*max-age=(\d+)\b/i.exec(response.headers.get("cache-control") || "")?.[1];
    const through = age !== undefined && /^\d+$/.test(age) ?
      Math.floor(Math.min(requested, Number.isFinite(serverDate) ? serverDate : requested) / 1000) - Number(age) : 0;
    return {rows, next:response.headers.get("cb-after"), through};
  }

  async function load(product, previous) {
    const requested = now(), cutoff = Math.floor(requested / 1000) - lookback;
    const deadline = AbortSignal.timeout(15000);
    const trades = new Map();
    let cursor, through, from = cutoff, head, oldestSecond;
    for (let i = 0; i < maxPages; i++) {
      const part = await page(product, cursor, deadline);
      through ??= part.through;
      if (!i && !part.rows.length && previous?.head !== undefined)
        throw Error("Coinbase returned an empty latest page for an established trade history");
      if (!part.rows.length) {
        if (cursor !== undefined) from = Math.max(cutoff, oldestSecond + 1);
        break;
      }
      let oldest;
      for (const raw of part.rows) {
        const row = trade(raw);
        if (cursor !== undefined && row.id >= cursor && !trades.has(row.id))
          throw Error("Unexpected Coinbase trade beyond the pagination cursor");
        checkedInsert(trades, row);
        if (!oldest || oldest.id > row.id) oldest = row;
        if (head === undefined || head < row.id) head = row.id;
        if (!i) through = Math.max(through, Math.floor(row.micros / 1000000));
      }
      if (part.next === null || BigInt(parseSequence(part.next)) !== oldest.id ||
          (cursor !== undefined && oldest.id >= cursor)) throw Error("Coinbase trade history cursor did not advance");
      cursor = oldest.id;
      oldestSecond = Math.floor(oldest.micros / 1000000);
      if (previous?.head !== undefined && trades.has(previous.head)) {
        for (const row of previous.rows) checkedInsert(trades, row);
        from = Math.max(cutoff, previous.from);
        break;
      }
      if (previous?.head !== undefined && head < previous.head)
        return {...previous, requested}; // A stale head cannot extend verified coverage.
      if (oldest.id <= 1n || oldest.micros < cutoff * 1000000) break;
      // When the budget ends mid-bucket, omit the entire boundary bucket.
      if (i === maxPages - 1) from = Math.max(from, oldestSecond + 1);
    }
    const byId = [...trades.values()].sort((a,b) => a.id < b.id ? 1 : a.id > b.id ? -1 : 0);
    for (let i = 1; i < byId.length; i++) {
      if (byId[i - 1].id !== byId[i].id + 1n)
        throw Error("Gap in Coinbase trade IDs near trade " + byId[i].id);
    }
    const limit = maxPages * pageSize;
    if (byId.length > limit) {
      byId.length = limit;
      from = Math.max(from, Math.floor(byId.at(-1).micros / 1000000) + 1);
    }
    const rows = byId.filter(row => row.micros >= from * 1000000)
      .sort((a,b) => a.micros - b.micros || (a.id < b.id ? -1 : 1));
    return {rows, requested, from, through, head};
  }

  return async function coinbaseSecondBars(product, seconds, end) {
    if (typeof product !== "string" || !/^[a-z\d][a-z\d._-]*-[a-z\d][a-z\d._-]*$/i.test(product) || !supportedSeconds.has(seconds) ||
        !Number.isSafeInteger(end) || end < 0) throw Error("Invalid Coinbase second-bar request");
    const second = Math.floor(now() / 1000);
    end = Math.floor(Math.min(end, second) / seconds) * seconds;
    if (end <= second - lookback) return [];
    let entry = products.get(product);
    if (!entry) {
      if (products.size >= maxProducts) {
        const idle = [...products].find(([, item]) => !item.pending);
        if (!idle) throw Error("Coinbase trade history is busy");
        products.delete(idle[0]);
      }
      entry = {};
    }
    products.delete(product);
    products.set(product, entry);
    if (entry.tape && (end <= entry.tape.through || now() - entry.tape.requested < 1000))
      return candles(entry.tape, seconds, end, second - lookback);
    entry.pending ??= load(product, entry.tape).then(tape => entry.tape = tape)
      .finally(() => { entry.pending = undefined; });
    return candles(await entry.pending, seconds, end, second - lookback);
  };
}

import { sourceRequest } from "./source-controls.js";
export const coinbaseSecondBars = createCoinbaseSeconds({request:sourceRequest});
