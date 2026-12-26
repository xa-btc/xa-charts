import {
  clone,
  clamp,
  positive,
  unique,
  requireThat as check,
} from "./core.mjs";
import { createHash } from "node:crypto";
import { effective } from "./drawings.mjs";

// L01
export function applyLayout(chart, template, catalog) {
  const data = clone(template);
  check(!data.instances || !data.studies, "mixed study schema");
  const key = data.instances ? "instances" : "studies";
  const result = { ...chart };
  delete result.instances;
  delete result.studies;
  if (data.panes) result.panes = data.panes;
  if (data.theme) result.theme = data.theme;
  result[key] = unique(data[key] ?? [], (s) => s.id).map((s) => ({
    ...s,
    unavailable: !catalog.has(s.script ?? s.source),
  }));
  return result;
}
// L02
export class Tabs {
  tabs = new Map();
  open(id, layout) {
    check(!this.tabs.has(id), "tab exists");
    const token = crypto.randomUUID();
    this.tabs.set(id, { layout: clone(layout), token });
    return token;
  }
  update(id, token, data) {
    const tab = this.tabs.get(id);
    if (tab?.token !== token || !tab) return false;
    tab.data = clone(data);
    return true;
  }
  close(id) {
    this.tabs.delete(id);
  }
}
// L03
const hash = (text) => createHash("sha256").update(text).digest("hex");
export function snapshot(layout) {
  const body = JSON.stringify(layout);
  return { body, digest: hash(body) };
}
export function recover(newestFirst, validate) {
  for (const s of newestFirst) {
    if (typeof s?.body !== "string" || hash(s.body) !== s.digest) continue;
    try {
      const data = JSON.parse(s.body);
      if (validate(data)) return data;
    } catch {
      continue;
    }
  }
  throw Error("no valid snapshot");
}
// L04
export function fit(width, height, preferences) {
  check(
    positive(width) &&
      positive(height) &&
      preferences.weights.length &&
      preferences.weights.every(positive) &&
      Number.isFinite(preferences.panel),
    "dimensions",
  );
  const panel = width < 600 ? 0 : clamp(preferences.panel, 180, width - 400);
  // Use the same minimum plus proportional free space as C02.
  const total = preferences.weights.reduce((x, y) => x + y, 0);
  const extra = height - 60 * preferences.weights.length;
  let weight = 0,
    prior = 0;
  const heights = preferences.weights.map((w) => {
    weight += w;
    const end = Math.round((Math.max(0, extra) * weight) / total);
    const pixels = 60 + end - prior;
    prior = end;
    return pixels;
  });
  return { panel, overlay: !panel, heights, scroll: extra < 0 };
}
// L05
export function duplicate(
  layout,
  name,
  layouts,
  makeId = () => crypto.randomUUID(),
) {
  check(
    name.trim() &&
      !layouts.some((l) => l.name.toLowerCase() === name.trim().toLowerCase()),
    "layout name",
  );
  const next = clone(layout);
  next.id = makeId();
  next.rev = 0;
  next.name = name.trim();
  check(
    next.id !== layout.id && !layouts.some((l) => l.id === next.id),
    "layout ID",
  );
  function remap(rows, keepPrice = false) {
    const map = new Map(
      unique(rows, (r) => r.id).map((r) => [
        r.id,
        keepPrice && r.id === "price" ? "price" : makeId(),
      ]),
    );
    unique([...map.values()], (v) => v);
    return (key) => {
      check(map.has(key), "orphan");
      return map.get(key);
    };
  }
  const objects = next.objects ?? [];
  for (const o of objects) effective(objects, o.id, 1);
  const objectId = remap(objects),
    paneId = remap(next.panes ?? [], true);
  const studies = next.instances ?? next.studies ?? [];
  check(!next.instances || !next.studies, "mixed study schema");
  const studyId = remap(studies);
  for (const p of next.panes ?? []) p.id = paneId(p.id);
  for (const s of studies) {
    s.id = studyId(s.id);
    if (s.pane != null) s.pane = paneId(s.pane);
    for (const ref of s.sources ?? []) ref.id = studyId(ref.id);
  }
  for (const o of objects) {
    o.id = objectId(o.id);
    if (o.parent != null) o.parent = objectId(o.parent);
    if (o.pane != null) o.pane = paneId(o.pane);
    if (o.instance != null) o.instance = studyId(o.instance);
  }
  return next;
}
// L06
export function recipients(charts, source, channel) {
  const groups = charts.find((c) => c.id === source)?.sync[channel] ?? [];
  return unique(charts, (c) => c.id)
    .filter(
      (c) =>
        c.id !== source && c.sync[channel]?.some((g) => groups.includes(g)),
    )
    .map((c) => c.id);
}
// L07
export function windowBounds(saved, displays) {
  const d = displays.find((d) => d.id === saved.display);
  if (!d) return { dock: true };
  const width = Math.min(saved.width, d.width),
    height = Math.min(saved.height, d.height);
  return {
    display: d.id,
    width,
    height,
    x: clamp(saved.x, d.x, d.x + d.width - width),
    y: clamp(saved.y, d.y, d.y + d.height - height),
  };
}
// L08
export function reconcile(remote, local, base) {
  check(remote.id === local.id, "wrong document");
  return remote.rev === base
    ? { saved: { ...clone(local), rev: base + 1 } }
    : { conflict: clone({ remote, local }) };
}
