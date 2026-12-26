import { requireThat as check, finite, mean } from "./core.mjs";
import { evaluateHistory, validateConditions } from "./conditions.mjs";

// Capture, clock and event sink have no access to chart sockets, trading accounts or dispatchers.
export function capture(bars, interval, through = Date.now()) {
  const rows = [],
    seen = new Set();
  for (const source of bars) {
    const open = source.time * 1000,
      end = source.closeTime ?? open + interval * 60000;
    const available = Math.max(
      end,
      source.available ?? source.availableAt ?? end,
    );
    if (
      source.partial ||
      source.final === false ||
      !finite(open) ||
      !finite(available) ||
      end <= open ||
      available > through
    )
      continue;
    check(
      !seen.has(open),
      "Conflicting candle revisions. Refresh the history.",
    );
    seen.add(open);
    rows.push(Object.freeze({ ...source, closeTime: end, available }));
  }
  return Object.freeze(rows.sort((a, b) => a.time - b.time));
}
export function replayClock(records, master) {
  const entries = Object.entries(records);
  check(entries.length && records[master]?.length, "No confirmed history");
  const timeline = [...new Set(records[master].map((b) => b.available))].sort(
    (a, b) => a - b,
  );
  const streams = entries.map(([id, rows]) => [
    id,
    [...rows].sort((a, b) => a.available - b.available || a.time - b.time),
  ]);
  const checkpoints = new Map([[0, streams.map(() => 0)]]);
  let cursor = 0,
    offsets = [...checkpoints.get(0)];
  function seek(to) {
    check(
      Number.isInteger(to) && to >= 0 && to <= timeline.length,
      "Outside replay",
    );
    if (to < cursor) {
      cursor = [...checkpoints.keys()]
        .filter((i) => i <= to)
        .sort((a, b) => b - a)[0];
      offsets = [...checkpoints.get(cursor)];
    }
    while (cursor < to) {
      const at = timeline[cursor++];
      streams.forEach(([, rows], i) => {
        while (offsets[i] < rows.length && rows[offsets[i]].available <= at)
          offsets[i]++;
      });
      if (cursor % 64 === 0) checkpoints.set(cursor, [...offsets]);
    }
    const time = timeline[cursor - 1] ?? -Infinity;
    const bars = Object.fromEntries(
      streams.map(([id, rows], i) => [
        id,
        rows.slice(0, offsets[i]).sort((a, b) => a.time - b.time),
      ]),
    );
    return { cursor, time, bars };
  }
  return {
    seek,
    at: (time) => seek(timeline.findLastIndex((t) => t <= time) + 1),
    step: () => seek(Math.min(cursor + 1, timeline.length)),
    length: timeline.length,
    get cursor() {
      return cursor;
    },
    timeline: Object.freeze(timeline),
  };
}
export function replayAlerts(packet) {
  const {
    id,
    revision,
    recipe,
    market,
    cooldown,
    once,
    streams,
    times,
    errors,
  } = structuredClone(packet);
  const inputs = validateConditions(recipe, { saved: true });
  check(
    inputs.length === streams.length && streams.every((r) => r.samples?.length),
    "Incomplete input coverage",
  );
  check(
    times.length > 1 && !Object.keys(errors).length,
    "Missing confirmed history",
  );
  const history = {
    recipe,
    times,
    streams: streams.map(({ samples }, i) => ({ samples, o: inputs[i] })),
  };
  const records = evaluateHistory(history, { cooldown, once });
  const decisions = records.map(({ state, reason, fire, facts }) => ({
    id: ["simulation", id, revision, state.time].join("/"),
    revision,
    rule: id,
    market,
    time: state.time,
    age: state.samples.map((s) => s?.age ?? null),
    eligible: state.hit !== null,
    reason,
    fire,
    facts,
  }));
  return {
    at: (cutoff) => decisions.filter((d) => d.time <= cutoff),
    first: times[0],
    last: times.at(-1),
  };
}
// Use the first chart open at or after the observation. Never include the high/low of a bar already in progress.
export function measure(
  events,
  bars,
  { horizon, feeBps, direction, interval },
) {
  check(
    Number.isInteger(horizon) &&
      horizon >= 1 &&
      horizon <= 1000 &&
      finite(feeBps) &&
      feeBps >= 0 &&
      feeBps < 10000 &&
      [1, -1].includes(direction) &&
      interval > 0,
    "Invalid measurement assumptions",
  );
  const observations = events.map((e) => {
    const row = {
      ...e,
      horizon,
      direction,
      feeBps,
      interval,
      basis: "Next bar open",
    };
    const index = bars.findIndex((b) => b.time * 1000 >= e.time),
      first = bars[index];
    if (
      !first ||
      first.time * 1000 - e.time >= interval * 60000 ||
      !(first.open > 0)
    )
      return { ...row, censored: "Missing entry" };
    const segment = bars.slice(index, index + horizon),
      last = segment.at(-1);
    row.entry = first.open;
    row.entryTime = first.time * 1000;
    if (
      segment.length !== horizon ||
      segment.some(
        (b, i) =>
          b.time !== first.time + i * interval * 60 ||
          b.partial ||
          b.final === false ||
          ![b.low, b.high, b.close].every(finite),
      )
    )
      return { ...row, censored: "Incomplete horizon" };
    const pct = (price) =>
      (direction * 100 * (price - first.open)) / first.open;
    const high = Math.max(...segment.map((b) => b.high)),
      low = Math.min(...segment.map((b) => b.low));
    return {
      ...row,
      close: last.close,
      forward: pct(last.close) - feeBps / 100,
      mae: Math.min(0, pct(high), pct(low)),
      mfe: Math.max(0, pct(high), pct(low)),
    };
  });
  const groups = new Map();
  for (const r of observations) {
    const key = JSON.stringify([
      r.origin,
      r.rule,
      r.revision,
      r.market,
      r.severity,
    ]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  const summary = [...groups.values()].map((items) => {
    const { origin, rule, revision, market, severity } = items[0],
      eligible = items.filter((r) => !r.censored);
    return {
      origin,
      rule,
      revision,
      market,
      severity,
      completed: eligible.length,
      censored: items.length - eligible.length,
      forward: mean(eligible.map((r) => r.forward)),
      mae: mean(eligible.map((r) => r.mae)),
      mfe: mean(eligible.map((r) => r.mfe)),
    };
  });
  return { observations, summary };
}
