import {edition, appPort, workspacePath} from "./app-config.js";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { serviceVersion } from "./service-version.js";
const port = appPort(process.env.PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw Error("Invalid local port");
const url = "http://127.0.0.1:" + port;
async function serviceState() {
  for (let attempt = 0; ; attempt++) {
    let state;
    try {
      const res = await fetch(url + "/api/state?version=1", {
        signal: AbortSignal.timeout(5000), redirect:"manual",
      });
      state = res.ok ? await res.json() : null;
    } catch (error) {
      if (error.cause?.code === "ECONNREFUSED") return "stopped";
      if (attempt < 2) {
        await delay(250);
        continue;
      }
      throw Error("Could not verify the service at " + url + " (" + error.message + ")");
    }
    if (state?.application !== "XA Charts" || state.edition !== edition) throw Error("Another service is using " + url);
    return state.restartRequired === false && state.serviceVersion === await serviceVersion() ? "ready" : "different";
  }
}
async function hiddenConsole(confirmation, signal) {
  const root = fileURLToPath(new URL("../",import.meta.url));
  const args = ["-NoProfile","-NonInteractive","-File",path.join(root,"restart-hidden-console.ps1"),
    "-Port",String(port),"-NodePath",process.execPath,"-Database",path.join(workspacePath(root,process.env.XIEW_DATA),"workspace.sqlite"),
    "-CurrentVersion",await serviceVersion()];
  if (confirmation) args.push("-ConfirmedId",String(confirmation.owner),"-ConfirmedStart",confirmation.started);
  try {
    const {stdout} = await promisify(execFile)("powershell.exe",args,{windowsHide:true,timeout:15000,signal});
    return JSON.parse(stdout.trim());
  } catch {
    return {reason:"Windows could not complete the service and console checks."};
  }
}
async function explainRestart(signal) {
  if (process.platform === "win32") {
    try {
      const {stdout} = await promisify(execFile)("netstat.exe",["-ano","-p","tcp"],{windowsHide:true,timeout:3000,signal});
      const entry = stdout.split(/\r?\n/).map(line=>line.trim().split(/\s+/)).find(fields=>
        fields[0] === "TCP" && ["127.0.0.1:" + port,"0.0.0.0:" + port].includes(fields[1]) &&
        fields[2] === "0.0.0.0:0" && /^\d+$/.test(fields[4]));
      if (entry) console.log("Current port owner: PID " + entry[4] + " (Task Manager > Details).");
    } catch { /* Port-owner information is optional. */ }
    if (signal.aborted) return;
    const candidate = await hiddenConsole(undefined,signal);
    if (signal.aborted) return;
    if (candidate.owner) {
      console.log("The older service has a hidden console. Type RESTART and press Enter to send Ctrl+C to PID " +
        candidate.owner + ". Pressing Enter alone keeps waiting.");
      const input = createInterface({input:process.stdin,terminal:false});
      signal.addEventListener("abort",() => input.close(),{once:true});
      let busy = false;
      input.on("line",async line => {
        if (line.trim() !== "RESTART" || busy) return;
        busy = true;
        try {
          const result = await hiddenConsole(candidate);
          if (result.signalled) {
            console.log("Sent Ctrl+C to the older service. Waiting for its port to close.");
            input.close();
          } else console.log("Restart declined. " + result.reason + " The launcher will keep waiting.");
        } finally { busy = false; }
      });
      return;
    }
    console.log("Manual stop required. " + candidate.reason);
  }
  console.log("Press Ctrl+C in the older service's console to stop it. This launcher will then start the current version.");
}
async function claimWindowsStartup() {
  const lock = net.createServer(socket=>socket.destroy());
  try {
    lock.listen("\\\\.\\pipe\\xa-charts-start-" + port);
    await once(lock,"listening");
    return lock;
  } catch (error) {
    if (error.code !== "EADDRINUSE") throw error;
    return null;
  }
}
let state = await serviceState();
let restartProbe;
while (state !== "ready") {
  if (state === "different") {
    if (!restartProbe) {
      const message = "The running XA Charts service at " + url + " uses a different version.";
      if (!process.argv.includes("--wait-for-restart"))
        throw Error(message + " Close the older service, then reopen XA Charts.exe.");
      console.log(message + "\nWaiting for the current version or a free port. Keep this launcher open. Press Ctrl+C in this window to cancel.");
      // Checking a hidden Windows console can take longer than the stale
      // service takes to exit. Keep watching the actual port during discovery.
      restartProbe = new AbortController();
      void explainRestart(restartProbe.signal).catch(error => console.error(error.message));
    }
    await delay(2000);
  } else {
    restartProbe?.abort();
    restartProbe = undefined;
    const lock = process.platform === "win32" ? await claimWindowsStartup() : null;
    try {
      if (lock || process.platform !== "win32") {
        state = await serviceState();
        if (state === "stopped") {
          await import("./server.js");
          for (let i=0;i<30;i++) {
            state = await serviceState();
            if (state === "ready") break;
            await delay(200);
          }
          if (state !== "ready") throw Error("XA Charts did not start at " + url);
        }
      } else await delay(200);
    } finally { lock?.close(); }
  }
  if (state !== "ready") state = await serviceState();
}
restartProbe?.abort();
await import("./prepare-pine.js");
console.log("Open " + url);
async function openOnStartup() {
  if (process.argv.includes("--no-browser")) return false;
  const root = fileURLToPath(new URL("../",import.meta.url));
  const file = path.join(workspacePath(root,process.env.XIEW_DATA),"auto-open-browser.json");
  try {
    const enabled = JSON.parse(await readFile(file,"utf8"));
    if (typeof enabled === "boolean") return enabled;
  } catch (error) {
    if (error.code === "ENOENT") return true;
  }
  console.warn("Cannot read Auto open in browser. Open the charts manually.");
  return false;
}
if (process.platform === "win32" && await openOnStartup())
  spawn(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      "Start-Process '" + url + "'",
    ],
    { windowsHide: true, stdio: "ignore" },
  ).unref();
