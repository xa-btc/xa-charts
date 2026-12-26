import { requireThat as check } from "./core.mjs";
const color = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
const flag = (v) => typeof v === "boolean";
const label = (v) => typeof v === "string" && /^[A-Za-z0-9 _.-]{1,60}$/.test(v);
export const profileFields = {
  accent: color,
  bg: color,
  ink: color,
  colorMarkets: flag,
  hideBase: flag,
  compactLog: flag,
  name: label,
};
export function cleanPreferences(raw) {
  check(
    raw?.version === 1 &&
      raw.values &&
      typeof raw.values === "object" &&
      !Array.isArray(raw.values),
    "Unsupported preference format",
  );
  const values = {};
  for (const [key, value] of Object.entries(raw.values)) {
    check(
      Object.hasOwn(profileFields, key) && profileFields[key](value),
      "Unsupported preference · " + key,
    );
    values[key] = value;
  }
  return { version: 1, values };
}
export function mergePreferences(base, local, remote, choices = {}) {
  const result = {},
    conflicts = [];
  for (const key of Object.keys(profileFields)) {
    const a = base[key],
      b = local[key],
      c = remote[key];
    if (b === c || c === a) result[key] = b;
    else if (b === a) result[key] = c;
    else if (choices[key] === "local") result[key] = b;
    else if (choices[key] === "remote") result[key] = c;
    else conflicts.push({ key, base: a, local: b, remote: c });
    if (result[key] === undefined) delete result[key];
  }
  return {
    values: cleanPreferences({ version: 1, values: result }).values,
    conflicts,
  };
}
export const profileId = (id) =>
  typeof id === "string" &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
    id,
  );
export function preferenceStorage(db, atomic) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS next_preferences(id TEXT NOT NULL,rev INTEGER NOT NULL,stamp INTEGER NOT NULL,body TEXT,PRIMARY KEY(id,rev)) WITHOUT ROWID",
  );
  const latest = db.prepare(
    "SELECT rev,stamp,body FROM next_preferences WHERE id=? ORDER BY rev DESC LIMIT 1",
  );
  return ({ id, action, rev, body }) =>
    atomic(() => {
      check(
        profileId(id) && ["load", "save", "remove"].includes(action),
        "A local profile code is required",
      );
      const old = latest.get(id);
      if (old?.body === null)
        throw Object.assign(Error("Profile was deleted. Create a new code."), {
          status: 410,
        });
      if (action === "load")
        return old
          ? { rev: old.rev, stamp: old.stamp, body: JSON.parse(old.body) }
          : { rev: 0 };
      if ((old?.rev ?? 0) !== rev)
        throw Object.assign(
          Error("Preference revision changed. Refresh and merge."),
          { status: 409 },
        );
      const stamp = Date.now(),
        payload = action === "save" ? cleanPreferences(body) : null;
      if (action === "remove") {
        check(old, "Profile unavailable");
        db.prepare("DELETE FROM next_preferences WHERE id=?").run(id);
      }
      db.prepare("INSERT INTO next_preferences VALUES(?,?,?,?)").run(
        id,
        rev + 1,
        stamp,
        payload ? JSON.stringify(payload) : null,
      );
      db.prepare("DELETE FROM next_preferences WHERE id=? AND rev<=?").run(
        id,
        rev - 2,
      );
      return { rev: rev + 1, stamp, body: payload };
    });
}
