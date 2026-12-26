import { isDeepStrictEqual } from "node:util";
import { clone, requireThat as check, positive, unique } from "./core.mjs";

const amount = (x) => typeof x === "bigint" && x > 0n;
// P01
export function append(account, event) {
  check(event.account === account.id && event.id, "account mismatch");
  if (account.ids.has(event.id)) {
    check(
      isDeepStrictEqual(
        account.events.find((e) => e.id === event.id),
        event,
      ),
      "event key conflict",
    );
    return account;
  }
  const next = clone(account);
  if (event.kind === "fill") fill(next, event);
  else balance(next, event);
  check(next.cash >= reserved(next), "insufficient cash");
  next.ids.add(event.id);
  next.events.push(clone(event));
  return next;
}
export function restore(id, events) {
  return events.reduce(append, account(id));
}
// P02
export const reserved = (a) =>
  [...a.holds.values()].reduce((s, v) => s + v, 0n);
function balance(a, e) {
  if (e.kind === "cancel") {
    a.holds.delete(e.order);
    return;
  }
  check(amount(e.amount), "amount");
  if (e.kind === "deposit") a.cash += e.amount;
  else if (e.kind === "withdraw") a.cash -= e.amount;
  else if (e.kind === "reserve" && e.order && !a.holds.has(e.order))
    a.holds.set(e.order, e.amount);
  else throw Error("invalid balance operation");
}
// P03
function fill(a, e) {
  const { market, price, qty, side, fee = 0n } = e;
  check(
    market &&
      amount(price) &&
      amount(qty) &&
      typeof fee === "bigint" &&
      fee >= 0n,
    "invalid fill",
  );
  if (e.order) a.holds.delete(e.order);
  const p = a.positions.get(market) ?? { qty: 0n, cost: 0n };
  const gross = price * qty;
  if (side === "buy") {
    p.qty += qty;
    p.cost += gross + fee;
    a.cash -= gross + fee;
  } else {
    check(side === "sell" && p.qty >= qty, "short sale");
    const basis = (p.cost * qty) / p.qty;
    p.cost -= basis;
    p.qty -= qty;
    a.cash += gross - fee;
    a.realized += gross - fee - basis;
  }
  if (p.qty) a.positions.set(market, p);
  else a.positions.delete(market);
}
// P04
export function portfolio(a, marks) {
  let equity = a.cash,
    unrealized = 0n;
  const missing = [];
  for (const [market, p] of a.positions) {
    const price = marks.get(market);
    if (!amount(price)) {
      missing.push(market);
      continue;
    }
    equity += price * p.qty;
    unrealized += price * p.qty - p.cost;
  }
  return {
    free: a.cash - reserved(a),
    realized: a.realized,
    missing,
    equity: missing.length ? null : equity,
    unrealized: missing.length ? null : unrealized,
  };
}
// P05
export function account(id) {
  check(typeof id === "string" && id.length, "account id");
  return {
    id,
    ids: new Set(),
    events: [],
    cash: 0n,
    holds: new Map(),
    positions: new Map(),
    realized: 0n,
  };
}
// P06
export function execution(price, qty, side, feeBps, slippageBps) {
  check(
    amount(price) &&
      amount(qty) &&
      ["buy", "sell"].includes(side) &&
      [feeBps, slippageBps].every(
        (v) => typeof v === "bigint" && v >= 0n && v < 10000n,
      ),
    "execution",
  );
  const round = (x) => (x + 9999n) / 10000n;
  const adjusted =
    price + (side === "buy" ? 1n : -1n) * round(price * slippageBps);
  check(amount(adjusted), "price rounds to zero");
  return { price: adjusted, qty, side, fee: round(adjusted * qty * feeBps) };
}
// P07
export function journal(a, notes, filter = () => true) {
  return JSON.stringify(
    clone(a.events)
      .filter(filter)
      .map((e) => ({ ...e, note: notes.get(e.id) ?? "" })),
    (_, v) => (typeof v === "bigint" ? String(v) : v),
  );
}
// P08
export function performance(samples) {
  let peak = 0,
    drawdown = 0,
    flows = 0;
  const curve = samples.map(({ equity, flow = 0 }, i) => {
    if (i) flows += flow;
    const value = equity - flows;
    peak = Math.max(peak, value);
    if (peak > 0) drawdown = Math.max(drawdown, (peak - value) / peak);
    return value;
  });
  return { curve, drawdown };
}
// P09
export function sizing(budget, entry, stop, target, cost = 0) {
  check(
    [budget, entry, stop, target].every(positive) &&
      Number.isFinite(cost) &&
      cost >= 0 &&
      (entry - stop) * (target - entry) > 0,
    "invalid risk",
  );
  const risk = Math.abs(entry - stop) + cost;
  return {
    qty: Math.floor(budget / risk),
    ratio: (Math.abs(target - entry) - cost) / risk,
  };
}
// P10
export function settle(state, trade) {
  check(amount(trade.price) && Number.isSafeInteger(trade.seq), "trade");
  if (trade.seq <= (state.cursor.get(trade.market) ?? -1)) return state;
  check(!trade.gap, "recover missing trades before execution");
  unique(state.orders, (o) => o.id);
  check(
    state.orders.every(
      (o) =>
        o.account === state.account.id &&
        o.id &&
        ["buy", "sell"].includes(o.side),
    ),
    "invalid order book",
  );
  const next = clone(state),
    cancelled = new Set();
  for (const o of next.orders) {
    if (o.market !== trade.market || cancelled.has(o.id)) continue;
    check(
      ["limit", "stop"].includes(o.type) &&
        amount(o.trigger) &&
        o.account === next.account.id,
      "order",
    );
    const rising = (o.type === "stop") === (o.side === "buy");
    if (rising ? trade.price < o.trigger : trade.price > o.trigger) continue;
    next.account = append(next.account, {
      ...o,
      id: "fill/" + o.id,
      kind: "fill",
      order: o.id,
      price: trade.price,
      seq: trade.seq,
    });
    cancelled.add(o.id);
    if (o.group)
      for (const sibling of next.orders) {
        if (
          sibling.group === o.group &&
          sibling.market === o.market &&
          sibling.account === o.account &&
          sibling.id !== o.id
        ) {
          cancelled.add(sibling.id);
          next.account = append(next.account, {
            id: "cancel/" + sibling.id,
            account: o.account,
            kind: "cancel",
            order: sibling.id,
          });
        }
      }
  }
  next.orders = next.orders.filter((o) => !cancelled.has(o.id));
  next.cursor.set(trade.market, trade.seq);
  return next;
}
// P11
export function dock(state, marks) {
  return clone({
    simulation: true,
    account: state.account.id,
    revision: state.account.events.length,
    summary: portfolio(state.account, marks),
    orders: state.orders,
    positions: [...state.account.positions],
    history: state.account.events.slice(-50).reverse(),
  });
}
