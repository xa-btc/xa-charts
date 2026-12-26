import {
  finite,
  positive,
  median,
  percentChange,
  requireThat as check,
} from "./core.mjs";
const hour = 3600000;
export function validateRadar(rule) {
  check(
    ["print", "wall", "interest", "volume", "peg"].includes(rule.mode) &&
      typeof rule.title === "string" &&
      rule.title.trim() &&
      rule.title.length <= 80,
    "Choose a signal and label",
  );
  check(
    positive(rule.threshold) &&
      rule.threshold <= 1e13 &&
      finite(rule.floor) &&
      rule.floor >= 0 &&
      rule.floor <= 1e15,
    "Enter a positive threshold and a nonnegative floor",
  );
  check(
    [rule.seconds, rule.cooldown].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 86400,
    ),
    "Check duration and cooldown",
  );
  if (rule.mode === "print")
    check(
      rule.seconds <= 60 &&
        finite(rule.percentile) &&
        rule.percentile >= 0 &&
        rule.percentile <= 100,
      "Burst is 0–60 seconds. Percentile is 0–100.",
    );
  if (rule.mode === "wall")
    check(
      positive(rule.distance) &&
        rule.distance <= 100 &&
        positive(rule.width) &&
        rule.width <= 1e9,
      "Check distance and band size",
    );
  if (rule.mode === "peg")
    check(
      Number.isInteger(rule.peers) &&
        rule.peers >= 2 &&
        rule.peers <= 10 &&
        finite(rule.recovery) &&
        rule.recovery >= 0 &&
        rule.recovery < rule.threshold,
      "Use 2–10 independent peers and a recovery band inside the threshold",
    );
  if (rule.mode === "interest")
    check(
      Number.isInteger(rule.minutes) &&
        rule.minutes > 0 &&
        rule.minutes <= 240 &&
        positive(rule.change) &&
        finite(rule.rate) &&
        rule.rate >= 0,
      "Check lookback, interest change and normalized funding floor",
    );
  if (rule.mode === "volume")
    check(
      [60, 240, 1440].includes(rule.interval) &&
        Number.isSafeInteger(rule.days) &&
        rule.days >= 3 &&
        rule.days <= 30 &&
        ["base", "quote"].includes(rule.unit) &&
        ["multiple", "score"].includes(rule.metric) &&
        typeof rule.universe === "boolean",
      "Choose a closed UTC interval, 3–30 days, units and dispersion method",
    );
  check(["up", "down", "either"].includes(rule.direction), "Invalid direction");
  return rule;
}
export function largePrints(state, rows, rule, toUsd, now) {
  const seen = new Set(state.seen ?? []),
    pending = [],
    window = state.window ?? [],
    baseline = state.baseline ?? [],
    signals = [];
  let blocked = false;
  for (const p of [...rows].sort((a, b) => a.time - b.time)) {
    const id = String(p.id);
    if (
      (!p.id && p.id !== 0) ||
      seen.has(id) ||
      !Number.isSafeInteger(p.time) ||
      p.time > now ||
      p.time < (rule.created ?? 0) ||
      !positive(p.price) ||
      !positive(p.size)
    )
      continue;
    const fx = toUsd(p.time);
    if (!positive(fx?.rate)) {
      pending.push(id);
      blocked = true;
      if (rule.seconds) break;
      continue;
    }
    const usd = p.size * p.price * fx.rate;
    if (!positive(usd)) continue;
    seen.add(id);
    const cutoff =
      rule.percentile > 0
        ? baseline.length < 20
          ? Infinity
          : [...baseline].sort((a, b) => a - b)[
              Math.ceil((rule.percentile * baseline.length) / 100) - 1
            ]
        : 0;
    baseline.push(usd);
    if (baseline.length > 500) baseline.shift();
    const entry = {
      id,
      time: p.time,
      price: p.price,
      size: p.size,
      side: p.aggressor ?? "unknown",
      usd,
      fx,
    };
    const side =
      rule.direction === "up"
        ? "buy"
        : rule.direction === "down"
          ? "sell"
          : null;
    if (side && entry.side !== side) continue;
    if (!rule.seconds) window.length = 0;
    while (window.length && window[0].time < p.time - rule.seconds * 1000)
      window.shift();
    if (window.length && p.time < window.at(-1).time) continue;
    window.push(entry);
    if (window.length > 5000) window.shift();
    const total = window.reduce((sum, t) => sum + t.usd, 0);
    if (total >= rule.threshold && total >= cutoff) {
      signals.push({
        id,
        time: p.time,
        side: entry.side,
        total,
        trade: entry,
        count: window.length,
        first: window[0].id,
        cutoff,
      });
      window.length = 0;
    }
  }
  return {
    state: { seen: [...seen].slice(-6000), window, baseline },
    signals,
    pending,
    blocked,
  };
}
export function wallBands(state, book, rule, now) {
  if (
    !book ||
    book.partial ||
    !book.bid?.length ||
    !book.ask?.length ||
    !finite(book.time) ||
    now - book.time > 3000 ||
    now < book.time ||
    !Number.isSafeInteger(book.sequence) ||
    book.bid[0][0] >= book.ask[0][0]
  )
    return { state: {}, signals: [], unavailable: true };
  const mid = (book.bid[0][0] + book.ask[0][0]) / 2;
  const previous =
    state.generation === book.generation &&
    book.sequence >= state.sequence &&
    book.time >= state.time &&
    book.time - state.time <= 3000
      ? (state.active ?? {})
      : {};
  const active = {},
    signals = [];
  for (const side of ["bid", "ask"]) {
    if (
      rule.direction !== "either" &&
      (rule.direction === "up") !== (side === "bid")
    )
      continue;
    const levels = new Map();
    for (const [price, size] of book[side]) {
      const bin =
        (side === "bid"
          ? Math.floor(price / rule.width + 1e-10)
          : Math.ceil(price / rule.width - 1e-10)) * rule.width;
      levels.set(bin, (levels.get(bin) ?? 0) + size * price);
    }
    const rows = [...levels];
    for (const [i, [price, total]] of rows.entries()) {
      const samples = rows
        .filter((_, j) => i !== j && Math.abs(i - j) <= 5)
        .map(([, total]) => total);
      const typical = median(samples);
      if (
        samples.length < 3 ||
        !positive(typical) ||
        total < rule.floor ||
        total < typical * rule.threshold ||
        (100 * Math.abs(price - mid)) / mid > rule.distance
      )
        continue;
      const key = side + "/" + price;
      const old = previous[key],
        first = old?.first ?? book.time;
      const ready = book.time - first >= rule.seconds * 1000;
      const item = {
        key,
        side,
        price,
        total,
        ratio: total / typical,
        first,
        ready,
        time: book.time,
      };
      active[key] = item;
      if (ready && !old?.ready)
        signals.push({ ...item, id: key + "/" + first, kind: "sustained" });
    }
  }
  for (const [key, old] of Object.entries(previous))
    if (old.ready && !active[key])
      signals.push({
        ...old,
        time: book.time,
        id: key + "/" + old.first + "/gone",
        kind: "removed",
      });
  return {
    state: {
      active,
      generation: book.generation,
      sequence: book.sequence,
      time: book.time,
    },
    signals,
  };
}
export function contractChange(previous, current, rule, cutoff) {
  const complete = (r) =>
    r &&
    ["indicative", "paid"].includes(r.kind) &&
    positive(r.hours) &&
    finite(r.dailyRate) &&
    positive(r.oi) &&
    positive(r.mark) &&
    finite(r.usd) &&
    r.usd >= rule.floor &&
    r.available <= cutoff &&
    r.observed <= cutoff &&
    [r.markTime, r.oiTime].every(
      (t) => finite(t) && t <= r.observed && r.observed - t <= 60000,
    );
  if (
    !complete(previous) ||
    !complete(current) ||
    cutoff - current.observed > 120000 ||
    current.observed <= previous.observed ||
    current.kind !== previous.kind ||
    JSON.stringify(current.spec) !== JSON.stringify(previous.spec)
  )
    return null;
  const price = percentChange(current.mark, previous.mark),
    oi = percentChange(current.oi, previous.oi);
  const hit =
    Math.abs(price) >= rule.threshold &&
    Math.abs(oi) >= rule.change &&
    price * oi < 0 &&
    Math.abs(current.dailyRate * 100) >= rule.rate &&
    (rule.direction === "either" || price > 0 === (rule.direction === "up"));
  return {
    time: current.observed,
    id: current.observed,
    price,
    oi,
    source: current.kind,
    daily: current.dailyRate * 100,
    hours: current.hours,
    hit,
  };
}
export function unusualVolume(bars, rule, now) {
  const duration = rule.interval * 60000,
    closed = new Map();
  for (const b of bars) {
    const start = b.time * 1000;
    if (
      !Number.isSafeInteger(start) ||
      start % duration ||
      start + duration > now ||
      b.partial ||
      b.final === false ||
      b.available > now ||
      b.availableAt > now ||
      !finite(b.volume) ||
      b.volume < 0
    )
      continue;
    const units = rule.unit === "quote" ? b.quoteVolume : b.volume;
    if (finite(units) && units >= 0) closed.set(start, units);
  }
  const end = Math.floor(now / duration) * duration,
    open = end - duration,
    current = closed.get(open);
  if (!finite(current)) return null;
  const samples = [];
  for (let i = 1; i <= rule.days; i++) {
    const prior = closed.get(open - i * 24 * hour);
    if (!finite(prior)) return null;
    samples.push(prior);
  }
  const base = median(samples);
  if (!positive(base)) return null;
  const mad = median(samples.map((v) => Math.abs(v - base)));
  const multiple = current / base,
    score = mad > 0 ? (0.67448975 * (current - base)) / mad : null;
  const value = rule.metric === "score" ? score : multiple;
  return {
    time: end,
    id: end,
    unit: rule.unit,
    base,
    current,
    multiple,
    score,
    count: samples.length,
    hit: current >= rule.floor && finite(value) && value >= rule.threshold,
  };
}
export function pegStatus(state, coin, rows, rule, now) {
  const independent = new Map();
  for (const q of rows) {
    if (
      q.pair !== coin + "-USD" ||
      q.synthetic ||
      q.derived ||
      !q.venue ||
      !positive(q.price) ||
      !finite(q.time) ||
      q.time > now ||
      now - q.time > 20000
    )
      continue;
    const source = q.economicSource ?? q.venue;
    if (!independent.has(source) || independent.get(source).time < q.time)
      independent.set(source, q);
  }
  const peers = [...independent.values()];
  if (peers.length < rule.peers)
    return {
      state: { active: state.active ?? null },
      signals: [],
      reason: "Missing direct USD quorum",
      peers,
    };
  const price = median(peers.map((q) => q.price)),
    change = percentChange(price, 1);
  const direction =
    change >= rule.threshold ? "up" : change <= -rule.threshold ? "down" : null;
  const side = state.active
    ? Math.abs(change) <= rule.recovery
      ? "recovered"
      : null
    : direction && (rule.direction === "either" || direction === rule.direction)
      ? direction
      : null;
  const since = side && state.candidate === side ? state.since : now;
  const trigger = side && now - since >= rule.seconds * 1000;
  const active = trigger
    ? side === "recovered"
      ? null
      : side
    : (state.active ?? null);
  return {
    state: { active, candidate: trigger ? null : side, since },
    signals: trigger
      ? [{ time: now, id: since + "/" + side, side, change, price, peers }]
      : [],
    peers,
    price,
    change,
  };
}
