import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";

import market from "../config/pine-audit-market.json" with {type:"json"};
export const pineAuditMarket=Object.freeze(market);
export const pineAuditBars = Array.from({length:300}, (_, i) => {
  const open = 100 + i * 0.025 + Math.sin(i / 7) * 4, close = open + Math.cos(i / 4);
  return {time:1704067200 + i * 300,open,high:Math.max(open,close) + 1.2,
    low:Math.min(open,close) - 1,close,volume:200 + Math.abs(Math.cos(i)) * 600};
});
const runtimeFiles = ["pine-runner.js","pine-data.js","pine-plot-alerts.js","node_modules/pinets/dist/xiew-node.mjs"];
const root = new URL("./",import.meta.url);
let cache;
export async function currentPineAuditSalt(directory = root) {
  // External archive directories retain the original flat fingerprint format.
  const installed = directory.href === root.href;
  const files = runtimeFiles.map(name => new URL(installed && name.startsWith("node_modules/") ? "../"+name : name,directory));
  const stats = await Promise.all(files.map(file => stat(file,{bigint:true})));
  // Earlier installations hashed bars alone. Only apply that contract when reading an archive without market metadata.
  const file=new URL(installed ? "../config/pine-audit-market.json" : "pine-audit-market.json",directory);
  const meta=await stat(file,{bigint:true}).catch(e=>{
    if(e.code==="ENOENT"&&directory.href!==root.href)return null;
    throw e;
  });
  if(meta)stats.push(meta);
  const signature = directory.href + stats.map(s => [s.ino,s.size,s.mtimeNs,s.ctimeNs].join("/")).join("|");
  if (cache?.signature === signature) return cache.promise;
  const promise = Promise.all(files.map(file => readFile(file,"utf8"))).then(async contents => {
    const config=meta?JSON.parse(await readFile(file,"utf8")):null;
    if(directory.href===root.href&&JSON.stringify(config)!==JSON.stringify(pineAuditMarket))
      throw Error("Audit market changed during evaluation. Restart the audit.");
    const hash = createHash("sha256").update(JSON.stringify(config?[config,pineAuditBars]:pineAuditBars));
    // Preserve existing fixture IDs across the src move. Only the leading import
    // changed location. The actual engine and all runner logic are still hashed.
    if (installed) {
      const first = 'import { PineTS, Indicator } from "../node_modules/pinets/dist/xiew-node.mjs";';
      if (contents[0].startsWith(first)) contents[0] = first.replace("../", "./") + contents[0].slice(first.length);
    }
    for (const content of contents) hash.update(content);
    return hash.digest("hex");
  });
  cache = {signature,promise};
  try { return await promise; }
  catch (error) {
    if (cache?.promise === promise) cache = undefined;
    throw error;
  }
}

export function pineFixtureHash(salt, source, libraries) {
  return createHash("sha256").update(salt).update(source).update(JSON.stringify(libraries)).digest("hex");
}
