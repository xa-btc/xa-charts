import { flowMode } from "./capabilities.mjs";
export function venuePanel(x) {
  const {
    market,
    box,
    el,
    bar,
    field,
    btn,
    input,
    table,
    fmt,
    post,
    c,
    t,
    dispose,
    app,
  } = x;
  const path = "/api/next/matrix?" + new URLSearchParams({ market });
  const asset = c.pair.split("-")[0],
    width = input(1, "number"),
    size = input(1, "number"),
    transfer = input(0, "number");
  const record = input(false, "checkbox"),
    repeat = input(false, "checkbox");
  const controls = el("details"),
    list = el("div"),
    status = el("small"),
    body = el("div"),
    history = el("div"),
    detail = el("pre");
  const options = new Map();
  for (const venue of [
    "Coinbase",
    "Binance",
    "Binance.US",
    "Bitget",
    "KuCoin",
    "Upbit",
  ]) {
    const found =
      app().catalogs[venue]?.some((p) => p.pair.startsWith(asset + "-")) &&
      !app().disabledVenues?.includes(venue);
    const use = input(
        !!found && ["Coinbase", "Binance", "Bitget", "KuCoin"].includes(venue),
        "checkbox",
      ),
      fee = input(10, "number");
    use.disabled = !found;
    fee.disabled = !found;
    options.set(venue, { use, fee });
    list.append(
      bar(
        field(venue, use),
        field(venue + " bps", fee),
        el(
          "small",
          !found
            ? "Unavailable"
            : flowMode(venue) === "live"
              ? "Live depth"
              : "Snapshot depth",
        ),
      ),
    );
  }
  controls.append(
    el("summary", "Books and fees · 10 bps default per side"),
    list,
  );
  let busy = false,
    run = 0;
  dispose(() => {
    run++;
  });
  const show = (data) => {
    detail.textContent = JSON.stringify(data, null, 2);
  };
  const open = (q) => x.applyMarket(t.i, q.venue, q.pair, false);
  function plot(points) {
    const canvas = el("canvas");
    canvas.width = 260;
    canvas.height = 45;
    const context = canvas.getContext("2d"),
      values = points.map((p) => p.value).filter(Number.isFinite);
    if (!values.length) return el("small", "No fresh peer set");
    const bound = Math.max(0.00001, ...values.map(Math.abs)),
      start = points[0].time,
      span = Math.max(1, points.at(-1).time - start);
    let last = null;
    context.fillStyle = "#273740";
    context.fillRect(0, 22, 260, 1);
    for (const p of points) {
      if (p.value == null) {
        last = null;
        continue;
      }
      const x = 1 + (258 * (p.time - start)) / span,
        y = 22 - (20 * p.value) / bound;
      context.fillStyle = context.strokeStyle =
        p.value >= 0 ? "#5fe2a8" : "#ff8490";
      if (last) {
        context.beginPath();
        context.moveTo(...last);
        context.lineTo(x, y);
        context.stroke();
      }
      context.fillRect(x - 1, y - 1, 2, 2);
      last = [x, y];
    }
    canvas.title = "±" + fmt(bound, 5) + "% · gaps mean unavailable";
    return canvas;
  }
  function drawHistory(h) {
    history.replaceChildren(
      el("h4", "Saved dislocations · " + h.count + " samples"),
    );
    if (!h.count) return;
    const stamp = input(
      new Date(h.last).toISOString().slice(0, 19),
      "datetime-local",
    );
    stamp.step = 1;
    history.append(
      el(
        "small",
        "Five-second slots · last 720 samples per asset · gaps have no qualifying peer set. Retains up to 2,880 samples across assets for one day.",
      ),
      bar(
        field("Sample UTC", stamp),
        btn("Inspect evidence", async () => {
          const bucket =
            Math.floor(Date.parse(stamp.value + "Z") / h.step) * h.step;
          const row = await post(path, { action: "record", bucket });
          if (x.live()) show(row ?? "No recording at that time");
        }),
      ),
      table(
        ["Venue", "Signed deviation from median", "Latest %"],
        Object.entries(h.series).map(([name, points]) => [
          name,
          plot(points),
          fmt(points.at(-1)?.value, 5),
        ]),
      ),
      el("h4", "Return timing · descriptive only"),
      table(
        [
          "Markets",
          "Earlier observed move",
          "Lag · s",
          "Train n / r",
          "Held out n / r",
          "Clock uncertainty · ms",
        ],
        h.lags.map((r) => [
          r.a + " / " + r.b,
          r.reason ?? (r.lag === 0 ? "Same slot" : r.lag > 0 ? r.a : r.b),
          r.ms == null ? "—" : Math.abs(r.ms) / 1000,
          r.train ? r.train.n + " / " + fmt(r.train.score, 3) : "—",
          r.test ? r.test.n + " / " + fmt(r.test.score, 3) : "—",
          fmt(r.uncertainty, 0),
        ]),
      ),
    );
  }
  function draw(data) {
    const { books, cells, prices, issues } = data;
    status.dataset.until = String(
      Math.min(data.at + 20000, ...books.map((b) => b.time + 12000)),
    );
    status.textContent =
      new Date(data.at).toLocaleTimeString() +
      " · " +
      books.length +
      " eligible books · " +
      prices.length +
      " direct markets";
    const label = (q) => btn(q.venue + " · " + q.pair, () => open(q));
    body.replaceChildren(
      el("h4", "Buy at row asks → sell at column bids · estimated net USD"),
      el(
        "small",
        "Includes displayed depth, modeled fees and one transfer. No fill or transfer is guaranteed.",
      ),
    );
    if (books.length >= 2)
      body.append(
        table(
          ["Buy ↓ / Sell →", ...books.map((b) => label(b))],
          books.map((b) => [
            label(b),
            ...books.map((s) => {
              const cell = cells.find(
                (v) => v.buy === b.venue && v.sell === s.venue,
              );
              if (!cell) return "—";
              const node = btn(
                cell.issue ??
                  (cell.net >= 0 ? "+" : "") +
                    fmt(cell.net, 6) +
                    " · " +
                    fmt(cell.percent, 4) +
                    "%",
                () =>
                  show({
                    at: data.at,
                    costs: data.config,
                    buy: b,
                    sell: s,
                    cell,
                  }),
              );
              if (!cell.issue)
                node.style.backgroundColor =
                  cell.net > 0 ? "#124b3b" : "#572b36";
              node.title = "Inspect snapshots, conversion and fees";
              return node;
            }),
          ]),
        ),
      );
    else
      body.append(
        el("small", "Waiting for two independent, synchronized books."),
      );
    for (const r of issues) body.append(el("p", r.venue + " · " + r.message));
    body.append(
      el("h4", "Last-price deviation · two independent peers required"),
      table(
        [
          "Market",
          "USD",
          "Peer median",
          "Deviation %",
          "Age · s",
          "Conversion",
        ],
        prices.map((q) => [
          label(q),
          fmt(q.usd, 9),
          fmt(q.basis, 9),
          fmt(q.percent, 5),
          fmt((data.at - q.time) / 1000, 1),
          btn((q.fx.depeg?"⚠ Depeg · ":"")+(q.fx.source ?? "USD"), () => show(q)),
        ]),
      ),
    );
    const levels = el("div", "", "nxDepthGrid");
    for (const side of ["bid", "ask"])
      levels.append(
        table(
          [side === "bid" ? "Bid USD" : "Ask USD", asset + " size", "Sources"],
          data[side]
            .slice(0, 12)
            .map((p) => [
              fmt(p.price, 10),
              fmt(p.size, 9),
              btn([...new Set(p.parts.map((v) => v.venue))].join(" + "), () =>
                show(p),
              ),
            ]),
        ),
      );
    body.append(
      el("h4", "Consolidated spot depth · bids rounded down, asks up"),
      levels,
    );
    drawHistory(data.history);
  }
  async function sample() {
    if (busy) return;
    busy = true;
    const seq = ++run;
    const selection = [...options].filter(
      ([, v]) => v.use.checked && !v.use.disabled,
    );
    try {
      const packet = await post(path, {
        action: "sample",
        size: size.valueAsNumber,
        width: width.valueAsNumber,
        transfer: transfer.valueAsNumber,
        record: record.checked,
        venues: selection.map(([k]) => k),
        fees: Object.fromEntries(
          selection.map(([k, v]) => [k, v.fee.valueAsNumber]),
        ),
      });
      if (seq === run && x.live()) draw(packet);
    } catch (error) {
      if (seq === run && x.live()) {
        body.replaceChildren();
        status.textContent = "Paused · " + error.message;
        repeat.checked = false;
      }
    } finally {
      busy = false;
    }
  }
  function invalidate() {
    run++;
    body.replaceChildren();
    detail.textContent = "";
    status.textContent = "Settings changed · refresh to apply";
  }
  for (const control of [
    width,
    size,
    transfer,
    ...[...options.values()].flatMap((v) => [v.use, v.fee]),
  ])
    control.oninput = invalidate;
  box.append(
    bar(
      field(asset + " size", size),
      field("USD price bin", width),
      field("Total transfer USD", transfer),
      btn("Refresh books", sample, true),
      field("Every 5s", repeat),
      field("Record locally", record),
      status,
    ),
    controls,
    el(
      "small",
      "Market data requests run only while this panel is open. Enable local recording only for feeds you may retain.",
    ),
    body,
    history,
    detail,
  );
  repeat.onchange = x.safe(() => {
    if (repeat.checked) return sample();
  });
  x.every(5000, () => {
    if (repeat.checked) return sample();
  });
  x.every(1000, () => {
    if (
      !repeat.checked &&
      body.childElementCount &&
      status.dataset.until &&
      Date.now() > +status.dataset.until
    ) {
      invalidate();
      status.textContent = "Depth expired · refresh books";
    }
  });
  const initial = run;
  x.api(path)
    .then((h) => {
      if (x.live() && run === initial) drawHistory(h);
    })
    .catch((e) => {
      if (x.live()) status.textContent = e.message;
    });
}
