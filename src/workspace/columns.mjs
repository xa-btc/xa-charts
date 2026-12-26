// Bounded arithmetic shared by the saved-list grid and quote screener. No JavaScript evaluation.
const units = {
  last: "price",
  tick: "price",
  change: "%",
  ppt: "%",
  volume: "turnover",
  amount: "price",
};
export const metrics = Object.keys(units);
const check = (ok, message) => {
  if (!ok) throw Error(message);
};
const precedence = new Map([
  ["or", 1],
  ["and", 2],
  [">", 3],
  ["<", 3],
  [">=", 3],
  ["<=", 3],
  ["=", 3],
  ["+", 4],
  ["-", 4],
  ["*", 5],
  ["/", 5],
]);
function parse(text) {
  const tokens = text.match(/[A-Za-z_]\w*|\d+(?:\.\d+)?|>=|<=|\S/g) ?? [];
  let i = 0;
  function read(level = 0, depth = 0) {
    check(depth <= 12 && tokens.length <= 200, "Expression too complex");
    const t = tokens[i++];
    let left;
    if (t === "(") {
      left = read(0, depth + 1);
      check(tokens[i++] === ")", "Expected closing parenthesis");
    } else if (t === "-") left = ["*", -1, read(6, depth + 1)];
    else if (t && /^\d/.test(t) && Number.isFinite(+t)) left = +t;
    else {
      check(t && /^[a-zA-Z_]\w*$/.test(t), "Expected a field or number");
      left = t;
    }
    while ((precedence.get(tokens[i]) ?? -1) >= level) {
      const op = tokens[i++];
      left = [op, left, read(precedence.get(op) + 1, depth + 1)];
    }
    return left;
  }
  const tree = read();
  check(i === tokens.length, "Unexpected input near " + tokens[i]);
  return tree;
}

