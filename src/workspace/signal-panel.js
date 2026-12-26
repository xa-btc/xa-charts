import {uiText} from "./workspace-controls.js";
const names = {
  print: "Large trade",
  wall: "Resting depth",
  interest: "Price vs open interest",
  volume: "Unusual volume",
  peg: "Stablecoin deviation",
};
export function signalPanel(x) {
  const {
    el,
    field,
    input,
    select,
    btn,
    box,
    bar,
    table,
    market,
    fmt,
    post,
    api,
    t,
  } = x;
  const mode = select(Object.entries(names)),
    title = input(names.print),
    direction = select(["either", "up", "down"]),
    cooldown = input(60, "number");
  const form = el("div"),
    wrap = el("div"),
    chart = input(false, "checkbox");
  const details = el("pre"),
    notice = el("small");
  const lines = [];
  const clear = () => {
    while (lines.length) {
      const { line, series } = lines.pop();
      try {
        series.removePriceLine(line);
      } catch {}
    }
  };
  x.dispose(clear);
  let fields,
    version = 0;
  function configure() {
    fields = {};
    title.value = names[mode.value];
    direction.value = "either";
    form.replaceChildren();
    const controls = bar();
    const add = (key, label, value) => {
      const node = Array.isArray(value)
        ? select(value)
        : input(value, typeof value === "boolean" ? "checkbox" : "number");
      controls.append(field(label, node));
      fields[key] = node;
    };
    let hint = "";
    if (mode.value === "print") {
      add("threshold", "Trade or burst USD", 100000);
      add("seconds", "Burst seconds · 0 for single", 0);
      add("percentile", "Minimum percentile · 0 off", 0);
      hint =
        "Live trade adapters only. Up and down filter buy and sell aggressors. An optional percentile needs 20 prior prints. No owner identity is inferred.";
    } else if (mode.value === "wall") {
      add("threshold", "Nearby median ×", 5);
      add("floor", "Minimum USD", 100000);
      add("seconds", "Dwell seconds", 3);
      add("distance", "Mid distance %", 1);
      add("width", "Price band", 1);
      hint =
        "Coinbase sequenced L2 only. Up tracks bids and down tracks asks. A removal does not indicate a fill.";
    } else if (mode.value === "interest") {
      add("threshold", "Price change %", 2);
      add("change", "Opposite OI change %", 10);
      add("rate", "Absolute funding % per day", 0);
      add("minutes", "Minutes apart", 5);
      add("floor", "Minimum OI USD", 100000);
      hint =
        "Binance linear and inverse contracts. Compares closed minute samples using indicative funding normalized to one day.";
    } else if (mode.value === "volume") {
      add("threshold", "Trigger", 5);
      add("metric", "Measure", ["multiple", "score"]);
      add("floor", "Minimum in chosen units", 0);
      add("interval", "Minutes", ["60", "240", "1440"]);
      add("days", "Prior UTC days", 3);
      add("unit", "Volume units", ["base", "quote"]);
      add("universe", "Whole exchange", false);
      hint =
        "One market per second per venue. Compares the last closed UTC slot to the same slot on prior days. Missing exact quote volume stays unavailable.";
    } else {
      add("threshold", "Entry %", 1);
      add("recovery", "Recovery %", 0.25);
      add("peers", "Independent USD venues", 2);
      add("seconds", "Dwell seconds", 10);
      hint =
        "Open a stablecoin quoted in USD. Direct USD prices only. Recovery sends one local update.";
    }
    direction.disabled = mode.value === "volume";
    form.append(controls, el("small", hint));
  }
  mode.onchange = configure;
  configure();
  async function save() {
    const spec = {
      type: "radar",
      mode: mode.value,
      title: title.value.trim(),
      direction: direction.value,
      interval: 1,
      cooldown: cooldown.valueAsNumber,
      floor: 0,
      seconds: 0,
    };
    for (const [k, node] of Object.entries(fields))
      spec[k] =
        node.type === "checkbox"
          ? node.checked
          : node.type === "number"
            ? node.valueAsNumber
            : node.value;
    spec.interval = Number(spec.interval);
    await post("/api/next/alerts", { market, spec });
    if (x.live()) {
      notice.textContent = "Saved to desktop · local alert log only";
      await refresh();
    }
  }
  function summary(r) {
    const o = r.report;
    if (!r.body.enabled) return "Paused";
    if (!o) return "Starting";
    if (o.reason) return o.reason;
    if (o.rows)
      return o.done + " / " + o.count + " · " + o.missing + " unavailable";
    if (o.value)
      return fmt(o.value.price, 3) + "% price · " + fmt(o.value.oi, 3) + "% OI";
    if (o.bands) return o.bands.length + " visible bands";
    if (o.peers)
      return (
        fmt(o.change, 4) +
        "% · " +
        o.peers.length +
        " peers · " +
        (o.state.active ?? "inside")
      );
    return (o.count ?? 0) + " recent prints";
  }
  async function refresh() {
    const seq = ++version,
      rows = await api("/api/next/radar");
    if (!x.live() || seq !== version) return;
    clear();
    wrap.replaceChildren();
    if (!rows.length) {
      wrap.append(el("p", "No market signals saved."));
      return;
    }
    wrap.append(
      table(
        ["Market", "Signal", "Latest evaluation", "Latest trigger", ""],
        rows.map((r) => {
          const toggle = async (patch) => {
            await post("/api/next/alerts", {
              id: r.id,
              revision: r.rev,
              ...patch,
            });
            if (x.live()) await refresh();
          };
          if (
            chart.checked &&
            r.market === market &&
            r.body.enabled &&
            t.series
          ) {
            for (const b of r.report?.bands ?? [])
              if (b.ready)
                lines.push({
                  series: t.series,
                  line: t.series.createPriceLine({
                    price: b.price,
                    color: b.side === "bid" ? "#48c791" : "#fa7279",
                    title: "Depth",
                    lineWidth: 1,
                    lineStyle: 2,
                  }),
                });
          }
          return [
            btn(r.market, () =>
              x.applyMarket(t.i, ...r.market.split("/"), false),
            ),
            r.body.title,
            summary(r),
            r.last[0] ? new Date(r.last[0].at).toLocaleTimeString() : "—",
            [
              btn("Evidence", () => {
                details.textContent = JSON.stringify(r, null, 2);
              }),
              btn(r.body.enabled ? "Pause" : "Resume", () =>
                toggle({ enabled: !r.body.enabled }),
              ),
              btn("Delete", () => {
                if (confirm(uiText("Delete")+" "+r.body.title+"?"))
                  return toggle({ remove: true });
              }),
            ],
          ];
        }),
      ),
    );
    for (const r of rows)
      if (r.body.enabled && r.report?.rows?.length) {
        const colored = bar(el("b", r.body.title));
        for (const v of r.report.rows) {
          const node = btn(v.market + " " + fmt(v.multiple, 2) + "×", () =>
            x.applyMarket(t.i, ...v.market.split("/"), false),
          );
          node.style.backgroundColor = v.hit
            ? "#a44826"
            : v.multiple >= 2
              ? "#70592d"
              : "#224036";
          colored.append(node);
        }
        wrap.append(colored);
      }
  }
  box.append(
    bar(
      field("Monitor", mode),
      field("Signal name", title),
      field("Direction", direction),
      field("Cooldown seconds", cooldown),
    ),
    form,
    bar(
      btn("Create market alert", save, true),
      field("Show sustained bands while open", chart),
      notice,
    ),
    el(
      "small",
      "Saved monitors run while the desktop is open, including with charts closed. Disabled sources and the alert blacklist still apply. Pausing or deleting stops the monitor.",
    ),
    wrap,
    details,
  );
  chart.onchange = x.safe(refresh);
  x.every(3000, refresh);
  return refresh();
}
