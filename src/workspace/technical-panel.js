import {
  matrix,
  technicalJob,
  runTechnical,
  closedStudyCache,
  ratingLabel,
  ratingNames,
  technicalRatings,
  observations,
  breadthHistory,
} from "./technical.mjs";
import {
  sessionView,
  sessionAggregate,
  tradingCalendar,
  intervalBase,
} from "./session-bars.mjs";
import { byValue } from "./columns.mjs";

// Only the current interval is live. Other rows are explicitly requested snapshots.
export function ratingsPanel(x) {
  const { t, c, el, select, input, field, bar, btn, intervalLabel, read, store } = x;
  const current = Number(c.interval);
  const host = el("details", "", "nxRatings"), output = el("div", "", "nxRatingTable");
  const groups = ["All", "MAs", "Oscillators"];
  const basis = select(groups, read("ratingGroup", "All"));
  const confirmed = input(read("ratingConfirmed", true), "checkbox");
  const choices = [...new Set(x.app().intervals)].filter(i => i !== current && Number.isInteger(i) && i > 0);
  const options = choices.map(i => [i, intervalLabel(i)]);
  const primary = select([[current, intervalLabel(current) + " · chart"], ...options.filter(([i]) => i > current)]);
  const extras = [1,2,3].map(() => select([["", "Off"], ...options]));
  // Use the existing direction colors until the user chooses a strong color.
  const palette = [
    ["Strong Sell",read("ratingColorSell","#ef7988")], ["Sell","#ef7988"],
    ["Neutral","#9cadc1"], ["Buy","#54d7a8"], ["Strong Buy",read("ratingColorBuy","#54d7a8")]
  ];
  const colors = palette.map(([label,fallback]) => {
    const key=label.replace(" ","");
    const control = input(read("ratingColor" + key, fallback), "color");
    control.oninput = () => {
      host.style.setProperty("--rating-" + key, control.value);
      store("ratingColor" + key, control.value);
    };
    host.style.setProperty("--rating-" + key, control.value);
    return field(label, control);
  });
  const history = el("div", "", "nxRatingHistory"), bars = el("div", "", "nxRatingBars"),
    marker = el("output"), votes = el("div", "", "nxVotes"), info = el("small");
  const details = el("details"), settings = el("details");
  details.append(el("summary", "Individual votes"), votes);
  settings.append(el("summary", "Compare intervals and colors"), bar(
    ...extras.map((s, i) => field("Compare " + (i+1), s)), ...colors));
  history.append(bars, marker);
  const labels = { "Strong Buy":"Buy", "Strong Sell":"Sell" };
  const color = (value,single=false) => {
    const label = ratingLabel(value);
    const key=single ? labels[label] || label : label.replace(" ","");
    return "var(--rating-" + key + ")";
  };
  const stamp = time => new Date(time * 1000).toISOString().slice(0,16).replace("T"," ") + " UTC";
  const text = value => value == null ? "—" : ratingLabel(value) + " · " + value.toFixed(3);
  const frames = () => [...new Set([+primary.value, current, ...extras.map(s => +s.value).filter(Boolean)])];
  const cache = new Map();
  let request, observed, active, series = [], at = -1;
  function inspect(index) {
    const row = series[index];
    if (!row) return;
    bars.children[at]?.removeAttribute("data-current");
    at = index;
    bars.children[at].dataset.current = "";
    const start = basis.value === "Oscillators" ? 15 : 0;
    const selected = row.votes.slice(start, basis.value === "MAs" ? 15 : undefined);
    const value = row[basis.value], have = selected.filter(Number.isFinite).length;
    const split = ["Sell","Neutral","Buy"].map((label,i) =>
      label + " " + selected.filter(v => v === i-1).length).join(" · ");
    marker.textContent = intervalLabel(+primary.value) + " · " + stamp(row.time) + " · " +
      text(value) + " · " + have + "/" + selected.length + " votes available · " + split;
    bars.setAttribute("aria-valuenow", String(index+1));
    bars.setAttribute("aria-valuetext", marker.textContent);
    if (details.open) votes.replaceChildren(...selected.map((v, i) => {
      const item = el("span", ratingNames[start+i]), result = el("b", labels[ratingLabel(v)] || ratingLabel(v));
      if (v != null) result.style.color = color(v,true);
      item.append(result);
      return item;
    }));
  }
  details.ontoggle = () => inspect(at);
  bars.tabIndex = 0;
  bars.setAttribute("role", "slider");
  bars.setAttribute("aria-label", "Rating history");
  bars.setAttribute("aria-valuemin", "1");
  bars.onpointermove = e => {
    const index = Math.min(series.length-1, Math.max(0,
      Math.floor((e.clientX-bars.getBoundingClientRect().left)*series.length/bars.clientWidth)));
    if (index !== at) inspect(index);
  };
  bars.onkeydown = e => {
    const target = {ArrowLeft:at-1, ArrowRight:at+1, Home:0, End:series.length-1}[e.key];
    if (!Number.isInteger(target)) return;
    e.preventDefault();
    inspect(Math.max(0, Math.min(series.length-1, target)));
  };
  function plot(rows) {
    const keep = active === +primary.value && at < series.length-1 ? series[at]?.time : null;
    active = +primary.value;
    series = rows.slice(-120);
    history.hidden = details.hidden = !series.length;
    bars.setAttribute("aria-valuemax", String(series.length));
    bars.replaceChildren(...series.map(row => {
      const slot = el("span"), value = row[basis.value];
      if (value != null) {
        const column = el("i");
        column.style.backgroundColor = color(value);
        column.style.height = Math.abs(value)*50 + "%";
        column.style[value >= 0 ? "bottom" : "top"] = "50%";
        slot.append(column);
      }
      return slot;
    }));
    at = -1;
    const pinned = series.findIndex(r => r.time === keep);
    inspect(pinned < 0 ? series.length-1 : pinned);
  }
  function compute(raw, interval) {
    const now = Date.now();
    const subset = observations(raw, interval, now, !confirmed.checked).slice(-10000);
    const rows = technicalRatings(subset, interval);
    const last = subset.at(-1), end = last?.closeTime ?? (last?.time + interval*60)*1000;
    const state = !last ? "No candles" : end > now ? "Forming" :
      now-end >= interval*60000 ? "Stale" : "Closed";
    return {rows, state, now};
  }
  let lastBoundary, wasDisabled;
  function draw() {
    if (!host.open || !x.live()) return;
    observed = t.barRevision;
    const keys = basis.value === "All" ? groups : [basis.value];
    const show = frames(), disabled = x.app().disabledVenues?.includes(c.venue);
    lastBoundary = Math.floor(Date.now() / (current * 60000));
    wasDisabled = disabled;
    const lines = show.map(i => {
      let data = cache.get(i);
      if (i === current) {
        try { data = compute(t.bars || [], i); }
        catch (e) { data = {state:e.message}; }
      } else if (disabled) data = {state:"Disabled"};
      const row = data?.rows?.at(-1);
      if (i === +primary.value) plot(data?.rows || []);
      return [intervalLabel(i) + (i === current ? " · chart" : " · snapshot"),
        ...keys.map(key => {
          const value = row?.[key], label = el("b", text(value));
          if (value != null) label.style.color = color(value);
          return label;
        }), data?.state ?? "Load intervals", row ? stamp(row.time) : "—",
        data?.now ? new Date(data.now).toISOString().slice(11,19) : "—"];
    });
    const table = x.table(["Interval", ...keys, "At update", "Bar open time (UTC)", "Updated UTC"], lines);
    table.setAttribute("aria-label", "Technical Ratings for " + c.venue + " " + c.pair);
    output.replaceChildren(table);
    load.hidden = show.length === 1 || !!request || disabled;
    cancel.hidden = !request;
    info.textContent = c.venue + " · " + c.pair + (request ? " · Loading…" : disabled ?
      " · Source disabled" : " · Additional intervals refresh on request");
  }
  function stop() {
    request?.abort();
    request = null;
    for (const [i, data] of cache) if (data.state === "Loading…") cache.delete(i);
  }
  const cancel = btn("Cancel load", () => {stop(); draw();});
  const load = btn("Load intervals", async () => {
    if (request || !host.open || !x.live()) return;
    const owner = request = new AbortController();
    const pending = frames().filter(i => i !== current);
    try {
      for (const i of pending) {
        if (request !== owner || !x.live() || x.app().disabledVenues?.includes(c.venue)) break;
        cache.set(i, {state:"Loading…"});
        draw();
        const params = new URLSearchParams({venue:c.venue, pair:c.pair, interval:i});
        try {
          const raw = await x.api("/api/candles?" + params, {signal:owner.signal, priority:"low"});
          if (request !== owner || !x.live()) return;
          cache.set(i, compute(raw.bars ?? raw, i));
        } catch (e) {
          if (request !== owner || !x.live()) return;
          cache.set(i, {state:e.message});
        }
      }
    } finally {
      if (request === owner) {request = null; draw();}
    }
  });
  const clear = () => { stop(); cache.clear(); draw(); };
  confirmed.onchange = () => { store("ratingConfirmed", confirmed.checked); clear(); };
  basis.onchange = () => { store("ratingGroup", basis.value); draw(); };
  for (const s of [primary, ...extras]) s.onchange = () => {
    stop();
    for (const [i, data] of cache)
      if (!frames().includes(i) || !data.rows) cache.delete(i);
    draw();
  };
  host.append(el("summary", "Technical Ratings · 26 votes"),
    bar(field("Main interval", primary), field("Rating group", basis), field("Closed only", confirmed),
      load, cancel, info), settings, output, history, details,
    el("small", "Last 120 candles · Move over the columns or use the arrow keys. Scores need all inputs in their group. MAs need 200 consecutive candles. XA uses the EMA 13 slope for trend."));
  host.ontoggle = () => { if (host.open) draw(); else clear(); };
  x.dispose(stop);
  x.every(1500, () => {
    if (host.open && (observed !== t.barRevision || lastBoundary !== Math.floor(Date.now() / (current * 60000))
        || wasDisabled !== x.app().disabledVenues?.includes(c.venue))) draw();
  });
  return host;
}

