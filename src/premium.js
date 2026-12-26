export function formatQuoteAmount(value, locale) {
  const options = value > 0 && value < 0.01 ? {maximumSignificantDigits:4} : {maximumFractionDigits:2};
  return value.toLocaleString(locale, options);
}

export function displayPremium(value) {
  if (value > 0 && value < 0.01) return Number(value.toPrecision(3)).toString();
  return value.toFixed(2);
}

export function observedThreshold(premium) {
  // Strip ratio arithmetic noise near common thresholds while preserving small observed spreads.
  const rounded = Number(premium.toFixed(3));
  const tolerance = Number.EPSILON * Math.max(100, 100 + premium);
  return rounded > 0 && Math.abs(premium - rounded) <= tolerance ? rounded : premium;
}
