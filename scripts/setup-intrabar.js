import {createHash} from "node:crypto";
import {createWriteStream,createReadStream} from "node:fs";
import {chmod,link,mkdir,mkdtemp,rm} from "node:fs/promises";
import {pipeline} from "node:stream/promises";
import {spawn} from "node:child_process";
import {once} from "node:events";
import path from "node:path";
import {installedWorker,pineWorkerRuntime,workerVersion} from "../src/pine-worker-runtime.js";

// Published SHA-256 hashes from the official Node release's SHASUMS256.txt.
const distributions = {
  "win32-x64":["win-x64/node.exe","b1ace379282a421fdd144e7b4b6870bec23daba268f8919e3405b307d7c5500e"],
  "win32-arm64":["win-arm64/node.exe","149eaec8839d431e279706dd85edb1d3405571a1f70b40cea217ee6500929ba4"],
  "linux-x64":["node-v26.15.1-linux-x64.tar.gz","1866b4e5a0116e006cdffd40c32980429760613406df18fa5e8900efd0a662cd"],
  "linux-arm64":["node-v26.15.1-linux-arm64.tar.gz","445cbe20f8dd106dabd470c81bcb0f7758684dac81dc2b68dffcb8af6de927b5"],
  "darwin-x64":["node-v26.15.1-darwin-x64.tar.gz","e03baed9ebdf74d98987bff133984d3546458ace517fe6669c6e995ff0c61a32"],
  "darwin-arm64":["node-v26.15.1-darwin-arm64.tar.gz","61736b6519adcc3142aba5a7cffe0763cd750f96b58a27ea4c95f109d9fe6515"],
};

async function install() {
  const current = await pineWorkerRuntime();
  if (current.available) { console.log("Pine worker ready at " + current.executable); return; }
  if (process.env.XIEW_PINE_REALTIME_NODE) throw Error(current.reason + ". Check XIEW_PINE_REALTIME_NODE.");
  const dist = distributions[process.platform+"-"+process.arch];
  if (!dist) throw Error("Set XIEW_PINE_REALTIME_NODE to a Node executable that supports --allow-net on this platform");
  const dir = path.dirname(installedWorker);
  await mkdir(dir,{recursive:true});
  const temp = await mkdtemp(path.join(dir,"setup-"));
  try {
    const url = "https://nodejs.org/dist/v" + workerVersion + "/" + dist[0];
    const downloaded = path.join(temp,path.basename(dist[0]));
    const response = await fetch(url,{redirect:"error",signal:AbortSignal.timeout(180000)});
    if (!response.ok) throw Error("Node download returned HTTP " + response.status);
    await pipeline(response.body,createWriteStream(downloaded,{flags:"wx"}));
    const hash = createHash("sha256");
    for await (const chunk of createReadStream(downloaded)) hash.update(chunk);
    if (hash.digest("hex") !== dist[1]) throw Error("Downloaded Node distribution failed its SHA-256 check");
    let binary = downloaded;
    if (process.platform !== "win32") {
      binary = path.join(temp,"node");
      const entry = dist[0].replace(/\.tar\.gz$/,"/bin/node");
      const tar = spawn("tar",["-xzOf",downloaded,entry],{stdio:["ignore","pipe","inherit"]});
      const [[status]] = await Promise.all([once(tar,"close"),pipeline(tar.stdout,createWriteStream(binary,{flags:"wx"}))]);
      if (status !== 0) throw Error("Could not extract the Node executable");
      await chmod(binary,0o755);
    }
    try { await link(binary,installedWorker); }
    catch (error) { if (error.code !== "EEXIST") throw error; }
    const result = await pineWorkerRuntime(installedWorker);
    if (!result.available || result.version !== workerVersion) throw Error("Installed runtime failed its startup check at " + installedWorker);
    console.log("Pine worker ready at " + installedWorker);
  } finally { await rm(temp,{recursive:true,force:true,maxRetries:3}); }
}

install().catch(error => { console.error(error.message); process.exitCode = 1; });
