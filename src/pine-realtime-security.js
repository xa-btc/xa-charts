import {bucketStart, closeTime, normalizeContractTicker, period, pineSymbolInfo, pineTimeframe} from "./pine-data.js";

export function realtimeRequestPeriod(timeframe, market, firstPrimaryTime) {
  const raw = timeframe === "" ? pineTimeframe(market.interval) : timeframe;
  const match = typeof raw === "string" && /^(\d*)([DWM]?)$/.exec(raw);
  const unit = match?.[2], count = Number(match?.[1] || 1);
  const max = {D:365,W:52,M:12,"":1440};
  if (!match || !Number.isInteger(count) || count < 1 || count > max[unit])
    throw Error("Unsupported realtime Pine request timeframe " + raw);
  const canonical = count + unit, tf = period(canonical);
  if (tf.minutes < market.interval || tf.minutes % market.interval || tf.months && 1440 % market.interval)
    throw Error("Realtime Pine requests require an equal or higher timeframe composed of whole chart candles");
  if (tf.minutes > market.interval) {
    const info = pineSymbolInfo(market);
    if (info.sessionHours !== "24x7" || !["Etc/UTC","UTC","GMT","Etc/GMT"].includes(info.timezone))
      throw Error("Higher-timeframe realtime Pine requests require a supported 24x7 UTC session calendar");
  }
  const offset = ["Deribit-Perp","Deribit-USDC"].includes(market.venue) && tf.minutes >= 1440
    ? (market.interval === 1440 ? firstPrimaryTime % 86400 : 8*3600) : 0;
  return {canonical,period:tf,offset};
}

function requestSlots(args) {
  const names = ["symbol","timeframe","expression","gaps","lookahead","ignore_invalid_symbol","currency","calc_bars_count"];
  const slots = {};
  for (const [index,arg] of args.entries()) {
    if (arg?.constructor === Object) {
      Object.assign(slots,arg);
    } else if (arg !== undefined) slots[names[index]] = arg;
  }
  if (slots.currency !== undefined)
    throw Error("Realtime Pine requests do not support currency conversion");
  if(slots.calc_bars_count!==undefined){
    const n=Array.isArray(slots.calc_bars_count)?slots.calc_bars_count[0]:slots.calc_bars_count;
    if(!Number.isInteger(n)||n<1||n>10000)throw Error("Realtime Pine calc_bars_count requires a constant integer from 1 to 10000");
    slots.count=n;
  }
  return slots;
}

// A returned collection is detached from the request engine before the next
// execution. Preserve Pine prototypes, nested records and references within a tuple.
function primitive(value,copies=new Map(),budget={left:100000},depth=0) {
  if(--budget.left<0||depth>16)throw Error("Realtime Pine request collection exceeds its copy limit");
  const part=v=>primitive(v,copies,budget,depth+1);
  if (value && typeof value === "object") {
    if(copies.has(value))return copies.get(value);
    if(typeof value.copy==="function"&&(Array.isArray(value.matrix)||Array.isArray(value.array)||Array.isArray(value._udt?._definitionKeys))){
      const result=value.copy();
      copies.set(value,result);
      if(Array.isArray(value.matrix)){
        if(!value.matrix.every(row=>row.every(cell=>cell==null||["number","boolean","string"].includes(typeof cell))))throw Error("Expected scalar matrix");
        result.matrix=value.matrix.map(row=>row.map(part));
      }else if(Array.isArray(value.array))result.array=value.array.map(part);
      else for(const key of value._udt._definitionKeys)result[key]=part(value[key]);
      return result;
    }
    if (typeof value.get === "function" && Array.isArray(value.data)) return part(value.get(0));
    if ("__value" in value) return part(value.__value);
    if (Array.isArray(value)) return value.map(part);
    throw Error("Realtime Pine requests require a scalar expression or a tuple of scalars");
  }
  return value;
}

function pineValue(value) {
  return Array.isArray(value) ? [value] : value;
}

