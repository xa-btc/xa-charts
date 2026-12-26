import { json } from "./markets.js";

// Fetch the public list in bulk. No watchlist or exchange selection leaves the app.
export function marketCaps(read = json, clock = Date.now) {
  let cached, expires = 0, pending;
  return async function load() {
    if (clock() < expires) return cached;
    if (pending) return pending;
    pending = read("https://api.coinpaprika.com/v1/tickers").then(rows => {
      const now = clock(), seen = new Set(), caps = new Map();
      for (const row of rows) {
        const symbol = row.symbol?.toUpperCase();
        if (!symbol || !/^[A-Z0-9.]{1,24}$/.test(symbol)) continue;
        // A symbol alone cannot disambiguate two tokens.
        if (seen.has(symbol)) {
          caps.delete(symbol);
          continue;
        }
        seen.add(symbol);
        const time = Date.parse(row.last_updated), usd = row.quotes?.USD?.market_cap;
        if (Number.isFinite(usd) && usd > 0 && time <= now && now - time < 86400000)
          caps.set(symbol, { usd, time });
      }
      if (!caps.size) throw Error("No recent USD market caps");
      cached = Object.fromEntries(caps);
      expires = now + 600000;
      return cached;
    }).finally(() => { pending = null; });
    return pending;
  };
}

export const loadMarketCaps = marketCaps();
