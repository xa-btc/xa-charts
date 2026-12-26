import {open} from "node:fs/promises";
import {constants} from "node:fs";
import path from "node:path";
import {pineWorkerRuntime} from "../src/pine-worker-runtime.js";
import {importsOf} from "../src/pine-realtime-libraries.js";

const MiB = 1024 * 1024, sourceLimit = MiB, lineLimit = 2 * MiB;
const fileLimit = 64 * MiB, outputLimit = 64 * MiB, recordLimit = 100000;
const utf8 = new TextDecoder("utf-8", {fatal:true});
const help = `Replay a Pine indicator against a local recording.

Usage
  node scripts/replay-pine.js [--worker-node <absolute-node-path>] <indicator.pine> <recording.ndjson>
  node scripts/replay-pine.js --help

The parent supports Node 24+. The isolated worker needs a Node executable
with network permissions support (--allow-net capability). It runs with
network access denied. Run npm run setup:intrabar to install the project worker
or pass --worker-node with an existing compatible Node executable.

Write one UTF-8 JSON object per line. The opening record requires phase
"first" and a bar. Subsequent phases are "update", "close" or the "first"
observation of a later bar following an explicit close. An input ending
mid-bar produces only the observations recorded. Updates use cumulative OHLCV.

Bar fields are time (Unix seconds), open, high, low, close, and volume
(base units or null). Optional closeTime is the end in Unix milliseconds.
The opening record may include market (defaults to Replay, TEST-USD, one
minute), chronological closed history as a bar array, and Pine inputs.
Replay resolves imports from the installation's local indicator and published
library catalogs. A libraries object in the opening record selects its exact
sources instead. Include the full source for each author/library/version key
and its transitive imports.
For a chart-symbol higher-timeframe request, an optional requestHistory array
supplies one entry per timeframe with closed bars before the first chart
bucket and an optional prefix candle covering earlier trades in that bucket.
Market fields are venue, pair, interval (whole minutes) and optional tick.
Scripts using timenow require observedAt (Unix milliseconds) on every record.
All warmup bars execute at the opening record's observedAt. Scripts without
timenow can omit observedAt.

Each stdout line contains the input line number, phase, candle-open time in
Unix milliseconds, optional observedAt, alerts, plots and warnings. Each
alert includes its original message. Errors go to stderr with a nonzero exit
code. Output already written remains available if a later record fails.

Limits: 1 MiB source, 2 MiB per input line, 64 MiB per recording, 64 MiB
output, 100,000 observations, 10,000 bars including warmup. The worker's
per-message, heap and execution limits also apply.

PowerShell example (run in an empty folder)
  @'
//@version=6
indicator("Replay example")
if close > 101
    alert("Above 101", alert.freq_once_per_bar)
plot(close, "Price")
'@ | Set-Content -Encoding utf8 example.pine
  @'
{"phase":"first","bar":{"time":1704067200,"open":100,"high":100,"low":100,"close":100,"volume":1}}
{"phase":"update","observedAt":1704067212000,"bar":{"time":1704067200,"open":100,"high":103,"low":100,"close":103,"volume":2}}
{"phase":"close","bar":{"time":1704067200,"open":100,"high":103,"low":100,"close":102,"volume":3}}
'@ | Set-Content -Encoding utf8 example.ndjson
  node '${process.argv[1].replaceAll("'", "''")}' example.pine example.ndjson

The update emits "Above 101". Its Price plot is 103.
`;

function options(args) {
  const files = [];
  let executable, positional = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (!positional && arg === "--") { positional = true; continue; }
    if (!positional && arg === "--worker-node") {
      const chosen = args[++i];
      if (executable || !chosen || !path.isAbsolute(chosen)) throw Error("--worker-node requires one absolute executable path");
      executable = chosen;
    } else if (!positional && arg.startsWith("-")) throw Error("Unknown option " + arg);
    else files.push(arg);
  }
  if (files.length !== 2) throw Error("Expected <indicator.pine> <recording.ndjson>. Use --help for the format and example.");
  return {source:files[0],recording:files[1],executable};
}

async function* fileChunks(filename, limit) {
  const handle = await open(filename, constants.O_RDONLY | (constants.O_NONBLOCK ?? 0));
  try {
    const stat = await handle.stat();
    if (!stat.isFile()) throw Error(filename + " must be a regular file");
    if (stat.size > limit) throw Error(filename + " exceeds " + limit / MiB + " MiB");
    let size = 0;
    for await (const chunk of handle.createReadStream({autoClose:false})) {
      size += chunk.length;
      if (size > limit) throw Error(filename + " exceeds " + limit / MiB + " MiB");
      yield chunk;
    }
  } finally { await handle.close(); }
}

async function sourceText(filename) {
  const chunks = [];
  for await (const chunk of fileChunks(filename,sourceLimit)) chunks.push(chunk);
  try { return utf8.decode(Buffer.concat(chunks)); }
  catch { throw Error(filename + " contains invalid UTF-8"); }
}

