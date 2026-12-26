import { readFile, mkdir, realpath } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { indicatorDirectory, checkPublicationSource, readCredits, supportsPublicationCheck } from "../src/library.js";
import { publicationChecks } from "../src/publication-checks.js";
const root = await realpath(indicatorDirectory());
const directory = process.env.XIEW_DATA || fileURLToPath(new URL("../data/", import.meta.url));
await mkdir(directory,{recursive:true});
const checks = publicationChecks(directory);
const counts = {checked:0, cached:0, previews:0, different:0, errors:0};
const entries = [...await readCredits(root)].filter(([,credit]) => supportsPublicationCheck(credit.url));
let next = 0;
async function worker() {
  while (next < entries.length) {
    const [id,{url}] = entries[next++];
    try {
      const file = await realpath(path.resolve(root,id)), relative = path.relative(root,file);
      if (relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) throw Error("Invalid indicator path");
      const source = await readFile(file,"utf8");
      let result = checks.get(url,source);
      if (!result || !Object.hasOwn(result,"tradingViewUrl") || process.argv.includes("--refresh")) {
        result = await checkPublicationSource(url,source);
        checks.save(url,source,result);
        counts.checked++;
      } else counts.cached++;
      if (!result.matches) counts.different++;
      else if (result.total !== null && result.shown < result.total) counts.previews++;
    } catch (error) {
      counts.errors++;
      console.error(id + " · " + error.message);
    }
  }
}
try { await Promise.all([worker(),worker()]); }
finally { checks.close(); }
console.log(JSON.stringify(counts));
if (counts.errors) process.exitCode = 1;
