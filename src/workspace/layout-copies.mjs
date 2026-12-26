import { requireThat as check } from "./core.mjs";
import { activeScope, scopeKey } from "./drawing-scope.mjs";
import { sourceBinding, studyOrder } from "./studies.js";

const rekey = (rows, map) =>
  Object.fromEntries(
    Object.entries(rows ?? {}).map(([id, value]) => [map(id), value]),
  );
export function independentLayout(profile, uuid = () => crypto.randomUUID()) {
  const next = structuredClone(profile),
    drawings = new Map();
  check(Array.isArray(next.cells) && next.cells.length <= 64, "Invalid layout");
  for (const doc of next.drawings ?? []) {
    const keys = new Map();
    drawings.set(scopeKey(doc), keys);
    for (const shape of doc.document.drawings) {
      const fresh = uuid();
      keys.set(shape.id, fresh);
      shape.id = fresh;
    }
    delete doc.document.sharing;
  }
  for (const c of next.cells.filter(Boolean)) {
    // Sharing can retain the original shape ID. Only the local document
    // is cloned, so shared chart metadata must still target that original.
    const shapes = activeScope(c)==="local" ? drawings.get(scopeKey(c)) : undefined;
    const studies = new Map((c.nextStudies ?? []).map((s) => [s.id, uuid()]));
    const folders = new Map((c.objectGroups ?? []).map((g) => [g.id, uuid()]));
    const name = (id) => studies.get(id) ?? id;
    const key = (id) =>
      id.startsWith("n/")
        ? "n/" + name(id.slice(2))
        : id.startsWith("d/") && shapes?.has(id.slice(2))
          ? "d/" + shapes.get(id.slice(2))
          : id.startsWith("g/") && folders.has(id.slice(2))
            ? "g/" + folders.get(id.slice(2))
            : id;
    for (const s of c.nextStudies ?? []) {
      s.id = name(s.id);
      s.source = name(s.source);
      s.binding = sourceBinding(s.source);
    }
    if (c.nextStudies) studyOrder(c.nextStudies);
    for (const g of c.objectGroups ?? []) {
      g.id = folders.get(g.id);
      if (g.parentId) g.parentId = folders.get(g.parentId) ?? g.parentId;
    }
    if (c.nextPanes) c.nextPanes = rekey(c.nextPanes, name);
    if (c.nextLegendState) c.nextLegendState = rekey(c.nextLegendState, name);
    if (c.nextMaxPane) c.nextMaxPane = name(c.nextMaxPane);
    if (c.treeMeta) {
      c.treeMeta = rekey(c.treeMeta, key);
      for (const v of Object.values(c.treeMeta))
        if (v.parentId) v.parentId = folders.get(v.parentId) ?? v.parentId;
    }
  }
  return next;
}
export function layoutName(value, existing = [], allow = null) {
  const name = value.trim();
  check(
    /^[a-zA-Z0-9 _.-]{1,60}$/.test(name) &&
      !Object.hasOwn(Object.prototype, name),
    "Use 1–60 letters, numbers, spaces, dots, dashes or underscores",
  );
  check(
    !existing.some(
      (k) => k !== allow && k.toLowerCase() === name.toLowerCase(),
    ),
    "Choose a unique name",
  );
  return name;
}
export function savedDisplay(placement, displays) {
  let screen;
  // ScreenDetails and window.open use CSS pixels, even with mixed DPI.
  // A saved origin may straddle two screens. Prefer the largest visible area.
  let best = 0;
  if (Number.isFinite(placement.left) && Number.isFinite(placement.top)) {
    const right = placement.left + (Number.isFinite(placement.width) && placement.width > 0 ? placement.width : 1);
    const bottom = placement.top + (Number.isFinite(placement.height) && placement.height > 0 ? placement.height : 1);
    for (const display of displays) {
      if (!display) continue;
      const { availLeft: x, availTop: y, availWidth: w, availHeight: h } = display;
      if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) continue;
      const overlap = Math.max(0, Math.min(right, x + w) - Math.max(placement.left, x)) *
        Math.max(0, Math.min(bottom, y + h) - Math.max(placement.top, y));
      if (overlap > best) {
        best = overlap;
        screen = display;
      }
    }
  }
  return screen;
}
export function displayBounds(screen, placement = {}, displays = []) {
  screen = savedDisplay(placement, displays) ?? screen;
  const finite = (value, fallback) => Number.isFinite(value) ? value : fallback;
  const left = finite(screen.availLeft, 0),
    top = finite(screen.availTop, 0);
  const availableWidth = Math.max(1, finite(screen.availWidth, 0) || finite(screen.width, 1100));
  const availableHeight = Math.max(1, finite(screen.availHeight, 0) || finite(screen.height, 720));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const width = clamp(finite(placement.width, 1100), 440, availableWidth);
  const height = clamp(finite(placement.height, 720), 360, availableHeight);
  return {
    width,
    height,
    left: clamp(finite(placement.left, left), left, left + availableWidth - width),
    top: clamp(finite(placement.top, top), top, top + availableHeight - height),
  };
}
export function syncTargets(
  cells,
  index,
  channel,
  enabled = true,
  transaction = crypto.randomUUID(),
) {
  const group = (c) => c?.nextGroups?.[channel] || c?.linkGroup || "";
  const origin = cells[index];
  check(origin, "Missing chart");
  return {
    origin: index,
    transaction,
    channel,
    receivers: cells.flatMap((c, i) =>
      c && i !== index && enabled && group(c) === group(origin) ? [i] : [],
    ),
  };
}
export function portableAppearance(settings) {
  const allowed = new Set(
    "type previousColor body up down border borderUp borderDown wick wickUp wickDown volume volumeUp volumeDown precision zone boxSize venue quotes status readout barChange logo titleVisible titleFormat marketStatus barVolume dayVisible indicatorTitles indicatorInputs indicatorValues statusBackground statusOpacity background backgroundMode gradientEnd text font grid gridStyle horizontalColor horizontal vertical crosshair cursorColor cursorStyle alignLabels scaleColor placement countdown watermark watermarkColor lastPrice lastLine".split(
      " ",
    ),
  );
  return Object.fromEntries(
    Object.entries(settings).filter(
      ([k, v]) =>
        allowed.has(k) && ["string", "number", "boolean"].includes(typeof v),
    ),
  );
}
