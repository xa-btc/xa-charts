import {Console} from "node:console";
import {encodeFrame, readFrames, realtimePineLimits as limits} from "./pine-realtime-protocol.js";

// Keep engine diagnostics away from the protocol. The parent bounds both pipes.
globalThis.console = new Console(process.stderr, process.stderr);
async function reply(frame) {
  const data = encodeFrame(frame,limits.outputBytes);
  await new Promise((resolve,reject) => process.stdout.write(data, error => error ? reject(error) : resolve()));
}

function checkPermissions() {
  if (!process.allowedNodeEnvironmentFlags.has("--allow-net") || !process.execArgv.includes("--permission") ||
      !process.permission || process.permission.has("net"))
    throw Error("Realtime Pine requires Node network permission support (--allow-net available and network access denied)");
  for (const scope of ["fs.read","fs.write","child","worker","addons","wasi","inspector"]) {
    if (process.permission.has(scope)) throw Error("Realtime Pine requires restricted " + scope + " permissions");
  }
}

let id = 0, session;
try {
  for await (const request of readFrames(process.stdin,limits.inputBytes)) {
    if (request?.id !== ++id) throw Error("Invalid realtime Pine request sequence");
    try {
      let observation;
      if (id === 1 && request.op === "open") {
        checkPermissions();
        const {startRealtimePine} = await import("./pine-realtime.js");
        session = await startRealtimePine(request.payload);
        observation = session.opening;
      } else if (session && request.op === "tick") {
        observation = await session.tick(request.phase,request.bar,request.observedAt);
      } else if (session && request.op === "restore") {
        const {ticks} = request;
        if (!Array.isArray(ticks) || !ticks.length || ticks.length > limits.restoreBatch)
          throw Error("Invalid realtime Pine restore batch");
        for (const [index,{phase,bar,observedAt}] of ticks.entries()) {
          const step = await session.tick(phase,bar,observedAt);
          await reply({id,restored:index+1,phase:step.phase,time:step.time});
        }
        continue;
      } else throw Error("Invalid realtime Pine operation");
      await reply({id,observation});
    } catch (error) {
      await reply({id,error:String(error?.message || error).slice(0,2048),
        ...(typeof error?.requestTimeframe === "string" && {requestTimeframe:error.requestTimeframe})});
      process.exitCode = 1;
      break;
    }
  }
} catch (error) {
  process.stderr.write(String(error?.message || error).slice(0,2048) + "\n");
  process.exitCode = 1;
}
