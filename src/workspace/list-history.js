// Shared hour window for visible sparklines and the selected market.
export function hourlyWindow(
  bars,
  end = Math.floor(Date.now() / 3600000) * 3600,
) {
  const byTime = new Map(
    bars
      .filter((b) => b.time < end && !b.partial && Number.isFinite(b.close))
      .map((b) => [b.time, b]),
  );
  const window = Array.from({ length: 48 }, (_, i) =>
    byTime.get(end - (48 - i) * 3600),
  );
  const last = window
    .slice(-24)
    .filter((b) => Number.isFinite(b?.low) && Number.isFinite(b?.high));
  const closes = window.map((b) => b?.close ?? null),
    values = closes.filter(Number.isFinite);
  const lo = Math.min(...values),
    hi = Math.max(...values);
  return {
    points: closes.map((p) =>
      p === null ? null : hi === lo ? 0.5 : (p - lo) / (hi - lo),
    ),
    count: last.length,
    low: last.length === 24 ? Math.min(...last.map((b) => b.low)) : null,
    high: last.length === 24 ? Math.max(...last.map((b) => b.high)) : null,
    up: values.at(-1) >= values[0],
  };
}
export function listHistory(x, details, marketKeys, all, data, quotes) {
  const { box, api, el, bar, btn, fmt } = x;
  const pending = new Map(),
    active = new Map(),
    cache = new Map();
  let selected = null,
    revision = 0;
  const close = () => {
    selected = null;
    revision++;
    details.replaceChildren();
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && target.isConnected)
          pending.set(target, target.dataset.key);
        else {
          pending.delete(target);
          active.get(target)?.abort();
        }
      }
      pump();
    },
    { root: box.parentElement },
  );
  function reset() {
    observer.disconnect();
    pending.clear();
    for (const [node, controller] of active)
      if (node !== details) controller.abort();
  }
  x.dispose(() => {
    reset();
    active.get(details)?.abort();
    revision++;
  });
  async function fetch(key, signal) {
    const [venue, pair] = key.split("/");
    if (x.app().disabledVenues?.includes(venue) || !marketKeys.has(key))
      throw Error("Source unavailable");
    const end = Math.floor(Date.now() / 3600000) * 3600,
      id = key + "/" + end;
    if (cache.has(id)) return cache.get(id);
    const response = await api(
      "/api/candles?" + new URLSearchParams({ venue, pair, interval: 60 }),
      { signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]) },
    );
    const result = hourlyWindow(response.bars ?? response, end);
    if (cache.size >= 160) cache.delete(cache.keys().next().value);
    cache.set(id, result);
    return result;
  }
  function paint(node, { points, up }) {
    const g = node.getContext("2d");
    g.clearRect(0, 0, node.width, node.height);
    g.strokeStyle = up ? "#6ee4ac" : "#ff7777";
    g.lineWidth = 2;
    g.beginPath();
    let gap = true;
    points.forEach((p, i) => {
      if (p === null) {
        gap = true;
        return;
      }
      const x = 1 + (i * 198) / 47,
        y = 20 + (0.5 - p) * 34;
      if (gap) g.moveTo(x, y);
      else g.lineTo(x, y);
      gap = false;
    });
    g.stroke();
    node.title =
      points.filter(Number.isFinite).length + " of 48 confirmed hourly closes";
  }
  function pump() {
    while (pending.size && active.size < 3 && x.live()) {
      const entry = [...pending].find(([node]) => !active.has(node));
      if (!entry) break;
      const [node, key] = entry;
      pending.delete(node);
      if (!node.isConnected || node.dataset.key !== key) continue;
      const controller = new AbortController();
      active.set(node, controller);
      fetch(key, controller.signal)
        .then((series) => {
          if (
            x.live() &&
            !controller.signal.aborted &&
            node.isConnected &&
            node.dataset.key === key
          )
            paint(node, series);
        })
        .catch(() => {
          if (!controller.signal.aborted && node.isConnected && node.dataset.key === key)
            node.title = "History unavailable";
        })
        .finally(() => {
          active.delete(node);
          pump();
        });
    }
  }
  function show(key) {
    active.get(details)?.abort();
    const controller = new AbortController(),
      version = ++revision;
    active.set(details, controller);
    selected = key;
    const d = data(key),
      info = marketKeys.get(key),
      day = quotes.get(d.venue)?.[d.pair],
      range = el("span", "Checking 24h range…");
    const disabled = x.app().disabledVenues?.includes(d.venue) || !info;
    const open = btn("Open market", () =>
      x.applyMarket(x.t.i, d.venue, d.pair, false),
    );
    const alert = btn("Market alert", () =>
      x.ruleDialog(null, {
        kind: "price crossing",
        venue: d.venue,
        pair: d.pair,
      }),
    );
    open.disabled = disabled;
    alert.disabled =
      disabled || !x.app().ruleVenues?.["price crossing"]?.includes(d.venue);
    details.replaceChildren(
      x.cards({
        Market: key,
        Tick: fmt(info?.tick, 12),
        "Opening price": fmt(day?.open, 9),
        "Last price": fmt(d.last, 9),
        "24h turnover": fmt(d.volume) + " " + d.pair.split("-").at(-1),
        "Change %": fmt(d.change),
        Status: disabled
          ? "Source unavailable"
          : !day
            ? "Missing"
            : d.time && Date.now() - d.time > 60000
              ? "Stale"
              : d.time
                ? "Live quote"
                : "Daily snapshot",
        "Quote time": d.time ? x.date(d.time) : "Unavailable",
        "Linked lists": all
          .filter((l) =>
            l.markets.some((m) => m.venue === d.venue && m.pair === d.pair),
          )
          .map((l) => l.name)
          .join(", "),
      }),
      bar(open, alert, btn("Close details", close), range),
    );
    fetch(key, controller.signal)
      .then((r) => {
        if (x.live() && selected === key && revision === version)
          range.textContent =
            r.count === 24
              ? "24 closed hours · " + fmt(r.low, 9) + " – " + fmt(r.high, 9)
              : "24h range unavailable · " + r.count + "/24 hours";
      })
      .catch(() => {
        if (revision === version) range.textContent = "Range unavailable";
      })
      .finally(() => {
        if (active.get(details) === controller) active.delete(details);
        pump();
      });
  }
  return {
    observe: (node) => observer.observe(node),
    reset,
    show,
    close,
    selected: () => selected,
  };
}
