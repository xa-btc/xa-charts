import {
  requireThat as check,
  clone,
  finite,
  positive,
  moveBefore,
  revision,
  unique,
} from "./core.mjs";

// D01
export function edit(shape, patch, anchorCount) {
  check(!shape.locked, "locked");
  const next = {
    ...clone(shape),
    ...clone(patch),
    id: shape.id,
    type: shape.type,
    rev: (shape.rev ?? 0) + 1,
  };
  check(
    next.anchors.length === anchorCount &&
      next.anchors.every((a) => finite(a.time) && finite(a.price)),
    "anchors",
  );
  check(!next.intervals || next.intervals.every(positive), "intervals");
  return next;
}
// D02
export function template(shape) {
  const keys = [
    "stroke",
    "fill",
    "width",
    "dash",
    "opacity",
    "fontSize",
    "labelColor",
  ];
  return {
    type: shape.type,
    style: clone(
      Object.fromEntries(
        keys
          .filter((k) => Object.hasOwn(shape.style, k))
          .map((k) => [k, shape.style[k]]),
      ),
    ),
  };
}
// D03
export function magnet(point, candidates, toPixel, mode, tolerance = 8) {
  check(["off", "weak", "strong"].includes(mode), "magnet mode");
  if (mode === "off") return point;
  const [x, y] = toPixel(point);
  let best = point,
    distance = mode === "strong" ? Infinity : tolerance;
  for (const candidate of candidates) {
    const [cx, cy] = toPixel(candidate),
      d = Math.hypot(x - cx, y - cy);
    if (finite(d) && d <= distance) {
      distance = d;
      best = candidate;
    }
  }
  return best;
}
// D04
export function reparent(tree, ids, parent, before = null) {
  unique(tree, (node) => node.id);
  const next = clone(tree),
    target = next.find((n) => n.id === parent);
  check(parent === null || target?.group, "invalid destination");
  check(!target || !effective(next, parent, 1).locked, "locked group");
  for (const id of ids) {
    check(!effective(tree, id, 1).locked, "locked object");
    next.find((n) => n.id === id).parent = parent;
  }
  for (const node of next) effective(next, node.id, 1);
  check(
    before === null || next.find((n) => n.id === before)?.parent === parent,
    "wrong sibling",
  );
  const siblings = next
    .filter((n) => n.parent === parent)
    .sort((a, b) => a.rank - b.rank);
  const order = moveBefore(
    siblings.map((n) => n.id),
    ids,
    before,
  );
  for (const n of siblings) n.rank = order.indexOf(n.id);
  return next;
}
// D05
export function effective(tree, id, interval) {
  const seen = new Set();
  let locked = false,
    visible = true;
  while (id != null) {
    check(!seen.has(id), "cycle");
    seen.add(id);
    const node = tree.find((n) => n.id === id);
    check(node, "missing object");
    locked ||= !!node.locked;
    visible &&=
      node.visible !== false &&
      (!node.intervals || node.intervals.includes(interval));
    id = node.parent;
  }
  return { locked, visible };
}
// D06
export function share(document, rev, layout, link) {
  const next = revision(document, rev, (d) => {
    const layouts = new Set(d.layouts);
    if (link) layouts.add(layout);
    else layouts.delete(layout);
    d.layouts = [...layouts];
  });
  return {
    shared: next,
    local: link ? null : { ...clone(document.shape), id: crypto.randomUUID() },
  };
}
// D07
export function lineValue(shape, time) {
  const [a, b] = shape.anchors;
  if (!finite(time) || !finite(a?.price)) return null;
  if (shape.type === "horizontal") return a.price;
  if (
    !b ||
    !finite(a.time) ||
    !finite(b.time) ||
    !finite(b.price) ||
    a.time === b.time
  )
    return null;
  const t = (time - a.time) / (b.time - a.time);
  if (shape.type !== "infinite" && (t < 0 || (t > 1 && shape.type !== "ray")))
    return null;
  if (shape.scale === "log") {
    check(positive(a.price) && positive(b.price), "log");
    return a.price * (b.price / a.price) ** t;
  }
  return a.price + (b.price - a.price) * t;
}
// D08
export const fib = (a, b, ratio, log = false) =>
  lineValue(
    {
      type: "infinite",
      scale: log ? "log" : "linear",
      anchors: [
        { time: 0, price: a },
        { time: 1, price: b },
      ],
    },
    ratio,
  );
export function gann(price, barOffset, pricePerBar, ratio = 1) {
  check(positive(pricePerBar), "scale");
  return price + barOffset * pricePerBar * ratio;
}
export function harmonic(points, targets, tolerance) {
  const legs = points.slice(1).map((v, i) => v - points[i]);
  return (
    targets.length === legs.length - 1 &&
    legs
      .slice(1)
      .every(
        (v, i) =>
          v * legs[i] < 0 &&
          Math.abs(Math.abs(v / legs[i]) - targets[i]) <= tolerance,
      )
  );
}
export function impulse(points) {
  if (points.length !== 6) return false;
  const sign = Math.sign(points[1] - points[0]);
  const [a, b, c, d, e, f] = points.map((v) => v * sign);
  return (
    a < c && c < b && b < e && e < d && d < f && d - c >= Math.min(b - a, f - e)
  );
}
// D09
export class History {
  #undo = [];
  #redo = [];
  constructor(start) {
    this.state = clone(start);
  }
  apply(rev, mutate) {
    const next = revision(this.state, rev, mutate);
    this.#undo.push(clone(this.state));
    if (this.#undo.length > 100) this.#undo.shift();
    this.#redo = [];
    this.state = next;
  }
  step(redo = false) {
    const src = redo ? this.#redo : this.#undo,
      dst = redo ? this.#undo : this.#redo;
    if (!src.length) return false;
    dst.push(clone(this.state));
    this.state = { ...src.pop(), rev: this.state.rev + 1 };
    return true;
  }
}
