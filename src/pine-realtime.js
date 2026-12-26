import {Indicator, PineTS} from "../node_modules/pinets/dist/xiew-node.mjs";
import {closeTime, pineProvider, pineSymbolInfo, pineTimeframe, pineVersion, runtimeSource,runMappedPine,pineDiagnostic} from "./pine-data.js";
import {checkpoint, linkedRealtimeTypes, provisionalTaState, realtimeTypes, restoreCheckpoint, usesRealtimeSecurity} from "./pine-realtime-state.js";
import {bindRealtimeDrawings, restoreDrawings, snapshotDrawings} from "./pine-realtime-drawings.js";
import {bindRequestedExpression, RealtimeRequests} from "./pine-realtime-security.js";
import {checkLinkedLibraries, pineCode} from "./pine-realtime-libraries.js";
import {numericPlots,plotAlertEvaluator} from "./pine-plot-alerts.js";

// These private hooks are pinned to the installed PineTS 0.13.1 Xiew build.
// Its native stream reprocesses the closed predecessor, and its barstate
// cannot distinguish the first trade of the next bar.
class RealtimeEngine extends PineTS {
  phase = "first";
  activeIndex = -1;
  births = new WeakMap();
  historyIndex = new WeakMap();

  _initializeContext(...args) {
    const ctx = super._initializeContext(...args);
    bindRealtimeDrawings(ctx);
    if (this.expressionName) bindRequestedExpression(ctx,this.expressionName,this.requestTimeframe,this.independentExpression);
    else this.requests?.bind(ctx,this);
    const live = () => ctx.idx === this.activeIndex;
    // The transpiler binds each referenced builtin at the start of every
    // execution, even when its use is conditional. Store one value per bar:
    // all warmup bars see the opening clock, and updates overwrite the open bar.
    Object.defineProperty(ctx.pine, "timenow", {get:() => {
      if (this.observedAt === undefined) throw Error(missingClock);
      this.clockSeries ??= new ctx.data.openTime.constructor([]);
      this.clockSeries.data[ctx.idx] = this.observedAt;
      return this.clockSeries;
    }});
    Object.defineProperties(ctx.pine.barstate, {
      isnew:{get:() => !live() || this.phase === "first"},
      isrealtime:{get:live},
      ishistory:{get:() => !live()},
      isconfirmed:{get:() => !live() || this.phase === "close"},
      islastconfirmedhistory:{get:() => !live() && ctx.idx === this.activeIndex - 1},
    });
    // An object created and stored in a varip binding during an open bar
    // survives to the next tick. Its normal fields roll back to construction
    // defaults, even when there was no preceding historical bar.
    const remember = value => {
      if (live()) this.births.set(value, value._fieldValues());
      const copy = value.copy;
      if (typeof copy === "function")
        Object.defineProperty(value, "copy", {value:() => remember(copy.call(value)), configurable:true});
      return value;
    };
    const type = ctx.pine.Type;
    ctx.pine.Type = (...args) => {
      const factory = type(...args);
      for (const name of ["new","copy"]) {
        const build = factory[name];
        factory[name] = (...parameters) => remember(build.apply(factory,parameters));
      }
      return factory;
    };
    // alertcondition declares a condition. The scanner's configured frequency
    // decides how often to consume it. Upstream permanently gates each site
    // on its first true tick, even when a caller needs the closing condition.
    let exec, ordinal;
    const unwrap = value => typeof value?.get === "function" && Array.isArray(value.data) ? value.get(0) : value;
    // PineTS advances a seeded RNG on each call, including intrabar calls.
    // Its RNG shares the TA cache upstream, but only indicator TA values roll
    // back. Keep RNG state private to this context and its observation order.
    const random = ctx.pine.math.random;
    const explicitRandom = {}, defaultRandom = {};
    ctx.pine.math.random = (...args) => {
      const parameters = typeof args.at(-1) === "string" ? args.slice(0,-1) : args;
      const seed = unwrap(parameters[2]);
      const useDefault = this.randomSeed !== undefined && (!seed || Number.isNaN(seed));
      const taState = ctx.taState;
      ctx.taState = useDefault ? defaultRandom : explicitRandom;
      try {
        return useDefault ? random(parameters[0],parameters[1],this.randomSeed,"default") : random(...args);
      } finally { ctx.taState = taState; }
    };
    ctx.pine.alertcondition = (...args) => {
      if (exec !== ctx._execTick) { exec = ctx._execTick; ordinal = 0; }
      const id = "alertcondition_" + ordinal++;
      if (!live()) return;
      const [condition, title, message] = ["condition", "title", "message"].map((key, i) => {
        const named = args.at(-1);
        return unwrap(named?.constructor === Object && Object.hasOwn(named,key) ? named[key] : args[i]);
      });
      if (condition === true || typeof condition === "number" && Number.isFinite(condition) && condition !== 0)
        ctx.alerts.push({type:"alertcondition",id,title:typeof title === "string" ? title : "",
          message:typeof message === "string" ? message : "",bar_index:ctx.idx,time:this.data[ctx.idx].openTime});
    };
    return ctx;
  }

