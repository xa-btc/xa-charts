import {
  clone,
  revision,
  unique,
  moveBefore,
  finite,
  requireThat as check,
} from "./core.mjs";
import { evaluate } from "./screens.mjs";

// W01
export function named(lists, id, name) {
  check(
    name.trim() &&
      !lists.some(
        (l) =>
          l.id === id || l.name.toLowerCase() === name.trim().toLowerCase(),
      ),
    "duplicate list",
  );
  return [...lists, { id, name: name.trim(), rev: 0, rows: [] }];
}
// W02
export function visible(list) {
  let collapsed = false;
  return list.rows.filter((r) => {
    if (r.section) {
      collapsed = !!r.collapsed;
      return false;
    }
    return !collapsed;
  });
}
// W03
export function reorder(list, rev, keys, before) {
  return revision(list, rev, (d) => {
    const index = new Map(unique(d.rows, (r) => r.key).map((r) => [r.key, r]));
    d.rows = moveBefore([...index.keys()], keys, before).map((k) =>
      index.get(k),
    );
  });
}
// W04
export function flag(list, rev, key, color) {
  return revision(list, rev, (d) => {
    const row = d.rows.find((r) => r.key === key && !r.section);
    check(row && (color === null || /^#[0-9a-f]{6}$/i.test(color)), "flag");
    row.flag = color;
  });
}
// W05
export function transfer(source, target, keys, move, versions) {
  check(source.id !== target.id, "same list");
  const rows = source.rows.filter((r) => keys.includes(r.key) && !r.section);
  check(
    rows.length === keys.length && source.rev === versions[0],
    "selection changed",
  );
  const dest = revision(target, versions[1], (d) => {
    d.rows = unique([...d.rows, ...clone(rows)], (r) => r.key);
  });
  const origin = move
    ? revision(source, versions[0], (d) => {
        d.rows = d.rows.filter((r) => !keys.includes(r.key));
      })
    : source;
  return [origin, dest];
}
// W06
export const serialize = (list) =>
  JSON.stringify({ version: 1, rows: list.rows });
export function preview(text, catalog) {
  check(text.length < 1000000, "file size");
  const data = JSON.parse(text),
    seen = new Set(),
    rows = [],
    skipped = [];
  check(
    data.version === 1 && Array.isArray(data.rows) && data.rows.length <= 10000,
    "format",
  );
  for (const r of data.rows) {
    if (!r || typeof r.key !== "string" || seen.has(r.key)) {
      skipped.push(r?.key);
      continue;
    }
    if (
      typeof r.section === "string" &&
      r.section.trim() &&
      r.key.startsWith("#")
    )
      rows.push({ key: r.key, section: r.section, collapsed: !!r.collapsed });
    else if (!r.key.startsWith("#") && catalog.has(r.key))
      rows.push({
        key: r.key,
        flag: /^#[0-9a-f]{6}$/i.test(r.flag) ? r.flag : null,
      });
    else {
      skipped.push(r.key);
      continue;
    }
    seen.add(r.key);
  }
  return { rows, skipped };
}
// W07
export function column(rows, expr, fields) {
  return rows
    .map((r) => ({ ...r, value: evaluate(expr, r, fields) }))
    .sort((a, b) =>
      a.value == null
        ? b.value == null
          ? String(a.key).localeCompare(String(b.key), "en")
          : 1
        : b.value == null
          ? -1
          : a.value - b.value ||
            String(a.key).localeCompare(String(b.key), "en"),
    );
}
// W08
export function sparks(rows, first, count, cache) {
  check(first >= 0 && count >= 0 && count <= 100, "window");
  return rows.slice(first, first + count).map(({ key }) => {
    const data = (cache.get(key) ?? []).slice(-100),
      values = data.filter(finite);
    const lo = Math.min(...values),
      hi = Math.max(...values);
    return {
      key,
      points: data.map((v) =>
        !finite(v) ? null : lo === hi ? 0.5 : (v - lo) / (hi - lo),
      ),
    };
  });
}
// W09
export function detail(active, reply) {
  return active.key === reply.key && active.request === reply.request
    ? clone(reply)
    : null;
}
// W10
export function members(rule, lists) {
  const list = lists.find((l) => l.id === rule.list);
  return list
    ? list.rows
        .filter((r) => !r.section && !rule.exclude?.includes(r.key))
        .map((r) => r.key)
    : [];
}