// A slice records its expression through request.param in the target market.
// Even a tuple containing time or a derived series gets frozen at that bar.
export function bindRequestedExpression(ctx, target, timeframe, independent) {
  ctx.requestValues = [];
  ctx.pine.request.security = (...args) => {
    const slots = requestSlots(args);
    const [raw,name] = slots.expression;
    const value = primitive(raw);
    if (name === target) {
      ctx.requestValues[ctx.idx] = value;
    } else if (!independent && slots.timeframe?.[0] && slots.timeframe[0] !== timeframe) {
      throw Error("Realtime Pine request expression depends on another request context");
    }
    return pineValue(value);
  };
}

function aggregateBar(base, bar, start, end) {
  return {time:start,openTime:start*1000,closeTime:end,open:base?.open ?? bar.open,
    high:base ? Math.max(base.high,bar.high) : bar.high,low:base ? Math.min(base.low,bar.low) : bar.low,
    close:bar.close,volume:base ? base.volume == null || bar.volume == null ? null : base.volume+bar.volume : bar.volume};
}

function validateBar(bar,tf,offset) {
  const end = closeTime(bar?.time,tf,offset);
  if (!Number.isSafeInteger(bar?.time) || bar.time < 0 || !Number.isSafeInteger(bar.time*1000) || bucketStart(bar.time,tf,offset) !== bar.time ||
      !Number.isSafeInteger(end) || (bar.closeTime !== undefined && bar.closeTime !== end) ||
      ![bar.open,bar.high,bar.low,bar.close].every(Number.isFinite) ||
      bar.high < Math.max(bar.open,bar.close) || bar.low > Math.min(bar.open,bar.close) ||
      (bar.volume != null && (!Number.isFinite(bar.volume) || bar.volume < 0)))
    throw Error("Invalid pinned realtime Pine request candle");
  return {...bar,openTime:bar.time*1000,closeTime:end,volume:bar.volume ?? null};
}

function makeTape(spec, seed, primary) {
  const {period:tf,offset} = spec;
  const bars = (seed?.bars ?? []).map(bar=>validateBar(bar,tf,offset));
  const start = bucketStart(primary[0].time,tf,offset);
  if (bars.some((bar,i)=>bar.closeTime > start*1000 || i && bar.openTime < bars[i-1].closeTime))
    throw Error("Pinned realtime Pine request history overlaps chart history or is unordered");
  let base;
  if (seed?.prefix) {
    const prefix = validateBar(seed.prefix,tf,offset);
    if (prefix.time !== start || primary[0].time === start) throw Error("Invalid realtime Pine request history prefix");
    bars.push(prefix);
  }
  const indices = [];
  function append(phase,bar) {
    const time = bucketStart(bar.time,tf,offset), end = closeTime(time,tf,offset);
    if (bar.closeTime > end) throw Error("Realtime Pine chart candle crosses a requested timeframe boundary");
    const previous = bars.at(-1);
    if (phase === "first") {
      base = previous?.time === time ? previous : undefined;
      if (!base) bars.push(null);
      indices.push(bars.length-1);
    }
    const candle = aggregateBar(base,bar,time,end);
    bars[bars.length-1] = candle;
    return candle;
  }
  for (const bar of primary) append("first",bar);
  return {bars,indices,append,spec,expressions:new Map()};
}

export class RealtimeRequests {
  constructor(market, primary, seeds, createExpression) {
    this.market = market;
    this.primary = primary.slice();
    this.createExpression = createExpression;
    this.tapes = new Map();
    this.expressionCount = 0;
    if (seeds !== undefined) {
      if (!Array.isArray(seeds) || seeds.length > 40) throw Error("Invalid pinned realtime Pine request history");
      this.seeds = new Map();
      for (const seed of seeds) {
        const key = realtimeRequestPeriod(seed?.timeframe,market,primary[0].time).canonical;
        if (!Array.isArray(seed.bars) || seed.bars.length > 10000 || this.seeds.has(key))
          throw Error("Invalid pinned realtime Pine request history");
        this.seeds.set(key,seed);
      }
    }
    const info = pineSymbolInfo(market);
    this.symbols = new Set([info.tickerid,info.ticker,market.venue+":"+market.pair.replace("-",""),
      market.pair,market.pair.replace("-","")].map(s=>normalizeContractTicker(s,info.prefix)));
    this.prefix = info.prefix;
  }