  async requestedExpression(parent, tape, name, staticName, slice) {
    const {canonical} = tape.spec;
    const info = parent.pine.syminfo;
    const provider = {configure() {},getMarketData:async () => tape.bars.slice(),getSymbolInfo:async () => info};
    const engine = new RealtimeEngine(provider,parent.tickerId,canonical);
    engine.types = this.types;
    engine.randomSeed = this.randomSeed;
    engine.observedAt = this.observedAt;
    engine.activeIndex = tape.bars.length-1;
    engine.expressionName = name;
    engine.independentExpression = slice._xiewIndependent ||
      (await import("./pine-realtime-request-expression.js")).independentRequest(slice,staticName);
    engine.requestTimeframe = canonical;
    engine.markAsSecondary(parent);
    engine._xiewRequestPath = name.slice(0,-staticName.length);
    const ctx = await engine.runPretranspiled(slice,parent.inputs);
    engine.inspect(ctx);
    return {engine,ctx};
  }

  _snapshotVarState(ctx) {
    const upstream = super._snapshotVarState(ctx);
    upstream.realtime = checkpoint(ctx,this.types,false,this.historyIndex,this.legacyParameterHistory);
    upstream.drawings = snapshotDrawings(ctx);
    upstream.committedTa = ctx.taState;
    return upstream;
  }

  _restoreVarState(ctx, saved) {
    super._restoreVarState(ctx, saved);
    restoreCheckpoint(ctx, saved.realtime);
  }

  inspect(ctx) {
    const current = checkpoint(ctx,this.types,true,this.historyIndex,this.legacyParameterHistory);
    this.retained = [];
    for (const value of current.retainedObjects) {
      if (ctx._varSnapshot.realtime.objects.has(value)) continue;
      const defaults = this.births.get(value), fields = value._udt._definitionKeys;
      if (!defaults || Object.values(defaults).some(v => v !== null && typeof v === "object"))
        throw Error("A new realtime varip object requires known primitive construction defaults");
      this.retained.push({value,defaults,fields,persistent:this.types.get(JSON.stringify(fields))});
    }
  }

  async _executeIterations(ctx, fn, start, end) {
    if (this.linkLibraryTypes) {
      this.linkLibraryTypes(checkLinkedLibraries(fn));
      this.linkLibraryTypes = undefined;
    }
    if (this.data.length === 1 && this.phase === "first" && !ctx._varSnapshot)
      ctx._varSnapshot = this._snapshotVarState(ctx);
    if (start === this.activeIndex && ctx._varSnapshot) {
      const committed = ctx._varSnapshot.committedTa;
      ctx.taState = this.phase === "close" ? committed : provisionalTaState(committed);
    }
    await super._executeIterations(ctx, fn, start, end);
  }

  async step(ctx, phase, bar) {
    const idx = this.data.length - 1;
    if (phase === "first") {
      this.births = new WeakMap();
      this._appendCandle(bar);
      ctx._varSnapshot = this._snapshotVarState(ctx);
      this.activeIndex++;
    } else {
      if (ctx.requestValues) ctx.requestValues.length = idx;
      for (const {value, defaults, fields, persistent} of this.retained) {
        for (const field of fields) {
          if (persistent.has(field)) continue;
          if (Object.hasOwn(defaults,field)) value[field] = defaults[field];
          else delete value[field];
        }
      }
      this._restoreVarState(ctx, ctx._varSnapshot);
      this._popLastBar(ctx);
      ctx.rollbackDrawings(idx);
      restoreDrawings(ctx, ctx._varSnapshot.drawings);
      this._replaceCandle(idx, bar);
    }
    ctx.dataVersion++;
    ctx.length = this.data.length;
    this.phase = phase;
    await this._executeIterations(ctx, this.transpiledCode, this.activeIndex, this.activeIndex + 1);
  }
}