export function columns(text = "") {
  check(
    typeof text === "string" && text.length <= 2048,
    "Use up to 2048 characters",
  );
  const definitions = new Map(),
    compiled = new Map(),
    visiting = new Set();
  let budget = 100;
  for (const line of text
    .split(/[\n;]/)
    .map((s) => s.trim())
    .filter(Boolean)) {
    const parts = /^([a-zA-Z][a-zA-Z0-9_]{0,23})\s*=\s*(.+)$/.exec(line);
    check(
      parts &&
        !Object.hasOwn(units, parts[1]) &&
        !definitions.has(parts[1]) &&
        ![
          "and",
          "or",
          "constructor",
          "prototype",
          "key",
          "venue",
          "pair",
          "time",
          "reasons",
          "accepted",
          "Manual",
        ].includes(parts[1]),
      "Choose a unique column name followed by = and a formula",
    );
    check(definitions.size < 8, "Up to eight calculated columns");
    definitions.set(parts[1], parse(parts[2]));
  }
  function resolve(name, depth) {
    if (compiled.has(name)) return compiled.get(name);
    check(definitions.has(name), "Unknown field " + name);
    check(!visiting.has(name), "Cyclic dependency on " + name);
    visiting.add(name);
    const code = compile(definitions.get(name), depth);
    visiting.delete(name);
    compiled.set(name, code);
    return code;
  }
  function compile(node, depth) {
    check(--budget >= 0 && depth <= 12, "Expression too complex");
    if (typeof node === "number") return { unit: "literal", run: () => node };
    if (typeof node === "string") {
      if (Object.hasOwn(units, node))
        return {
          unit: units[node],
          run: (row, why) => {
            if (Number.isFinite(row[node])) return row[node];
            why.add("Missing " + node);
            return null;
          },
        };
      const column = resolve(node, depth + 1);
      return {
        unit: column.unit,
        run: (row, why) => {
          if (row[node] == null) why.add("Missing " + node);
          return row[node];
        },
      };
    }
    const [op, l, r] = node,
      a = compile(l, depth + 1),
      b = compile(r, depth + 1);
    const bool = op === "and" || op === "or",
      cmp = ["<", ">", "<=", ">=", "="].includes(op);
    check(
      [a, b].every((x) => (x.unit === "boolean") === bool),
      "Check numeric and logical operands",
    );
    if (!bool && !["*", "/"].includes(op))
      check(
        a.unit === b.unit || [a.unit, b.unit].includes("literal"),
        "Incompatible units · " + a.unit + " and " + b.unit,
      );
    let unit = a.unit === "literal" ? b.unit : a.unit;
    if (bool || cmp) unit = "boolean";
    else if (op === "/" && a.unit === b.unit) unit = "ratio";
    else if (
      (op === "*" || op === "/") &&
      b.unit !== "literal" &&
      b.unit !== "ratio"
    )
      unit =
        op === "*" && ["literal", "ratio"].includes(a.unit)
          ? b.unit
          : (a.unit === "literal" ? "1" : a.unit) + op + b.unit;
    return {
      unit,
      run: (row, why) => {
        const x = a.run(row, why),
          y = b.run(row, why);
        if (bool) {
          const decisive = op === "or";
          return x === decisive || y === decisive
            ? decisive
            : x == null || y == null
              ? null
              : !decisive;
        }
        if (x == null || y == null) return null;
        if (op === "/" && y === 0) {
          why.add("Division by zero");
          return null;
        }
        const value =
          op === "+"
            ? x + y
            : op === "-"
              ? x - y
              : op === "*"
                ? x * y
                : op === "/"
                  ? x / y
                  : op === "="
                    ? x === y
                    : op === ">"
                      ? x > y
                      : op === "<"
                        ? x < y
                        : op === ">="
                          ? x >= y
                          : x <= y;
        if (typeof value === "boolean" || Number.isFinite(value)) return value;
        why.add("Out of range");
        return null;
      },
    };
  }
  for (const name of definitions.keys()) resolve(name, 0);
  const names = [...definitions.keys()];
  return {
    names,
    unit: (key) => compiled.get(key)?.unit ?? units[key],
    run: (source) => {
      const row = { ...source },
        reasons = {};
      for (const [key, code] of compiled) {
        const why = new Set();
        row[key] = code.run(row, why);
        if (row[key] === null) reasons[key] = [...why].join(", ");
      }
      return { row, reasons };
    },
  };
}

export function byValue(field, direction = -1) {
  return (a, b) => {
    const x = a[field],
      y = b[field];
    const order =
      x == null ? (y == null ? 0 : 1) : y == null ? -1 : direction * (x - y);
    return order || a.key.localeCompare(b.key, "en");
  };
}

// Recursively share the longest side. Areas preserve the chosen metric, including small markets.
export function treemap(rows, field) {
  const cells = [],
    missing = [],
    items = [];
  for (const row of rows) {
    const weight = field === "equal" ? 1 : row[field];
    if (Number.isFinite(weight) && weight > 0) items.push({ row, weight });
    else missing.push(row);
  }
  items.sort(
    (a, b) => b.weight - a.weight || a.row.key.localeCompare(b.row.key, "en"),
  );
  function layout(lo, hi, x, y, w, h) {
    if (lo === hi) return;
    if (hi === lo + 1) {
      cells.push({ row: items[lo].row, x, y, w, h });
      return;
    }
    let total = 0;
    for (let i = lo; i < hi; i++) total += items[i].weight;
    let at = lo + 1,
      left = items[lo].weight;
    while (at < hi - 1 && left < total / 2) left += items[at++].weight;
    const f = left / total;
    if (w * 2 > h) {
      layout(lo, at, x, y, w * f, h);
      layout(at, hi, x + w * f, y, w * (1 - f), h);
    } else {
      layout(lo, at, x, y, w, h * f);
      layout(at, hi, x, y + h * f, w, h * (1 - f));
    }
  }
  layout(0, items.length, 0, 0, 1, 1);
  return { cells, missing };
}
