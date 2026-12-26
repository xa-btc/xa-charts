import path from "node:path";
import {readFile} from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { fetchPublishedLibrary, restorePublishedLibrary, savePublishedLibrary } from "../src/published-libraries.js";
const [url, ...keys] = process.argv.slice(2);
const root = fileURLToPath(new URL("../",import.meta.url));
const directory = path.join(process.env.XIEW_DATA || path.join(root,"data"),"pine-libraries");
if (url === "--restore" && !keys.length) {
  const pins = JSON.parse(await readFile(new URL("../config/pine-library-lock.json",import.meta.url),"utf8"));
  let restored = 0, verified = 0, failed = 0;
  for (const pin of pins) {
    try {
      const status = await restorePublishedLibrary(directory,pin);
      if (status === "restored") restored++; else verified++;
    } catch (error) {
      failed++;
      console.error(pin.key + " · " + error.message);
    }
  }
  console.log(restored + " restored · " + verified + " verified locally · " + failed + " failed");
  if (failed) process.exitCode = 1;
} else {
  if (!url || url === "--restore" || !keys.length)
    throw Error("Usage: node scripts/import-library.js --restore or node scripts/import-library.js <publication-url> <author/library/version> [...]");
  for (const key of keys) {
    const record = await fetchPublishedLibrary(key,url);
    await savePublishedLibrary(directory,record);
    console.log(key + " · " + record.sha256);
  }
}