function candle(bar, minutes) {
  const end = bar?.closeTime ?? (bar && closeTime(bar.time, {minutes}));
  if (!Number.isSafeInteger(bar?.time) || bar.time < 0 || !Number.isSafeInteger(bar.time * 1000) ||
      !Number.isSafeInteger(end) || end <= bar.time * 1000 ||
      ![bar.open,bar.high,bar.low,bar.close].every(Number.isFinite) ||
      bar.high < Math.max(bar.open,bar.close) || bar.low > Math.min(bar.open,bar.close) ||
      (bar.volume != null && (!Number.isFinite(bar.volume) || bar.volume < 0)))
    throw Error("Invalid realtime Pine OHLCV candle");
  return {time:bar.time, openTime:bar.time * 1000, closeTime:end, open:bar.open,
    high:bar.high, low:bar.low, close:bar.close, volume:bar.volume ?? null};
}

const missingClock = "Pine timenow requires observedAt (Unix milliseconds) on every observation";
function checkClock(observedAt, required) {
  if (observedAt === undefined) {
    if (required) throw Error(missingClock);
  } else if (!Number.isSafeInteger(observedAt) || observedAt < 0)
    throw Error("observedAt must be a nonnegative Unix millisecond integer");
}

// PineTS transpiles a direct history reference on a barstate getter into
// JavaScript boolean[index]. Store only the referenced flags in Pine series.
function flagHistory(source) {
  let prefix = "__xiewFlag";
  while (source.includes(prefix)) prefix += "_";
  const names = new Set();
  let rewritten = "", position = 0;
  for (const match of pineCode(source).matchAll(/\bbarstate\s*\.\s*(isnew|isfirst|islast|isrealtime|ishistory|isconfirmed|islastconfirmedhistory)(?=\s*\[)/g)) {
    names.add(match[1]);
    rewritten += source.slice(position,match.index) + prefix + match[1];
    position = match.index+match[0].length;
  }
  if (!names.size) return source;
  rewritten += source.slice(position);
  const declarations = [...names].map(n => "bool " + prefix + n + " = barstate." + n).join("\n") + "\n";
  const lines = rewritten.split("\n"), first = lines.findIndex(line => line.trim() && !line.trimStart().startsWith("//"));
  lines.splice(first,0,declarations);
  return lines.join("\n");
}

// Start with closed chart history and the first real observation of the forming
// bar. Times are Unix seconds, optional closeTime is milliseconds (Xiew bars).
// A single owner supplies ordered, deduplicated ticks, including exactly one
// explicit close before opening another bar. Repeated equal OHLCV updates may
// represent distinct observations. A worker must retain their identities.
export async function startRealtimePine({source, libraries, market, history = [], bar, inputs = {}, continuous = false, maxBars, randomSeed, observedAt, legacyParameterHistory = false, requestHistory, pinePlot, pineConditionFrequency}) {
  if (typeof legacyParameterHistory !== "boolean") throw Error("Invalid realtime Pine parameter history mode");
  checkClock(observedAt, false);
  if (typeof continuous !== "boolean" || continuous && maxBars !== undefined)
    throw Error("Continuous realtime Pine sessions cannot specify a replay bar limit");
  if (randomSeed !== undefined && (!Number.isInteger(randomSeed) || randomSeed < 1 || randomSeed > 0xffffffff))
    throw Error("Realtime Pine random seed must be a nonzero unsigned 32-bit integer");
  // Live rules retain every observed bar. Absolute bar_index, dynamic history
  // offsets, TA state and varip aliases all depend on this same continuity.
  // The worker still enforces its memory, operation and transport budgets.
  const barLimit = continuous ? Infinity : maxBars === undefined ? 10000 : maxBars;
  if (typeof source !== "string" || !["4","5","6"].includes(source.match(pineVersion)?.[1]) ||
      !Number.isSafeInteger(market?.interval) || market.interval < 1 ||
      !Array.isArray(history) || (!continuous && (!Number.isSafeInteger(barLimit) || barLimit < 1 || barLimit > 100000)) ||
      history.length >= (continuous ? 10000 : barLimit)) throw Error("Invalid realtime Pine session history or interval");
  const types = realtimeTypes(source,libraries);
  const bars = [...history, bar].map(item => candle(item, market.interval));
  for (let i = 1; i < bars.length; i++)
    if (bars[i].openTime < bars[i-1].closeTime) throw Error("Overlapping or unordered realtime Pine history");
  const engine = new RealtimeEngine(pineProvider(market, bars), pineSymbolInfo(market).tickerid, pineTimeframe(market.interval));
  engine.types = types;
  engine.randomSeed = randomSeed;
  engine.legacyParameterHistory = legacyParameterHistory;
  engine.observedAt = observedAt;
  engine.activeIndex = bars.length - 1;
  if (libraries && Object.keys(libraries).length) {
    const pinned = {...libraries};
    engine.linkLibraryTypes = linked => linkedRealtimeTypes(source,pinned,linked,types);
    engine.setImportResolver(key => Object.hasOwn(pinned,key) ? flagHistory(runtimeSource(pinned[key])) : null);
  }
  if (usesRealtimeSecurity(source,libraries))
    engine.requests = new RealtimeRequests(market,bars,requestHistory,engine.requestedExpression.bind(engine));
  const ctx = await runMappedPine(engine,source,()=>engine.run(new Indicator(flagHistory(runtimeSource(source)), inputs)));
  const evaluatePlot = pinePlot && plotAlertEvaluator(pinePlot,numericPlots(ctx.plots));
  if (evaluatePlot) evaluatePlot(engine.data[engine.activeIndex-1]?.openTime);
  let busy = false, failed = false, onceFired = false;
  function observation() {
    // Validate currently reachable state before publishing alerts, including
    // objects/aliases introduced for the first time on this execution.
    engine.inspect(ctx);
    const time = engine.data[engine.activeIndex].openTime;
    const scriptAlerts = ctx.alerts.splice(0);
    const alerts = evaluatePlot ? [] : scriptAlerts.filter(event => {
      if (event.freq !== "once_per_bar") return true;
      if (onceFired) return false;
      onceFired = true;
      return true;
    });
    if (evaluatePlot && (pineConditionFrequency !== "once_per_bar_close" || engine.phase === "close")) {
      const alert = evaluatePlot(time);
      if (alert) alerts.push(alert);
    }
    const plots = Object.fromEntries(Object.entries(ctx.plots).filter(([name, plot]) =>
      !name.startsWith("__") && plot.data?.at(-1)?.time === time).map(([name, plot]) => [name,plot.data.at(-1).value]));
    const numbered = [], named = Object.create(null);
    const eligible = Object.entries(ctx.plots).filter(([,p]) => Number.isInteger(p._xiewOrder) && Array.isArray(p.data) &&
      !["hline","fill","background","barcolor"].includes(p.options?.style)).sort(([,a],[,b]) => a._xiewOrder-b._xiewOrder);
    for (const [name,p] of eligible) {
      const point = p.data.at(-1), value = point?.time === time ? point.value : null;
      if (/^plot(?:bar|candle)#/.test(p._callsiteId)) {
        for (let i=0;i<4;i++) numbered.push(Number.isFinite(value?.[i]) ? value[i] : null);
      } else {
        named[name] = Number.isFinite(value) ? value : null;
        numbered.push(named[name]);
      }
    }
    return {time, phase:engine.phase, alerts, plots, alertPlots:{numbered:numbered.slice(0,20),named}, warnings:ctx.warnings.splice(0)};
  }
  return {opening:observation(), async tick(phase, value, observedAt) {
    if (busy || failed) throw Error(failed ? "Realtime Pine session must be rebuilt" : "Another realtime Pine tick is running");
    checkClock(observedAt, engine.clockSeries !== undefined);
    const next = candle(value, market.interval), tail = engine.data[engine.activeIndex];
    if (phase === "first") {
      if (engine.phase !== "close" || next.openTime < tail.closeTime)
        throw Error("Expected a closed predecessor and later opening time");
      if (engine.data.length >= barLimit) throw Error("Realtime Pine session reached its bar limit");
    } else if (!["update","close"].includes(phase) || engine.phase === "close" || next.openTime !== tail.openTime ||
        next.closeTime !== tail.closeTime || next.open !== tail.open || next.high < tail.high || next.low > tail.low ||
        (tail.volume != null && (next.volume == null || next.volume < tail.volume))) {
      throw Error("Expected a cumulative update to the same open realtime Pine candle");
    }
    busy = true;
    try {
      if (phase === "first") onceFired = false;
      engine.observedAt = observedAt;
      if (engine.requests) await engine.requests.advance(phase,next,observedAt);
      await engine.step(ctx, phase, next);
      return observation();
    } catch (error) {
      // The script may have mutated its context before failing.
      failed = true;
      if(error.method)throw Error(pineDiagnostic(source,error,engine.activeIndex+1));
      throw error;
    } finally { busy = false; }
  }};
}
