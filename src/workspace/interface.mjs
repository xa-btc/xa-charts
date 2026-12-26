import { clone, finite, positive, requireThat as check } from "./core.mjs";

// U01
export function menu(commands, context) {
  return commands
    .filter((c) => c.targets.includes(context.type))
    .map((c) => ({ id: c.id, enabled: c.allowed(context) }));
}
// U02
export function style(selection, patch) {
  check(
    selection.every((o) => !o.locked) &&
      Object.keys(patch).every((k) => ["color", "width", "dash"].includes(k)),
    "style",
  );
  return selection.map((o) => ({ ...o, style: { ...o.style, ...patch } }));
}
// U03
export function collapse(state, pane, collapsed) {
  const next = clone(state);
  if (collapsed) next.add(pane);
  else next.delete(pane);
  return next;
}
// U04
export function dataWindow(readers, hover, pinned) {
  return Object.fromEntries(
    readers.map((r) => [r.id, r.read(pinned ?? hover)]),
  );
}
// U05
export function header(items, width, more = 44) {
  check(width >= more && items.every((i) => positive(i.width)), "width");
  let free =
    width - (items.reduce((v, i) => v + i.width, 0) > width ? more : 0);
  const visible = [],
    overflow = [];
  for (const i of items.toSorted((a, b) => b.priority - a.priority)) {
    if (i.width <= free) {
      visible.push(i.id);
      free -= i.width;
    } else overflow.push(i.id);
  }
  return { visible, overflow };
}
// U06
export function shortcut(bindings, key, context) {
  if (context.editing || context.modal || context.composing) return null;
  if (context.reserved?.includes(key)) return null;
  const hits = bindings.filter(
    (b) => b.key === key && (b.scope === context.scope || b.scope === "global"),
  );
  const local = hits.filter((b) => b.scope === context.scope);
  const active = local.length ? local : hits;
  check(active.length <= 1, "shortcut conflict");
  return active[0]?.id ?? null;
}
// U07
export function theme(defaults, overrides) {
  const result = clone(defaults);
  for (const [name, color] of Object.entries(overrides)) {
    check(
      Object.hasOwn(defaults, name) && /^#[a-f0-9]{6}$/i.test(color),
      "invalid token",
    );
    result[name] = color;
  }
  return result;
}
// U08
export function capture(panes, ratio) {
  check([1, 2].includes(ratio), "pixel ratio");
  check(
    panes.every((p) => positive(p.width) && positive(p.height)),
    "dimensions",
  );
  return panes.map((p) => ({
    width: p.width * ratio,
    height: p.height * ratio,
    lines: p.lines
      .filter((l) => l.public === true)
      .map((l) => ({
        points: l.points.map(([x, y]) => {
          check(finite(x) && finite(y), "coordinates");
          return [x * ratio, y * ratio];
        }),
      })),
  }));
}
// U09
export function status(feed, now, ttl) {
  if (feed.failures)
    return {
      label: "retrying",
      delay: Math.min(30000, 500 * 2 ** (feed.failures - 1)),
    };
  if (!finite(feed.time)) return { label: "loading" };
  return { label: feed.time > now || now - feed.time > ttl ? "stale" : "live" };
}
