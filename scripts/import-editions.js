import {edition, appPort} from "../src/app-config.js";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

const port = appPort(process.env.PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error("Invalid XA Charts port");
const origin = "http://127.0.0.1:" + port;
const editions = JSON.parse(await readFile(new URL("../config/pine-editions.json",import.meta.url),"utf8"));

async function request(endpoint, body) {
  const response = await fetch(origin + endpoint, {
    redirect:"error", signal:AbortSignal.timeout(60000),
    ...(body && {method:"POST",headers:{"Content-Type":"application/json",Origin:origin},body:JSON.stringify(body)}),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "XA Charts returned HTTP " + response.status);
  return result;
}

const service = await request("/api/state?version=1");
if (service.edition !== edition || service.application !== "XA Charts" || service.restartRequired !== false || !service.serviceVersion)
  throw Error("Start the current XA Charts service on " + origin + " before importing editions");

let imported = 0;
for (const edition of editions) {
  try {
    const {id} = await request("/api/workspace-scripts/publication",{url:edition.url});
    const {credit,source} = await request("/api/script?id=" + encodeURIComponent(id));
    const hash = createHash("sha256").update(source).digest("hex");
    const reviewed = hash === edition.sha256 && credit.version === edition.version;
    console.log(credit.title + " · " + credit.author + " · release " + credit.version +
      (reviewed ? " · matches reviewed release" : " · differs from reviewed release " + edition.version) + " · " + id);
    imported++;
  } catch (error) {
    console.error(edition.title + " · " + error.message);
    process.exitCode = 1;
  }
}
console.log(imported + " of " + editions.length + " editions available on " + origin);
