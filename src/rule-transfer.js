import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { importedSources, supportsPublicationCheck } from "./library.js";
import { pineVersion } from "./pine-data.js";
import { layoutRuleKinds, validateRule } from "./scanner.js";
import { intervals } from "./markets.js";
import { normalizeWatchlist, watchlistIdPattern } from "./watchlists.js";

const format = "XA Charts scanner rules";
export function workspaceScriptId(title, source, credit, libraries = []) {
  const hash = createHash("sha256").update(source).update(JSON.stringify(credit));
  if (libraries.length) hash.update(JSON.stringify(libraries));
  const key = hash.digest("hex").slice(0, 16);
  return "Workspace/" + title.trim().replace(/[\\/\x00-\x1f]/g, " ") + " (" + key + ").pine";
}
function settings({ id, created, activeFrom, enabled, ...rule }) {
  return { ...rule, enabled: enabled !== false };
}
function signature({ enabled, created, activeFrom, id, ...rule }) {
  if (rule.destinations) rule.destinations = [...rule.destinations].sort();
  return JSON.stringify(rule, (_, value) => value && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(k => [k, value[k]])) : value);
}
function insertRules(db, rules) {
  const insert = db.prepare("INSERT INTO rules(body) VALUES(?)");
  for (const rule of rules) insert.run(JSON.stringify(rule));
}
function existingSignature(rule, scanner) {
  try {
    return signature(validateRule(rule,scanner.supportedVenues,scanner.eventVenues,[rule],scanner.webhookVenues));
  } catch {
    // A legacy rule that no longer passes validation cannot match a new configuration.
    return null;
  }
}
export function addLayoutRules(payload, scanner, scripts, supportsChart) {
  const {rule,charts} = payload ?? {};
  if (!rule || typeof rule !== "object" || Array.isArray(rule) || !Array.isArray(charts) ||
      charts.length < 1 || charts.length > 64 || Object.keys(payload).some(k => !["rule","charts"].includes(k)))
    throw Error("Provide one alert and 1 to 64 layout charts");
  if (!layoutRuleKinds.includes(rule.kind)) throw Error("Unsupported layout alert kind");
  if (Object.hasOwn(rule,"watchlistId")) throw Error("Use concrete layout charts for the alert scope");
  if ([rule.venue,rule.pair].some(value => Array.isArray(value) ||
      (typeof value === "string" && (value.includes("*") || /^any$/i.test(value.trim())))))
    throw Error("Use concrete layout charts for the alert scope");
  if (rule.kind === "Pine signal" && !scripts.has(rule.script)) throw Error("Choose an indexed Pine script");

  const requested = new Map();
  for (const [index,chart] of charts.entries()) {
    try {
      if (!chart || typeof chart !== "object" || Array.isArray(chart) ||
          Object.keys(chart).some(k => !["venue","pair","interval"].includes(k)) ||
          [chart.venue,chart.pair].some(v => typeof v !== "string" || !v.trim() || v.includes("*") || /^any$/i.test(v.trim())))
        throw Error("Choose one concrete venue and market");
      if (!intervals.includes(chart.interval)) throw Error("Unsupported chart interval");
      const normalized = validateRule({...rule,...chart},scanner.supportedVenues,scanner.eventVenues,[],scanner.webhookVenues);
      if (!supportsChart(normalized.venue,normalized.pair)) throw Error("Unsupported chart market");
      requested.set(signature(normalized),normalized);
    } catch (error) {
      const market = [chart?.venue,chart?.pair];
      const readable = market.every(value => typeof value === "string" && value.length <= 128 &&
        value.trim() && !/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(value));
      const location = readable ? " (" + market.map(value => value.trim()).join("/") + ")" : "";
      throw Error("Chart " + (index+1) + location + ": " + error.message);
    }
  }

  const db = scanner.db;
  db.exec("SAVEPOINT layout_rules");
  let added;
  try {
    scanner.reload();
    const existing = new Set(scanner.rules.map(rule => existingSignature(rule,scanner)));
    const additions = [...requested].filter(([key]) => !existing.has(key)).map(([,value]) => value);
    insertRules(db,additions);
    added = additions.length;
    db.exec("RELEASE layout_rules");
  } catch (error) {
    db.exec("ROLLBACK TO layout_rules; RELEASE layout_rules");
    throw error;
  }
  if (added) scanner.reload();
  return {added,existing:requested.size-added};
}
function publicationPreview(source,credit,checkPublication) {
  const result = checkPublication?.(credit?.url,source);
  return result?.matches && result.shown < result.total ? {shown:result.shown,total:result.total,
    sourceHash:createHash("sha256").update(source).digest("hex"),checked:result.checked} : null;
}
export async function exportSources(ids, scripts, credits, readSource, librarySnapshots, checkPublication) {
  if (!Array.isArray(ids) || ids.some(id => typeof id !== "string")) throw Error("Invalid indicator list");
  const dependencies = [];
  for (const id of new Set(ids)) {
    if (!scripts.has(id)) throw Error("Missing Pine source: " + id);
    const source = await readSource(scripts.get(id));
    const libraries = librarySnapshots?.(source, id) || [];
    const credit = credits.get(id) || null;
    const preview = publicationPreview(source,credit,checkPublication);
    dependencies.push({id, source, credit, ...(libraries.length ? {libraries} : {}), ...(preview && {preview})});
  }
  return dependencies;
}
function rulePinReader(db) {
  if (db.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name IN ('pine_tick_cursors','pine_tick_streams','pine_tick_generations')").get().n !== 3) return;
  return db.prepare(`SELECT c.seed,c.seed_hash,c.source_hash FROM pine_tick_cursors c
    JOIN pine_tick_streams s ON s.ruleId=c.rule AND s.generation=c.generation
    JOIN pine_tick_generations g ON g.rule=c.rule AND c.generation=g.generation||'/'||s.source
    WHERE c.rule=?`);
}
function pinnedRuleSource(rule,readPin,credits) {
  if (rule.pineTiming !== "ticks" || !readPin) return;
  const row = readPin.get(rule.id);
  if (!row) return;
  if (createHash("sha256").update(row.seed).digest("hex") !== row.seed_hash)
    throw Error("Pinned realtime Pine seed hash mismatch for " + rule.script);
  const {source,libraries,publications} = JSON.parse(row.seed);
  if (createHash("sha256").update(source).digest("hex") !== row.source_hash)
    throw Error("Pinned realtime Pine source hash mismatch for " + rule.script);
  const credit = publications ? publications.credit : credits.get(rule.script) ?? null;
  const snapshot = {id:rule.script,source,credit};
  if (libraries) snapshot.libraries = verifiedLibraries(Object.entries(libraries).map(([key,text])=>({
    key,source:text,...publications?.libraries?.[key]
  })),source);
  return snapshot;
}
const sourceTitle = id => id.split("/").at(-1).replace(/(?: \([a-f0-9]{16}\))?\.pine$/i,"");
const sourceCopyId = item => workspaceScriptId(sourceTitle(item.id),item.source,item.credit,item.libraries);

export async function exportRules(scanner, scripts, credits, readSource, librarySnapshots, checkPublication) {
  const rules = scanner.rules.map(settings);
  const listIds = new Set(rules.filter(r => Object.hasOwn(r,"watchlistId")).map(r => r.watchlistId));
  const watchlists = listIds.size ? scanner.watchlists.list().filter(list => listIds.has(list.id))
    .map(({id,name,markets}) => ({id,name,markets:markets.map(({venue,pair}) => ({venue,pair}))})) : [];
  if (watchlists.length !== listIds.size) throw Error("Missing watchlist for a scanner rule");
  const ids = new Set(), pins = new Map();
  const readPin = rules.some(r=>r.pineTiming==="ticks") && rulePinReader(scanner.db);
  for (const [i,rule] of scanner.rules.entries()) {
    if (rule.kind !== "Pine signal") continue;
    const snapshot = pinnedRuleSource(rule,readPin,credits);
    if (!snapshot) { ids.add(rule.script); continue; }
    const preview = publicationPreview(snapshot.source,snapshot.credit,checkPublication);
    if (preview) snapshot.preview = preview;
    pins.set(i,snapshot);
  }
  const sources = await exportSources([...ids],scripts,credits,readSource,librarySnapshots,checkPublication);
  const byId = new Map(sources.map(item=>[item.id,item]));
  for (const [i,item] of pins) {
    const existing = byId.get(item.id);
    if (existing && (item.source !== existing.source || !isDeepStrictEqual(item.credit,existing.credit) ||
        !isDeepStrictEqual(item.libraries ?? [],verifiedLibraries(existing.libraries,existing.source)))) {
      item.id = sourceCopyId(item);
      rules[i].script = item.id;
    }
    byId.set(item.id,item);
  }
  // Use the earliest format that preserves every condition in this bundle.
  let version = 1;
  if (rules.some(r => r.pineTiming === "ticks")) version = 3;
  if (rules.some(r => r.signal === "plot")) version = 4;
  if (watchlists.length) version = 5;
  return { format, version, rules, scripts:[...byId.values()], ...(watchlists.length && {watchlists}) };
}
function verifiedLibraries(items = [], source) {
  if (!Array.isArray(items)) throw Error("Invalid Pine library list");
  const seen = new Map();
  const libraries = items.map(({key, source: text, sha256, credit}) => {
    if (typeof key !== "string" || !/^[\w.-]+\/\w+\/\d+$/.test(key) || seen.has(key) ||
        typeof text !== "string" || createHash("sha256").update(text).digest("hex") !== sha256 ||
        /^\s*library\s*\(\s*(?:title\s*=\s*)?["']([A-Za-z_]\w*)["']/m.exec(text)?.[1] !== key.split("/")[1])
      throw Error("Invalid Pine library identity or source hash");
    if (credit !== null && (credit?.author !== key.split("/")[0] || typeof credit.title !== "string" ||
        typeof credit.url !== "string" || new URL(credit.url).protocol !== "https:")) throw Error("Invalid Pine library credit");
    seen.set(key, text);
    return {key, source: text, sha256, credit: credit && {title: credit.title, author: credit.author, url: credit.url}};
  });
  if (Object.keys(importedSources(source, seen)).length !== seen.size) throw Error("Unreferenced Pine library");
  return libraries.sort((a,b) => a.key < b.key ? -1 : 1);
}
async function resolveSources(needed, dependencies, scripts, credits, readSource) {
  const ids = new Map(), copies = new Map(), previews = [], identities = new Map();
  for (const item of dependencies) {
    const { id, source, credit } = item || {};
    if (!needed.has(id) || ids.has(id) || typeof id !== "string" || typeof source !== "string" || !pineVersion.test(source))
      throw Error("Invalid or duplicate Pine dependency");
    if (credit !== null && (typeof credit?.title !== "string" || typeof credit.author !== "string" ||
      typeof credit.url !== "string" || new URL(credit.url).protocol !== "https:"))
      throw Error("Invalid Pine publication credit");
    if (item.preview !== undefined) {
      const {shown,total,sourceHash,checked} = item.preview || {};
      if (!supportsPublicationCheck(credit?.url) || !Number.isSafeInteger(shown) || shown < 1 ||
          !Number.isSafeInteger(total) || total <= shown || !Number.isSafeInteger(checked) || checked <= 0 ||
          sourceHash !== createHash("sha256").update(source).digest("hex"))
        throw Error("Invalid publisher preview for " + id);
      previews.push({url:credit.url,sourceHash,shown,total,checked});
    }
    const libraries = verifiedLibraries(item.libraries, source);
    const title = sourceTitle(id);
    if (!title.trim()) throw Error("Missing Pine source name");
    const local = workspaceScriptId(title, source, credit, libraries);
    if (JSON.stringify(scripts.get(id)?.libraries || []) === JSON.stringify(libraries) && scripts.has(id) && await readSource(scripts.get(id)) === source &&
        JSON.stringify(credits.get(id) || null) === JSON.stringify(credit)) {
      ids.set(id, id);
      identities.set(id,local);
      continue;
    }
    ids.set(id, local);
    identities.set(local,local);
    copies.set(local, {source, credit, libraries});
  }
  if (ids.size !== needed.size) throw Error("Missing Pine source in file");
  return {ids, copies, previews, identities};
}
function saveCopies(db, copies, previews) {
  if (previews.length) {
    const savePreview = db.prepare(`INSERT INTO imported_previews(url,sourceHash,shown,total,checked) VALUES(?,?,?,?,?)
      ON CONFLICT(url,sourceHash) DO UPDATE SET shown=excluded.shown,total=excluded.total,checked=excluded.checked
      WHERE excluded.checked > imported_previews.checked`);
    for (const p of previews) savePreview.run(p.url,p.sourceHash,p.shown,p.total,p.checked);
  }
  const save = db.prepare("INSERT OR IGNORE INTO workspace_scripts VALUES(?,?,?)");
  for (const [id, {source, credit, libraries}] of copies) {
    save.run(id, source, credit ? JSON.stringify(credit) : null);
    if (libraries.length) db.prepare("INSERT OR IGNORE INTO workspace_libraries VALUES(?,?)").run(id, JSON.stringify(libraries));
  }
}
function indexCopies(copies, scripts, credits) {
  for (const [id, {credit, libraries}] of copies) {
    scripts.set(id, {id, libraries});
    if (credit) credits.set(id, credit);
  }
}
export async function importWorkspaceSources(bundle, db, scripts, credits, readSource, saveMappings, options = {}) {
  if (!Array.isArray(bundle?.ids) || !Array.isArray(bundle.scripts)) throw Error("Invalid workspace sources");
  const {ids, copies, previews} = await resolveSources(new Set(bundle.ids), bundle.scripts, scripts, credits, readSource);
  const mapping = Object.fromEntries(ids);
  const revision = createHash("sha256").update(JSON.stringify(mapping)).digest("hex");
  if (options.expected !== undefined && options.expected !== revision)
    throw Object.assign(Error("The indicator library changed. Retry the workspace import."), {status:409});
  db.exec("SAVEPOINT workspace_sources");
  let registerMappings;
  try {
    saveCopies(db, copies, previews);
    registerMappings = saveMappings?.(bundle.mappings);
    // Resolve conflicts with the same SQL as a real import. No database locks survive this request.
    if (options.preview) db.exec("ROLLBACK TO workspace_sources");
    db.exec("RELEASE workspace_sources");
  } catch (error) {
    db.exec("ROLLBACK TO workspace_sources; RELEASE workspace_sources");
    throw error;
  }
  if (options.preview) return {mapping, revision};
  registerMappings?.();
  indexCopies(copies, scripts, credits);
  return mapping;
}

function readWatchlists(bundle) {
  const needed = new Set(bundle.rules.filter(rule => rule && Object.hasOwn(rule,"watchlistId")).map(rule => rule.watchlistId));
  if (bundle.version < 5) {
    if (needed.size || Object.hasOwn(bundle,"watchlists")) throw Error("Watchlists require scanner rules file version 5");
    return [];
  }
  if (!Array.isArray(bundle.watchlists)) throw Error("Missing watchlist dependencies");
  const lists = [];
  for (const item of bundle.watchlists) {
    if (typeof item?.id !== "string" || !watchlistIdPattern.test(item.id) || !needed.delete(item.id) ||
        Object.keys(item).some(key => !["id","name","markets"].includes(key)))
      throw Error("Invalid, unreferenced or duplicate watchlist dependency");
    if (!Array.isArray(item.markets) || item.markets.some(m => !m || Object.keys(m).some(k => !["venue","pair"].includes(k))))
      throw Error("Invalid markets for a watchlist dependency");
    lists.push({id:item.id,...normalizeWatchlist({name:item.name,markets:item.markets})});
  }
  if (needed.size) throw Error("Missing watchlist dependency");
  return lists;
}

function copyWatchlistId(id, name, members, attempt) {
  // A content-derived UUIDv8 lets retries find their own copy even after a name collision.
  const bytes = createHash("sha256").update(JSON.stringify([id,name,members,attempt])).digest().subarray(0,16);
  bytes[6] = (bytes[6] & 15) | 0x80;
  bytes[8] = (bytes[8] & 63) | 0x80;
  return bytes.toString("hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,"$1-$2-$3-$4-$5");
}

function installWatchlists(incoming, store) {
  const ids = new Map();
  if (!incoming.length) return ids;
  const lists = store.list().map(list => ({...list,members:JSON.stringify(list.markets)}));
  const byId = new Map(lists.map(list => [list.id,list]));
  const names = new Set(lists.map(list => list.name.toLowerCase()));
  const sourceIds = new Set(incoming.map(list => list.id)), used = new Set();
  for (const {id,name,markets} of incoming) {
    const members = JSON.stringify(markets);
    let target = id;
    if (byId.has(id) && byId.get(id).members !== members) {
      let attempt = 0;
      do { target = copyWatchlistId(id,name,members,attempt++); }
      while (sourceIds.has(target) || used.has(target) || (byId.has(target) && byId.get(target).members !== members));
    }
    if (!byId.has(target)) {
      const match = lists.find(list => !used.has(list.id) && !sourceIds.has(list.id) &&
        list.name === name && list.members === members);
      if (match) target = match.id;
      else {
        let copyName = name;
        for (let i = 1; names.has(copyName.toLowerCase()); i++) {
          const suffix = i === 1 ? " (imported)" : " (imported " + i + ")";
          copyName = name.slice(0,100-suffix.length).replace(/[\uD800-\uDBFF]$/u,"").trimEnd() + suffix;
        }
        store.insert(target,{name:copyName,markets});
        byId.set(target,{members});
        names.add(copyName.toLowerCase());
      }
    }
    used.add(target);
    ids.set(id,target);
  }
  return ids;
}

export async function importRules(bundle, scanner, scripts, credits, readSource, saveMappings, librarySnapshots) {
  const withMappings = bundle?.version === 2 || (bundle?.version >= 3 && bundle.mappings !== undefined);
  if (![format, "Trading Xiew scanner rules"].includes(bundle?.format) || ![1,2,3,4,5].includes(bundle.version) || !Array.isArray(bundle.rules) || !Array.isArray(bundle.scripts) ||
      (withMappings && (!saveMappings || !bundle.mappings)))
    throw Error("Choose an XA Charts scanner rules file");
  const watchlists = readWatchlists(bundle);
  const needed = new Set(bundle.rules.filter(r => r?.kind === "Pine signal").map(r => r.script));
  const {ids, copies, previews, identities} = await resolveSources(needed, bundle.scripts, scripts, credits, readSource);
  const rules = bundle.rules.map((input, index) => {
    try {
      if (typeof input?.enabled !== "boolean") throw Error("Missing enabled setting");
      if (input.signal === "plot" && bundle.version < 4) throw Error("Plot rules require scanner rules file version 4");
      if (input.pineTiming === "ticks" && bundle.version < 3) throw Error("Intrabar rules require scanner rules file version 3");
      if (input.kind === "Pine signal" && !ids.has(input.script)) throw Error("Missing Pine source: " + input.script);
      const rule = validateRule(input.kind === "Pine signal" ? {...input, script: ids.get(input.script)} : input,
        scanner.supportedVenues, scanner.eventVenues, [input]);
      return {...rule, enabled: input.enabled};
    } catch (error) { throw Error("Rule " + (index + 1) + ": " + error.message); }
  });
  const importedTitles = new Set([...needed].map(sourceTitle));
  const readPin = rules.some(r=>r.pineTiming==="ticks") && rulePinReader(scanner.db);
  const localIds = new Map(identities);
  if (librarySnapshots) for (const existing of scanner.rules) {
    const id = existing.script;
    if (existing.kind !== "Pine signal" || localIds.has(id) || !scripts.has(id) || !importedTitles.has(sourceTitle(id)) ||
        pinnedRuleSource(existing,readPin,credits)) continue;
    const source = await readSource(scripts.get(id));
    const libraries = verifiedLibraries(librarySnapshots(source,id),source);
    localIds.set(id,workspaceScriptId(sourceTitle(id),source,credits.get(id) ?? null,libraries));
  }

  const db = scanner.db;
  db.exec("SAVEPOINT import_rules");
  let registerMappings, additions;
  try {
    // All source I/O is complete. Resolve scopes and match against the current destination in one transaction.
    if (watchlists.length) scanner.watchlists.reload();
    const listIds = installWatchlists(watchlists,scanner.watchlists);
    for (const rule of rules) if (rule.watchlistId) rule.watchlistId = listIds.get(rule.watchlistId);
    scanner.reload();
    additions = newRules(rules,scanner,importedTitles,readPin,credits,localIds,identities);
    saveCopies(db, copies, previews);
    if (withMappings) registerMappings = saveMappings(bundle.mappings);
    insertRules(db,additions);
    db.exec("RELEASE import_rules");
  } catch (error) {
    db.exec("ROLLBACK TO import_rules; RELEASE import_rules");
    throw error;
  }
  if (watchlists.length) scanner.watchlists.reload();
  registerMappings?.();
  indexCopies(copies, scripts, credits);
  scanner.reload();
  return {added: additions.length, existing: rules.length - additions.length};
}

function newRules(rules,scanner,importedTitles,readPin,credits,localIds,identities) {
  // Match identical configurations by multiplicity. Prefer matching the pause
  // setting; an existing local pause is retained when the same file is retried.
  const available = new Map();
  for (const existing of scanner.rules) {
    let candidate = existing;
    if (existing.kind === "Pine signal") {
      if (!importedTitles.has(sourceTitle(existing.script))) continue;
      const pinned = pinnedRuleSource(existing,readPin,credits);
      const id = pinned ? sourceCopyId(pinned) : localIds.get(existing.script);
      if (id) candidate = {...existing,script:id};
    }
    const key = existingSignature(candidate,scanner);
    if (!key) continue;
    const counts = available.get(key) || [0, 0];
    counts[Number(existing.enabled !== false)]++;
    available.set(key, counts);
  }
  const importedSignature = rule => signature(rule.kind === "Pine signal" ? {...rule,script:identities.get(rule.script)} : rule);
  const unmatched = rules.filter(rule => {
    const counts = available.get(importedSignature(rule)), state = Number(rule.enabled);
    if (!counts?.[state]) return true;
    counts[state]--;
    return false;
  });
  return unmatched.filter(rule => {
    const counts = available.get(importedSignature(rule)), opposite = Number(!rule.enabled);
    if (!counts?.[opposite]) return true;
    counts[opposite]--;
    return false;
  });
}
