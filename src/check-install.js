import {createHash} from "node:crypto";
import {readFile, stat} from "node:fs/promises";
import {pathToFileURL} from "node:url";

const root = new URL("../", import.meta.url);
export const pineInputDirectory = new URL("node_modules/pinets/dist/", root);
// The preparer patches these exact releases for the server, charts and Studio.
export const pineBuilds = [
  ["pinets.min.es.js", "xiew-node.mjs", "bbfe5ede2c9bb8d4552145f1ce93cb7d79cdb6e49d8f311f899f568d191aec20"],
  ["pinets.min.browser.es.js", "xiew-browser.mjs", "f29af2aa1e07416707444c161ea622318a21a2b5e3573a5d270bb163d5663b7c"],
];

export async function readPinnedPineInput(file, hash) {
  const input = await readFile(new URL(file, pineInputDirectory));
  if (createHash("sha256").update(input).digest("hex") !== hash)
    throw Error("Installed " + file + " does not match the pinned Pine runtime SHA-256.");
  return input.toString("utf8");
}

async function readJson(file) {
  return JSON.parse(await readFile(new URL(file, root), "utf8"));
}

async function checkInstall() {
  const [manifest, lock] = await Promise.all([readJson("package.json"), readJson("package-lock.json")]);
  for (const [name, spec] of Object.entries(manifest.dependencies)) {
    if (Object.hasOwn(manifest.optionalDependencies || {}, name)) continue;
    const directory = "node_modules/" + name;
    const required = lock.packages[directory]?.version;
    if (!required || lock.packages[""]?.dependencies?.[name] !== spec)
      throw Error("package-lock.json does not match package.json for " + name + ".");
    const installed = await readJson(directory + "/package.json");
    if (installed.version !== required)
      throw Error(name + " " + required + " is required, but " + installed.version + " is installed.");
  }
  for (const asset of ["lightweight-charts/dist/lightweight-charts.standalone.production.mjs"]) {
    const info = await stat(new URL("node_modules/" + asset, root));
    if (!info.isFile() || !info.size) throw Error("Missing browser runtime file " + asset + ".");
  }
  await Promise.all(pineBuilds.map(([file, , hash]) => readPinnedPineInput(file, hash)));
  await Promise.all([import("../node_modules/acorn/dist/acorn.mjs"), import("csv-parse/sync"), import("decimal.js"), import("fast-xml-parser")]);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { await checkInstall(); }
  catch (error) { console.error("XA Charts dependency check failed. " + error.message); process.exitCode = 1; }
}
