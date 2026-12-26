import {
  requireThat as check,
  positive,
  finite,
  median,
  decimalUnits,
  percentChange,
} from "./core.mjs";
import { correlation } from "./screens.mjs";

export function matrixSettings({
  width = 1,
  fee = 0,
  transfer = 0,
  size = 1,
  fees = {},
} = {}) {
  check(
    positive(width) &&
      width >= 1e-12 &&
      width <= 1e9 &&
      positive(size) &&
      size <= 1e12 &&
      finite(transfer) &&
      transfer >= 0 &&
      transfer <= 1e9,
    "Check USD bin, order size and total transfer cost",
  );
  check(
    fees &&
      typeof fees === "object" &&
      !Array.isArray(fees) &&
      Object.keys(fees).length <= 32 &&
      [fee, ...Object.values(fees)].every(
        (n) => finite(n) && n >= 0 && n < 10000,
      ),
    "Check fees in basis points",
  );
  return { width, fee, fees, transfer, size };
}
const origin = (r) => r.economicSource ?? r.venue;
const value = (price, width, side) => {
  const {
    units: [p, w],
    precision,
  } = decimalUnits(price, width);
  return Number(
    String((side === "bid" ? p / w : (p + w - 1n) / w) * w) + "e-" + precision,
  );
};
export function eligibleBooks(input, asset, at, ttl = 12000) {
  const books = new Map(),
    issues = [];
  for (const row of [...input].sort((a, b) => a.time - b.time)) {
    const { venue, pair, kind, time, sequence, fx } = row;
    const key = origin(row);
    const reject = (message) => {
      issues.push({ venue, pair, message });
      if(books.get(key)?.pair===pair)books.delete(key);
    };
    if (!venue || kind !== "spot" || pair?.split("-")[0] !== asset) {
      issues.push({ venue, pair, message: "Incompatible market" });
      continue;
    }
    if (
      row.stale ||
      !Number.isSafeInteger(sequence) ||
      !finite(time) ||
      time > at ||
      at - time > ttl
    ) {
      reject("No fresh snapshot");
      continue;
    }
    if (
      !positive(fx?.rate) ||
      (!fx?.legs?.length&&pair.split("-").at(-1)!=="USD") ||
      !Array.isArray(fx.legs) ||
      fx.legs.some(
        (l) =>
          !finite(l.time) ||
          l.time > at ||
          at - l.time > (l.reference ? 432000000 : 20000),
      )
    ) {
      reject("No fresh USD conversion");
      continue;
    }
    const sides = {};
    for (const side of ["bid", "ask"]) {
      const levels = row[side] ?? [];
      if (
        !levels.length ||
        !levels.every(
          ([p, q]) => positive(p) && positive(q) && positive(p * fx.rate * q),
        )
      )
        break;
      sides[side] = levels
        .map(([p, q]) => [Number((p * fx.rate).toPrecision(15)), q])
        .sort(([a], [b]) => (side === "bid" ? b - a : a - b))
        .slice(0, 100);
    }
    if (!sides.bid || !sides.ask || sides.bid[0][0] >= sides.ask[0][0]) {
      reject("Missing or crossed venue book");
      continue;
    }
    books.set(key, {
      venue,
      pair,
      key,
      time,
      fx,
      sequence,
      coverage: row.coverage,
      generation: row.generation,
      ...sides,
    });
  }
  return { books: [...books.values()], issues };
}
function fill(levels, amount) {
  let left = amount,
    total = 0,
    used = 0;
  for (const [price, size] of levels) {
    const take = Math.min(size, left);
    total += take * price;
    left -= take;
    used++;
    if (left <= amount * 1e-12)
      return { average: total / amount, total, levels: used };
  }
  return null;
}
export function crossVenue(input, asset, at, options = {}) {
  const config = matrixSettings(options),
    { width, fee, fees, size, transfer } = config;
  const { books, issues } = eligibleBooks(input, asset, at);
  const sides = {};
  for (const side of ["bid", "ask"]) {
    const combined = new Map();
    for (const book of books)
      for (const [price, size] of book[side]) {
        const bin = value(price, width, side);
        if (!combined.has(bin))
          combined.set(bin, { price: bin, size: 0, parts: [] });
        const group = combined.get(bin);
        group.size += size;
        group.parts.push({
          venue: book.venue,
          price,
          size,
          sequence: book.sequence,
        });
      }
    sides[side] = [...combined.values()]
      .sort((a, b) => (side === "bid" ? b.price - a.price : a.price - b.price))
      .slice(0, 100);
  }
  const cells = [];
  for (const buy of books)
    for (const sell of books) {
      if (buy.key === sell.key || buy.venue === sell.venue) continue;
      const entry = fill(buy.ask, size),
        exit = fill(sell.bid, size);
      const issue =
        Math.abs(buy.time - sell.time) > 3000
          ? "Snapshots more than 3s apart"
          : !entry || !exit
            ? "Insufficient displayed size"
            : null;
      const rate = (b) =>
        (Object.hasOwn(fees, b.venue) ? fees[b.venue] : fee) / 10000;
      const debit = issue ? null : entry.total * (1 + rate(buy)),
        credit = issue ? null : exit.total * (1 - rate(sell));
      const net = issue ? null : credit - debit - transfer;
      cells.push({
        buy: buy.venue,
        sell: sell.venue,
        entry,
        exit,
        issue,
        net,
        percent: issue ? null : (100 * net) / debit,
      });
    }
  return { at, asset, books, issues, cells, config, ...sides };
}
export function divergence(rows, cells) {
  return rows.map((q) => {
    const peers = rows.filter(
      (p) => origin(q) !== origin(p) && q.venue !== p.venue,
    );
    const basis = peers.length >= 2 ? median(peers.map((p) => p.usd)) : null;
    const best = cells
      .filter((c) => c.buy === q.venue && finite(c.net))
      .sort((a, b) => b.net - a.net)[0];
    return {
      ...q,
      peers: peers.map((p) => p.venue),
      basis,
      percent: basis ? percentChange(q.usd, basis) : null,
      best: best ?? null,
    };
  });
}
// Each bin keeps the chronological extrema and discontinuities. Never interpolate a missing peer.
export function extrema(points, step) {
  const out = [],
    batch = [];
  function flush() {
    if (!batch.length) return;
    let lo = batch[0],
      hi = lo;
    for (const r of batch) {
      if (r.value < lo.value) lo = r;
      if (r.value > hi.value) hi = r;
    }
    out.push(
      ...[...new Set([batch[0], lo, hi, batch.at(-1)])].sort(
        (a, b) => a.time - b.time,
      ),
    );
    batch.length = 0;
  }
  for (const p of points) {
    if (!finite(p.value)) {
      flush();
      out.push(p);
      continue;
    }
    if (
      batch.length &&
      Math.floor(batch[0].time / step) !== Math.floor(p.time / step)
    )
      flush();
    batch.push(p);
  }
  flush();
  return out;
}
export function leadLag(left, right, step = 5000, limit = 5) {
  check(
    finite(step) &&
      step > 0 &&
      Number.isInteger(limit) &&
      limit > 0 &&
      limit <= 30,
    "Invalid lag window",
  );
  const missing = (reason, extra = {}) => ({ lag: null, reason, ...extra });
  const normalize = (rows) => {
    const prices = new Map(),
      returns = new Map();
    let skew = 0,
      prior;
    for (const r of rows) {
      const index = Math.floor(r.time / step);
      if (!finite(index) || !positive(r.usd) || !finite(r.arrived)) continue;
      const key = JSON.stringify([r.venue, r.pair, r.clock ?? null]);
      if (prior && prior !== key) {
        prices.clear();
        skew = 0;
      }
      prior = key;
      skew = Math.max(skew, Math.abs(r.arrived - r.time));
      prices.set(index, r.usd);
    }
    for (const [k, v] of prices)
      if (prices.has(k - 1)) returns.set(k, Math.log(v / prices.get(k - 1)));
    return { returns, skew };
  };
  const a = normalize(left),
    b = normalize(right),
    uncertainty = Math.max(a.skew, b.skew);
  if (uncertainty >= step / 2)
    return missing("Timing uncertainty", { uncertainty });
  const keys = [...a.returns.keys()].sort((a, b) => a - b);
  if (keys.length < 32 || b.returns.size < 32)
    return missing("Need 32 overlapping returns", { uncertainty });
  const cut = keys[Math.floor(keys.length * 0.65)];
  const score = (lag, hold) => {
    const x = new Map(),
      y = new Map();
    for (const t of keys)
      if (
        t >= cut === hold &&
        t + lag >= cut === hold &&
        b.returns.has(t + lag)
      ) {
        x.set(t, a.returns.get(t));
        y.set(t, b.returns.get(t + lag));
      }
    return {
      lag,
      n: x.size,
      score: x.size >= (hold ? 8 : 16) ? correlation(x, y) : null,
    };
  };
  const rank = (hold) =>
    Array.from({ length: 2 * limit + 1 }, (_, i) => score(i - limit, hold))
      .filter((r) => finite(r.score))
      .sort((a, b) => b.score - a.score);
  const [train, runner] = rank(false),
    [test] = rank(true);
  if (
    !train ||
    !test ||
    train.lag !== test.lag ||
    train.score < 0.65 ||
    test.score < 0.6 ||
    train.score - (runner?.score ?? 0) < 0.05
  )
    return missing("Sparse, flat or unstable", { uncertainty, train, test });
  return { lag: train.lag, ms: train.lag * step, train, test, uncertainty };
}
