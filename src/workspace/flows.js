import { requireThat as check } from "./core.mjs";
import {depth} from "./markets.mjs";
import {bins,flowView} from "./flow-view.mjs";
import {snapshotEndpoints,snapshotBook,snapshotTrades,flowMode} from "./capabilities.mjs";
import { deviation, spread, premium } from "./xa.mjs";
import { usdSnapshot, representatives } from "../usd-markets.js";

export function comparison(scanner, venue, pair, now, fee, transfer) {
  const [asset] = pair.split("-");
  const { groups, rates, sources } = usdSnapshot(
    scanner.markets,
    now,
    20,
    scanner.fx,
    asset,
  );
  const quotes = (groups.get(asset) ?? []).map((q) => {
    const book = scanner.books.get(q.venue + "/" + q.pair),
      rate = rates[q.unit];
    const live = book && book.time <= now && now - book.time <= 20000;
    return {
      ...q,
      asset,
      fee: fee / 10000,
      ...(live
        ? { bid: book.bid * rate, ask: book.ask * rate, bookTime: book.time }
        : {}),
    };
  });
  const candidate = quotes.find((q) => q.venue === venue && q.pair === pair);
  const peers = representatives(quotes);
  return {
    rates,
    sources,
    candidate,
    deviation: candidate ? deviation(candidate, peers, now, 20000) : null,
    rows: peers.map((q) => ({
      ...q,
      premium: candidate ? premium(candidate, q, now, 20000) : null,
      sellThere: candidate ? spread(candidate, q, transfer, now, 20000) : null,
      buyThere: candidate ? spread(q, candidate, transfer, now, 20000) : null,
    })),
  };
}
export function flows(request) {
  const cache = new Map();
  async function cached(url) {
    let hit = cache.get(url);
    if (!hit || hit.until < Date.now()) {
      for (const [k, v] of cache) if (v.until < Date.now()) cache.delete(k);
      check(cache.size < 30, "Too many depth requests");
      hit = { until: Date.now() + 5000, task: request(url) };
      cache.set(url, hit);
    }
    return hit.task;
  }
  const load=async (venue, product, n, width, from=0, to=Infinity, options={}) => {
    check(
      product && /^[A-Za-z0-9.-]+$/.test(product.id) && (product.tick > 0||venue==="Upbit"),
      "Market metadata unavailable",
    );
    check(
      [n, width].every(
        (v) => Number.isSafeInteger(v) && v >= 1 && v <= 1000000,
      ),
      "Invalid bucket size",
    );
    const id = product.id,
      coinbase = venue === "Coinbase";
    check(
      flowMode(venue),
      "Trade-level data unavailable for this venue",
    );
    const base = coinbase
      ? "https://api.exchange.coinbase.com/products/" + id
      : venue === "Binance-Perp"
        ? "https://fapi.binance.com/fapi/v1"
        : venue === "Binance.US"
          ? "https://api.binance.us/api/v3"
          : "https://data-api.binance.vision/api/v3";
    const adapter=snapshotEndpoints(venue,id);
    const depthUrl=adapter?.[0]??base+(coinbase?"/book?level=2":"/depth?symbol="+id+"&limit=100");
    const [book, prints, policy] = await Promise.allSettled(adapter?
      [cached(adapter[0]).then(r=>snapshotBook(venue,id,r)),options.bookOnly?null:cached(adapter[1]),adapter[2]?cached(adapter[2]):null]:[
      cached(
        base +
          (coinbase ? "/book?level=2" : "/depth?symbol=" + id + "&limit=100"),
      ),
      options.bookOnly?null:cached(
        base +
          (coinbase
            ? "/trades?limit=300"
            : "/trades?symbol=" + id + "&limit=500"),
      ),
    ]);
    const issues=[];
    const tick=venue==="Upbit"?Number(policy?.value?.find?.(r=>r.market===id)?.tick_size):product.tick;
    const out={time:Date.now(),issues,tick,depthType:"Partial REST snapshot",market:id};
    if(!(tick>0)){
      issues.push("Price increment unavailable · exact grouping withheld");
      return out;
    }
    if (book.status === "fulfilled") try {
      const b = book.value,
        levels = [];
      for (const side of ["bid", "ask"])
        for (const [p, q] of b[side + "s"].slice(0, 100))
          levels.push([side, +p, +q]);
      const levelsNow = depth(null, {
        snapshot: true,
        seq: Number(b.sequence ?? b.lastUpdateId),
        levels,
      });
      if (levelsNow.stale) issues.push("Crossed depth snapshot");
      else
        for (const side of ["bid", "ask"])
          out[side]=bins(levelsNow[side],side,tick,width);
      out.depthSequence=levelsNow.seq;
      out.bookTime=(cache.get(depthUrl)?.until??0)-5000;
    } catch {issues.push("Invalid depth snapshot");}
    else issues.push("Depth unavailable");
    if(options.bookOnly)return out;
    if (prints.status === "fulfilled") try {
      const rows = adapter?snapshotTrades(venue,id,prints.value,tick):prints.value.map((t) => ({
        id: String(t.trade_id ?? t.id),
        seq: Number(t.trade_id ?? t.id),
        price: +t.price,
        ticks: Math.round(+t.price / product.tick),
        size: Number(t.size ?? t.qty),
        time: coinbase ? Date.parse(t.time) : +t.time,
        aggressor: coinbase
          ? ({ buy: "sell", sell: "buy" }[t.side] ?? "unknown")
          : typeof t.isBuyerMaker === "boolean"
            ? t.isBuyerMaker
              ? "sell"
              : "buy"
            : "unknown",
      }));
      Object.assign(out,flowView(rows,n,width,from,to,{...options,tick}));
    } catch {issues.push("Trades unavailable · invalid ID, time or size");}
    else issues.push("Trades unavailable");
    return out;
  };
  load.clear=venue=>{
    const host={Coinbase:"api.exchange.coinbase.com",Bitget:"api.bitget.com",KuCoin:"api.kucoin.com",Upbit:"api.upbit.com",
      Binance:"data-api.binance.vision","Binance.US":"api.binance.us","Binance-Perp":"fapi.binance.com"}[venue];
    for(const k of cache.keys())if(new URL(k).host===host)cache.delete(k);
  };
  return load;
}