async function* records(filename) {
  let parts = [], length = 0, line = 1;
  function append(piece) {
    length += piece.length;
    if (length > lineLimit) throw Error("Recording line " + line + " exceeds 2 MiB");
    if (piece.length) parts.push(piece);
  }
  function finish() {
    const data = Buffer.concat(parts,length);
    parts = []; length = 0;
    let text;
    try { text = utf8.decode(data); }
    catch { throw Error("Recording line " + line + " contains invalid UTF-8"); }
    if (!text.trim()) return;
    try { return {line,record:JSON.parse(text)}; }
    catch { throw Error("Recording line " + line + " is invalid JSON"); }
  }
  for await (const chunk of fileChunks(filename,fileLimit)) {
    let start = 0;
    for (let end = chunk.indexOf(10); end !== -1; end = chunk.indexOf(10,start)) {
      append(chunk.subarray(start,end));
      const entry = finish();
      if (entry) yield entry;
      line++;
      start = end + 1;
    }
    append(chunk.subarray(start));
  }
  if (length) { const entry = finish(); if (entry) yield entry; }
}

const plain = obj => obj !== null && typeof obj === "object" && !Array.isArray(obj);
async function replayLibraries(source, supplied) {
  if (supplied !== undefined || !importsOf(source).length) return supplied;
  const {indicatorDirectory,importedSources,readPineLibraries} = await import("../src/library.js");
  const {loadPublishedLibraries} = await import("../src/published-libraries.js");
  const catalog = await readPineLibraries(indicatorDirectory());
  const data = process.env.XIEW_DATA || path.join(import.meta.dirname,"..","data");
  await loadPublishedLibraries(path.join(data,"pine-libraries"),catalog);
  return importedSources(source,catalog);
}
function checkRecord(record, first) {
  if (!plain(record)) throw Error("Expected a JSON object");
  const allowed = first ? ["phase","bar","observedAt","market","history","requestHistory","inputs","libraries"] : ["phase","bar","observedAt"];
  for (const key of Object.keys(record)) if (!allowed.includes(key)) throw Error("Unexpected record field " + key);
  if (first && record.phase !== "first") throw Error('The opening record must have phase "first"');
  if (!["first","update","close"].includes(record.phase)) throw Error("Unknown phase");
  if (!plain(record.bar)) throw Error("A cumulative bar object is required");
  if (Object.hasOwn(record,"observedAt") && (!Number.isSafeInteger(record.observedAt) || record.observedAt < 0))
    throw Error("observedAt must be a nonnegative Unix millisecond integer");
  if (first) {
    if ("history" in record && !Array.isArray(record.history)) throw Error("history must be an array of closed bars");
    if ("requestHistory" in record && !Array.isArray(record.requestHistory)) throw Error("requestHistory must be an array of timeframe histories");
    if ("inputs" in record && !plain(record.inputs)) throw Error("inputs must be an object");
    if ("libraries" in record && !plain(record.libraries)) throw Error("libraries must be an object mapping versioned imports to Pine source");
    if ("market" in record && !plain(record.market)) throw Error("market must be an object");
    for (const [key,val] of Object.entries(record.market || {})) {
      if (key === "venue" || key === "pair") {
        if (typeof val !== "string" || !val.trim() || val.length > 128) throw Error("Invalid market " + key);
      } else if (key === "interval") {
        if (!Number.isSafeInteger(val) || val < 1) throw Error("market interval must be a positive whole number of minutes");
      } else if (key === "tick") {
        if (!Number.isFinite(val) || val <= 0) throw Error("market tick must be positive");
      } else throw Error("Unknown market field " + key);
    }
  }
}

async function replay(args) {
  const settings = options(args);
  const source = await sourceText(settings.source);
  let session, count = 0, outputBytes = 0;
  try {
    for await (const {line,record} of records(settings.recording)) {
      try {
        if (++count > recordLimit) throw Error("Recording exceeds " + recordLimit + " observations");
        checkRecord(record, !session);
        let observation;
        if (session) observation = await session.tick(record.phase,record.bar,record.observedAt);
        else {
          const {openRealtimePine} = await import("../src/pine-realtime-client.js");
          const market = {venue:"Replay",pair:"TEST-USD",interval:1,...record.market};
          let executable = settings.executable;
          if (!executable) {
            const runtime = await pineWorkerRuntime();
            if (!runtime.available) throw Error(runtime.reason);
            executable = runtime.executable;
          }
          const libraries = await replayLibraries(source,record.libraries);
          session = await openRealtimePine({source,market,history:record.history ?? [],bar:record.bar,
            inputs:record.inputs ?? {},libraries,observedAt:record.observedAt,requestHistory:record.requestHistory},
            {executable});
          observation = session.opening;
        }
        const row = JSON.stringify({line, ...observation, ...(record.observedAt !== undefined && {observedAt:record.observedAt})}) + "\n";
        outputBytes += Buffer.byteLength(row);
        if (outputBytes > outputLimit) throw Error("Replay output exceeds 64 MiB");
        await new Promise((resolve,reject) => process.stdout.write(row, error => error ? reject(error) : resolve()));
      } catch (error) {
        const hint = error.message.includes("network permission support") ?
          ". Use --worker-node with the absolute path to a compatible Node executable." : "";
        throw Error("Recording line " + line + ": " + error.message + hint, {cause:error});
      }
    }
    if (!count) throw Error("Recording contains no observations");
  } finally { if (session) await session.close(); }
}

// Handle stream errors through the corresponding write callback.
process.stdout.on("error", () => {});
if (process.argv.length === 3 && ["--help","-h"].includes(process.argv[2])) process.stdout.write(help);
else await replay(process.argv.slice(2)).catch(error => {
  process.stderr.write(error.message + "\n");
  process.exitCode = 1;
});
