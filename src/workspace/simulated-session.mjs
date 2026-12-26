import { requireThat as check, positive } from "./core.mjs";

// Local, pure recomputation. Commands arrive after a confirmed close and cannot see that bar's range.
export function simulateSession(
  bars,
  settings = {},
  commands = [],
  program = null,
) {
  const {
    capital = 10000,
    feeBps = 0,
    slippageTicks = 0,
    tick = 0.01,
    pyramiding = 1,
    marginLong = 100,
    marginShort = 100,
    short = false,
    processClose = false,
  } = settings;
  check(
    positive(capital) &&
      positive(tick) &&
      Number.isInteger(slippageTicks) &&
      slippageTicks >= 0 &&
      slippageTicks <= 10000 &&
      Number.isFinite(feeBps) &&
      feeBps >= 0 &&
      feeBps <= 500 &&
      Number.isInteger(pyramiding) &&
      pyramiding > 0 &&
      pyramiding <= 100 &&
      [marginLong, marginShort].every((v) => v >= 1 && v <= 100),
    "Invalid simulation terms",
  );
  check(
    bars.length > 0 && bars.length <= 50000 && commands.length <= 500,
    "Use 1–50,000 closed bars and at most 500 manual commands",
  );
  const journal = [],
    fills = [],
    curve = [],
    open = [],
    pending = new Map(),
    byTime = new Map(),
    times = new Set();
  let cash = capital,
    fees = 0,
    realized = 0,
    peak = capital,
    drawdown = 0,
    wins = 0,
    exits = 0,
    gains = 0,
    loss = 0,
    bar,
    seq = 0;
  const position = () => open.reduce((s, p) => s + p.qty, 0);
  const equity = (price) => cash + price * position();
  const event = (kind, o, fields = {}) => {
    check(seq < 100000, "Journal limit reached. Narrow the history.");
    const e = { seq: ++seq, time: bar.time, kind, id: o.id, ...fields };
    journal.push(e);
    return e;
  };
  const cancel = (id, reason) => {
    if (pending.delete(id)) event("cancel", { id }, { reason });
  };
  for (const item of commands) {
    if (!byTime.has(item.time)) byTime.set(item.time, []);
    byTime.get(item.time).push(item);
  }
  function place(o) {
    if (o.kind === "cancel_all") {
      for (const id of pending.keys()) cancel(id, "manual");
      return;
    }
    if (o.kind === "cancel") {
      cancel(o.id, "manual");
      return;
    }
    check(
      ["entry", "close", "exit", "close_all"].includes(o.kind) &&
        typeof o.id === "string" &&
        o.id.length > 0,
      "Invalid simulated order",
    );
    check(o.kind !== "entry" || [1, -1].includes(o.side), "Choose buy or sell");
    for (const k of ["qty", "limit", "stop", "percent"])
      if (o[k] != null) check(positive(o[k]), "Invalid " + k + " for " + o.id);
    if (o.percent != null)
      check(o.percent <= 100, "Percentage must be between 0 and 100");
    check(pending.size < 200 || pending.has(o.id), "Too many open orders");
    const id = o.kind === "close" ? "close/" + o.id : o.id;
    event(pending.has(id) ? "amend" : "submit", o, { order: { ...o } });
    pending.set(id, {
      ...o,
      id,
      from: o.kind === "close" ? o.id : o.from,
      placed: bar.time,
    });
  }
  function eligible(o, side, atClose) {
    if (atClose)
      return o.limit == null && o.stop == null
        ? { price: bar.close, reason: "close" }
        : null;
    const buy = side === 1;
    const stop =
      o.stop != null && (buy ? bar.high >= o.stop : bar.low <= o.stop);
    const limit =
      o.limit != null && (buy ? bar.low <= o.limit : bar.high >= o.limit);
    if (!stop && !limit)
      return o.stop == null && o.limit == null
        ? { price: bar.open, reason: "open" }
        : null;
    const gapLimit = limit && (buy ? bar.open <= o.limit : bar.open >= o.limit);
    if (gapLimit) return { price: bar.open, reason: "limit gap", limit: true };
    if (stop)
      return {
        price: buy ? Math.max(o.stop, bar.open) : Math.min(o.stop, bar.open),
        reason: limit ? "stop before target" : "stop",
      };
    return { price: o.limit, reason: "limit", limit: true };
  }
  function fill(o, atClose = false, force = false) {
    const entry = o.kind === "entry",
      old = position(),
      linked = open.filter((p) => !o.from || p.id === o.from);
    if (!entry && !linked.length) {
      if (o.kind === "exit" && pending.has(o.from)) return;
      cancel(o.id, "no matching position");
      return;
    }
    const side = entry ? o.side : -Math.sign(old);
    if (entry && side === -1 && !short && old > 0) {
      if (o.qty > old) return rejectSell();
    }
    function rejectSell() {
      pending.delete(o.id);
      event("reject", o, { reason: "Insufficient available quantity" });
    }
    const match = eligible(o, side, atClose);
    if (!match) return;
    pending.delete(o.id);
    function reject(reason) {
      event("reject", o, { reason });
    }
    if (entry && side < 0 && !short && old <= 0)
      return reject("Short selling disabled");
    if (entry && old * side > 0 && open.length >= pyramiding)
      return reject("Pyramiding limit");
    const price = match.price + (match.limit ? 0 : side * slippageTicks * tick);
    if (!positive(price)) return reject("Slippage exceeds price");
    const available = linked.reduce((s, v) => s + Math.abs(v.qty), 0);
    const qty = entry
      ? (o.qty ??
        (o.percent != null ? (equity(price) * o.percent) / 100 / price : 1))
      : Math.min(available, o.qty ?? (available * (o.percent ?? 100)) / 100);
    if (!positive(qty)) return reject("No available size");
    const reduce = entry && side < 0 && !short;
    const close = entry && !reduce ? (old * side < 0 ? Math.abs(old) : 0) : qty;
    const total = entry && !reduce ? qty + close : qty,
      fee = (price * total * feeBps) / 10000;
    if (!Number.isFinite(price * total + fee))
      return reject("Order value too large");
    const after = old + side * total;
    if (
      entry &&
      equity(price) - fee + 1e-9 <
        (Math.abs(after * price) * (after < 0 ? marginShort : marginLong)) / 100
    )
      return reject("Insufficient capital");
    let remaining = close,
      pnl = 0;
    for (const p of linked) {
      if (remaining <= 0) break;
      const used = Math.min(remaining, Math.abs(p.qty)),
        sign = Math.sign(p.qty);
      pnl += used * ((price - p.price) * sign - p.fee - fee / total);
      p.qty -= sign * used;
      remaining -= used;
      if (Math.abs(p.qty) < 1e-14) open.splice(open.indexOf(p), 1);
    }
    if (entry && !reduce)
      open.push({ id: o.id, qty: side * qty, price, fee: fee / total });
    if (close) {
      realized += pnl;
      exits++;
      if (pnl > 0) {
        wins++;
        gains += pnl;
      } else loss -= pnl;
    }
    cash -= side * price * total + fee;
    fees += fee;
    fills.push(
      event("fill", o, {
        side: side === 1 ? "Buy" : "Sell",
        qty: total,
        price,
        fee,
        closed: close,
        pnl,
        cash,
        position: position(),
        reason: force ? "margin close-out" : match.reason,
      }),
    );
    for (const p of pending.values())
      if (
        p.kind === "exit" &&
        p.from &&
        !open.some((v) => v.id === p.from) &&
        !pending.has(p.from)
      )
        cancel(p.id, "linked position closed");
  }
  for (let i = 0; i < bars.length; i++) {
    bar = bars[i];
    check(
      Number.isFinite(bar.time) &&
        (!i || bars[i - 1].time < bar.time) &&
        !bar.partial &&
        bar.final !== false &&
        [bar.open, bar.high, bar.low, bar.close].every(positive) &&
        bar.low <= Math.min(bar.open, bar.close) &&
        bar.high >= Math.max(bar.open, bar.close),
      "Expected ordered confirmed OHLC data",
    );
    times.add(bar.time);
    for (const o of [...pending.values()]) if (pending.has(o.id)) fill(o);
    const held = position();
    if (
      held &&
      equity(bar.close) <
        (Math.abs(held * bar.close) * (held < 0 ? marginShort : marginLong)) /
          100 -
          1e-8
    ) {
      for (const id of pending.keys()) cancel(id, "margin");
      fill({ kind: "close_all", id: "margin" }, true, true);
    }
    for (const o of byTime.get(bar.time) ?? []) place(o);
    if (program) for (const o of program(i, position())) place(o);
    if (processClose)
      for (const o of [...pending.values()])
        if (pending.has(o.id) && o.placed === bar.time) fill(o, true);
    const value = equity(bar.close);
    peak = Math.max(peak, value);
    drawdown = Math.max(drawdown, 1 - value / peak);
    curve.push({ time: bar.time, value });
  }
  check(
    commands.every((c) => times.has(c.time)),
    "Replay order outside cursor history",
  );
  return {
    version: 1,
    settings: {
      capital,
      tick,
      feeBps,
      slippageTicks,
      pyramiding,
      marginLong,
      marginShort,
      short,
      processClose,
    },
    policy:
      "Confirmed bars. Market fills at " +
      (processClose ? "signal close" : "next open") +
      ". Gaps at open, then stop before target. Market and stop slippage in ticks. FIFO linked exits. Margin checked at close. No borrow or live orders.",
    fills,
    curve,
    journal,
    pending: [...pending.values()],
    open,
    capital,
    cash,
    fees,
    realized,
    qty: position(),
    equity: equity(bar.close),
    drawdown,
    exits,
    wins,
    profitFactor: loss ? gains / loss : null,
  };
}
export async function fingerprint(value) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify(value)),
  );
  return Array.from(new Uint8Array(buf), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
