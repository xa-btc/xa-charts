// Presentation is local to the browser. Only validated exchange/pair membership goes to the scanner.
const check = (ok, message) => {
  if (!ok) throw Error(message);
};
const token = /^#[\da-f]{6}$/i;
const oneLine = (s) =>
  typeof s === "string" && !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(s);
const safeCell = (value) => {
  const s = String(value ?? "");
  return (
    '"' +
    (/^(?:\s*[=+@-]|')/.test(s) ? "'" : "") +
    s.replaceAll('"', '""') +
    '"'
  );
};
const unescapeCell = (s) => s.replace(/^'(?=\s*[=+@-]|')/, "");
export function orderedRows(list, saved) {
  const members = new Set(list.markets.map((m) => m.venue + "/" + m.pair));
  const seen = new Set(),
    rows = [];
  for (const r of Array.isArray(saved) ? saved : []) {
    if (!r || seen.has(r.key)) continue;
    if (r.section && r.key?.startsWith("#")) rows.push({ ...r });
    else if (members.delete(r.key))
      rows.push({ key: r.key, flag: token.test(r.flag) ? r.flag : null });
    else continue;
    seen.add(r.key);
  }
  return rows.concat([...members].map((key) => ({ key })));
}
export function encodeList(rows, format) {
  if (format === "json") return JSON.stringify({ version: 1, rows }, null, 2);
  check(["csv", "txt"].includes(format), "Unknown list format");
  if (format === "txt")
    return rows
      .map((r) =>
        r.section
          ? "# " + JSON.stringify([r.section, r.key, !!r.collapsed])
          : r.key.replace("/", ":") + (r.flag ? " " + r.flag : ""),
      )
      .join("\r\n");
  return [
    "venue,pair,section,id,collapsed,flag",
    ...rows.map((r) => {
      const cells = r.section
        ? ["", "", r.section, r.key, r.collapsed ? "1" : "0", ""]
        : [...r.key.split("/"), "", "", "", r.flag];
      return cells.map(safeCell).join(",");
    }),
  ].join("\r\n");
}
function csvRow(line) {
  const cells = [];
  let at = 0;
  while (at <= line.length) {
    let val = "";
    if (line[at] === '"') {
      at++;
      while (at < line.length) {
        if (line[at] === '"') {
          if (line[at + 1] !== '"') break;
          at++;
        }
        val += line[at++];
      }
      check(line[at++] === '"', "Unclosed CSV field");
    } else {
      while (at < line.length && line[at] !== ",") {
        check(line[at] !== '"', "Invalid CSV quote");
        val += line[at++];
      }
    }
    cells.push(unescapeCell(val));
    check(
      cells.length <= 6 && (at === line.length || line[at] === ","),
      "Invalid CSV record",
    );
    at++;
  }
  return cells;
}
function decode(text, format) {
  check(typeof text === "string" && text.length <= 1e6, "File over 1 MB");
  text = text.replace(/^\uFEFF/, "");
  if (format === "json") {
    const d = JSON.parse(text);
    check(
      d?.version === 1 && Array.isArray(d.rows),
      "Expected a version 1 list",
    );
    return d.rows;
  }
  const lines = text.split(/\r?\n/).filter((s) => s.trim());
  check(lines.length <= 10001, "List exceeds 10,000 rows");
  if (format === "csv") {
    const columns = csvRow(lines.shift() ?? "").map((s) =>
      s.trim().toLowerCase(),
    );
    check(
      columns.includes("venue") &&
        columns.includes("pair") &&
        columns.every((c) =>
          ["venue", "pair", "section", "id", "collapsed", "flag"].includes(c),
        ) &&
        new Set(columns).size === columns.length,
      "Expected venue and pair CSV columns",
    );
    return lines.map((line, i) => {
      const values = csvRow(line);
      check(values.length === columns.length, "CSV width on line " + (i + 2));
      const obj = Object.fromEntries(columns.map((c, i) => [c, values[i]]));
      if (obj.section) {
        check(
          !obj.venue && !obj.pair && !obj.flag,
          "Section cannot contain a market",
        );
        return {
          key: obj.id || "#line-" + i,
          section: obj.section,
          collapsed: obj.collapsed === "1",
        };
      }
      return {
        key: obj.venue.trim() + "/" + obj.pair.trim().toUpperCase(),
        flag: obj.flag,
      };
    });
  }
  check(format === "txt", "Choose JSON, CSV or text");
  return lines.map((line, i) => {
    if (line.startsWith("# ")) {
      const body = line.slice(2);
      const [section, key, collapsed] = body.startsWith("[")
        ? JSON.parse(body)
        : [body, "#line-" + i, false];
      return { section, key, collapsed };
    }
    const match = /^([^:]+):([^\s:]+)(?: (#[a-f0-9]{6}))?$/i.exec(line.trim());
    check(match, "Expected exchange:pair on line " + (i + 1));
    return { key: match[1] + "/" + match[2].toUpperCase(), flag: match[3] };
  });
}
export function previewList(text, format, catalog, current = []) {
  const decoded = decode(text, format),
    rows = [],
    skipped = [],
    seen = new Set(),
    existing = new Set(current.map((r) => r.key));
  check(decoded.length <= 10000, "List exceeds 10,000 rows");
  for (const [i, r] of decoded.entries()) {
    check(
      oneLine(r?.key) && r.key.length <= 180 && r.key.length > 0,
      "Invalid key at row " + (i + 1),
    );
    if (seen.has(r.key)) {
      skipped.push("Duplicate · " + r.key);
      continue;
    }
    if (r.section != null) {
      check(
        r.key.startsWith("#") &&
          oneLine(r.section) &&
          r.section.trim() &&
          r.section.length <= 100,
        "Invalid section at row " + (i + 1),
      );
      rows.push({ key: r.key, section: r.section, collapsed: !!r.collapsed });
    } else {
      check(!r.flag || token.test(r.flag), "Invalid flag at row " + (i + 1));
      if (!catalog.has(r.key)) {
        skipped.push("Unknown market · " + r.key);
        continue;
      }
      rows.push({ key: r.key, flag: r.flag || null });
    }
    seen.add(r.key);
  }
  return {
    rows,
    skipped,
    append: rows.filter((r) => !existing.has(r.key)),
    conflicts: rows.filter((r) => existing.has(r.key)).map((r) => r.key),
  };
}
export function withListLock(task) {
  return globalThis.navigator?.locks
    ? navigator.locks.request("xa.next.rows", task)
    : Promise.resolve().then(task);
}
export function writeLayout(id, rows, expected) {
  const key = "xa.next.rows." + id;
  if (
    expected != null &&
    JSON.stringify(JSON.parse(localStorage.getItem(key) ?? "[]")) !== expected
  )
    throw Error(
      "List display changed in another tab. Reopen Lists before saving.",
    );
  localStorage.setItem(key, JSON.stringify(rows));
  window.dispatchEvent(new CustomEvent("xa-list-layout", { detail: id }));
}