  bind(ctx, engine) {
    ctx.pine.request.security = async (...args) => {
      const slots = requestSlots(args);
      const symbol = slots.symbol?.[0];
      if (symbol !== "" && (typeof symbol !== "string" || !this.symbols.has(normalizeContractTicker(symbol,this.prefix))))
        throw Error("Realtime Pine requests require the chart symbol");
      const spec = realtimeRequestPeriod(slots.timeframe?.[0],this.market,this.primary[0].time);
      const [raw,name] = slots.expression;
      const samePeriod = spec.period.minutes === this.market.interval && !spec.period.months && !spec.period.weekly;
      if (samePeriod && !slots.count) return pineValue(primitive(raw));
      const key = spec.canonical;
      if (!samePeriod && this.seeds && !this.seeds.has(key)) {
        const error = Error("Missing pinned realtime Pine request history for timeframe " + key);
        error.requestTimeframe = key;
        throw error;
      }
      let tape = this.tapes.get(key);
      if (!tape) {
        if (this.tapes.size >= 40) throw Error("Realtime Pine request timeframe limit reached");
        tape = makeTape(spec,samePeriod ? undefined : this.seeds?.get(key),this.primary);
        this.tapes.set(key,tape);
      }
      let evaluator = tape.expressions.get(name);
      if (!evaluator) {
        if (this.expressionCount >= 40) throw Error("Realtime Pine request expression limit reached");
        const staticName = name.match(/p\d+$/)?.[0];
        const slice = ctx._ltfTruncatedBodies?.[staticName];
        if (!slice) throw Error("Realtime Pine could not isolate the requested expression");
        const offset=slots.count?Math.max(0,tape.bars.length-slots.count):0;
        evaluator = await this.createExpression(ctx,offset?{...tape,bars:tape.bars.slice(offset)}:tape,name,staticName,slice);
        evaluator.offset=offset;evaluator.count=slots.count;
        tape.expressions.set(name,evaluator);
        this.expressionCount++;
      }
      if(evaluator.count!==slots.count)throw Error("Realtime Pine calc_bars_count must stay constant");
      const current = tape.indices[ctx.idx], bar = this.primary[ctx.idx];
      const live = ctx.idx === engine.activeIndex;
      const confirmed = bar.closeTime === tape.bars[current].closeTime && (!live || engine.phase === "close");
      const lookahead = slots.lookahead?.[0] === "lookahead_on", gaps = slots.gaps?.[0] === "gaps_on";
      let index = current;
      if (gaps && (live ? !confirmed : lookahead ? current === tape.indices[ctx.idx-1] : !confirmed)) index = -1;
      else if (!live && !lookahead && !confirmed) index--;
      index-=evaluator.offset;
      const values = evaluator.ctx.requestValues;
      if (!values.length) throw Error("Realtime Pine request expression was not evaluated: " + name);
      const shape = Array.isArray(raw) ? raw.length : 0;
      return pineValue(index < 0 || values[index] === undefined ? (shape ? Array(shape).fill(NaN) : NaN) : primitive(values[index]));
    };
  }

  async advance(phase, bar, observedAt) {
    if (phase === "first") this.primary.push(bar);
    else this.primary[this.primary.length-1] = bar;
    for (const tape of this.tapes.values()) {
      const prior = tape.bars.at(-1), current = tape.append(phase,bar);
      const secondaryPhase = prior.time !== current.time ? "first" :
        phase === "close" && current.closeTime === bar.closeTime ? "close" : "update";
      for (const {engine,ctx} of tape.expressions.values()) {
        engine.observedAt = observedAt;
        await engine.step(ctx,secondaryPhase,current);
        engine.inspect(ctx);
        ctx.alerts.length = ctx.warnings.length = 0;
      }
    }
  }
}
