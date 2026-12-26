import { loadPublishedLibraries } from "../src/published-libraries.js";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  access,
  mkdir,
  readdir,
  readFile,
  appendFile,
  writeFile,
  rename,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { indicatorDirectory, readCredits, readPineLibraries, importedSources, pineLibraryHash, supportsPublicationCheck } from "../src/library.js";
import { publicationChecks } from "../src/publication-checks.js";
import { runPine, pineHeapMiB, pineEvaluationSeconds } from "../src/pine-alerts.js";
import { currentPineAuditSalt, pineAuditBars, pineAuditMarket, pineFixtureHash } from "../src/pine-audit-fingerprint.js";
const base = indicatorDirectory(),
  root = fileURLToPath(new URL("../",import.meta.url));
const pineLibraries = await readPineLibraries(base);
const out = process.env.XIEW_DATA || path.join(root, "data");
await loadPublishedLibraries(path.join(out,"pine-libraries"), pineLibraries);
await mkdir(out, { recursive: true });
const credits = await readCredits(base), publications = publicationChecks(out);
const report = path.join(out, "pine-audit.jsonl");
const sources = new Map();
for (const file of (await readdir(base, { recursive: true })).sort()) {
  if (file.toLowerCase().endsWith(".pine")) sources.set(file.split(path.sep).join("/"), {file});
}
const importedPreviews = new Map();
async function readWorkspace() {
  const database = path.join(out, "workspace.sqlite");
  try { await access(database); }
  catch (error) { if (error.code === "ENOENT") return; throw error; }
  const db = new DatabaseSync(database, {readOnly:true});
  try {
    db.exec("PRAGMA busy_timeout=5000; BEGIN");
    const tables = new Set(db.prepare("SELECT name FROM sqlite_schema WHERE type='table'").all().map(row => row.name));
    if (tables.has("workspace_scripts")) {
      const hasCredit = db.prepare("PRAGMA table_info(workspace_scripts)").all().some(column => column.name === "credit");
      const withLibraries = tables.has("workspace_libraries");
      const rows = db.prepare(`SELECT id,source,${hasCredit ? "credit" : "NULL AS credit"},
        ${withLibraries ? "snapshot" : "NULL AS snapshot"} FROM workspace_scripts
        ${withLibraries ? "LEFT JOIN workspace_libraries USING(id)" : ""} ORDER BY id`).all();
      for (const row of rows) {
        sources.set(row.id, {file:row.id, source:row.source, snapshots:row.snapshot ? JSON.parse(row.snapshot) : []});
        if (row.credit) credits.set(row.id, JSON.parse(row.credit));
      }
    }
    if (tables.has("imported_previews")) {
      for (const row of db.prepare("SELECT url,sourceHash,shown,total FROM imported_previews").iterate()) {
        importedPreviews.set(row.url + "\n" + row.sourceHash, {matches:true, shown:row.shown, total:row.total});
      }
    }
  } finally { db.close(); }
}
await readWorkspace();
const entries = [...sources];
const salt = await currentPineAuditSalt();
async function checkRuntime() {
  if (salt !== await currentPineAuditSalt()) throw Error("The Pine runtime changed during the fixture audit. Rerun the audit to resume.");
}
const seen = new Map(),
  current = {};
try {
  for (const line of (await readFile(report, "utf8")).split("\n")) {
    if (line.trim()) {
      try {
        const r = JSON.parse(line);
        // Older reports stored the native path separator of the auditing machine.
        seen.set(r.file.replaceAll("\\", "/") + r.hash, r);
      } catch {}
    }
  }
} catch (err) {
  if (err.code !== "ENOENT") throw err;
}
let index = 0,
  completed = 0,
  write = Promise.resolve();
async function worker() {
  while (index < entries.length) {
    const [id, entry] = entries[index++];
    const {file, snapshots} = entry,
      source = entry.source ?? await readFile(path.join(base, file), "utf8"),
      catalog = snapshots?.length ? new Map([...pineLibraries, ...snapshots.map(item => [item.key, item.source])]) : pineLibraries,
      libraries = importedSources(source, catalog),
      hash = pineFixtureHash(salt,source,libraries);
    const sourceHash = createHash("sha256").update(source).digest("hex");
    const url = credits.get(id)?.url;
    const publication = supportsPublicationCheck(url)
      ? publications.get(url,source) ?? importedPreviews.get(url + "\n" + sourceHash) : null;
    const preview = publication?.matches && publication.shown < publication.total
      ? {shown:publication.shown,total:publication.total} : null;
    const libraryHash = pineLibraryHash(libraries);
    const cached = seen.get(id + hash);
    // A pass still holds under looser limits. Recheck resource failures when either limit changes.
    const sameLimits = cached && (cached.heapMiB ?? 160) === pineHeapMiB && (cached.evaluationSeconds ?? 12) === pineEvaluationSeconds;
    const reusablePass = cached?.status === "executed" && (cached.heapMiB ?? 160) <= pineHeapMiB &&
      (cached.evaluationSeconds ?? 12) <= pineEvaluationSeconds;
    if (cached && (sameLimits || reusablePass || (cached.status !== "executed" && !/heap limit|timed out/.test(cached.reason)))) {
      current[id] = { ...cached, file:id, sourceHash, libraryHash, preview };
      continue;
    }
    let result;
    try {
      const r = await runPine({
        source, libraries,
        bars:pineAuditBars,
        ...pineAuditMarket,
      });
      result = {
        status: "executed",
        plotKeys: r.plots,
        alerts: r.alerts.length,
      };
    } catch (err) {
      result = { status: "failed", reason: err.reason??err.message, diagnostic: err.diagnostic, bar: err.bar };
    }
    await checkRuntime();
    Object.assign(result, {heapMiB:pineHeapMiB,evaluationSeconds:pineEvaluationSeconds});
    current[id] = { file:id, hash, sourceHash, libraryHash, preview, ...result };
    write = write.then(() =>
      appendFile(report, JSON.stringify({ file:id, hash, ...result }) + "\n"),
    );
    await write;
    if (++completed % 100 === 0) console.log(completed + " scripts evaluated");
  }
}
try { await Promise.all([worker(), worker(), worker()]); }
finally { publications.close(); }
console.log(completed + " evaluated · " + report);

const summary = {
  files: entries.length,
  executed: 0,
  knownPreviews: 0,
  executedPreviews: 0,
  needsMarketData: 0,
  unexpectedEnd: 0,
  otherFailures: 0,
};
for (const row of Object.values(current)) {
  if (row.preview) {
    summary.knownPreviews++;
    if (row.status === "executed") summary.executedPreviews++;
  }
  if (row.status === "executed") summary.executed++;
  else if (row.reason.startsWith("Additional market data required"))
    summary.needsMarketData++;
  else if (row.reason.includes("Unexpected token EOF")) summary.unexpectedEnd++;
  else summary.otherFailures++;
}
const coverage = path.join(out, "pine-coverage.json");
await checkRuntime();
await writeFile(
  coverage + ".tmp",
  JSON.stringify({ runtimeFingerprint:salt, market:pineAuditMarket, summary, scripts: current }, null, 2),
);
await rename(coverage + ".tmp", coverage);
console.log(JSON.stringify(summary));
