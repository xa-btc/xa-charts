import {uiText} from "./workspace-controls.js";
import {presetBases,periodBars} from "./chart.mjs";
import {
  createChart,
  CandlestickSeries,
  LineSeries,
  HistogramSeries,
  createSeriesMarkers,
  ColorType,
} from "/charts.js";
import {
  capture,
  replayClock,
  replayAlerts,
  measure,
} from "./replay-clock.mjs";
import { calendarMarkers } from "./events.js";
import { sessionView, tradingCalendar, intervalBase } from "./session-bars.mjs";
import { sessionAggregate } from "./session-bars.mjs";
import {replayAccount} from "./replay-account.js";
import { layers, historicalStudies } from "./studies.js";
import {bookerDrawings,signedBooker,levelBooker} from "./booker.mjs";
import {pineDrawingLayer} from "/chart-tools.js";
import { tierIndex, tierNames } from "/tones.js";

const utc = (ms) =>
  Number.isFinite(ms) ? new Date(ms).toISOString().slice(0, 19) : "—";
export function replay(x) {
  const { box, bar, field, btn, el, select, input, table, fmt, t, c, market } =
    x;
  const feed = x.read("events", null);
  const through = Date.now(),
    sources = new Map();
  for (const tile of x.tiles()) {
    const cell = x.cell(tile.i),
      id = String(tile.i);
    const interval = Number(cell.interval);
    const policy = tile.sessionAt ? structuredClone(cell.sessionPolicy) : null;
    const raw = policy ? structuredClone(tile.sourceBars) : null;
    const base = presetBases.get(interval)??(policy
      ? (intervalBase(cell.venue, interval) ?? interval)
      : interval);
    if (policy && feed?.source !== policy.source)
      throw Error("Restore the chart calendar before replay");
    sources.set(id, {
      policy,
      raw,
      base,
      releaseMarkers: structuredClone(cell.releaseMarkers),
      name: cell.venue + "/" + cell.pair,
      id,
      group: cell.nextGroups?.Range,
      interval: Number(cell.interval),
      session: tile.sessionAt,
      data: capture(tile.bars ?? [], Number(cell.interval), through),
      studies: structuredClone(historicalStudies(cell.nextStudies ?? [])),
      omitted:historicalStudies(cell.nextStudies ?? []).length!==(cell.nextStudies?.length??0),
    });
  }
  const master = String(t.i),
    main = sources.get(master);
  if (!main?.data.length) {
    box.append(el("p", "Waiting for closed candles"));
    return;
  }
  const scope = select([
    ["one", "Focused chart"],
    ["all", "All charts"],
    ...["A", "B", "C", "D", "E", "F"].map((k) => [k, "Range group " + k]),
  ]);
  const speed = select([1, 2, 4, 8, 16]),
    seek = input(1, "range"),
    date = input("", "datetime-local"),
    multiple = input(1, "number");
  date.step = 1;
  seek.style.width = "195px";
  seek.min = "1";
  const host = el("div", "", "nxReplay"),
    status = el("span"),
    title = el("h4", "Isolated replay · closed bars only"),
    decisions = el("div"),
    analysis = el("div"),
    coverage = el("small");
  const rule = select([["", "Select confirmed rule"]]),
    horizon = input(3, "number"),
    fee = input(0, "number"),
    direction = select([
      ["1", "Up"],
      ["-1", "Down"],
    ]);
  const events = structuredClone(
    x.events().filter((e) => e.venue + "/" + e.pair === market),
  );
  let clock,
    frame,
    playing = false,
    views = [],
    simulation,
    version = 0,
    controller,
    span,
    results,
    last = 0;
  const account=replayAccount(x,pause,()=>seekTo(clock.cursor));
  const play = btn("Play", () => {
    if (clock.cursor === clock.length && !playing && seekTo(1)===false)return;
    playing = !playing;
    last = performance.now();
    play.textContent = playing ? "Pause" : "Play";
  });
  function pause() {
    playing = false;
    play.textContent = "Play";
  }
  function dispose() {
    pause();
    version++;
    controller?.abort();
    simulation = null;account.reset();
    for (const v of views) v.chart.remove();
    views = [];
    host.replaceChildren();
  }
  x.dispose(dispose);
  function configure() {
    const m = multiple.valueAsNumber;
    if (!Number.isInteger(m) || m < 1 || m > 200)
      throw Error("Use a multiple of 1–200");
    const entries = [...sources.values()].filter(
      (r) =>
        r.id === master || scope.value === "all" || r.group === scope.value,
    );
    const records = Object.fromEntries(
      entries.map((r) => [
        r.id,
        r.id !== master || m === 1
          ? r.data
          : capture(
              sessionAggregate(r.data, r.interval * m, r.interval, r.session),
              r.interval * m,
              through,
            ),
      ]),
    );
    if(account.hasOrders()&&!confirm(uiText("Reset the disposable account for this interval or chart group?")))return;
    const next = replayClock(records, master);
    dispose();
    clock = next;
    span = main.interval * m;
    title.textContent =
      "Isolated replay · " +
      x.intervalLabel(span) +
      " · snapshot " +
      utc(through) +
      " UTC";
    coverage.textContent = "";
    rule.value = "";
    for (const r of entries) {
      const row = el("div"),
        label = el("small"),
        canvas = el("div", "", "nxPreview");
      row.append(label, canvas);
      host.append(row);
      const chart = createChart(canvas, {
        autoSize: true,
        layout: {
          attributionLogo: false,
          background: { type: ColorType.Solid, color: "#0b131c" },
          textColor: "#a3b6c6",
        },
        grid: {
          vertLines: { color: "#172332" },
          horzLines: { color: "#172332" },
        },
        timeScale: { timeVisible: true },
      });
      const series = chart.addSeries(CandlestickSeries),
        lines = new Map();
      const interval=r.id===master?span:r.interval;
      for (const s of r.studies.filter((s) => !s.hidden&&(!s.intervals||s.intervals.includes(interval)))) {
        const line = chart.addSeries(signedBooker(s.kind)?HistogramSeries:LineSeries, {
          color: s.color || "#70dad2",
          lineWidth: s.booker?.width??1,
          lastValueVisible: false,
          priceLineVisible: false,
          priceScaleId: s.overlay ? "right" : "study." + s.id,
        });
        if (!s.overlay)
          line
            .priceScale()
            .applyOptions({ scaleMargins: { top: 0.75, bottom: 0.03 } });
        lines.set(s.id, line);
      }
      views.push({
        r,
        chart,
        series,
        lines,
        label,
        markers: createSeriesMarkers(series, []),
        drawings:pineDrawingLayer({chart,series}),
        interval,
      });
    }
    seek.max = clock.length;
    seekTo(Math.max(1, clock.length - 40));
    views.forEach((v) => v.chart.timeScale().fitContent());
  }
  function seekTo(index) {
    const dest=Math.min(clock.length, Math.max(1,index));
    if(!account.seek(clock.timeline[dest-1])){seek.value=clock.cursor;return false}
    frame=clock.seek(dest);
    for (const v of views) {
      const { policy, raw, base, id } = v.r;
      if (!policy) continue;
      const cal = tradingCalendar(
        feed,
        policy.market,
        policy.extended,
        frame.time,
      );
      const view = sessionView(raw, base, feed, policy, frame.time);
      const bars =
        base === v.interval
          ? view
          : (v.interval>1440?periodBars:sessionAggregate)(view, v.interval, base, cal);
      frame.bars[id] = capture(bars, v.interval, frame.time);
    }
    seek.value = frame.cursor;
    date.value = utc(frame.time);
    const rows = simulation?.at(frame.time) ?? [],
      fired = rows.filter((r) => r.fire);
    for (const v of views) {
      const bars = frame.bars[v.r.id],
        b = bars.at(-1);
      v.series.setData(bars);
      let info = b
        ? fmt(b.close, 9) + " · " + utc(b.closeTime)
        : "Waiting for first confirmed bar";
      if (b && frame.time - b.closeTime >= v.interval * 60000) info += " · gap";
      if(v.r.omitted) info += " · Network and volume delta inputs excluded from replay";
      if (v.lines.size) {
        try {
          const visuals=new Map(),drawings=[];
          const list = layers(v.r.studies, bars,{},null,{seconds:v.interval*60,visuals});
          for (const item of list) {
            const line = v.lines.get(item.id);
            if (!line) continue;
            const visual=visuals.get(item.id),signed=signedBooker(item.kind);
            if(visual&&(item.overlay||!levelBooker(item.kind)))drawings.push(...bookerDrawings(item,bars,visual));
            line.setData(item.overlay&&(signed||levelBooker(item.kind))?[]:
              item.values.map((value, i) =>
                Number.isFinite(value)
                  ? { time: bars[i].time, value,...(signed&&value<0&&{color:visual.options.down}) }
                  : { time: bars[i].time },
              ),
            );
            info += " · " + item.kind + " " + fmt(item.values.at(-1), 4);
          }
          v.drawings.update(drawings);
        } catch (e) {
          v.drawings.update([]);
          for (const line of v.lines.values()) line.setData([]);
          info += " · " + e.message;
        }
      }
      v.label.textContent =
        v.r.name + " · " + x.intervalLabel(v.interval) + " · " + info;
      const markers = calendarMarkers(
        feed,
        bars,
        v.interval,
        frame.time,
        v.r.releaseMarkers,
      );
      if (v.r.id === master) {
        markers.push(...account.draw(bars));
        for (const event of fired) {
          const bar = bars.findLast((b) => b.available <= event.time);
          if (bar)
            markers.push({
              time: bar.time,
              id: event.id,
              position: "aboveBar",
              shape: "arrowDown",
              color: "#ffbf62",
              text: "Sim",
            });
        }
      }
      v.markers.setMarkers(markers.sort((a, b) => a.time - b.time));
    }
    const lastBar = frame.bars[master].at(-1);
    status.textContent =
      frame.cursor +
      " / " +
      clock.length +
      " · " +
      utc(frame.time) +
      " UTC · " +
      fmt(lastBar?.close, 9);
    if (frame.cursor >= clock.length) pause();
    decisions.replaceChildren();
    if (simulation) {
      decisions.append(
        el(
          "p",
          "Simulation only · " +
            fired.length +
            " events · " +
            rows.length +
            " evaluations shown through the cursor · no notifications",
        ),
        table(
          ["UTC", "Eligible", "Input age · seconds", "Decision", "Event ID"],
          rows
            .slice(-20)
            .reverse()
            .map((d) => [
              utc(d.time),
              d.eligible ? "Yes" : "No",
              d.age.map((a) => (a == null ? "—" : fmt(a / 1000))).join(" / "),
              d.reason,
              d.fire ? d.id : "—",
            ]),
        ),
      );
    }
    results = null;
    analysis.replaceChildren();
  }
  function move(n) {
    pause();
    seekTo(clock.cursor + n);
  }
  seek.oninput = () => {
    pause();
    seekTo(+seek.value);
  };
  function discard() {
    version++;
    controller?.abort();
    simulation = null;
    coverage.textContent = "";
    seekTo(clock.cursor);
  }
  rule.onchange = discard;
  async function simulate() {
    pause();
    discard();
    const option = rule.selectedOptions[0];
    if (!option?.value)
      throw Error("Select a saved confirmed condition rule for this market");
    const revision = +option.dataset.revision,
      token = version;
    controller = new AbortController();
    coverage.textContent = "Capturing confirmed inputs…";
    try {
      const packet = await x.api("/api/next/simulation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: rule.value, revision, cutoff: through }),
        signal: controller.signal,
      });
      if (!x.live() || version !== token) return;
      if (Object.keys(packet.errors).length)
        throw Error(
          Object.entries(packet.errors)
            .map((r) => r.join(" · "))
            .join(" / "),
        );
      simulation = replayAlerts(packet);
      coverage.textContent =
        "Revision " +
        revision +
        " · " +
        utc(simulation.first) +
        " – " +
        utc(simulation.last) +
        " UTC";
      seekTo(clock.cursor);
    } catch (e) {
      if (version === token) coverage.textContent = e.message;
    }
  }
  function calculate() {
    pause();
    const simulated = (simulation?.at(frame.time) ?? [])
      .filter((r) => r.fire)
      .map((r) => ({ ...r, origin: "Simulated", severity: "Unrated" }));
    const actual = events
      .filter((e) => e.time <= frame.time)
      .map((e) => {
        const id = /^next\/([^/]+)\/(\d+)\//.exec(e.external || "");
        const match = /([+-]?\d+(?:\.\d+)?)\s*%/.exec(e.message ?? "");
        return {
          id: e.id,
          market,
          rule: id?.[1] ?? e.ruleKey ?? e.kind,
          revision: id?.[2] ?? "Unknown",
          time: e.time,
          origin: "Recorded",
          severity: match
            ? (tierNames[tierIndex(+match[1])] ?? "Unrated")
            : "Unrated",
        };
      });
    results = measure([...actual, ...simulated], frame.bars[master], {
      direction: +direction.value,
      horizon: horizon.valueAsNumber,
      feeBps: fee.valueAsNumber,
      interval: span,
    });
    analysis.replaceChildren(
      el(
        "small",
        "Hypothetical returns from next bar open · fee applied once to close return · gross excursions · recorded events from the loaded Inbox page only",
      ),
      table(
        [
          "Source",
          "Rule",
          "Revision",
          "Market",
          "Severity",
          "Complete",
          "Censored",
          "Mean return %",
          "Mean MAE %",
          "Mean MFE %",
        ],
        results.summary.map((r) => [
          r.origin,
          r.rule,
          r.revision,
          r.market,
          r.severity,
          r.completed,
          r.censored,
          fmt(r.forward, 3),
          fmt(r.mae, 3),
          fmt(r.mfe, 3),
        ]),
      ),
      table(
        [
          "Source",
          "Event",
          "UTC",
          "Entry",
          "Horizon close",
          "Return %",
          "MAE %",
          "MFE %",
          "Coverage",
        ],
        results.observations
          .slice(-100)
          .reverse()
          .map((r) => [
            r.origin,
            String(r.id),
            utc(r.time),
            fmt(r.entry, 9),
            fmt(r.close, 9),
            fmt(r.forward, 3),
            fmt(r.mae, 3),
            fmt(r.mfe, 3),
            r.censored ?? "Complete",
          ]),
      ),
    );
  }
  for (const field of [direction, horizon, fee])
    field.onchange = () => {
      results = null;
      analysis.replaceChildren();
    };
  box.append(
    bar(
      title,
      field("Replay scope", scope),
      field("Interval multiple", multiple),
      btn("Aggregate", configure),
      btn("Return to live", () => x.close()),
    ),
    bar(
      play,
      btn("Back", () => move(-1)),
      btn("Step", () => move(1)),
      field("Speed ×", speed),
      field("Seek", seek),
      field("Go to UTC", date),
      btn("Go", () => {
        const ms = Date.parse(date.value + "Z");
        if (
          !Number.isFinite(ms) ||
          ms < clock.timeline[0] ||
          ms > clock.timeline.at(-1)
        )
          throw Error("Outside loaded history");
        pause();
        seekTo(clock.timeline.findLastIndex((t) => t <= ms) + 1);
      }),
      status,
    ),
    host,account.controls,
    bar(
      field("Simulation rule", rule),
      btn("Capture rule", simulate),
      btn("Discard simulation", discard),
      coverage,
    ),
    bar(
      field("Direction", direction),
      field("Horizon · bars", horizon),
      field("Round trip · bps", fee),
      btn("Measure events", calculate),
      btn("Export results", () => {
        if (!results) throw Error("Measure the events first");
        x.download("replay-results.json", {
          version: 1,
          cutoff: frame.time,
          ...results,
        });
      }),
    ),
    analysis,
    decisions,
  );
  scope.onchange = x.safe(configure);
  configure();
  x.api("/api/next/alerts")
    .then(({ alerts }) => {
      if (!x.live()) return;
      for (const { id, rev, body, market: key } of alerts) {
        if (body.type !== "conditions" || key !== market) continue;
        const option = new Option(
          (body.title || "Conditions") + " · r" + rev,
          id,
        );
        option.dataset.revision = rev;
        rule.add(option);
      }
      if (rule.options.length === 1)
        coverage.textContent =
          "Create a nested condition in Alerts to simulate this market.";
    })
    .catch((e) => {
      if (x.live()) coverage.textContent = e.message;
    });
  x.every(40, () => {
    if (!playing || document.hidden) return;
    const now = performance.now(),
      period = 1000 / +speed.value;
    if (now - last >= period) {
      last = now;
      seekTo(clock.cursor + 1);
    }
  });
}
