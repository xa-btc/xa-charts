import path from "node:path";
import {execFile} from "node:child_process";
import {promisify} from "node:util";

export const workerVersion = "26.15.1";

// Earlier Node 26 versions lack the V8 JSON parsing fix released on December 17.
export function supportsRuntime(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-[\w.-]+)?$/.exec(version);
  if (!match) return false;
  const [, major, minor, patch] = match.map(Number);
  if (major === 26) return minor > 15 || (minor === 15 && (patch > 1 || version === "26.15.1"));
  return major >= 24;
}
export const installedWorker = path.join(import.meta.dirname,"..",".runtime","node-" + workerVersion + "-" + process.platform + "-" + process.arch,
  process.platform === "win32" ? "node.exe" : "node");

// Executables come only from the installation, never from a rule or webhook.
export async function pineWorkerRuntime(configured = process.env.XIEW_PINE_REALTIME_NODE) {
  if (configured && !path.isAbsolute(configured))
    return {available:false,reason:"XIEW_PINE_REALTIME_NODE requires an absolute Node executable path"};
  const choices = configured ? [configured] : [process.execPath,installedWorker];
  for (const executable of choices) {
    if (executable === process.execPath && !process.allowedNodeEnvironmentFlags.has("--allow-net")) continue;
    try {
      const code = "if(!process.allowedNodeEnvironmentFlags.has('--allow-net') || !process.permission || process.permission.has('net'))process.exit(1);process.stdout.write(process.versions.node)";
      const {stdout} = await promisify(execFile)(executable,["--permission","-e",code],{
        windowsHide:true,timeout:5000,maxBuffer:512,env:process.platform === "win32" ? {SystemRoot:process.env.SystemRoot} : {},
      });
      if (supportsRuntime(stdout)) return {available:true,executable,version:stdout};
    } catch { /* Try the private runtime when the host cannot run this worker. */ }
  }
  return {available:false,reason:configured ? "Check the configured Pine worker version and network restrictions. Use Node.js 26.15.1 or later." :
    "Run npm run setup:intrabar in the project directory, then restart XA Charts"};
}
