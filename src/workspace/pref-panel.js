import {uiText} from "./workspace-controls.js";
import { cleanPreferences, mergePreferences, profileId } from "./pref-sync.mjs";

const storage = "xa.next.sync.local",
  themeKey = "xa.next.theme";
const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};
const same = (a, b) =>
  Object.keys({ ...a, ...b }).every((k) => a?.[k] === b?.[k]);
export function connectPreferences(ctx, paint) {
  if (ctx.workspaceKey !== "xiew.workspace") return;
  const { settings, api, save } = ctx;
  const current = () => read(storage);
  const local = () => {
    const theme = read(themeKey) ?? {};
    return cleanPreferences({
      version: 1,
      values: {
        accent: theme.accent ?? "#72deb1",
        bg: theme.bg ?? "#0e151d",
        ink: theme.ink ?? "#dce5ec",
        hideBase: !!settings.hideBase,
        colorMarkets: !!settings.colorMarkets,
        compactLog: settings.compactLog !== false,
        name: localStorage.getItem("xa.next.profileLabel") ?? "Default",
      },
    }).values;
  };
  function apply(values) {
    const { accent, bg, ink, hideBase, colorMarkets, compactLog, name } =
      values;
    if (!same(local(), values)) {
      localStorage.setItem(
        themeKey,
        JSON.stringify({ ...read(themeKey), accent, bg, ink }),
      );
      localStorage.setItem("xa.next.profileLabel", name);
      Object.assign(settings, { hideBase, colorMarkets, compactLog });
      save();
      paint();
      ctx.refreshPanel();
    }
  }
  let busy = false,
    controller,
    report = "Sync off",
    conflict = null,
    view,
    generation = 0;
  const show = (message) => {
    report = message;
    view?.();
  };
  const configure = (config) => {
    generation++;
    controller?.abort();
    conflict = null;
    localStorage.setItem(storage, JSON.stringify(config));
  };
  async function request(data, signal) {
    return api("/api/next/preferences", {
      method: "POST",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
      signal,
    });
  }
  async function sync(choices = null) {
    if (!current()?.enabled) return;
    return navigator.locks.request(storage, () => exchange(choices));
  }
  async function exchange(choices) {
    const state = current();
    if (!state?.enabled || busy || (conflict && !choices)) return;
    busy = true;
    const g = generation;
    controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(6000),
    ]);
    const active = () =>
      g === generation &&
      current()?.enabled &&
      current()?.id === state.id &&
      !signal.aborted;
    try {
      const initial = local(),
        pending = state.pending;
      const values = pending && same(initial, state.base) ? pending : initial;
      if (!same(values, state.base))
        localStorage.setItem(
          storage,
          JSON.stringify({ ...state, pending: values }),
        );
      const remote = await request({ action: "load", id: state.id }, signal);
      if (!active()) return;
      if (!same(local(), initial)) {
        show("Local edits pending");
        return;
      }
      if (!remote.rev && !state.newProfile)
        throw Error("Profile code not found. Check the local desktop.");
      const snapshot = remote.body ? cleanPreferences(remote.body).values : {};
      const base = conflict?.base ?? state.base ?? initial;
      const merged = remote.rev
        ? mergePreferences(
            base,
            values,
            snapshot,
            choices && conflict?.rev === remote.rev ? choices : {},
          )
        : { values, conflicts: [] };
      if (merged.conflicts.length) {
        conflict = { rev: remote.rev, rows: merged.conflicts };
        show("Sync paused · choose which edits to keep");
        return;
      }
      conflict = null;
      const result = same(merged.values, snapshot)
        ? remote
        : await request(
            {
              id: state.id,
              action: "save",
              rev: remote.rev,
              body: { version: 1, values: merged.values },
            },
            signal,
          );
      if (!active()) return;
      const subsequent = local(),
        preserved = { ...merged.values };
      for (const key of Object.keys(initial))
        if (initial[key] !== subsequent[key]) preserved[key] = subsequent[key];
      apply(preserved);
      localStorage.setItem(
        storage,
        JSON.stringify({
          id: state.id,
          enabled: true,
          base: merged.values,
          rev: result.rev,
          ...(same(preserved, merged.values) ? {} : { pending: preserved }),
        }),
      );
      show("Local sync · revision " + result.rev);
    } catch (error) {
      if (g !== generation || !current()?.enabled) return;
      if (
        error.status === 410 ||
        error.status === 400 ||
        /Unsupported|code not found/.test(error.message)
      ) {
        configure({ ...current(), enabled: false });
        show("Sync paused · " + error.message);
      } else show("Local changes retained · " + error.message);
    } finally {
      busy = false;
    }
  }
  addEventListener("storage", (e) => {
    if (e.key === storage) {
      const state = current();
      if (!state?.enabled) {
        generation++;
        controller?.abort();
        conflict = null;
        show("Sync off");
      } else if (state.base && !state.pending && !busy) {
        const previous = JSON.parse(e.oldValue || "null");
        if (
          previous?.id === state.id &&
          previous.base &&
          state.rev > previous.rev
        ) {
          const before = local(),
            merged = mergePreferences(previous.base, before, state.base);
          if (merged.conflicts.length) {
            conflict = {
              rev: state.rev,
              rows: merged.conflicts,
              base: previous.base,
            };
            show("Sync paused · choose which edits to keep");
            return;
          }
          apply(merged.values);
        }
        show("Profile updated in another tab");
      }
    }
  });
  addEventListener("online", () => sync());
  addEventListener("pagehide", () => {
    generation++;
    controller?.abort();
  });
  setInterval(() => {
    if (!document.hidden) sync();
  }, 10000);
  if (current()?.enabled) sync();
  ctx.preferencesPanel = (x) => {
    const { el, bar, btn, input, field, select, box, dispose } = x;
    const wrap = el("details"),
      status = el("span"),
      out = el("div"),
      code = input(current()?.id ?? ""),
      label = input(local().name);
    const enabled = input(!!current()?.enabled, "checkbox");
    code.autocomplete = "off";
    enabled.onchange = x.safe(async () => {
      if (!enabled.checked) {
        configure({ ...current(), enabled: false });
        show("Sync off");
        return;
      }
      const id = code.value.trim() || crypto.randomUUID();
      if (!profileId(id)) {
        enabled.checked = false;
        throw Error("Use a valid profile code or leave it blank to create one");
      }
      const prev = current();
      configure(
        prev?.id === id
          ? { ...prev, enabled: true }
          : { id, enabled: true, newProfile: !code.value.trim() },
      );
      code.value = id;
      await sync();
    });
    const render = () => {
      const state = current();
      enabled.checked = !!state?.enabled;
      code.disabled = enabled.checked;
      status.textContent = report;
      if (document.activeElement !== label) label.value = local().name;
      out.replaceChildren();
      if (conflict) {
        const choices = conflict.rows.map((row) => ({
          ...row,
          choice: select([
            ["", "Choose"],
            ["local", "Keep local"],
            ["remote", "Use server"],
          ]),
        }));
        out.append(
          x.table(
            ["Field", "Local", "Server", "Resolve"],
            choices.map((r) => [
              r.key,
              String(r.local),
              String(r.remote),
              r.choice,
            ]),
          ),
          btn("Resolve changes", () => {
            if (choices.some((r) => !r.choice.value))
              throw Error("Choose each field");
            return sync(
              Object.fromEntries(choices.map((r) => [r.key, r.choice.value])),
            );
          }),
        );
      }
    };
    view = render;
    dispose(() => {
      if (view === render) view = null;
    });
    wrap.append(
      el("summary", "Automatic local preferences"),
      el(
        "p",
        "Opt in to share colors, market display and profile name with this desktop. Leave the code blank for a new profile. Keep this code private. Last three revisions retained.",
      ),
      bar(
        field("Profile code", code),
        field("Sync on this desktop", enabled),
        field("Display name", label),
        btn("Rename profile", () => {
          const name = label.value.trim();
          cleanPreferences({ version: 1, values: { name } });
          localStorage.setItem("xa.next.profileLabel", name);
          return sync();
        }),
        btn("Sync now", () => sync()),
        btn("Export preferences", () =>
          x.download("local-preferences.json", { version: 1, values: local() }),
        ),
        btn("Delete synced profile", async () => {
          const state = current();
          if (!state?.rev || state.id !== code.value.trim())
            throw Error("Load your profile first");
          if (
            !confirm(
              uiText("Delete the three server revisions? Browser settings will be retained."),
            )
          )
            return;
          configure({ ...state, enabled: false });
          await request(
            { id: state.id, action: "remove", rev: state.rev },
            AbortSignal.timeout(5000),
          );
          localStorage.removeItem(storage);
          code.value = "";
          show("Deleted · sync off");
        }),
        status,
      ),
      out,
    );
    render();
    box.append(wrap);
  };
}
