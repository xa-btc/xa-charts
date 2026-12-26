import Decimal from "decimal.js";
import { requireThat as check, positive } from "./core.mjs";
export const D = Decimal.clone({
  precision: 42,
  rounding: Decimal.ROUND_HALF_UP,
});
export const dec = (x) => new D(x);
export const currency = (market) => market.split("-").at(-1);
export const units = ["USD", "KRW", "USDC", "USDT"];
export const fee = (value, bps) =>
  value.mul(bps).div(10000).toDecimalPlaces(12, D.ROUND_UP);
const sum = (values) => [...values].reduce((s, x) => s.plus(x), dec(0));
export function reserved(
  a,
  market = null,
  unit = "USD",
  side = "sell",
  reduce = false,
) {
  const groups = new Map();
  for (const o of a.orders) {
    const key = o.group || o.id;
    const value = market
      ? o.market === market && o.side === side && (!reduce || o.reduceOnly)
        ? o.qty
        : 0
      : currency(o.market) === unit
        ? o.hold
        : 0;
    groups.set(key, D.max(groups.get(key) ?? 0, value));
  }
  return sum(groups.values());
}
export function currencyRate(unit, at, conversion) {
  const result =
    unit === "USD"
      ? { rate: 1, kind: "native", legs: [] }
      : conversion?.(unit, at);
  return positive(result?.rate) ? { ...result, at, unit } : null;
}
export function normalize(a) {
  a.mode ??= "cash";
  a.wallets ??= { USD: a.cash };
  a.version = 2;
  return a;
}
export function hold(o, a) {
  const buy = o.side === "buy",
    sellShort = !buy && a.mode === "margin" && !o.reduceOnly;
  if (!buy && !sellShort) return "0";
  if (buy && o.reduceOnly && a.mode === "margin") return "0";
  const value = dec(o.limit ?? o.trigger)
    .mul(o.qty)
    .mul(dec(1).plus(dec(o.slippage).div(10000)));
  return (sellShort ? value.mul(a.initial).div(100) : value)
    .plus(fee(value, o.fee))
    .toString();
}
export function projection(a, quote, conversion, clock) {
  normalize(a);
  const now = clock(),
    rates = new Map();
  function rate(unit) {
    if (!rates.has(unit)) rates.set(unit, currencyRate(unit, now, conversion));
    return rates.get(unit);
  }
  let equity = dec(0),
    pnl = dec(0),
    collateral = dec(0),
    maintenance = dec(0),
    missing = false;
  const positions = Object.entries(a.positions).map(([market, p]) => {
    const q = quote(market),
      unit = currency(market),
      fx = rate(unit),
      qty = dec(p.qty);
    const value = q ? qty.mul(q.price) : null;
    const unrealized =
      value && fx ? value.mul(fx.rate).minus(p.basisUsd ?? p.basis) : null;
    if (value && fx) {
      equity = equity.plus(value.mul(fx.rate));
      pnl = pnl.plus(unrealized);
    } else missing = true;
    if (qty.lt(0)) {
      const cost = (value ?? dec(p.basis)).abs();
      collateral = collateral.plus(
        cost.mul(dec(1).plus(dec(a.initial).div(100))),
      );
      maintenance = maintenance.plus(cost.mul(a.maintenance).div(100));
    }
    const held = qty.lt(0)
      ? reserved(a, market, unit, "buy", true)
      : reserved(a, market);
    return {
      market,
      ...p,
      unit,
      fx,
      average: dec(p.basis).div(qty),
      price: q?.price ?? null,
      unrealized,
      free: D.max(0, qty.abs().minus(held)),
    };
  });
  const balances = Object.entries(a.wallets).map(([unit, cash]) => {
    const fx = rate(unit),
      held = reserved(a, null, unit).plus(unit === "USD" ? collateral : 0);
    if (fx) equity = equity.plus(dec(cash).mul(fx.rate));
    else if (!dec(cash).isZero()) missing = true;
    return { unit, cash, fx, reserved: held, free: dec(cash).minus(held) };
  });
  const primary = balances.find((r) => r.unit === "USD");
  return {
    ...a,
    balances,
    positions,
    collateral,
    maintenance,
    free: primary.free,
    reserved: primary.reserved,
    equity: missing ? null : equity,
    unrealized: missing ? null : pnl,
  };
}
export function applyExecution(
  a,
  o,
  q,
  book,
  clock,
  quote,
  conversion,
  forced = false,
) {
  const buy = o.side === "buy",
    unit = currency(o.market),
    fx = currencyRate(unit, clock(), conversion);
  check(fx, "No fresh settlement conversion");
  const fresh =
    book && book.time <= clock() + 1000 && clock() - book.time <= 15000;
  const raw = (fresh && (buy ? book.ask : book.bid)) || q.price;
  let price = dec(raw).mul(
    dec(1).plus(
      dec(o.slippage)
        .div(10000)
        .mul(buy ? 1 : -1),
    ),
  );
  if (o.tick)
    price = price
      .div(o.tick)
      .toDecimalPlaces(0, buy ? D.ROUND_CEIL : D.ROUND_FLOOR)
      .mul(o.tick);
  check(price.gt(0), "Invalid simulated fill");
  const limit =
    o.type === "limit" ? o.trigger : o.type === "stop-limit" ? o.limit : null;
  if (limit && (buy ? price.gt(limit) : price.lt(limit))) return null;
  const qty = dec(o.qty),
    value = price.mul(qty),
    commission = fee(value, o.fee),
    sign = buy ? 1 : -1;
  const current = a.positions[o.market] ?? { qty: "0", basis: "0" };
  const old = dec(current.qty),
    basis = dec(current.basis),
    after = old.plus(qty.mul(sign));
  const closing = old.mul(sign).lt(0) ? D.min(old.abs(), qty) : dec(0),
    opening = qty.minus(closing);
  check(!o.reduceOnly || closing.eq(qty), "Insufficient reducible position");
  check(
    a.mode === "margin" || after.gte(reserved(a, o.market)),
    "Insufficient free position",
  );
  if (!forced && a.mode === "margin" && !closing.isZero()) {
    const locked = reserved(a, o.market, unit, o.side, true);
    check(locked.lte(old.abs().minus(closing)), "Insufficient free position");
  }
  const available = dec(a.wallets[unit] ?? 0)
    .minus(value.mul(sign))
    .minus(commission);
  const releasing = a.mode === "margin" && old.lt(0) && buy && after.lte(0);
  check(
    forced || releasing || available.gte(reserved(a, null, unit)),
    "Insufficient free cash",
  );
  const matched = closing.isZero() ? dec(0) : basis.mul(closing).div(old.abs());
  const reportingBasis = dec(current.basisUsd ?? current.basis);
  const released = closing.isZero()
    ? dec(0)
    : reportingBasis.mul(closing).div(old.abs());
  const realized = closing.isZero()
    ? dec(0)
    : price
        .mul(closing)
        .mul(-sign)
        .minus(commission.mul(closing).div(qty))
        .mul(fx.rate)
        .minus(released);
  const basisUsd = reportingBasis
    .minus(released)
    .plus(
      price
        .mul(opening)
        .mul(sign)
        .plus(commission.mul(opening).div(qty))
        .mul(fx.rate),
    );
  const cost = basis
    .minus(matched)
    .plus(price.mul(opening).mul(sign))
    .plus(commission.mul(opening).div(qty));
  const copy = structuredClone(a);
  copy.wallets[unit] = available.toString();
  copy.cash = copy.wallets.USD;
  copy.realized = dec(copy.realized).plus(realized).toString();
  copy.fees = dec(copy.fees).plus(commission.mul(fx.rate)).toString();
  if (after.eq(0)) delete copy.positions[o.market];
  else
    copy.positions[o.market] = {
      qty: after.toString(),
      basis: cost.toString(),
      basisUsd: basisUsd.toString(),
      ...(after.lt(0)
        ? { borrowAt: old.lt(0) ? current.borrowAt : clock() }
        : {}),
    };
  if (!forced && a.mode === "margin" && !releasing) {
    const m = projection(copy, quote, conversion, clock);
    check(
      m.equity != null && m.free.gte(0),
      "Insufficient collateral or missing market price",
    );
  }
  Object.assign(a, copy);
  return {
    ...o,
    price: price.toString(),
    commission: commission.toString(),
    quoteTime: q.time,
    source: fresh && (buy ? book.ask : book.bid) ? "book" : "last",
    unit,
    fx,
    notionalUsd: value.mul(fx.rate).toDecimalPlaces(12),
    closed: closing.toString(),
    opened: opening.toString(),
    pnlUsd: realized.toString(),
  };
}