function breadthPanel(x, job) {
  const {el, field, input, select, bar, table, intervalLabel, fmt} = x;
  const panel = el("details", "", "nxBreadth"), body = el("div");
  panel.open = true;
  const groups = [...job.breadth].sort(([,a],[,b]) =>
    a.interval - b.interval || b.total - a.total || a.unit.localeCompare(b.unit));
  const frame = select(groups.map(([key,g]) => [key, intervalLabel(g.interval) + " · " + g.unit + " · " + g.total + " markets"]));
  const plot = select([["line","Advance/Decline Line"],["ratio","Advance/Decline Ratio"],["cvi","Cumulative Volume Index"]]);
  const strict = input(true,"checkbox"), color = input("#6ee7bd", "color");
  const note = el("small", "Full scan before row filters · closed UTC candles only · 300 periods. Missing periods restart the running totals. CVI estimates quote turnover using spot base volume × close. Other markets have counts only.");
  function draw() {
    const group = job.breadth.get(frame.value), rows = breadthHistory(group,strict.checked);
    const key = plot.value, title = plot.selectedOptions[0].textContent;
    body.replaceChildren();
    if (!rows.length) {
      body.append(el("p","No consecutive closed candles for this group."));
      return;
    }
    const usable = rows.filter(r => r[key] != null);
    if (!usable.length) {
      const reason = group.unit === "Other" && key === "cvi" ? "No verified spot volume unit." :
        strict.checked && !rows.some(r => r.total === r.count) ? "Coverage incomplete. Clear Require all markets to include available pairs." :
        key === "ratio" ? "No declines in the eligible periods." : "No eligible volume in this range.";
      body.append(el("p",reason));
    } else {
      const svg = tag => document.createElementNS("http://www.w3.org/2000/svg",tag);
      const figure = svg("svg"), curve = svg("path"), caption = el("small");
      const values = usable.map(row => row[key]), lo = Math.min(...values), hi = Math.max(...values);
      const first = rows[0].time, width = rows.at(-1).time-first;
      figure.setAttribute("viewBox","0 0 800 110");
      figure.setAttribute("preserveAspectRatio","none");
      figure.setAttribute("role","img");
      figure.setAttribute("aria-label", title + " · " + group.unit);
      const path = [];
      let connected = false;
      for (const row of rows) {
        if (row[key] == null) {connected = false; continue;}
        const cx = width ? 3 + 794*(row.time-first)/width : 400;
        const cy = hi === lo ? 55 : 106 - 102*(row[key]-lo)/(hi-lo);
        path.push((connected && !row.gap ? "L" : "M") + cx + " " + cy + "l0 0");
        connected = true;
      }
      curve.setAttribute("d",path.join(" "));
      curve.setAttribute("fill","none");
      curve.setAttribute("stroke",color.value);
      curve.setAttribute("stroke-width","2");
      curve.setAttribute("stroke-linecap","round");
      curve.setAttribute("vector-effect","non-scaling-stroke");
      figure.append(curve);
      const latest = rows.at(-1);
      caption.textContent = title + " · " + new Date(latest.time*1000).toISOString().slice(0,16).replace("T"," ") +
        " UTC · " + fmt(latest[key],6) + " · range " + fmt(lo,6) + " to " + fmt(hi,6) +
        " · " + latest.count + "/" + group.total + " markets · " + usable.length + " plotted periods";
      body.append(caption,figure);
    }
    const grid = el("div","","nxBreadthGrid");
    grid.append(table(["Bar open time (UTC)","Coverage","Up","Down","Flat","A/D line","Ratio","Net volume","CVI · "+group.unit],
      rows.slice().reverse().map(r => [new Date(r.time*1000).toISOString().slice(0,16).replace("T"," "),
        r.count+"/"+r.total, r.advances, r.declines, r.flat, fmt(r.line), fmt(r.ratio,4), fmt(r.net,6), fmt(r.cvi,6)])));
    body.append(grid);
  }
  for (const node of [frame,plot,strict]) node.onchange = draw;
  color.oninput = () => body.querySelector("path")?.setAttribute("stroke",color.value);
  panel.append(el("summary","Market breadth · advances, declines and volume"),
    bar(field("Interval and quote",frame),field("Breadth plot",plot),field("Line color",color),field("Require all markets",strict)),
    note,body);
  draw();
  return panel;
}

