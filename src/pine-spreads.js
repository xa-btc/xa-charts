import {closeTime, period} from "./pine-data.js";

// Exchange-qualified legs keep subtraction distinguishable from BTC-USD.
export function spreadLegs(symbol) {
  const parts = symbol.split(/\s*([*/+-])\s*(?=[A-Z0-9_]+:)/i);
  if (parts.length < 3 || parts.length > 15) return null;
  const legs = parts.filter((_, i) => i % 2 === 0);
  const operators = parts.filter((_, i) => i % 2 === 1);
  if (legs.some(leg => !/^[A-Z0-9_]+:[A-Z0-9_.!-]+$/i.test(leg))) return null;
  return {legs, operators};
}

function termProduct(a, b, divide) {
  if (divide && b.low <= 0 && b.high >= 0) return null;
  const combine = divide ? (x,y) => x / y : (x,y) => x * y;
  const extremes = [combine(a.low,b.low), combine(a.low,b.high), combine(a.high,b.low), combine(a.high,b.high)];
  return {open:combine(a.open,b.open), close:combine(a.close,b.close), low:Math.min(...extremes), high:Math.max(...extremes)};
}

export function spreadSeries(symbol, {operators}, inputs, timeframe) {
  const tf = period(timeframe);
  const end = bar => bar.closeTime ?? closeTime(bar.time, tf);
  const others = inputs.slice(1).map(input => new Map(input.bars.map(bar => [bar.time, bar])));
  const bars = [];
  for (const first of inputs[0].bars) {
    const aligned = others.map(series => series.get(first.time));
    if (aligned.some(b => !b || end(b) !== end(first))) continue;
    let term = first, sign = 1, open = 0, high = 0, low = 0, close = 0;
    for (let i = 0; i <= operators.length; i++) {
      const operator = operators[i];
      if (operator === "*" || operator === "/") {
        term = termProduct(term, aligned[i], operator === "/");
        if (!term) break;
        continue;
      }
      open += sign * term.open;
      close += sign * term.close;
      high += sign * (sign > 0 ? term.high : term.low);
      low += sign * (sign > 0 ? term.low : term.high);
      if (operator) {
        sign = operator === "-" ? -1 : 1;
        term = aligned[i];
      }
    }
    if (term && [open, high, low, close].every(Number.isFinite))
      bars.push({...first, open, high, low, close, volume: 0});
  }
  return {market: {venue: "SPREAD", pair: symbol, tickerid: symbol, type: "spread",
    interval: inputs[0].market.interval, timezone: inputs[0].market.timezone}, bars};
}
