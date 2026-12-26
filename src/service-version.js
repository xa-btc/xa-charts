import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";

// These modules stay loaded for the lifetime of the HTTP service. Browser
// assets and the isolated Pine runner are read again when requested.
const files = [
  "workspace/contract-source.js","workspace/contract-studies.mjs",
  "workspace/network-metrics.mjs","workspace/network-source.js","workspace/booker.mjs","workspace/volume-delta.mjs",
  "workspace-engine.js","workspace/venue-analysis.js","workspace/venue-matrix.mjs","workspace/market-watch.js","workspace/liquidation-map.js","workspace/market-signals.mjs","workspace/condition-engine.js","workspace/conditions.mjs","workspace/pref-sync.mjs","history-backup.js", "workspace/streams.js","workspace/flow-view.mjs","workspace/recording.js","workspace/contracts.js","workspace/capabilities.mjs", "workspace/rule-management.mjs","workspace/ledger.js","workspace/settlement.js","workspace/flows.js","workspace/core.mjs","workspace/markets.mjs","workspace/session-bars.mjs","workspace/drawings.mjs","workspace/studies.js","workspace/xa.mjs","workspace/indicators.mjs","workspace/native-studies.mjs","workspace/screens.mjs",
  "../package.json", "../config/app.json", "app-config.js", "server.js", "source-controls.js", "source-metrics.js", "data-sources.js", "service-version.js", "scanner.js", "usd-markets.js", "rate-history.js", "market-day.js", "market-caps.js", "feeds.js", "markets.js", "trade-sequence.js",
  "chart-candle-stream.js", "chart-candle-feeds.js", "watchlists.js",
  "reference-markets.js", "kraken-history.js", "coinbase-seconds.js", "bitget-perps.js", "webhook-bars.js", "premium.js", "market-decimals.js",
  "pine-data.js", "pine-spreads.js", "public/market-price.js", "pine-alerts.js", "pine-plot-alerts.js", "pine-audit-fingerprint.js", "../config/pine-audit-market.json", "rule-transfer.js",
  "library.js", "workspace/pine-repairs.mjs", "workspace/pine-fixtures.mjs", "publication-checks.js", "published-libraries.js", "../package-lock.json",
  "pine-tick-service.js", "pine-tick-scanner.js", "pine-tick-journal.js", "pine-tick-history.js", "pine-coinbase-recovery.js", "pine-worker-runtime.js",
  "pine-realtime-state.js", "pine-realtime-libraries.js", "pine-realtime-security.js", "pine-realtime-request-expression.js", "../node_modules/acorn/dist/acorn.mjs",
  "pine-realtime-drawings.js", "pine-realtime-tables.js", "pine-realtime-client.js", "pine-realtime-protocol.js", "pine-realtime.js", "pine-realtime-worker.js",
];
export async function serviceVersion() {
  const contents = await Promise.all(files.map(file => readFile(new URL(file, import.meta.url))));
  const hash = createHash("sha256");
  files.forEach((file,i) => hash.update(file).update("\0").update(contents[i]).update("\0"));
  return hash.digest("hex");
}