export function technical(x) {
  const {
    box,
    el,
    bar,
    btn,
    field,
    input,
    select,
    fmt,
    table,
    app,
    read,
    store,
  } = x;
  const sources = () => [
    ["tiles", "Visible charts"],
    ...Object.keys(app().catalogs)
      .sort()
      .map((v) => [v, v]),
    ...(app().watchlists ?? []).map((l) => [
      "list/" + l.id,
      "List · " + l.name,
    ]),
  ];
  const scope = select(sources()),
    frames = input("5,15,60"),
    length = input(14, "number"),
    lookback = input(20, "number"),
    forming = input(false, "checkbox"),
    calendars = input(false, "checkbox"),
    ratings = input(false, "checkbox"),
    breadth = input(false, "checkbox"),
    min = input(10, "number");
  const ratingColumns = ["All", "MAs", "Oscillators"];
  const cols = ["RSI", "EMA", "ATR", "Relative volume", "session",
    ...ratingColumns.map(k => [k, "Rating · " + k])];
  const sort = select(cols),
    dir = select(["Descending", "Ascending"]),
    bound = select(["All", ">=", "<="]),
    threshold = input(50, "number"),
    allFrames = input(false, "checkbox");
  const status = el("p"),
    coverage = el("div"),
    output = el("div");
  status.setAttribute("role", "status");
  const presets = read("technicalPresets", {}),
    saved = select(Object.keys(presets)),
    name = input("Momentum");
  const controls = {
    scope,
    frames,
    length,
    lookback,
    forming,
    calendars,
    ratings,
    breadth,
    min,
    sort,
    dir,
    bound,
    threshold,
    allFrames,
  };
  let job,
    controller,
    runVersion = 0;
  const cache = closedStudyCache(256);
  function ratingOptions() {
    for (const item of sort.options)
      if (ratingColumns.includes(item.value)) item.disabled = !ratings.checked;
    if (!ratings.checked && ratingColumns.includes(sort.value)) sort.value = "RSI";
  }
  ratingOptions();
  function stop() {
    controller?.abort();
    if (job)
      status.textContent =
        "Stopping · " + job.rows.size + " observations retained";
  }
  function reset() {
    stop();
    runVersion++;
    job = null;
    status.textContent = "";
    output.replaceChildren();
    coverage.replaceChildren();
    cancel.disabled = resume.disabled = true;
    analyze.disabled = false;
  }
  x.dispose(reset);
  const analyze = btn("Analyze", () => start(false), true),
    cancel = btn("Cancel scan", stop),
    resume = btn("Resume scan", () => start(true));
  cancel.disabled = resume.disabled = true;
  function scopeMarkets() {
    const { catalogs, watchlists } = app();
    if (scope.value === "tiles")
      return x.tiles().map((t) => {
        const c = x.cell(t.i);
        return c.venue + "/" + c.pair;
      });
    const list = watchlists?.find((l) => "list/" + l.id === scope.value);
    if (list) return list.markets.map((m) => m.venue + "/" + m.pair);
    if (catalogs[scope.value])
      return catalogs[scope.value].map((m) => scope.value + "/" + m.pair);
    throw Error("Universe unavailable · choose an exchange or saved list");
  }
  let matrixInterval;
  function render() {
    if (!job) return;
    const { plan, rows, work, series } = job;
    const stat = Object.create(null);
    for (const row of rows.values())
      stat[row.status] = (stat[row.status] ?? 0) + 1;
    coverage.replaceChildren(
      x.cards({
        Markets: plan.universe.length,
        Remaining: work.length - rows.size,
        ...stat,
      }),
    );
    const column = sort.value,
      limit = threshold.valueAsNumber,
      op = bound.value;
    const passes = (r) =>
      op === "All" ||
      (["OK", "Partial", "Forming"].includes(r.status) &&
        Number.isFinite(r[column]) &&
        (op === ">=" ? r[column] >= limit : r[column] <= limit));
    const included = [...rows.values()]
      .filter(
        (r) =>
          passes(r) &&
          (!allFrames.checked ||
            plan.frames.every((i) => {
              const peer = rows.get(r.market + "/" + i);
              return peer && passes(peer);
            })),
      )
      .sort(byValue(column, dir.value === "Descending" ? -1 : 1));
    output.replaceChildren(
      el(
        "p",
        included.length +
          " observations · " +
          new Set(included.map((r) => r.market)).size +
          " matching markets · " +
          (plan.forming ? "Includes forming candles" : "Closed candles") +
          " · cutoff " +
          new Date(plan.cutoff).toISOString() +
          " · revision " +
          plan.revision +
          (job.policies?.size
            ? " · adjusted by chart policy for " +
              [...job.policies.keys()].join(", ") +
              " only"
            : " · raw"),
      ),
    );
    if (job.breadth) {
      if (rows.size === work.length) {
        job.breadthPanel ??= breadthPanel(x, job);
        output.append(job.breadthPanel);
      } else output.append(el("small","Resume the scan to complete market breadth."));
    }
    const more = btn("Show 100 more", page);
    let offset = 0;
    const pages = el("div");
    output.append(pages);
    function page() {
      const rows = included.slice(offset, offset + 100);
      pages.append(
        table(
          [
            "Market",
            "Interval",
            "Status",
            "Bar open time (UTC)",
            "EMA",
            "RSI",
            "ATR",
            "RVOL ×",
            ...(plan.ratings ? ratingColumns.map(k => "Rating · " + k) : []),
            "UTC session ×",
            "Days",
            "Robust z",
            "Bars",
          ],
          rows.map((r) => [
            btn(r.market, () =>
              x.applyMarket(x.t.i, ...r.market.split("/"), false),
            ),
            r.interval + "m",
            r.status + (r.message ? " · " + r.message : ""),
            r.time == null
              ? "—"
              : new Date(r.time * 1000).toISOString().slice(0, 16),
            fmt(r.EMA, 6),
            fmt(r.RSI, 4),
            fmt(r.ATR, 6),
            fmt(r["Relative volume"], 3),
            ...(plan.ratings ? ratingColumns.map(k => r[k] == null ? "—" :
              ratingLabel(r[k]) + " · " + fmt(r[k], 4)) : []),
            fmt(r.session, 3),
            r.volume?.n ?? 0,
            fmt(r.volume?.score, 3),
            r.count ?? "—",
          ]),
        ),
      );
      offset += rows.length;
      if (offset < included.length) pages.append(more);
      else more.remove();
    }
    if (included.length) page();
    if(!plan.frames.includes(matrixInterval))matrixInterval=plan.frames[0];
    const framePicker=select(plan.frames.map(n=>[String(n),n+"m"]),String(matrixInterval));
    framePicker.onchange=()=>{matrixInterval=Number(framePicker.value);render()};
    const sorted = new Map(
      plan.universe
        .slice(0, 12)
        .filter((key) => series.has(key+"/"+matrixInterval))
        .map((key) => [key, series.get(key+"/"+matrixInterval)]),
    );
    const { keys, cells } = matrix(
      sorted,
      Math.max(2, Math.ceil(+min.value || 10)),
    );
    output.append(
      el(
        "h4",
        "Log return correlations · " +
          matrixInterval +
          "m · first 12 markets · overlap in parentheses",
      ),
      field("Correlation interval",framePicker),
      table(
        ["Market", ...keys],
        keys.map((k, i) => [
          k,
          ...keys.map((_, j) => {
            const r = cells.get(i + "/" + j);
            return (r.reason ?? fmt(r.value, 3)) + " (" + r.count + ")";
          }),
        ]),
      ),
      el(
        "small",
        "UTC session volume compares cumulative volume at this slot with complete 24-hour days. Insufficient history or a zero baseline displays —.",
      ),
    );
  }
  async function start(again) {
    if (job?.running) return;
    if (!again) {
      const intervals = frames.value.split(",").map((s) => Number(s.trim()));
      if (!intervals.every((i) => app().intervals.includes(i)))
        throw Error("Choose supported intervals in minutes");
      const list = app().watchlists?.find(
        (l) => "list/" + l.id === scope.value,
      );
      const plan = technicalJob({
        markets: scopeMarkets(),
        intervals,
        length: length.valueAsNumber,
        lookback: lookback.valueAsNumber,
        forming: forming.checked,
        ratings: ratings.checked,
        breadth: breadth.checked,
        revision:
          [app().catalogRevision, list?.id, list?.revision]
            .filter(Boolean)
            .join("/") || "local",
      });
      plan.policies = new Map();
      if (calendars.checked) {
        plan.feed = read("events", null);
        for (const tile of x.tiles()) {
          const cell = x.cell(tile.i),
            p = cell.sessionPolicy,
            k = cell.venue + "/" + cell.pair;
          if (!p || p.market !== k) continue;
          if (plan.feed?.source !== p.source)
            throw Error("Missing calendar for " + k);
          if (
            plan.policies.has(k) &&
            JSON.stringify(plan.policies.get(k)) !== JSON.stringify(p)
          )
            throw Error("Conflicting chart session policies for " + k);
          plan.policies.set(k, structuredClone(p));
        }
        if (!plan.policies.size)
          throw Error("Apply a calendar to a chart first");
      }
      job = plan;
      job.cache = cache;
      output.replaceChildren();
      coverage.replaceChildren();
    }
    if (!job) return;
    const active = job,
      version = ++runVersion;
    controller = new AbortController();
    const signal = controller.signal;
    cancel.disabled = false;
    resume.disabled = true;
    analyze.disabled = true;
    const update = (count, total) => {
      if (version === runVersion)
        status.textContent =
          count +
          " / " +
          total +
          " intervals · " +
          new Date(active.plan.cutoff).toISOString();
    };
    update(job.rows.size, job.work.length);
    try {
      await runTechnical(active, {
        signal,
        enabled: (v) => !app().disabledVenues?.includes(v),
        load: async ({ market, interval }, signal) => {
          const [venue, pair] = market.split("/");
          const policy = active.policies.get(market);
          const base = policy
            ? (intervalBase(venue, interval) ?? interval)
            : interval;
          const query = new URLSearchParams({ venue, pair, interval: base });
          const result = await x.api("/api/candles?" + query, {
            signal,
            priority: "low",
          });
          const raw = result.bars ?? result;
          if (!policy) return raw;
          const shown = sessionView(
            raw,
            base,
            active.feed,
            policy,
            active.plan.cutoff,
          );
          return base === interval
            ? shown
            : sessionAggregate(
                shown,
                interval,
                base,
                tradingCalendar(
                  active.feed,
                  market,
                  policy.extended,
                  active.plan.cutoff,
                ),
              );
        },
        progress: update,
      });
      if (version !== runVersion || !x.live()) return;
      status.textContent =
        (signal.aborted ? "Paused" : "Finished") +
        " · " +
        active.rows.size +
        " / " +
        active.work.length;
      render();
    } finally {
      if (version === runVersion) {
        cancel.disabled = true;
        analyze.disabled = false;
        const resumable =
          active.rows.size < active.work.length && !active.plan.forming;
        // The common button wrapper enables its trigger on return. Set the final state on the next task.
        setTimeout(() => {
          if (version === runVersion) resume.disabled = !resumable;
        }, 0);
        if (signal.aborted && active.plan.forming)
          status.textContent += " · start a fresh scan for forming candles";
      }
    }
  }
  for (const control of [scope, frames, length, lookback, forming, calendars, ratings, breadth])
    control.onchange = () => {
      ratingOptions();
      reset();
      analyze.disabled = false;
    };
  for (const control of [sort, dir, bound, threshold, allFrames, min])
    control.onchange = render;
  sort.onchange = () => {
    if (ratingColumns.includes(sort.value) && Math.abs(threshold.valueAsNumber) > 1)
      threshold.value = "0";
    render();
  };
  const settings = el("details");
  settings.append(
    el("summary", "Screen settings and interval presets"),
    bar(
      field("Baseline days", lookback),
      field("Minimum overlap", min),
      field("Preset name", name),
      btn("Save preset", () => {
        const key = name.value.trim();
        if (
          !key ||
          key.length > 80 ||
          ["__proto__", "constructor", "prototype"].includes(key)
        )
          throw Error("Choose a preset name");
        const data = Object.fromEntries(
          Object.entries(controls).map(([k, v]) => [
            k,
            v.type === "checkbox" ? v.checked : v.value,
          ]),
        );
        presets[key] = { version: 1, data };
        store("technicalPresets", presets);
        saved.replaceChildren(
          ...Object.keys(presets).map((k) => new Option(k, k)),
        );
        saved.value = key;
      }),
      field("Interval preset", saved),
      btn("Restore preset", () => {
        const p = presets[saved.value];
        if (p?.version !== 1) throw Error("Select a valid preset");
        reset();
        name.value = saved.value;
        if (!sources().some(([id]) => id === p.data.scope)) {
          scope.selectedIndex = -1;
          throw Error("Universe unavailable · preset retained");
        }
        for (const [key, v] of Object.entries(controls))
          if (v.type === "checkbox") v.checked = !!p.data[key];
          else v.value = p.data[key];
        ratingOptions();
      }),
    ),
  );
  box.append(
    bar(
      field("Universe", scope),
      field("Intervals · minutes", frames),
      field("Length", length),
      field("Include forming", forming),
      field("Use matching chart calendars", calendars),
      field("Technical Ratings", ratings),
      field("Market breadth", breadth),
      analyze,
      cancel,
      resume,
    ),
    bar(
      field("Measure", sort),
      dir,
      bound,
      threshold,
      field("Require every interval", allFrames),
    ),
    settings,
    el("small", "Technical Ratings use fixed periods and scores from −1 to +1. Missing inputs leave a group blank. Open Studies for the 26 individual votes."),
    status,
    coverage,
    output,
  );
}
