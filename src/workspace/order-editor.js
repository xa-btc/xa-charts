import { priceAtTick } from "/market-price.js";
export function orderEditor(x, a, fields) {
  const { box, bar, btn, el, field, input, select, t, c, market, fmt } = x;
  const {
    side,
    type,
    qty,
    price,
    stop,
    riskStop,
    target,
    fee,
    slip,
    order,
    cap,
    maxFill,
  } = fields;
  const tif = select(["GTC", "GTD", "IOC"]),
    expiry = input("", "datetime-local"),
    limit = input("", "number"),
    trail = input("", "number"),
    reduce = input(false, "checkbox");
  const second = field("Stop limit price", limit),
    distance = field("Trail distance", trail),
    until = field("Expire UTC", expiry);
  const status = el("small"),
    handles = input(false, "checkbox"),
    caption = el("b");
  const tick =
    t.tick > 0
      ? t.tick
      : x.app().catalogs[c.venue]?.find((p) => p.pair === c.pair)?.tick;
  const product = x.app().catalogs[c.venue]?.find((p) => p.pair === c.pair);
  const increment =
    Number(product?.quantityStep || product?.baseIncrement) || 1e-8;
  const snap = (v) => priceAtTick(v, tick);
  const snapSize = (v) =>
    Number((Math.floor(v / increment + 1e-9) * increment).toPrecision(14));
  let editing = null,
    drag = null;
  const overlay = el("div", "", "paperLayer nxOrderOverlay");
  t.host.append(overlay);
  // Settlement charges commission on the slipped execution price.
  const cost = (entry, exit) => {
    const commission = +fee.value / 10000, impact = +slip.value / 10000;
    const direction = side.value === "buy" ? 1 : -1;
    return (entry + exit) * (commission + impact)
      + direction * (entry - exit) * commission * impact;
  };
  function estimate() {
    const entry = ["market", "trailing"].includes(type.value)
      ? t.lastQuote?.price
      : type.value === "stop-limit"
        ? +limit.value
        : +price.value;
    const trigger =
      type.value === "bracket"
        ? +stop.value
        : type.value === "trailing"
          ? entry + (side.value === "buy" ? 1 : -1) * +trail.value
          : +riskStop.value;
    const size = +qty.value;
    if (!(entry > 0 && size > 0)) {
      status.textContent = "Enter positive price and size";
      return;
    }
    const fees = size * cost(entry, 0);
    const unit = c.pair.split("-").at(-1);
    const loss =
      trigger > 0
        ? size * (Math.abs(entry - trigger) + cost(entry, trigger))
        : null;
    status.textContent =
      "Estimate · " +
      unit +
      " · gross " +
      fmt(entry * size, 8) +
      " · entry costs " +
      fmt(fees, 8) +
      " · risk " +
      fmt(loss, 8) +
      " · " +
      (side.value === "buy"
        ? "cash " + fmt(entry * size + fees, 8)
        : "proceeds " + fmt(entry * size - fees, 8));
  }
  function redraw() {
    estimate();
    if (drag || !x.live()) return;
    overlay.replaceChildren();
    if (!handles.checked || !t.bars.length) return;
    const area = t.chart.paneSize(0);
    const tag = (name, control, base, color, pos, size = false) => {
      if (!(+base > 0)) return;
      const y = t.series.priceToCoordinate(+base);
      if (y == null || !Number.isFinite(y)) return;
      const handle = el(
        "button",
        name + " " + fmt(+control.value, 10),
        "nxOrderHandle",
      );
      handle.type = "button";
      handle.dataset.orderField = name;
      handle.setAttribute("aria-label", "Drag " + name);
      handle.style.cssText =
        "position:absolute;z-index:7;pointer-events:auto;touch-action:none;cursor:" +
        (size ? "ew-resize" : "ns-resize") +
        ";left:" +
        pos +
        "%;top:" +
        Math.min(area.height - 22, Math.max(0, y - 10)) +
        "px;background:" +
        color +
        ";padding:3px 6px;color:#fff;border:1px solid #ffffff44";
      overlay.append(handle);
      handle.onpointerdown = (e) => {
        if (e.button !== 0 || drag) return;
        e.preventDefault();
        e.stopPropagation();
        drag = { control, original: control.value, x: e.clientX };
        handle.setPointerCapture(e.pointerId);
      };
      handle.onpointermove = (e) => {
        if (!drag || !handle.hasPointerCapture(e.pointerId)) return;
        const py = e.clientY - t.host.getBoundingClientRect().top;
        const value = size
          ? snapSize(
              Math.max(
                increment,
                +drag.original * Math.exp((e.clientX - drag.x) / 110),
              ),
            )
          : snap(t.series.coordinateToPrice(py));
        if (value > 0 && Number.isFinite(value)) {
          control.value = value;
          handle.textContent = name + " " + fmt(value, 10);
          if (!size) handle.style.top = py - 10 + "px";
          estimate();
        }
      };
      handle.onpointerup = () => {
        drag = null;
        redraw();
      };
      handle.onpointercancel = cancelDrag;
      handle.onkeydown = (e) => {
        if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
        e.preventDefault();
        e.stopPropagation();
        const d = e.key === "ArrowUp" ? 1 : -1;
        const v = size
          ? snapSize(+control.value + d * increment)
          : snap(+control.value + d * (tick ?? 1e-8));
        if (v > 0) control.value = v;
        redraw();
        overlay.querySelector('[data-order-field="' + name + '"]')?.focus();
      };
    };
    const p = ["trailing", "market"].includes(type.value)
      ? t.lastQuote?.price
      : +price.value || t.lastQuote?.price;
    if (!["market", "trailing"].includes(type.value))
      tag(
        type.value === "bracket"
          ? "Target"
          : type.value === "stop" || type.value === "stop-limit"
            ? "Trigger"
            : "Entry",
        price,
        p,
        "#22588b",
        7,
      );
    tag("Size", qty, p, "#4e5281", 55, true);
    const low = type.value === "bracket" ? stop : riskStop;
    tag("Stop", low, +low.value, "#8b3241", 28);
    if (type.value !== "bracket")
      tag("Target", target, +target.value, "#146947", 38);
    if (type.value === "stop-limit")
      tag("Limit", limit, +limit.value, "#116b78", 48);
  }
  function cancelDrag() {
    if (drag) {
      drag.control.value = drag.original;
      drag = null;
      redraw();
    }
  }
  function restore() {
    cancelDrag();
    editing = null;
    handles.checked = false;
    type.disabled = false;
    side.disabled = false;
    caption.textContent = "New order · " + a.name;
    order.textContent = "Place simulated order";
    undo.hidden = true;
    type.value = "market";
    tif.value = "GTC";
    maxFill.value = "";
    reduce.checked = false;
    type.onchange();
    change();
  }
  const undo = btn("Cancel edit", restore);
  undo.hidden = true;
  function edit(o) {
    if (o.market !== market) {
      x.applyMarket(t.i, ...o.market.split("/"), false);
      return;
    }
    const group = a.orders.filter((v) => v.group && v.group === o.group);
    const item = group.find((v) => v.type === "limit") ?? o;
    if (item.triggered || group.some((v) => v.triggered))
      throw Error(
        "Order already triggered. Refresh and review the remaining quantity.",
      );
    editing = item;
    caption.textContent =
      "Edit " +
      a.name +
      " · " +
      item.id.slice(0, 8) +
      " · revision " +
      a.revision;
    type.value = o.group ? "bracket" : item.type;
    side.value = item.side;
    qty.value = item.qty;
    price.value = item.trigger;
    stop.value = group.find((v) => v.type === "stop")?.trigger ?? "";
    limit.value = item.limit ?? "";
    trail.value = item.trail ?? "";
    fee.value = item.fee;
    slip.value = item.slippage;
    maxFill.value = item.maxFill ?? "";
    tif.value = item.tif ?? "GTC";
    expiry.value = item.expires
      ? new Date(item.expires).toISOString().slice(0, 19)
      : "";
    reduce.checked = !!item.reduceOnly;
    handles.checked = true;
    order.textContent = "Commit amendment";
    undo.hidden = false;
    type.onchange();
    type.disabled = true;
    side.disabled = true;
    change();
    order.scrollIntoView({ block: "nearest" });
  }
  function escape(e) {
    if (e.key !== "Escape") return;
    if (drag || editing || handles.checked) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (drag) cancelDrag();
      else restore();
    }
  }
  function change() {
    second.hidden = type.value !== "stop-limit";
    distance.hidden = type.value !== "trailing";
    until.hidden = tif.value !== "GTD";
    cap.hidden = type.value === "market" && tif.value !== "IOC";
    if (editing) side.disabled = true;
    if (type.value === "bracket") reduce.checked = true;
    reduce.disabled = type.value === "bracket";
    redraw();
  }
  for (const control of [
    type,
    side,
    qty,
    price,
    stop,
    riskStop,
    target,
    fee,
    slip,
    limit,
    trail,
    tif,
    handles,
  ])
    control.addEventListener("input", change);
  for (const control of [price, stop, riskStop, target, trail, limit])
    control.addEventListener("change", () => {
      if (+control.value > 0) control.value = snap(+control.value);
      change();
    });
  for (const control of [qty, maxFill])
    control.addEventListener("change", () => {
      if (+control.value > 0) control.value = snapSize(+control.value);
      change();
    });
  window.addEventListener("keydown", escape, true);
  t.chart.timeScale().subscribeVisibleLogicalRangeChange(redraw);
  x.dispose(() => {
    overlay.remove();
    window.removeEventListener("keydown", escape, true);
    try {
      t.chart.timeScale().unsubscribeVisibleLogicalRangeChange(redraw);
    } catch {}
  });
  caption.textContent = "New order · " + a.name;
  box.append(
    bar(
      caption,
      field("Time in force", tif),
      until,
      second,
      distance,
      field("Reduce only", reduce),
      field("Chart handles", handles),
      undo,
    ),
    status,
  );
  change();
  return {
    edit,
    snapSize,
    cost,
    restore,
    change,
    reduce,
    values: () => ({
      ...(editing ? { kind: "amend", order: editing.id } : {}),
      tif: tif.value,
      expires: expiry.value ? Date.parse(expiry.value + "Z") : null,
      limit: limit.value,
      trail: trail.value,
      reduceOnly: reduce.checked,
    }),
  };
}
