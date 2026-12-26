import {setTimeout as delay} from "node:timers/promises";
import {parseCoinbaseTrade} from "./coinbase-seconds.js";
import {parseSequence} from "./trade-sequence.js";

const hosts = new WeakMap();
const maxPages = 12, pageSize = 1000, maxBytes = 1024 * 1024;

async function readPage(response) {
  let length = 0;
  const chunks = [];
  if (!response.body) throw Error("Empty Coinbase recovery response");
  for await (const chunk of response.body) {
    length += chunk.length;
    if (length > maxBytes) throw Error("Coinbase recovery response exceeds its byte limit");
    chunks.push(chunk);
  }
  const data = new TextDecoder("utf-8",{fatal:true}).decode(Buffer.concat(chunks,length));
  // Coinbase Exchange emits JSON numbers. Node's source-aware reviver can
  // preserve uint64 IDs even when a JSON number exceeds Number.MAX_SAFE_INTEGER.
  return JSON.parse(data, (key,value,context) =>
    key === "trade_id" && typeof value === "number" ? context.source : value);
}

async function getPage(product, cursor, limit, request, host, deadline) {
  const now = Date.now();
  if (host.cooldown > now) throw Error("Coinbase trade recovery is rate limited");
  const start = Math.max(now,host.nextRequest);
  host.nextRequest = start + 200;
  if (start > now) await delay(start-now,undefined,{signal:deadline});
  deadline.throwIfAborted();
  if (host.cooldown > Date.now()) throw Error("Coinbase trade recovery is rate limited");
  const url = new URL("https://api.exchange.coinbase.com/products/" + encodeURIComponent(product) + "/trades");
  url.searchParams.set("after",String(cursor));
  url.searchParams.set("limit",String(limit));
  const response = await request(url,{signal:AbortSignal.any([deadline,AbortSignal.timeout(8000)])});
  if (!response.ok) {
    if (response.status === 429) {
      const retry = response.headers.get("retry-after"), now = Date.now();
      const ms = retry && /^\d+(?:\.\d+)?$/.test(retry) ? Number(retry)*1000 : Date.parse(retry)-now;
      host.cooldown = Math.max(host.cooldown,now + Math.max(1000,Number.isFinite(ms) ? ms : 60000));
    }
    await response.body?.cancel();
    throw Error("Coinbase trade recovery HTTP " + response.status);
  }
  const rows = await readPage(response);
  if (!Array.isArray(rows) || !rows.length || rows.length > limit)
    throw Error("Missing or invalid historical Coinbase recovery page");
  return {rows,after:response.headers.get("cb-after")};
}

// Both boundary IDs must be verified by the caller on this product's native
// Coinbase match feed. Native order IDs and WebSocket message sequences are
// different identifiers. The REST 'after' cursor returns older TRADE IDs.
// A historical cursor can be queried directly even after long idle periods.
// Fail atomically if Coinbase no longer serves any part of the requested run.
export async function recoverCoinbaseTrades(product, afterId, beforeId, {request=fetch, signal} = {}) {
  if (typeof product !== "string" || product.length > 100 || !/^[A-Z0-9][A-Z0-9._-]*-[A-Z0-9][A-Z0-9._-]*$/i.test(product))
    throw Error("Invalid Coinbase recovery product");
  const lower = BigInt(parseSequence(afterId)), upper = BigInt(parseSequence(beforeId));
  if (lower < 1n || upper <= lower) throw Error("Expected two increasing known Coinbase trade IDs");
  const count = upper-lower-1n;
  if (count > BigInt(pageSize * maxPages)) throw Error("Coinbase trade gap exceeds the 12000-trade recovery limit");
  signal?.throwIfAborted();
  if (!count) return [];

  let host = hosts.get(request);
  if (!host) {
    host = {inFlight:0,nextRequest:0,cooldown:0};
    hosts.set(request,host);
  }
  if (host.inFlight >= 3) throw Error("Coinbase trade recovery is busy");
  host.inFlight++;
  try {
    const timeout = AbortSignal.timeout(15000), deadline = signal ? AbortSignal.any([signal,timeout]) : timeout;
    const result = [];
    let cursor = upper, latestMicros = Infinity;
    for (let page = 0; cursor > lower+1n && page < maxPages; page++) {
      const limit = Math.min(pageSize, Number(cursor-lower-1n));
      const {rows,after} = await getPage(product,cursor,limit,request,host,deadline);
      for (const raw of rows) {
        if (raw?.product_id !== undefined && raw.product_id !== product)
          throw Error("Coinbase trade recovery returned the wrong product");
        const trade = parseCoinbaseTrade(raw);
        if (trade.id !== cursor-1n) throw Error("Missing, duplicate or unordered Coinbase recovery trade ID before " + cursor);
        if (trade.micros > latestMicros) throw Error("Nonchronological Coinbase recovery trade timestamps");
        latestMicros = trade.micros;
        cursor = trade.id;
        result.push({id:String(trade.id),time:Math.floor(trade.micros/1000),price:trade.price,size:Number(trade.size)});
      }
      if (after === null || BigInt(parseSequence(after)) !== cursor) throw Error("Invalid Coinbase recovery pagination cursor");
    }
    if (cursor !== lower+1n) throw Error("Coinbase did not return the complete trade gap within the recovery page limit");
    deadline.throwIfAborted();
    return result.reverse();
  } finally { host.inFlight--; }
}
