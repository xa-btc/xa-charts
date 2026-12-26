import {
  largePrints,
  wallBands,
  contractChange,
  unusualVolume,
  pegStatus,
} from "./market-signals.mjs";
import { spotVenues } from "../usd-markets.js";
import { flowMode } from "./capabilities.mjs";
import { requireThat as check, positive } from "./core.mjs";

export function marketWatch({
  scanner,
  all,
  lookup,
  atomic,
  issues,
  products,
  active,
  sourceRead,
  conversion,
  liveFlows,
  bars,
  derivatives,
  feeds,
  clock = Date.now,
}) {
  const { db } = scanner,
    states = new Map(),
    jobs = new Map(),
    reports = new Map(),
    next = new Map();
  db.exec(
    "CREATE TABLE IF NOT EXISTS radar_fires(rule TEXT,revision INTEGER,market TEXT,at INTEGER,body TEXT,PRIMARY KEY(rule,revision,market)) WITHOUT ROWID",
  );
  const load = db.prepare(
    "SELECT at FROM radar_fires WHERE rule=? AND revision=? AND market=?",
  );
  const fired = db.prepare(
    "INSERT OR REPLACE INTO radar_fires VALUES(?,?,?,?,?)",
  );
  const current = (r) => lookup.get(r.id)?.rev === r.rev;
  const tracking = db.prepare(
    "UPDATE next_alerts SET tracking=? WHERE id=? AND rev=?",
  );
  const turns = new Map();
  let round = 0;
  function emit(r, market, signal) {
    const [venue, pair] = market.split("/"),
      rule = r.body;
    if (scanner.blockedPairs.has(pair) || !current(r)) return;
    const prior = load.get(r.id, r.rev, market)?.at;
    if (
      prior != null &&
      (signal.time <= prior ||
        (signal.time - prior < rule.cooldown * 1000 &&
          signal.side !== "recovered" &&
          signal.kind !== "removed"))
    )
      return;
    const label =
      rule.mode === "print"
        ? (signal.count > 1 ? "Burst" : "Trade") +
          " $" +
          signal.total.toFixed(2) +
          " · " +
          signal.side
        : rule.mode === "wall"
          ? signal.kind +
            " " +
            signal.side +
            " wall at " +
            signal.price +
            " · $" +
            signal.total.toFixed(2)
          : rule.mode === "volume"
            ? signal.multiple.toFixed(2) + "× " + signal.unit + " volume"
            : rule.mode === "interest"
              ? signal.price.toFixed(2) +
                "% price · " +
                signal.oi.toFixed(2) +
                "% OI · " +
                signal.daily.toFixed(4) +
                "% daily"
              : signal.side + " · " + signal.change.toFixed(3) + "% vs USD";
    atomic(() => {
      if (
        scanner.log(
          "Market signal",
          venue,
          pair,
          rule.title + " · " + label,
          "market/" + r.id + "/" + r.rev + "/" + market + "/" + signal.id,
          signal.time,
          [],
        )
      )
        fired.run(r.id, r.rev, market, signal.time, JSON.stringify(signal));
    });
  }
  function describe(r, values) {
    if (!current(r)) return;
    reports.set(r.id, {
      market: r.market,
      rev: r.rev,
      time: clock(),
      ...values,
    });
    if (values.reason) issues.set(r.id, values.reason);
    else issues.delete(r.id);
  }
  function direct(r, venue, pair, now, key) {
    const coin = pair.split("-")[0],
      quotes = [];
    for (const name of spotVenues)
      if (!feeds || active(name)) {
        const q = scanner.markets.get(name + "/" + coin + "-USD");
        if (q) quotes.push({ ...q, venue: name, pair: coin + "-USD" });
      }
    const prior = states.get(key) ?? {
      active: r.tracking ? JSON.parse(r.tracking)?.active : null,
    };
    const out = pegStatus(prior, coin, quotes, r.body, now);
    if (out.state.active !== prior.active) atomic(()=>{
      tracking.run(JSON.stringify({ active: out.state.active }), r.id, r.rev);
      for (const e of out.signals) emit(r, r.market, e);
    });
    states.set(key, out.state);
    describe(r, { ...out, coin });
  }
  function flow(r, venue, pair, product, now, key) {
    check(
      flowMode(venue) === "live" && product && !product.reference,
      "Needs a live depth and trade adapter",
    );
    const rule = r.body;
    if (rule.mode === "wall")
      check(
        venue === "Coinbase",
        "Continuous sequenced Coinbase L2 required for walls",
      );
    const view = sourceRead(venue, () =>
      liveFlows(
        venue,
        product,
        1,
        1,
        Math.max(rule.created, now - 65000),
        Infinity,
        { recentOnly: true },
      ),
    );
    const unit = pair.split("-").at(-1);
    const fx = (time) =>
      unit === "USD" ? { rate: 1, legs: [] } : conversion?.(unit, time);
    let out;
    if (rule.mode === "print") {
      out = largePrints(
        states.get(key) ?? {},
        view.prints ?? [],
        rule,
        fx,
        now,
      );
      describe(r, {
        reason: out.blocked
          ? "Waiting for dated USD conversion"
          : !view.prints?.length
            ? "Waiting for prints"
            : null,
        count: view.prints?.length ?? 0,
        latest: out.signals.at(-1),
      });
    } else {
      const usd = fx(view.bookTime);
      const book = positive(usd?.rate)
        ? { ...view, sequence: view.depthSequence, time: view.bookTime }
        : null;
      out = wallBands(
        states.get(key) ?? {},
        book,
        { ...rule, floor: rule.floor / (usd?.rate || 1) },
        now,
      );
      for (const item of out.signals) {
        item.total *= usd.rate;
        item.fx = usd;
      }
      describe(r, {
        reason: out.unavailable
          ? "Missing fresh, continuous depth or USD rate"
          : null,
        bands: Object.values(out.state.active ?? {}).map((b) => ({
          ...b,
          total: b.total * usd.rate,
        })),
      });
    }
    states.set(key, out.state);
    for (const item of out.signals) emit(r, r.market, item);
  }
  async function interest(r, venue, pair, product, now) {
    const permitted = () =>
      current(r) &&
      active(venue) &&
      products(venue)?.some((p) => p.id === product?.id && p.pair === pair);
    await sourceRead(venue, () =>
      derivatives.sample(venue, product, permitted),
    );
    if (!permitted()) return;
    const cutoff = Math.floor(clock() / 60000) * 60000;
    const history = derivatives.list(
      r.market,
      "indicative",
      cutoff - (r.body.minutes + 2) * 60000,
      cutoff,
    );
    const last = history.find(
      (p) => p.observed >= cutoff - 60000 && p.observed < cutoff,
    );
    const old = history.find(
      (p) =>
        p.observed >= cutoff - (r.body.minutes + 1) * 60000 &&
        p.observed < cutoff - r.body.minutes * 60000,
    );
    const value = contractChange(old, last, r.body, cutoff);
    if (value?.hit) emit(r, r.market, value);
    describe(r, {
      value,
      reason: value
        ? null
        : "Waiting for two aligned, complete funding and interest samples",
    });
  }
  async function volume(r, venue, pair, now, key) {
    const rule = r.body;
    let job = states.get(key);
    const span = rule.interval * 60000,
      cut = Math.floor(now / span) * span;
    if (!job || (job.cut !== cut && job.index === job.list.length)) {
      const list = rule.universe
        ? [
            ...new Set(
              (products(venue) ?? [])
                .filter((p) => !p.reference)
                .map((p) => p.pair),
            ),
          ]
        : [pair];
      check(list.length, "No eligible markets");
      job = { cut, index: 0, list, rows: [], missing: 0 };
      states.set(key, job);
    }
    if (job.index === job.list.length) return;
    const symbol = job.list[job.index],
      market = venue + "/" + symbol;
    try {
      const input = await bars(venue, symbol, rule.interval);
      if (!current(r) || !active(venue)) return;
      const value = unusualVolume(input, rule, job.cut);
      if (value) {
        if (value.hit) emit(r, market, value);
        if (
          job.rows.length < 100 ||
          value.multiple > job.rows.at(-1).multiple
        ) {
          job.rows.push({ ...value, market });
          job.rows.sort((a, b) => b.multiple - a.multiple);
          job.rows.length = Math.min(100, job.rows.length);
        }
      } else job.missing++;
    } catch (e) {
      job.missing++;
      job.error = e.message;
    }
    job.index++;
    describe(r, {
      done: job.index,
      count: job.list.length,
      missing: job.missing,
      cut: job.cut,
      rows: job.rows.slice(0, 25),
      error: job.error,
    });
  }
  function schedule() {
    const now = clock(),
      keys = new Set(),
      ids = new Set(),
      venues = new Set();
    const rules = all.all().filter((r) => JSON.parse(r.body).type === "radar");
    const shift = round++ % Math.max(1, rules.length);
    for (const raw of rules.slice(shift).concat(rules.slice(0, shift))) {
      const rule = JSON.parse(raw.body);
      if (rule.type !== "radar" || !rule.enabled) continue;
      const r = { ...raw, body: rule },
        key = r.id + "/" + r.rev;
      ids.add(r.id);
      keys.add(key);
      if (jobs.has(key) || next.get(key) > now) continue;
      const [venue, pair] = r.market.split("/");
      if (rule.mode === "volume") {
        const queued = states.get(key);
        if (
          queued &&
          queued.index === queued.list.length &&
          queued.cut ===
            Math.floor(now / (rule.interval * 60000)) * rule.interval * 60000
        )
          continue;
        if (venues.has(venue) || turns.has(venue)) continue;
        venues.add(venue);
        turns.set(venue, key);
      }
      next.set(key, now + (rule.mode === "interest" ? 30000 : 1000));
      const task = (async () => {
        if (rule.mode === "peg") return direct(r, venue, pair, now, key);
        check(active(venue), "Source unavailable or disabled");
        const product = products(venue)?.find((p) => p.pair === pair);
        if (rule.mode === "volume") return volume(r, venue, pair, now, key);
        if (rule.mode === "interest")
          return interest(r, venue, pair, product, now);
        return flow(r, venue, pair, product, now, key);
      })()
        .catch((e) => {
          states.delete(key);
          describe(r, { reason: e.message });
        })
        .finally(() => {
          jobs.delete(key);
          if (turns.get(venue) === key) turns.delete(venue);
        });
      jobs.set(key, task);
    }
    for (const key of next.keys())
      if (!keys.has(key)) {
        next.delete(key);
        states.delete(key);
      }
    for (const id of reports.keys())
      if (!ids.has(id)) {
        reports.delete(id);
        issues.delete(id);
      }
  }
  function view() {
    return all
      .all()
      .map((row) => ({ ...row, body: JSON.parse(row.body) }))
      .filter((r) => r.body.type === "radar")
      .map((r) => ({
        id: r.id,
        market: r.market,
        rev: r.rev,
        body: r.body,
        report: reports.get(r.id)?.rev === r.rev ? reports.get(r.id) : null,
        last: db
          .prepare(
            "SELECT market,at,body FROM radar_fires WHERE rule=? ORDER BY at DESC LIMIT 5",
          )
          .all(r.id)
          .map((p) => ({ ...p, body: JSON.parse(p.body) })),
      }));
  }
  return { schedule, view, settle: () => Promise.all([...jobs.values()]) };
}
