import {
  validateConditions,
  conditionHistory,
  evaluateHistory,
} from "./conditions.mjs";
import { requireThat as check } from "./core.mjs";

export function conditionEngine({
  db,
  scanner,
  lookup,
  checkpoint,
  atomic,
  reload,
  issues,
  bars,
  pineVersion,
  inspectPine,
}) {
  const review = (message) => Object.assign(Error(message), { review: true });
  async function verify(recipe, { saved = false } = {}) {
    const inputs = validateConditions(recipe, { saved });
    for (const o of inputs) {
      if (o.type !== "pine") continue;
      const hash = await pineVersion(o.script).catch(() => null);
      if (hash !== o.hash)
        throw review("Pine source or library changed. Inspect the plot again.");
    }
  }
  async function inspect(data) {
    const { market, interval, script, inputs } = data;
    check(
      typeof market === "string" &&
        market.split("/").length === 2 &&
        Number.isInteger(interval) &&
        interval > 0,
      "Choose a market and interval",
    );
    const hash = await pineVersion(script);
    const raw = await bars(...market.split("/"), interval);
    const now = Date.now(),
      closed = raw.filter(
        (b) =>
          !b.partial && (b.closeTime ?? (b.time + interval * 60) * 1000) <= now,
      );
    check(closed.length > 0, "No confirmed Pine history");
    const list = await inspectPine(
      { market, interval, script, inputs, hash },
      closed,
    );
    return { hash, series: list.map(({ points, ...series }) => series) };
  }
  async function prepare(recipe, cutoff, pages = new Map(), plots = new Map(), { saved = false } = {}) {
    await verify(recipe, { saved });
    return conditionHistory(recipe, {
      saved,
      cutoff,
      load: (o) => {
        const id = o.market + "/" + o.interval;
        if (!pages.has(id))
          pages.set(
            id,
            Promise.resolve().then(() =>
              bars(...o.market.split("/"), o.interval),
            ),
          );
        return pages.get(id);
      },
      loadOlder: (o,before) => {
        const id=JSON.stringify(["older",o.market,o.interval,before]);
        if(!pages.has(id))pages.set(id,Promise.resolve().then(()=>
          bars(...o.market.split("/"),o.interval,before)));
        return pages.get(id);
      },
      plot: async (o, history) => {
        const id = JSON.stringify([
          o.market,
          o.interval,
          o.hash,
          o.inputs,
          history.at(-1).time,
        ]);
        if (!plots.has(id)) {
          if (plots.size >= 24) throw Error("Pine scan budget reached");
          plots.set(id, inspectPine(o, history));
        }
        const series = (await plots.get(id)).find(
          (s) =>
            s.index === o.series.index &&
            s.title === o.series.title &&
            s.component === o.series.component,
        );
        if (!series)
          throw review(
            "Selected plot is missing or renamed. Inspect the plot again.",
          );
        return new Map(series.points);
      },
    });
  }
  async function snapshot({ id, revision, cutoff }) {
    const r = lookup.get(id);
    check(r && r.rev === revision, "Rule changed. Reload before capturing.");
    const { recipe, cooldown, once, type } = JSON.parse(r.body);
    check(
      type === "conditions" &&
        Number.isSafeInteger(cutoff) &&
        cutoff > 0 &&
        cutoff <= Date.now(),
      "Choose a confirmed rule and past cutoff",
    );
    const history = await prepare(recipe, cutoff, undefined, undefined, { saved: true });
    check(lookup.get(id)?.rev === revision, "Rule changed during capture");
    check(
      history.streams.reduce((n, s) => n + s.samples.length, 0) <= 64000,
      "Reduce the number of inputs for replay",
    );
    return {
      id,
      revision,
      market: r.market,
      cooldown,
      once,
      recipe,
      streams: history.streams.map(({ samples }) => ({ samples })),
      times: history.times,
      errors: history.errors,
    };
  }
  async function preview(recipe) {
    const history = await prepare(recipe, Date.now());
    const result = evaluateHistory(history);
    return { errors: history.errors, last: result.slice(-2) };
  }
  async function scan(r, cutoff, pages, plots) {
    const { id, rev, market, body: rule } = r;
    try {
      const history = await prepare(rule.recipe, cutoff, pages, plots, { saved: true });
      const current = lookup.get(id);
      if (!current || current.rev !== rev) return;
      const last = JSON.parse(current.tracking || "{}"),
        [venue, pair] = market.split("/");
      const results = evaluateHistory(history, {
        last,
        from: rule.created,
        cooldown: rule.cooldown,
        once: false,
      });
      const missing = Object.entries(history.errors).map(
        ([k, v]) => k + " · " + v,
      );
      if (missing.length) issues.set(id, missing.join(" / "));
      else if ((results.at(-1)?.state ?? last).hit === null)
        issues.set(id, "Unresolved · waiting for complete samples");
      else issues.delete(id);
      if (!results.length) return;
      let disabled = false;
      atomic(() => {
        for (const { state, fire, facts } of results) {
          if (!fire || scanner.blockedPairs.has(pair)) continue;
          const description = facts
            .filter((f) => f.hit)
            .map((f) => f.a + " " + f.comparison + " " + f.b)
            .join(" / ")
            .slice(0, 200);
          const message =
            (rule.title || "Conditions met").slice(0, 100) +
            " · r" +
            rev +
            " · " +
            description;
          const key = "next/" + id + "/" + rev + "/" + state.time;
          if (
            scanner.log(
              "Next conditions",
              venue,
              pair,
              message,
              key,
              state.time,
              [],
              null,
              rule.interval,
            ) &&
            rule.once
          ) {
            db.prepare(
              "UPDATE next_alerts SET body=json_set(body,'$.enabled',json('false')),rev=rev+1,tracking=? WHERE id=? AND rev=?",
            ).run(JSON.stringify(state), id, rev);
            disabled = true;
            break;
          }
        }
        if (!disabled)
          checkpoint.run(JSON.stringify(results.at(-1).state), id, rev);
      });
      if (disabled) reload();
    } catch (e) {
      if(lookup.get(id)?.rev!==rev)return;
      issues.set(id, e.message);
      if (e.review) {
        db.prepare(
          "UPDATE next_alerts SET body=json_set(body,'$.suspended',?),rev=rev+1,tracking=NULL WHERE id=? AND rev=?",
        ).run(e.message, id, rev);
        reload();
      }
    }
  }
  return { inspect, prepare, verify, preview, scan, snapshot };
}
