import { positive, requireThat as check } from "./core.mjs";
const day = 86400000;
export function heatmap(rows, from, to, span, width, side = "Any") {
  check(
    Number.isSafeInteger(from) &&
      Number.isSafeInteger(to) &&
      from < to &&
      to - from <= 7 * day &&
      [60000, 300000, 900000, 3600000, 14400000].includes(span) &&
      positive(width) &&
      width >= 1e-12 &&
      width <= 1e10 &&
      ["Any", "Long", "Short"].includes(side),
    "Check liquidation range, side and bin",
  );
  const cells = new Map(),
    seen = new Set();
  let missing = 0;
  for (const e of rows) {
    if (
      e.time < from ||
      e.time >= to ||
      (side !== "Any" && side !== e.side) ||
      seen.has(e.key)
    )
      continue;
    seen.add(e.key);
    const rate = e.fx?.rate;
    if (!positive(rate) || !positive(e.amount) || !positive(e.price)) {
      missing++;
      continue;
    }
    const time = Math.floor(e.time / span) * span,
      index = Math.floor((e.price * rate) / width + 1e-10);
    if (!Number.isSafeInteger(index)) {
      missing++;
      continue;
    }
    const key = time + "/" + index;
    if (!cells.has(key))
      cells.set(key, {
        time,
        price: Number((index * width).toPrecision(15)),
        Long: 0,
        Short: 0,
        count: 0,
        venues: new Set(),
        ids: [],
      });
    const cell = cells.get(key);
    cell[e.side] += e.amount * rate;
    cell.count++;
    cell.venues.add(e.venue);
    if (cell.ids.length < 100) cell.ids.push(e.key);
  }
  const list = [...cells.values()]
    .map((c) => ({ ...c, venues: [...c.venues] }))
    .sort((a, b) => b.time - a.time || b.price - a.price);
  return {
    cells: list.slice(0, 4000),
    missing,
    trimmed: list.length > 4000,
    count: seen.size,
  };
}
export function liquidationMap({
  db,
  conversion,
  connections,
  clock = Date.now,
}) {
  db.exec(`CREATE TABLE IF NOT EXISTS observed_liquidations(
  id TEXT PRIMARY KEY,asset TEXT,at INTEGER,body TEXT NOT NULL) WITHOUT ROWID;
  CREATE INDEX IF NOT EXISTS observed_range ON observed_liquidations(asset,at);
  CREATE INDEX IF NOT EXISTS observed_time ON observed_liquidations(at);
  CREATE TABLE IF NOT EXISTS liquidation_coverage(at INTEGER PRIMARY KEY,body TEXT NOT NULL);`);
  const save = db.prepare(
    "INSERT OR IGNORE INTO observed_liquidations VALUES(?,?,?,?)",
  );
  const mark = db.prepare(
    "INSERT OR REPLACE INTO liquidation_coverage VALUES(?,?)",
  );
  const history = db.prepare(
    "SELECT body FROM observed_liquidations WHERE asset=? AND at>=? AND at<? ORDER BY at DESC LIMIT 25001",
  );
  let until = 0,
    pruned = 0,
    failure = null;
  function tick() {
    const now = clock();
    if (now > until) return;
    if (now - pruned > 60000) {
      db.prepare(
        "DELETE FROM observed_liquidations WHERE at<? OR id IN (SELECT id FROM observed_liquidations ORDER BY at DESC LIMIT -1 OFFSET 100000)",
      ).run(now - 7 * day);
      db.prepare("DELETE FROM liquidation_coverage WHERE at<?").run(
        now - 7 * day,
      );
      pruned = now;
    }
    mark.run(Math.floor(now / 60000) * 60000, JSON.stringify(connections()));
  }
  function append(e) {
    const now = clock();
    if (until <= now) return;
    try {
      const [asset, unit] = e.pair.split("-");
      const key = JSON.stringify([
        e.venue,
        e.pair,
        e.side,
        e.tradeId ?? [e.time, e.price, e.amount],
      ]);
      const fx =
        unit === "USD"
          ? { rate: 1, kind: "native", legs: [] }
          : (conversion?.(unit, e.time) ?? null);
      save.run(
        key,
        asset,
        e.time,
        JSON.stringify({ ...e, key, arrived: now, fx }),
      );
    } catch (error) {
      failure = error.message;
      until = 0;
    }
  }
  function route(market, request) {
    const asset = market.split("/")[1]?.split("-")[0];
    check(/^[A-Z0-9.]{1,32}$/.test(asset ?? ""), "Choose an asset");
    const {
      action,
      minutes = 5,
      width = 10,
      hours = 1,
      side = "Any",
      venue = "",
    } = request;
    if (action === "evidence") {
      check(
        Array.isArray(request.ids) && request.ids.length <= 100,
        "Choose up to 100 observations",
      );
      const load = db.prepare(
        "SELECT body FROM observed_liquidations WHERE asset=? AND id=?",
      );
      return request.ids.flatMap((id) => {
        const row = load.get(asset, id);
        return row ? [JSON.parse(row.body)] : [];
      });
    }
    check(
      ["start", "stop", "read"].includes(action) &&
        [1, 6, 24, 72, 168].includes(hours) &&
        typeof venue === "string",
      "Invalid archive request",
    );
    const now = clock(),
      from = now - hours * 3600000,
      span = minutes * 60000;
    const data = history.all(asset, from, now + 1);
    const rows = data
      .slice(0, 25000)
      .map((r) => JSON.parse(r.body))
      .filter((e) => !venue || e.venue === venue);
    const map = heatmap(rows, from, now, span, width, side);
    if (action === "start") {
      check(
        request.permitted === true,
        "Confirm permission to retain reported liquidations",
      );
      until = now + 20000;
      failure = null;
      tick();
    }
    if (action === "stop") until = 0;
    const coverage = db
      .prepare(
        "SELECT at,body FROM liquidation_coverage WHERE at>=? ORDER BY at",
      )
      .all(from)
      .map((p) => ({ at: p.at, feeds: JSON.parse(p.body) }));
    const gaps = new Set(),
      complete = new Set();
    for (const p of coverage) {
      const bucket = Math.floor(p.at / span) * span,
        feeds = p.feeds.filter((f) => !venue || f.venue === venue);
      if (
        !feeds.length ||
        feeds.some((f) => f.status !== "connected" || f.since > bucket)
      )
        gaps.add(bucket);
      else complete.add(bucket);
    }
    return {
      ...map,
      asset,
      from,
      now,
      span,
      width,
      partial: data.length > 25000,
      recording: until > now,
      failure,
      gaps: [...gaps],
      covered: [...complete].filter((t) => !gaps.has(t)),
      feeds: connections(),
    };
  }
  return { append, route, tick };
}
