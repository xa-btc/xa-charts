import { DatabaseSync } from "node:sqlite";
import {
  finite,
  fresh,
  positive,
  clone,
  revision,
  unique,
  requireThat as check,
} from "./core.mjs";
import { lineValue } from "./drawings.mjs";
import { evaluate } from "./screens.mjs";

// A01
export function drawingAlert(rule, shape, previous, current) {
  if (
    rule.paused ||
    !previous ||
    !current ||
    !shape ||
    rule.shape !== shape.id ||
    rule.revShape !== shape.rev
  )
    return null;
  const point = (p) => ({ ...p, reference: lineValue(shape, p.time) });
  const side = cross(point(previous), point(current));
  return side &&
    (!rule.direction || rule.direction === "both" || rule.direction === side)
    ? { shape: shape.id, rev: shape.rev, time: current.time, side }
    : null;
}
// A02
export function condition(expression, observations, fields, now, ttl) {
  const row = Object.fromEntries(
    observations
      .filter((o) => fresh(o, now, ttl))
      .sort((a, b) => a.time - b.time)
      .map((o) => [o.field, o.value]),
  );
  const value = evaluate(expression, row, fields, "boolean");
  check(value === null || typeof value === "boolean", "predicate required");
  return value;
}
// A03
export function cross(a, b) {
  if (
    !a ||
    !b ||
    b.gap ||
    !(b.time > a.time) ||
    ![a.value, a.reference, b.value, b.reference].every(finite)
  )
    return null;
  if (a.value <= a.reference && b.value > b.reference) return "up";
  if (a.value >= a.reference && b.value < b.reference) return "down";
  return null;
}
// A04
export function applyTemplate(template, scope, id, now) {
  check(
    template.kind &&
      template.kind === scope.kind &&
      (template.version ?? 1) === 1 &&
      (template.expires == null || template.expires > now),
    "incompatible rule",
  );
  return {
    id,
    rev: 0,
    scope: clone(scope),
    config: clone({
      version: 1,
      kind: template.kind,
      expression: template.expression,
      expires: template.expires,
      cooldown: template.cooldown,
      volume: template.volume,
      tone: template.tone,
    }),
    paused: false,
    last: null,
  };
}
// A05
export function batch(rules, changes) {
  const next = new Map(unique(clone(rules), (r) => r.id).map((r) => [r.id, r]));
  for (const c of unique(changes, (c) => c.id)) {
    const old = next.get(c.id);
    check(old && old.rev === c.rev, "stale rule");
    check(
      Object.keys(c).every((k) =>
        ["id", "rev", "remove", "volume", "paused"].includes(k),
      ) &&
        (c.remove === undefined || typeof c.remove === "boolean") &&
        (c.paused === undefined || typeof c.paused === "boolean") &&
        (!c.remove || (c.paused === undefined && c.volume === undefined)),
      "invalid patch",
    );
    if (c.remove) next.delete(c.id);
    else
      next.set(
        c.id,
        revision(old, c.rev, (d) => {
          if (typeof c.paused === "boolean") d.paused = c.paused;
          if (c.volume != null) {
            check(finite(c.volume) && c.volume >= 0 && c.volume <= 100, "gain");
            d.volume = c.volume;
          }
        }),
      );
  }
  return [...next.values()];
}
// A06
export function clip(bytes, decode, master, volume) {
  check(
    bytes instanceof Uint8Array && bytes.length > 0 && bytes.length <= 2000000,
    "clip size",
  );
  const audio = decode(bytes);
  check(
    positive(audio?.duration) &&
      audio.duration <= 10 &&
      [1, 2].includes(audio.channels),
    "bad clip",
  );
  check(
    [master, volume].every((v) => finite(v) && v >= 0 && v <= 100),
    "gain",
  );
  return { audio, gain: (master * volume) / 10000 };
}
// A07
export function severity(change, bands, enabled = true) {
  if (!enabled || !finite(change)) return null;
  const levels = unique(bands, (b) => b.min).toSorted((a, b) => b.min - a.min);
  check(
    levels.every(
      (b) =>
        positive(b.min) &&
        [b.up, b.down].every((c) => /^#[0-9a-f]{6}$/i.test(c)),
    ),
    "band",
  );
  return (
    levels.find((b) => Math.abs(change) >= b.min)?.[
      change < 0 ? "down" : "up"
    ] ?? null
  );
}
// A08
export function jump(event, interval, catalog) {
  check(positive(interval), "interval");
  return catalog.has(event.market)
    ? {
        market: event.market,
        interval,
        time: Math.floor(event.time / interval) * interval,
      }
    : { unavailable: true };
}
// A09
export function inbox(state, events) {
  const next = clone(state);
  let sound = false;
  for (const event of events.toSorted((a, b) => a.seq - b.seq)) {
    if (event.seq <= next.cursor) continue;
    if (event.seq !== next.cursor + 1)
      return { state, fetchFrom: state.cursor + 1, sound: false };
    next.cursor++;
    if (next.seen.has(event.id)) continue;
    next.seen.add(event.id);
    next.groups.set(event.market, (next.groups.get(event.market) ?? 0) + 1);
    sound ||= !event.muted;
  }
  return { state: next, sound };
}
// A10
export function worker() {
  const db = new DatabaseSync(":memory:");
  db.exec(
    "CREATE TABLE checkpoints (key TEXT PRIMARY KEY, seq INTEGER, last_ms INTEGER, until_ms INTEGER); CREATE TABLE events (key TEXT, seq INTEGER, body TEXT, PRIMARY KEY(key,seq))",
  );
  return {
    process(key, event, match, cooldown) {
      check(
        Number.isSafeInteger(event.seq) &&
          finite(event.time) &&
          finite(cooldown) &&
          cooldown >= 0,
        "event",
      );
      db.exec("BEGIN IMMEDIATE");
      try {
        const prev = db
          .prepare("SELECT * FROM checkpoints WHERE key=?")
          .get(key);
        let emitted = false;
        if (!prev || (prev.seq < event.seq && event.time >= prev.last_ms)) {
          emitted = match === true && event.time >= (prev?.until_ms ?? 0);
          if (emitted)
            db.prepare("INSERT INTO events VALUES(?,?,?)").run(
              key,
              event.seq,
              JSON.stringify(event),
            );
          db.prepare("INSERT OR REPLACE INTO checkpoints VALUES(?,?,?,?)").run(
            key,
            event.seq,
            event.time,
            emitted ? event.time + cooldown : (prev?.until_ms ?? 0),
          );
        }
        db.exec("COMMIT");
        return emitted;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
    events: () => db.prepare("SELECT * FROM events ORDER BY rowid").all(),
    close: () => db.close(),
  };
}
