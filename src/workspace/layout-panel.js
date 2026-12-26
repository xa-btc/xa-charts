import {uiText,uiMessage} from "./workspace-controls.js";
import {
  independentLayout,
  layoutName,
  portableAppearance,
} from "./layout-copies.mjs";
import { dependencies, templateReview } from "./study-plans.mjs";

export function localLayouts(x) {
  const {
    c,
    t,
    box,
    bar,
    btn,
    input,
    field,
    select,
    el,
    read,
    show,
    snapshotWorkspace,
    openWorkspace,
  } = x;
  const headerKey = "xiew.profiles",
    slotKey = "xa.next.layouts",
    metaKey = "xa.next.layoutMeta",
    archiveKey = "xa.next.archived";
  const previous = new Map(
    [headerKey, slotKey, metaKey, archiveKey].map((k) => [
      k,
      localStorage.getItem(k),
    ]),
  );
  const profile = JSON.parse(previous.get(headerKey) ?? "{}");
  const slots = { ...read("layouts", {}), ...profile },
    meta = read("layoutMeta", {}),
    archived = read("archived", {});
  const names = Object.keys(slots).sort(
    (a, b) =>
      Number(!!meta[b]?.favorite) - Number(!!meta[a]?.favorite) ||
      a.localeCompare(b),
  );
  const name = input(x.activeProfile() || "Trading"),
    list = select(
      names.map((n) => [
        n,
        (meta[n]?.favorite ? "★ " : "") +
          n +
          (meta[n]?.default ? " · default" : ""),
      ]),
      x.activeProfile(),
    );
  const trash = select(Object.keys(archived)),
    summary = el("small"),
    preview = el("div");
  const valid = (allow = null) =>
    layoutName(name.value, [...names, ...Object.keys(archived)], allow);
  const saved = () => {
    if (!Object.hasOwn(slots, list.value)) throw Error("Select a saved layout");
    return structuredClone(slots[list.value]);
  };
  function commit(extra = new Map()) {
    for (const [key, old] of previous)
      if (localStorage.getItem(key) !== old)
        throw Error("Workspaces changed in another tab. Reopen Layouts.");
    const changes = new Map([
      [slotKey, JSON.stringify(slots)],
      [headerKey, JSON.stringify(slots)],
      [metaKey, JSON.stringify(meta)],
      [archiveKey, JSON.stringify(archived)],
      ...extra,
    ]);
    x.writeWorkspaceChanges(changes);
    show();
  }
  function info() {
    const n = list.value,
      p = slots[n],
      m = meta[n];
    summary.textContent = p
      ? "Revision " +
        (m?.revision ?? 1) +
        " · " +
        p.cells.filter(Boolean).length +
        " charts · " +
        (p.drawings ?? []).reduce((a, d) => a + d.document.drawings.length, 0) +
        " local drawings"
      : "Save this workspace to begin.";
    preview.replaceChildren();
  }
  info();
  list.onchange = info;
  trash.onchange = () => preview.replaceChildren();
  const bump = (n, changes = {}) => {
    meta[n] = {
      ...meta[n],
      ...changes,
      revision: (meta[n]?.revision ?? (slots[n] ? 1 : 0)) + 1,
      stamp: Date.now(),
    };
  };
  const saveLayout = () => {
    const n = valid(name.value.trim()),
      current = slots[n];
    if (current && !confirm((document.documentElement.lang==="en"?"Save a new revision of ":uiText("Save revision")+" · ") + n + "?")) return;
    const body = snapshotWorkspace();
    bump(n);
    slots[n] = body;
    const changes = new Map();
    x.restoreTileInputs(changes, body, n);
    for (const d of body.drawings ?? [])
      changes.set(x.drawingKey(n, d.venue, d.pair), JSON.stringify(d.document));
    commit(changes);
  };
  const dependenciesFor = async (n, p) => {
    const alerts = (await x.api("/api/next/alerts")).alerts;
    const keys = new Set(
      p.cells.filter(Boolean).map((c) => x.drawingKey(n, c.venue, c.pair)),
    );
    return alerts.filter((r) => r.body.link && keys.has(r.body.link));
  };
  async function duplicate() {
    const n = valid(),
      origin = list.value,
      body = saved(),
      linked = await dependenciesFor(origin, body);
    if (!x.live() || origin !== list.value) return;
    if (
      linked.length &&
      !confirm(
        uiMessage("Duplicate this layout without its alerts? Linked alerts ({{count}}) will stay with {{name}}.",{count:linked.length,name:origin}),
      )
    )
      return;
    bump(n);
    slots[n] = independentLayout(body);
    const changes = new Map();
    for (const d of slots[n].drawings ?? [])
      changes.set(x.drawingKey(n, d.venue, d.pair), JSON.stringify(d.document));
    commit(changes);
  }
  async function rename() {
    const n = valid(),
      old = list.value,
      p = saved(),
      linked = await dependenciesFor(old, p);
    if (!x.live() || list.value !== old) return;
    if (linked.length)
      throw Error(
        "Unlink " +
          linked.length +
          " drawing alerts before renaming this layout",
      );
    const changes = new Map();
    for (const c of p.cells.filter(Boolean)) {
      const src = x.drawingKey(old, c.venue, c.pair),
        dst = x.drawingKey(n, c.venue, c.pair);
      const doc = x.readDrawings(old, c.venue, c.pair);
      if (doc) changes.set(dst, JSON.stringify(doc));
      changes.set(src, null);
    }
    x.restoreTileInputs(changes, p, n);
    const active = x.activeProfile() === old;
    if (active) changes.set(x.activeNameKey, n);
    slots[n] = p;
    meta[n] = meta[old];
    bump(n);
    delete meta[old];
    delete slots[old];
    commit(changes);
    if (active) location.reload();
  }
  function archive() {
    const body = saved(),
      n = list.value;
    archived[n] = { body, meta: meta[n] ?? {}, time: Date.now() };
    delete meta[n];
    delete slots[n];
    commit();
  }
  function restore() {
    const n = trash.value,
      item = archived[n];
    if (!item || slots[n])
      throw Error("Select an archived layout with an unused name");
    slots[n] = item.body;
    meta[n] = { ...item.meta, default: false };
    bump(n);
    delete archived[n];
    commit();
  }
  async function erase() {
    const n = trash.value,
      p = archived[n]?.body;
    if (!p) throw Error("Select an archived workspace");
    const linked = await dependenciesFor(n, p);
    if (!x.live() || trash.value !== n) return;
    preview.replaceChildren(
      el(
        "p",
        n +
          " · " +
          p.cells.filter(Boolean).length +
          " charts · " +
          (p.drawings ?? []).length +
          " drawing documents · " +
          linked.length +
          " linked rules",
      ),
    );
    if (linked.length || x.activeProfile() === n) {
      preview.append(
        el("p", "Switch workspaces and unlink drawing alerts before deleting."),
      );
      return;
    }
    preview.append(
      btn("Permanently delete " + n, async () => {
        if (
          !confirm(uiText("Delete the archived layout and its local drawing copies?"))
        )
          return;
        const dependencies = await dependenciesFor(n, p);
        if (!x.live() || n !== trash.value) return;
        if (dependencies.length || x.activeProfile() === n)
          throw Error("The layout is in use. Preview the dependencies again.");
        const changes = new Map();
        for (const c of p.cells.filter(Boolean))
          changes.set(x.drawingKey(n, c.venue, c.pair), null);
        delete archived[n];
        commit(changes);
      }),
    );
  }
  box.append(
    el("h4", "Workspaces"),
    bar(
      field("Name", name),
      btn("Save current", saveLayout, true),
      field("Saved layout", list),
      btn("Open", () => openWorkspace(list.value, saved())),
      btn("Duplicate", duplicate),
      btn("Rename layout", rename),
      btn("Toggle favorite", () => {
        saved();
        bump(list.value, { favorite: !meta[list.value]?.favorite });
        commit();
      }),
      btn("Set startup default", () => {
        saved();
        for (const item of Object.values(meta)) item.default = false;
        bump(list.value, { default: true });
        commit();
      }),
      btn("Archive", archive),
      summary,
    ),
    bar(
      btn("Detach chart", () =>
        x.newWorkspaceWindow(x.market, snapshotWorkspace(), true),
      ),
      btn("Open independent tab", () =>
        x.newWorkspaceWindow(
          name.value.trim() || "Workspace",
          snapshotWorkspace(),
        ),
      ),
    ),
  );
  if (Object.keys(archived).length)
    box.append(
      bar(
        field("Archived layouts", trash),
        btn("Restore layout", restore),
        btn("Review deletion", erase),
      ),
      preview,
    );
  chartTemplates(x);
}
function chartTemplates(x) {
  const {
    box,
    c,
    t,
    read,
    store,
    bar,
    field,
    input,
    btn,
    el,
    api,
    treeItems,
    snapshotObjects,
    cell,
  } = x;
  const withPair = input(false, "checkbox"),
    withTime = input(false, "checkbox"),
    withLook = input(true, "checkbox"),
    feedback = el("small");
  const indicators = () =>
    snapshotObjects(
      t,
      treeItems(t).filter((item) => item.kind === "indicator"),
    );
  const check = () => JSON.stringify([c, indicators(), x.appearance(t.i)]);
  async function save() {
    const items = indicators(),
      before = check(),
      { issues, versions } = await dependencies(api, items);
    if (!x.live() || before !== check())
      throw Error("Chart changed. Save again.");
    if (issues.length) throw Error(issues.join(" · "));
    const preset = {
      version: 1,
      venue: c.venue,
      pair: c.pair,
      interval: c.interval,
      priceScale: c.priceScale,
      look: portableAppearance(x.appearance(t.i)),
      studies: {
        version: 2,
        list: c.nextStudies ?? [],
        settings: c.nextPanes ?? {},
        items,
        versions,
        meta: c.treeMeta,
      },
    };
    store("chartTemplate", preset);
    feedback.textContent =
      "Saved " +
      preset.studies.list.length +
      " studies and " +
      items.length +
      " indicators";
  }
  async function apply() {
    const template = read("chartTemplate", null);
    if (template?.version !== 1) throw Error("Save a chart template first");
    const { studies } = template,
      before = check(),
      catalog = await dependencies(api, studies.items);
    if (!x.live() || before !== check())
      throw Error("Chart changed. Apply again.");
    const review = templateReview(c, studies, "Replace", indicators(), catalog);
    if (review.issues.length) throw Error(review.issues.join(" · "));
    const patch = review.changes;
    if (withPair.checked) {
      if (
        !x.app().catalogs[template.venue]?.some((m) => m.pair === template.pair)
      )
        throw Error("Template pair unavailable");
      patch.venue = template.venue;
      patch.pair = template.pair;
    }
    if (withTime.checked) patch.interval = template.interval;
    const values = new Map();
    for (const item of studies.items.filter((i) => !i.profile)) {
      values.set(x.inputKey(item.id, t.i), JSON.stringify(item.inputs ?? {}));
      values.set(x.styleKey(item.id, t.i), JSON.stringify(item.style));
    }
    if (withLook.checked) {
      patch.priceScale = template.priceScale;
      const prefs = JSON.parse(
        localStorage.getItem(x.appearanceKey) ?? '{"tiles":{},"common":{}}',
      );
      prefs.tiles[t.i] = {
        ...prefs.tiles[t.i],
        ...portableAppearance(template.look),
      };
      values.set(x.appearanceKey, JSON.stringify(prefs));
    }
    const finish = x.beginEdit(
      [t],
      studies.items.map((i) => i.id),
      null,
      Object.keys(patch),
      [x.appearanceKey],
    );
    const copy = structuredClone(x.settings);
    Object.assign(copy.cells[t.i], patch);
    values.set(x.workspaceKey, JSON.stringify(copy));
    x.writeWorkspaceChanges(values);
    Object.assign(cell(t.i), patch);
    finish();
    x.save();
    x.applyAppearance(t, c);
    x.reset(t);
    feedback.textContent = "Applied · Ctrl+Z to undo";
  }
  box.append(
    bar(
      field("Include symbol", withPair),
      field("Include timeframe", withTime),
      field("Include appearance", withLook),
      btn("Save chart template", save),
      btn("Apply chart template", apply),
      feedback,
    ),
  );
}
