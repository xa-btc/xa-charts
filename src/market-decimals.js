import Decimal from "decimal.js";

// Up to four market inputs, each carrying at most 17 significant digits.
export const MarketDecimal = Decimal.clone({precision:72});

export function marketProduct(...factors) {
  if (!factors.every(Number.isFinite)) return NaN;
  return factors.reduce((product,factor) => product.times(factor), new MarketDecimal(1)).toNumber();
}
