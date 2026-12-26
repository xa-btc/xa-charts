function locate(node, x, y) {
  node.style.left =
    Math.max(4, Math.min(x, innerWidth - node.offsetWidth - 4)) + "px";
  node.style.top =
    Math.max(4, Math.min(y, innerHeight - node.offsetHeight - 4)) + "px";
}
export function installContext(ctx, show, btn) {
  const { tiles, el, treeItems, editObjects } = ctx;
  let menu, dispose, origin;
  function close(focus = false) {
    menu?.remove();
    menu = null;
    if (focus && origin?.isConnected) origin.focus({ preventScroll: true });
  }
  function open(x, y, label, actions) {
    close();
    dispose?.();
    origin = document.activeElement;
    menu = el("div", "", "nxContext");
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", label);
    menu.append(el("small", label));
    for (const [name, command, disabled] of actions) {
      const b = btn(name, () => {
        close(true);
        return command();
      });
      b.disabled = !!disabled;
      b.setAttribute("role", "menuitem");
      menu.append(b);
    }
    document.body.append(menu);
    locate(menu, x, y);
    menu.querySelector("button:enabled")?.focus({ preventScroll: true });
  }
  function inspector(t, item, series, x, y) {
    dispose?.();
    const root = el("section", "", "nxInspector"),
      grip = el("strong", item.name + " · Line color"),
      input = el("input");
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", "Plot properties");
    grip.tabIndex = 0;
    input.type = "color";
    input.setAttribute("aria-label", "Line color");
    input.value = item.style.color ?? series.options().color ?? "#40a5dd";
    const initial = series.options().color,
      previous = item.style.color;
    function checked() {
      if (!t.alive || ctx.current() !== t) return null;
      const obj = treeItems(t).find((v) => v.key === item.key);
      const active =
        t.overlays?.includes(series) ||
        t.comparisons?.get(item.id)?.series === series;
      return active &&
        obj &&
        !obj.locked &&
        !obj.hidden &&
        obj.style.color === previous
        ? obj
        : null;
    }
    const timer = setInterval(() => {
      if (!checked()) dismiss();
    }, 250);
    function dismiss(save = false) {
      clearInterval(timer);
      const current = checked();
      try {
        if (t.alive) series.applyOptions({ color: initial });
      } catch {}
      root.remove();
      dispose = null;
      if (save && current) editObjects(t, [current], "color", input.value);
      if (origin?.isConnected) origin.focus({ preventScroll: true });
    }
    dispose = () => dismiss();
    input.oninput = () =>
      checked() ? series.applyOptions({ color: input.value }) : dismiss();
    let offset;
    grip.onpointerdown = (e) => {
      offset = [e.clientX - root.offsetLeft, e.clientY - root.offsetTop];
      grip.setPointerCapture(e.pointerId);
    };
    grip.onpointermove = (e) => {
      if (grip.hasPointerCapture(e.pointerId))
        locate(root, e.clientX - offset[0], e.clientY - offset[1]);
    };
    grip.onkeydown = (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      e.stopPropagation();
      locate(
        root,
        root.offsetLeft +
          (e.key === "ArrowLeft" ? -10 : e.key === "ArrowRight" ? 10 : 0),
        root.offsetTop +
          (e.key === "ArrowUp" ? -10 : e.key === "ArrowDown" ? 10 : 0),
      );
    };
    root.append(
      grip,
      input,
      btn("Apply color", () => dismiss(true)),
      btn("Cancel", () => dismiss()),
    );
    document.body.append(root);
    locate(root, x, y);
    grip.focus();
  }
  function chartContext(t, x, y, target) {
    ctx.focus(t.i);
    const swap=["Swap Chart Locations",()=>ctx.chooseChartSwap(t),tiles().length<2];
    const box = t.host.getBoundingClientRect(),
      left = t.chart.priceScale("left").width(),
      right = t.chart.priceScale("right").width(),
      local = x - box.left - left;
    const panels = (names) => names.map((name) => [name, () => show(name)]);
    const shortcut = (id) => () => document.getElementById(id)?.click();
    const legend = target.closest(".legendRow");
    if (!legend && (local < 0 || x >= box.right - right)) {
      const side = local < 0 ? "left" : "right",
        axis = t.chart.priceScale(side);
      return open(x, y, side + " price scale", [
        ["Auto scale", () => axis.applyOptions({ autoScale: true })],
        [
          "Invert scale",
          () => axis.applyOptions({ invertScale: !axis.options().invertScale }),
        ],
        ["Scale settings", shortcut("chartSettings")],swap,
      ]);
    }
    if (!legend && y >= box.bottom - t.chart.timeScale().height())
      return open(x, y, "Time scale", [
        ["Fit content", () => t.chart.timeScale().fitContent()],swap,
        ["Reset chart view", shortcut("resetChart")],
      ]);
    const items = treeItems(t);
    let item = items.find((o) => o.key === legend?.dataset.indicator),
      series;
    const rows = (t.plotRows ?? []).map((p, i) => ({
      id: p.nextId,
      s: t.overlays?.[i],
    }));
    for (const [id, line] of t.comparisons ?? [])
      rows.push({ id, s: line.series });
    const logical = t.chart.timeScale().coordinateToLogical(local);
    let best = 8;
    for (const row of rows) {
      if (!row.s || !row.s.options().visible) continue;
      if (legend) {
        if (item && row.id === item.id) series = row.s;
        continue;
      }
      if (logical == null) continue;
      const sample = row.s.dataByIndex(Math.round(logical));
      const value = sample?.value ?? sample?.close;
      if (!Number.isFinite(value)) continue;
      const index = row.s.getPane().paneIndex();
      const pane = t.chart
        .panes()
        [index]?.getHTMLElement?.()
        ?.getBoundingClientRect();
      const py = row.s.priceToCoordinate(value);
      if (py == null) continue;
      const delta = Math.abs(y - (pane?.top ?? box.top) - py);
      if (delta < best) {
        const obj = items.find((o) => o.id === row.id);
        if (obj) {
          item = obj;
          series = row.s;
          best = delta;
        }
      }
    }
    if (item) {
      const now = () => treeItems(t).find((o) => o.key === item.key);
      const edit = (field, value) => () => {
        const o = now();
        if (o) editObjects(t, [o], field, value);
      };
      const settings = () => {
        const o = now();
        if (!o || o.locked) return;
        if (o.kind === "study")
          window.dispatchEvent(
            new CustomEvent("xa-next", {
              detail: { view: "Studies", editStudy: o.id },
            }),
          );
        else if (o.kind === "comparison") shortcut("compareMarkets")();
        else if (o.profile) shortcut("indicators")();
        else ctx.indicatorSettings(t, o.id);
      };
      const actions = [
        ["Settings", settings, item.locked],swap,
        [
          item.hidden ? "Show" : "Hide",
          edit("hidden", !item.hidden),
          item.locked,
        ],
        [
          item.locked ? "Unlock" : "Lock",
          edit("locked", !item.locked),
          item.parentLocked,
        ],
        ["Remove", edit("delete"), item.locked],
      ];
      if (
        series &&
        ["study", "comparison"].includes(item.kind) &&
        series.seriesType() === "Line"
      )
        actions.unshift([
          "Line properties",
          () => inspector(t, now(), series, x, y),
          item.locked || item.hidden,
        ]);
      return open(x, y, item.kind + " · " + item.name, actions);
    }
    const bar =
      logical == null ? null : t.series.dataByIndex(Math.round(logical));
    const coords = [bar?.low, bar?.high].map((v) =>
      v == null ? null : t.series.priceToCoordinate(v),
    );
    const candle =
      coords.every(Number.isFinite) &&
      y - box.top >= Math.min(...coords) - 5 &&
      y - box.top <= Math.max(...coords) + 5;
    const actions = panels([
      "Chart",
      "Studies",
      "Data",
      "Replay",
      "Alerts",
      "Paper",
      "Flow",
    ]);
    if (candle)
      actions.unshift([
        "Copy candle OHLC",
        () =>
          navigator.clipboard.writeText(
            [bar.open, bar.high, bar.low, bar.close].join(" "),
          ),
      ]);
    else actions.unshift(["Reset chart view", shortcut("resetChart")]);
    actions.unshift(swap);
    open(x, y, candle ? "Candle" : "Chart area", actions);
  }
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!menu?.contains(e.target)) close();
    },
    true,
  );
  window.addEventListener("resize", () => {
    for (const n of document.querySelectorAll(".nxInspector,.nxContext"))
      locate(n, n.offsetLeft, n.offsetTop);
  });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && (menu || dispose)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        close(true);
        dispose?.();
        return;
      }
      if (menu && ["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const list = [...menu.querySelectorAll("button:enabled")],
          i = list.indexOf(document.activeElement);
        list[
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? list.length - 1
              : (i + (e.key === "ArrowUp" ? -1 : 1) + list.length) % list.length
        ]?.focus();
        return;
      }
      if (
        ((e.key === "F10" && e.shiftKey) || e.key === "ContextMenu") &&
        !e.target.closest("input,textarea,[contenteditable],dialog")
      ) {
        const target =
          e.target.closest(".treeFolder,.treeRow,.legendRow,.chart") ??
          ctx.current()?.host;
        if (!target) return;
        const rect = target.getBoundingClientRect();
        e.preventDefault();
        e.stopImmediatePropagation();
        target.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            clientX: rect.left + rect.width / 2,
            clientY: rect.top + rect.height / 2,
          }),
        );
      }
    },
    true,
  );
  document.addEventListener("contextmenu", (e) => {
    if (e.defaultPrevented || e.shiftKey) return;
    const folder = e.target.closest(".treeFolder");
    if (folder) {
      e.preventDefault();
      return open(
        e.clientX,
        e.clientY,
        "Object group",
        [...folder.querySelectorAll("button")].map((b) => [
          b.getAttribute("aria-label") || b.title || b.textContent,
          () => b.click(),
          b.disabled,
        ]),
      );
    }
    const target = e.target.closest(".chart,.legendRow");
    const t = target && tiles().find((t) => t.node.contains(e.target));
    if (t) {
      e.preventDefault();
      chartContext(t, e.clientX, e.clientY, e.target);
    }
  });
}
