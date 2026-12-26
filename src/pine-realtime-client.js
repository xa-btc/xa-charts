import {spawn} from "node:child_process";
import path from "node:path";
import {encodeFrame, readFrames, realtimePineLimits as limits} from "./pine-realtime-protocol.js";

export {realtimePineLimits} from "./pine-realtime-protocol.js";

const root = import.meta.dirname;
const worker = path.join(root,"pine-realtime-worker.js");
const runtimeFiles = [worker,...["pine-realtime-protocol.js","pine-realtime.js","pine-realtime-state.js","pine-realtime-drawings.js","pine-realtime-tables.js",
  "pine-data.js","pine-plot-alerts.js","pine-realtime-libraries.js","pine-realtime-security.js","pine-realtime-request-expression.js","../node_modules/acorn/dist/acorn.mjs",
  "../package.json","../node_modules/pinets/dist/xiew-node.mjs"].map(name => path.join(root,name))];
let workers = 0;

// The executable is a trusted host setting. Never accept it from script data.
// Each call returns a single-owner session. The caller deduplicates feed events
// and awaits each tick before sending the next cumulative bar observation.
export async function openRealtimePine(payload, {executable = process.execPath, timeoutMs = limits.timeoutMs} = {}) {
  if (!path.isAbsolute(executable)) throw Error("Realtime Pine requires an absolute trusted Node executable path");
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > limits.timeoutMs)
    throw Error("Invalid realtime Pine operation timeout");
  if (workers >= limits.sessions) throw Error("Realtime Pine worker session limit reached");
  const child = spawn(executable,["--permission","--max-old-space-size=" + limits.heapMiB,
    ...runtimeFiles.map(file => "--allow-fs-read=" + file),worker],{
    cwd:root, env:process.platform === "win32" ? {SystemRoot:process.env.SystemRoot} : {},
    windowsHide:true, stdio:["pipe","pipe","pipe"],
  });
  workers++;
  let pending, failure, sequence = 0, diagnostics = 0, heapError = false, diagnosticTail = "";
  const parentExit = () => { child.kill("SIGKILL"); };
  process.once("exit",parentExit);
  const closed = new Promise(resolve => child.once("close",(code,signal) => {
    process.off("exit",parentExit);
    workers--;
    if (!failure) stop(Error(heapError ? "Realtime Pine worker exceeded its heap limit" :
      "Realtime Pine worker exited (" + (signal || code) + ")"));
    resolve();
  }));
  function stop(error) {
    if (failure) return;
    failure = error;
    if (pending) {
      clearTimeout(pending.timer);
      pending.reject(error);
      pending = undefined;
    }
    child.stdin.destroy();
    if (child.pid && child.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
  }
  child.once("error",stop);
  child.stdin.on("error",stop);
  child.stderr.on("error",stop);
  child.stderr.on("data",chunk => {
    diagnostics += chunk.length;
    const message = diagnosticTail + chunk.toString("utf8");
    if (message.includes("heap out of memory")) heapError = true;
    diagnosticTail = message.slice(-64);
    if (diagnostics > limits.diagnosticBytes) stop(Error("Realtime Pine diagnostic output exceeded its byte limit"));
  });
  async function receive() {
    try {
      const frameLimit = frame => pending?.ticks ? (typeof frame?.error === "string" ? 16384 : 160) : limits.outputBytes;
      for await (const frame of readFrames(child.stdout,limits.outputBytes,frameLimit)) {
        if (failure) return;
        if (!pending || frame?.id !== pending.id) throw Error("Unexpected realtime Pine response sequence");
        if (typeof frame.error === "string") {
          const error = Error(frame.error);
          if (typeof frame.requestTimeframe === "string" && /^[1-9]\d{0,3}[DWM]?$/.test(frame.requestTimeframe))
            error.requestTimeframe = frame.requestTimeframe;
          throw error;
        }
        if (pending.ticks) {
          const expected = pending.ticks[pending.restored];
          if (Object.keys(frame).length !== 4 || frame.restored !== pending.restored+1 ||
              frame.phase !== expected.phase || frame.time !== expected.bar.time*1000)
            throw Error("Invalid realtime Pine restore acknowledgement");
          if (pending.stillCurrent && !pending.stillCurrent()) throw Error("Realtime Pine restore was cancelled");
          if (++pending.restored < pending.ticks.length) {
            pending.timer.refresh();
            continue;
          }
          const request = pending;
          pending = undefined;
          clearTimeout(request.timer);
          request.resolve();
          continue;
        }
        const o = frame.observation;
        if (!o || o.phase !== pending.phase || o.time !== pending.time || !Number.isSafeInteger(o.time) ||
            !Array.isArray(o.alerts) || !Array.isArray(o.warnings) || !o.plots || typeof o.plots !== "object" || Array.isArray(o.plots))
          throw Error("Invalid realtime Pine observation");
        const request = pending;
        pending = undefined;
        clearTimeout(request.timer);
        request.resolve(o);
      }
      if (!failure && child.exitCode === null && child.signalCode === null)
        stop(Error(heapError ? "Realtime Pine worker exceeded its heap limit" : "Realtime Pine worker closed its output"));
    } catch (error) { stop(error); }
  }
  void receive();

  async function request(command, phase, bar, stillCurrent) {
    if (failure) throw failure;
    if (pending) throw Error("Another realtime Pine request is running");
    const id = sequence + 1;
    const data = encodeFrame({id,...command},limits.inputBytes);
    sequence = id;
    return new Promise((resolve,reject) => {
      const timer = setTimeout(() => stop(Error("Realtime Pine " + command.op + " timed out")),timeoutMs);
      pending = {id, phase, time:bar?.time * 1000, ticks:command.ticks,restored:0,stillCurrent,timer,resolve,reject};
      child.stdin.write(data, error => { if (error) stop(error); });
    });
  }

  try {
    const opening = await request({op:"open",payload},"first",payload?.bar);
    return {opening,
      tick(phase,bar,observedAt) { return request({op:"tick",phase,bar,observedAt},phase,bar); },
      async restore(rows,stillCurrent) {
        if (!Array.isArray(rows) || !rows.length || rows.length > limits.restoreBatch)
          throw Error("Invalid realtime Pine restore batch");
        const ticks = rows.map(({phase,bar,observedAt}) => ({phase,bar,observedAt}));
        await request({op:"restore",ticks},undefined,undefined,stillCurrent);
      },
      close() { stop(Error("Realtime Pine session is closed")); return closed; },
    };
  } catch (error) {
    stop(error);
    await closed;
    throw error;
  }
}
