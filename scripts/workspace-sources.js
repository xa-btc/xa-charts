import {edition, appPort, local} from "../src/app-config.js";
import {randomUUID} from "node:crypto";
import {constants} from "node:fs";
import {copyFile,link,open,rename,unlink} from "node:fs/promises";
import path from "node:path";
import {parseArgs} from "node:util";

const limit = 32 * 1024 * 1024;
const format = "XA Charts workspace Pine sources";
const usage = "node scripts/workspace-sources.js export <file.json> [--port 4337] [--overwrite]\n" +
  "node scripts/workspace-sources.js import <file.json> [--port 4337]";
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const workspaceId = id => typeof id === "string" && id.startsWith("Workspace/") && id.toLowerCase().endsWith(".pine");

function sizeCheck(bytes) {
  if (bytes > limit) throw Error("The source bundle exceeds the 32 MiB limit for a single atomic import.");
}
async function bytesFrom(stream) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    sizeCheck(size);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks,size);
}
function json(bytes,label) {
  try { return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes)); }
  catch { throw Error(label + " contains invalid UTF-8 or JSON."); }
}
function importPayload(bundle) {
  if (!object(bundle) || ![format, "Trading Xiew workspace Pine sources"].includes(bundle.format) || bundle.version !== 1 ||
      !Array.isArray(bundle.scripts) || !object(bundle.mappings) ||
      Object.keys(bundle).some(key => !["format","version","scripts","mappings"].includes(key)))
    throw Error("Expected an XA Charts workspace Pine sources file, version 1.");
  const ids = bundle.scripts.map(item => {
    if (!object(item) || !workspaceId(item.id) || typeof item.source !== "string" || !item.source.trim() ||
        !(item.credit === null || object(item.credit)) || (item.libraries !== undefined && !Array.isArray(item.libraries)))
      throw Error("Invalid saved workspace source in bundle.");
    return item.id;
  });
  if (new Set(ids).size !== ids.length) throw Error("Duplicate workspace source ID in bundle.");
  const body = JSON.stringify({ids,scripts:bundle.scripts,mappings:bundle.mappings});
  sizeCheck(Buffer.byteLength(body));
  return body;
}
async function save(file, text, overwrite) {
  const temp = path.join(path.dirname(file),".xiew-sources-" + randomUUID() + ".tmp");
  const handle = await open(temp,"wx");
  try {
    try { await handle.writeFile(text); }
    finally { await handle.close(); }
    if (overwrite) await rename(temp,file);
    else try {
      await link(temp,file).catch(error => {
        if (!["ENOTSUP","EOPNOTSUPP","ENOSYS","EPERM","EXDEV"].includes(error.code)) throw error;
        return copyFile(temp,file,constants.COPYFILE_EXCL);
      });
    } catch (error) {
      if (error.code === "EEXIST") throw Error("Output already exists. Choose another file or pass --overwrite.");
      throw error;
    }
  } finally {
    await unlink(temp).catch(error => { if (error.code !== "ENOENT") throw error; });
  }
}
async function main() {
  const {values,positionals} = parseArgs({allowPositionals:true,options:{
    port:{type:"string"},overwrite:{type:"boolean"},help:{type:"boolean",short:"h"},
  }});
  if (values.help) { console.log(usage); return; }
  const [mode,file] = positionals;
  if (!["export","import"].includes(mode) || positionals.length !== 2 || !file || mode === "import" && values.overwrite)
    throw Error(usage);
  const port = values.port ?? process.env.PORT ?? String(local);
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) throw Error("Port must be an integer from 1 to 65535.");
  const origin = "http://127.0.0.1:" + appPort(port);
  async function request(endpoint, body) {
    if (body !== undefined) sizeCheck(Buffer.byteLength(body));
    let response;
    try {
      response = await fetch(origin + endpoint,{redirect:"error",signal:AbortSignal.timeout(60000),
        ...(body !== undefined && {method:"POST",headers:{Origin:origin,"Content-Type":"application/json"},body})});
    } catch (error) { throw Error("Could not reach XA Charts at " + origin + " (" + (error.cause?.message || error.message) + ")."); }
    const result = json(await bytesFrom(response.body),endpoint);
    if (!response.ok) throw Error(result?.error || endpoint + " returned HTTP " + response.status);
    return result;
  }
  async function checkService() {
    const info=await request("/api/state?version=1");
    if (info?.application !== "XA Charts" || info.edition !== edition) throw Error("Expected XA Charts at " + origin);
  }
  if (mode === "import") {
    const handle = await open(file,"r");
    let bundle;
    try {
      const stat = await handle.stat();
      if (!stat.isFile()) throw Error("Select a regular source bundle file.");
      sizeCheck(stat.size);
      bundle = json(await bytesFrom(handle.createReadStream({autoClose:false})),file);
    } finally { await handle.close(); }
    const payload = importPayload(bundle);
    await checkService();
    const ids = await request("/api/workspace-scripts/import",payload);
    if (!object(ids) || bundle.scripts.some(item => !Object.hasOwn(ids,item.id) || !workspaceId(ids[item.id])))
      throw Error("XA Charts did not confirm every workspace source. Re-importing the same file is safe.");
    console.log(bundle.scripts.length + " workspace sources available at " + origin);
    return;
  }
  await checkService();
  const ids = [];
  let after = null, total, count = 0;
  do {
    const query = new URLSearchParams({q:"Workspace/"});
    if (after !== null) query.set("after",after);
    const page = await request("/api/library/page?" + query);
    if (!Array.isArray(page?.items) || !Number.isSafeInteger(page.total) ||
        total !== undefined && total !== page.total || page.items.some((id,i) =>
          typeof id !== "string" || id <= (i ? page.items[i-1] : after ?? "")) ||
        page.next !== null && (!page.items.length || page.next !== page.items.at(-1)))
      throw Error("The library changed or returned an invalid page. Retry the export.");
    total = page.total;
    count += page.items.length;
    ids.push(...page.items.filter(workspaceId));
    after = page.next;
  } while (after !== null);
  if (count !== total) throw Error("The library changed during export. Retry the export.");
  const result = await request("/api/workspace-scripts/export",JSON.stringify({ids,cells:[]}));
  const bundle = {format,version:1,scripts:result?.scripts,mappings:result?.mappings};
  importPayload(bundle); // Check the encoded destination request before publishing the file.
  const expected = new Set(ids);
  if (bundle.scripts.length !== ids.length || bundle.scripts.some(item => !expected.has(item.id)))
    throw Error("XA Charts did not return all requested sources.");
  const text = JSON.stringify(bundle) + "\n";
  sizeCheck(Buffer.byteLength(text));
  await save(file,text,values.overwrite);
  console.log(ids.length + " workspace sources exported to " + path.resolve(file));
}
main().catch(error => {console.error(error.message);process.exitCode = 1;});
