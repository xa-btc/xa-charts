import { usdSnapshot, representatives, spotVenues } from "../usd-markets.js";
import {
  crossVenue,
  divergence,
  extrema,
  leadLag,
  matrixSettings,
} from "./venue-matrix.mjs";
import { flowMode } from "./capabilities.mjs";
import { requireThat as check } from "./core.mjs";

const step = 5000;
const fx = (snapshot, unit) => ({
  rate: snapshot.rates[unit],
  source: snapshot.sources[unit],
  legs: snapshot.paths[unit],
});
export function venueAnalysis({
  scanner,
  products,
  sourceRead,
  active,
  liveFlows,
  allowBooks = true,
  marketFlows,
  clock = Date.now,
}) {
  const { db } = scanner;
  db.exec(
    "CREATE TABLE IF NOT EXISTS venue_history(asset TEXT,bucket INTEGER,body TEXT NOT NULL,PRIMARY KEY(asset,bucket)) WITHOUT ROWID",
  );
  const save = db.prepare("INSERT OR IGNORE INTO venue_history VALUES(?,?,?)");
  const recent = db.prepare(
    "SELECT body FROM venue_history WHERE asset=? ORDER BY bucket DESC LIMIT 720",
  );
  const trim = db.prepare(
    "DELETE FROM venue_history WHERE bucket<? OR (asset,bucket) IN (SELECT asset,bucket FROM venue_history ORDER BY bucket DESC LIMIT -1 OFFSET 2880)",
  );
  function history(asset) {
    trim.run(clock() - 86400000);
    const data = recent
      .all(asset)
      .reverse()
      .map((r) => JSON.parse(r.body));
    const pairs = [
      ...new Set(data.flatMap((r) => r.prices.map((q) => q.venue))),
    ];
    const series = {},
      lags = [];
    const ticks = new Map();
    for (const venue of pairs) {
      const rows = [],
        points = [];
      let prior;
      for (const record of data) {
        const q = record.prices.find((p) => p.venue === venue);
        if (prior && record.bucket - prior > step)
          points.push({ time: prior + step, value: null });
        points.push({ time: record.bucket, value: q?.percent ?? null });
        if (q) rows.push(q);
        prior = record.bucket;
      }
      series[venue] = extrema(points, step * 10);
      ticks.set(venue, rows);
    }
    for (const [i, a] of pairs.entries())
      for (const b of pairs.slice(i + 1)) {
        lags.push({ a, b, ...leadLag(ticks.get(a), ticks.get(b), step) });
      }
    return {
      series,
      lags,
      count: data.length,
      step,
      first: data[0]?.bucket,
      last: data.at(-1)?.bucket,
    };
  }
  function quotes(asset, at) {
    const snapshot = usdSnapshot(scanner.markets, at, 20, scanner.fx, asset);
    const deviations=new Set();
    for(const raw of db.prepare("SELECT market,tracking FROM next_alerts WHERE json_extract(body,'$.type')='radar' AND json_extract(body,'$.mode')='peg' AND json_extract(body,'$.enabled')=1 AND tracking IS NOT NULL").all()){
      if(JSON.parse(raw.tracking).active)deviations.add(raw.market.split("/")[1].split("-")[0]);
    }
    const rows = representatives(
      (snapshot.groups.get(asset) ?? []).filter((q) => active(q.venue)),
    );
    return {
      snapshot,
      rows: rows.map((q) => ({
        ...q,
        arrived: scanner.markets.get(q.venue + "/" + q.pair)?.arrived ?? null,
        fx: {...fx(snapshot, q.unit),depeg:deviations.has(q.unit)},
      })),
    };
  }
  async function run(market, request) {
    const [venue, pair] = market.split("/"),
      asset = pair?.split("-")[0];
    check(
      venue &&
        /^[A-Z0-9.]{1,32}$/.test(asset ?? "") &&
        market === venue + "/" + pair,
      "Choose a supported spot market",
    );
    const action = request?.action ?? "history";
    if (action === "history") return history(asset);
    if (action === "record") {
      check(
        Number.isSafeInteger(request.bucket) && request.bucket >= 0,
        "Invalid observation time",
      );
      return JSON.parse(
        db
          .prepare("SELECT body FROM venue_history WHERE asset=? AND bucket=?")
          .get(asset, request.bucket)?.body ?? "null",
      );
    }
    check(action === "sample", "Unknown comparison request");
    const options = matrixSettings(request);
    const selected = request.venues ?? [];
    check(
      Array.isArray(selected) &&
        selected.length <= 6 &&
        selected.every((v) => spotVenues.has(v) && flowMode(v)),
      "Choose up to six spot books",
    );
    const plans = quotes(asset, clock()).rows.filter(
      (q) => allowBooks && selected.includes(q.venue),
    );
    const books = [],
      errors = [];
    await Promise.all(
      plans.map(async (row) => {
        const { venue, pair } = row;
        try {
          const product = products(venue)?.find(
            (p) => p.pair === pair && !p.reference,
          );
          check(product && active(venue), "Market or feed unavailable");
          const live = flowMode(venue) === "live";
          const view = await sourceRead(venue, () =>
            (live ? liveFlows : marketFlows)(
              venue,
              product,
              10,
              1,
              0,
              Infinity,
              { bookOnly: true },
            ),
          );
          if (
            !active(venue) ||
            !products(venue)?.some(
              (p) => p.pair === pair && p.id === product.id,
            )
          )
            return;
          check(
            view.bid?.length && view.ask?.length,
            view.issues?.[0] ?? "Awaiting depth",
          );
          books.push({
            ...row,
            kind: "spot",
            time: view.bookTime ?? view.time,
            sequence: view.depthSequence,
            bid: view.bid,
            ask: view.ask,
            coverage: view.depthType,
            generation: view.generation,
          });
        } catch (e) {
          errors.push({ venue, message: e.message });
        }
      }),
    );
    const at = clock(),
      { snapshot, rows } = quotes(asset, at);
    const usable = books.filter(
      (b) =>
        active(b.venue) &&
        rows.some((r) => r.venue === b.venue && r.pair === b.pair),
    );
    const result = crossVenue(
      usable.map((b) => ({ ...b, fx: fx(snapshot, b.unit) })),
      asset,
      at,
      options,
    );
    const prices = divergence(rows, result.cells);
    result.issues.push(...errors);
    for (const venue of selected)
      if (!plans.some((r) => r.venue === venue))
        result.issues.push({
          venue,
          message: "Missing fresh spot price or USD conversion",
        });
    const bucket = Math.floor(at / step) * step;
    if (request.record === true) {
      const record = {
        bucket,
        at,
        asset,
        prices,
        options,
        issues: result.issues,
        books: result.books.map(
          ({ venue, pair, time, sequence, coverage, fx }) => ({
            venue,
            pair,
            time,
            sequence,
            coverage,
            fx,
          }),
        ),
        cells: result.cells,
      };
      if (save.run(asset, bucket, JSON.stringify(record)).changes)
        trim.run(bucket - 86400000);
    }
    return { ...result, prices, bucket, history: history(asset) };
  }
  return { run, history };
}
