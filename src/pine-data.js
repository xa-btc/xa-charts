export const pineVersion = /^[\t \uFEFF]*\/\/[\t ]*@version[\t ]*=[\t ]*(\d+)\b/m;
// Translate legacy syntax at evaluation time. Keep saved Pine and credits unchanged.
const oldCalls = new Map(Object.entries({
  study:"indicator",security:"request.security",tostring:"str.tostring",tonumber:"str.tonumber",
  replace:"str.replace",replace_all:"str.replace_all",split:"str.split",length:"str.length",
  tickerid:"ticker.new",renko:"ticker.renko",heikinashi:"ticker.heikinashi",kagi:"ticker.kagi",
  linebreak:"ticker.linebreak",pointfigure:"ticker.pointfigure",sum:"math.sum",iff:"xaLegacyIff"
}));
for (const [prefix,names] of Object.entries({
  ta:"change highest lowest highestbars lowestbars linreg vwma wma ema rma alma hma swma sma atr barssince valuewhen stdev variance correlation macd rsi cci stoch tsi cross crossover crossunder dev mom roc percentrank pivothigh pivotlow rising falling cum dmi sar supertrend bb bbw tr median mode wpr vwap mfi cmo cog",
  math:"abs floor max min pow sign round ceil sqrt log log10 exp acos asin atan tan sin cos avg round_to_mintick random"
})) for (const name of names.split(" ")) oldCalls.set(name,prefix+"."+name);
const oldValues = new Map(Object.entries({obv:"ta.obv",tr:"ta.tr",mfi:"ta.mfi",vwap:"ta.vwap",accdist:"ta.accdist",
  pvt:"ta.pvt",nvi:"ta.nvi",pvi:"ta.pvi",wvad:"ta.wvad",wad:"ta.wad",period:"timeframe.period",tickerid:"syminfo.tickerid"}));
function pineArguments(tokens,start) {
  const args=[];
  let depth=0,first=start+1;
  for(let i=first;i<tokens.length;i++){
    const token=tokens[i];
    if (depth===0 && (token==="," || token===")")) {
      args.push(tokens.slice(first,i).join("").trim());
      if(token===")") return {args,end:i};
      first=i+1;
    } else if(token==="(" || token==="[") depth++;
    else if(token===")" || token==="]") depth--;
  }
}
function legacyInput(args) {
  const typeIndex=args.findIndex(x=>/^(?:type\s*=\s*)?input\.\w+$/.test(x));
  let kind="";
  if (typeIndex>=0) {
    kind=args.splice(typeIndex,1)[0].split(".").pop();
    if(kind==="integer") kind="int";
    if(kind==="resolution") kind="timeframe";
  }
  const initial=(args.find(x=>/^defval\s*=/.test(x)) || args[0] || "").replace(/^defval\s*=\s*/,"").trim();
  if(!kind){
    if (/^(true|false)$/.test(initial)) kind="bool";
    else if (/^['"]/.test(initial)) kind="string";
    else if (/^(?:color\.|#)/.test(initial)) kind="color";
    else if (/^(open|high|low|close|hl2|hlc3|ohlc4|volume)$/.test(initial)) kind="source";
    else if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(initial))
      kind=initial.includes(".") || args.some(a=>/^(minval|maxval|step)\s*=\s*[-+]?\d*\./.test(a)) ? "float":"int";
    else if(args.some(a=>/^options\s*=/.test(a))) kind="string";
  }
  return "input"+(kind?"."+kind:"")+"("+args.join(", ")+")";
}
function legacySource(source,trace) {
  const tokens=source.match(/\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[a-zA-Z_]\w*|[ \t]+|==|=>|./gs) || [];
  const original=trace?tokens.slice():null;
  const assigned=new Set(),functions=new Set(),stack=[];
  const next=i=>tokens[i+1]?.trim()==="" && !tokens[i+1].includes("\n") ? i+2:i+1;
  for(let i=0;i<tokens.length;i++){
    if(tokens[next(i)]==="=") assigned.add(tokens[i]);
    if(tokens[i]==="(") stack.push(tokens[i-1]?.trim() || tokens[i-2]);
    if(tokens[i]===")"){
      const name=stack.pop();
      if(tokens[next(i)]==="=>") functions.add(name);
    }
  }
  let iff=false;
  for(let i=0;i<tokens.length;i++){
    const word=tokens[i],j=next(i);
    if(tokens[i-1]===".") continue;
    if(word==="switch"||word==="return"){tokens[i]="xa_"+word;continue;}
    if(tokens[j]==="("){
      if(word==="input"||word==="study"){
        const call=pineArguments(tokens,j);
        if(call){
          tokens[i]=word==="input"?legacyInput(call.args):"indicator("+call.args.map(a=>a.replace(/^resolution(?=\s*=)/,"timeframe").replace(/^resolution_gaps(?=\s*=)/,"timeframe_gaps")).join(", ")+")";
          tokens.fill("",i+1,call.end+1);
          i=call.end;
          continue;
        }
      }
      if(!functions.has(word) && oldCalls.has(word)){
        tokens[i]=oldCalls.get(word);
        if(word==="iff") iff=true;
      }
    }else if(oldValues.has(word) && !assigned.has(word)) tokens[i]=oldValues.get(word);
  }
  if(trace){
    let from=0,generated=0;
    for(let i=0;i<tokens.length;i++){
      if(tokens[i]!==original[i]){
        let last=i,sourceText=original[i];
        while(last+1<tokens.length&&tokens[last+1]==="")sourceText+=original[++last];
        trace.push({from,to:from+sourceText.length,start:generated,end:generated+tokens[i].length});
        from+=sourceText.length;generated+=tokens[i].length;i=last;
      }else{from+=original[i].length;generated+=tokens[i].length;}
    }
  }
  let code=tokens.join("").replace(pineVersion,"//@version=5");
  if(iff) code=code.replace(/^([ \t]*(?:indicator|strategy)\(.*\)[^\n]*)$/m,"$1\nxaLegacyIff(cond, yes, no) => cond ? yes : no");
  // PineTS loses the enclosing loop's scope inside a dynamic history subscript.
  // Cache a repeated, side-effect-free array read in that iteration before indexing OHLC.
  let counter=0;
  const lines=code.split("\n");
  for (let i=1;i<lines.length;i++) {
    const match=/^([ \t]+)if (array\.get\((\w+),\s*[\w +*%-]+\))\s*[><=!]/.exec(lines[i]);
    if (!match || !/^\s*for /.test(lines[i-1])) continue;
    const [,indent,read,array]=match;
    let end=i+1;
    while(end<lines.length && (!lines[end].trim() || lines[end].startsWith(indent))) end++;
    const body=lines.slice(i,end).join("\n");
    if (!body.includes("["+read+"]") || body.includes("array.set("+array+",")) continue;
    let variable;
    do variable="xaHistoryIndex"+counter++; while(code.includes(variable));
    for (let j=i;j<end;j++) lines[j]=lines[j].replace(/\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|array\.get\(\w+,\s*[\w +*%-]+\)/g,text=>text===read?variable:text);
    lines[i]=indent+variable+" = "+read+"\n"+lines[i];
  }
  code=lines.join("\n");
  return code;
}
export function runtimeSource(source) {
  if(source.match(pineVersion)?.[1]==="4") return legacySource(source);
  return source.replace(pineVersion, "//@version=$1");
}

// Only build the source map on a diagnostic or an explicit Studio inspection.
// Generated helper lines map to their call site, never to the next user line.
const offsetIn=(text,line,column)=>{
  let start=0;
  for(let i=1;i<line;i++){
    const end=text.indexOf("\n",start);
    if(end<0)return text.length;
    start=end+1;
  }
  const stop=text.indexOf("\n",start);
  return Math.min(start+Math.max(0,column-1),stop<0?text.length:stop);
};
function originalPosition(source,offset){
  const head=source.slice(0,offset);
  return {line:head.split("\n").length,column:offset-head.lastIndexOf("\n"),offset};
}
export function pineTranslation(source){
  const version=Number(source.match(pineVersion)?.[1]);
  const edits=[],code=version===4?legacySource(source,edits):runtimeSource(source);
  const directive=source.match(pineVersion);
  const lines=code.split("\n");
  const helpers=new Set();
  if(version===4)for(let i=0;i<lines.length;i++){
    const line=lines[i];
    if(line==="xaLegacyIff(cond, yes, no) => cond ? yes : no"&&!source.includes(line)||
      /^\s+xaHistoryIndex\d+ = array\.get\(/.test(line)&&!source.includes(line))helpers.add(i);
  }
  const normalized=lines.filter((_,i)=>!helpers.has(i));
  for(const index of helpers){
    const history=lines[index].match(/^\s+(xaHistoryIndex\d+) = (array\.get\(.+\))$/);
    if(history)for(let j=0;j<normalized.length;j++)normalized[j]=normalized[j].replaceAll(new RegExp("\\b"+history[1]+"\\b","g"),history[2]);
  }
  const text=normalized.join("\n");
  function resolve(line,column=1){
    let removed=0;
    for(const k of helpers)if(k<line-1)removed++;
    if(helpers.has(line-1)&&lines[line-1].startsWith("xaLegacyIff")){
      const start=source.search(/\biff\s*\(/);
      if(start>=0)return originalPosition(source,start);
    }
    let position=offsetIn(text,line-removed,column);
    const heading=text.match(pineVersion);
    if(directive&&heading&&position>=heading.index+heading[0].length)position+=directive[0].length-heading[0].length;
    let change=0;
    for(const edit of edits){
      if(position<edit.start)break;
      if(position<edit.end)return {...originalPosition(source,edit.from),end:edit.to};
      change=edit.to-edit.end;
    }
    return originalPosition(source,Math.min(source.length,position+change));
  }
  return {version,code,edits,resolve};
}
export function pineDiagnostics(source){
  const version=Number(source.match(pineVersion)?.[1]),issues=[];
  if(![4,5,6].includes(version))issues.push("Expected a Pine v4, v5 or v6 directive");
  const text=maskPine(source);
  if(version===4&&/^\s*import\s/m.test(text))issues.push("Library imports require v5 or v6");
  if(version===4&&/\brequest\.security\s*\(/.test(text))issues.push("Use security in v4");
  if(version!==6&&/\btimeframe\.main_period\b/.test(text))issues.push("timeframe.main_period requires v6");
  if(/\bstrategy\s*\(/.test(text))issues.push("Strategy fills require the simulator or scanner. The chart shows plots.");
  return {version,issues};
}
function maskPine(source){
  return source.replace(/\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,x=>" ".repeat(x.length));
}
export function pinePlotLocations(source){
  const names=new Map(),text=maskPine(source);
  const sites=[...text.matchAll(/\bplot(?:bar|candle|shape|char|arrow)?\s*\(/g)];
  let line=1,last=0;
  for(const site of sites){
    const begin=site.index+site[0].length;
    line+=text.slice(last,begin).split("\n").length-1;
    last=begin;
    let level=0,arg=-1;
    for(let i=begin;i<text.length;i++){
      if("([".includes(text[i]))level++;
      else if(")]".includes(text[i])){
        if(!level)break;
        level--;
      }else if(text[i]===","&&!level){arg=i+1;break;}
    }
    if(arg<0)continue;
    const title=source.slice(arg,arg+512).match(/^\s*(?:title\s*=\s*)?(["'])([^"'\n]+)\1/);
    if(title)names.set(title[2],names.has(title[2])?null:line);
  }
  return names;
}
export function pineDiagnostic(source,error,bar){
  const message=String(error?.message??error);
  // The history requester consumes the original Error with its exact timeframe.
  if(typeof source!=="string"||error?.mappedPine||error?.requestTimeframe||message.startsWith("Additional market data required for "))return message;
  const match=message.match(/(?:\bline\s+|\bat\s+|\()(\d+)(?:\s*(?:[:,]|column)\s*(?:col(?:umn)?\s*)?(\d+))?/i);
  let point;
  if(match){
    const map=pineTranslation(source),line=Number(match[1]);
    if(line>=1&&line<=map.code.split("\n").length)point=map.resolve(line,Number(match[2]??1));
  }
  if(!point&&typeof error?.method==="string"&&/^[\w.]+$/.test(error.method)){
    const pattern=new RegExp("\\b"+error.method.replaceAll(".","\\.")+"\\s*\\(","g");
    const clean=maskPine(source),first=pattern.exec(clean);
    // Never claim a source line when several call sites are plausible.
    if(first&&!pattern.exec(clean))point=originalPosition(source,first.index);
  }
  const location=[point&&"Line "+point.line+":"+point.column,Number.isInteger(bar)&&bar>0&&"bar "+bar].filter(Boolean);
  return location.length?location.join(" · ")+" · "+message:message;
}
const linkPrefix="@xa.source/v1/";
export const pineLink=(id,plot)=>linkPrefix+JSON.stringify([id,plot.plotId??plot.name,plot.name]);
export function pineLinks(inputs={}){
  const result=[];
  for(const [input,value] of Object.entries(inputs??{})){
    if(typeof value!=="string"||!value.startsWith(linkPrefix))continue;
    const [id,plot,title]=JSON.parse(value.slice(linkPrefix.length));
    if(!/^in_\d+$/.test(input)||typeof id!=="string"||!id||typeof title!=="string"||
      !(typeof plot==="string"||Number.isSafeInteger(plot)))throw Error("Invalid linked source");
    result.push({input,id,plot,title});
  }
  return result;
}
export function pineOrder(layers,{allowMissing=false}={}){
  const map=new Map(),duplicates=new Set();
  for(const [i,layer] of layers.entries()){
    if(map.has(layer.id))duplicates.add(layer.id);
    map.set(layer.id,i);
  }
  const path=new Set(),done=new Set(),order=[];
  function visit(index){
    if(done.has(index))return;
    if(path.has(index))throw Error("Circular Pine source · "+layers[index].id);
    path.add(index);
    for(const link of pineLinks(layers[index].inputs)){
      if(duplicates.has(link.id))throw Error("Ambiguous source instance · "+link.id);
      if(!map.has(link.id)){
        if(allowMissing)continue;
        throw Error("Missing source indicator · "+link.id);
      }
      visit(map.get(link.id));
    }
    path.delete(index);done.add(index);order.push(index);
  }
  for(let i=0;i<layers.length;i++)visit(i);
  return order;
}
function applyLinkedSources(ctx,bindings){
  const read=ctx.pine.input.source;
  ctx.pine.input.source=function(...args){
    for(const arg of args){
      const meta=typeof arg?.get==="function"?arg.get(0):arg;
      const lookup=bindings.get(meta?.__inputId);
      if(lookup){
        const stamp=ctx.marketData[ctx.idx]?.openTime;
        return lookup.get(stamp/1000)??NaN;
      }
    }
    return read.apply(this,args);
  };
  return ()=>{ctx.pine.input.source=read;};
}
export async function runMappedPine(engine,source,execute,bindings){
  const iterate=engine._executeIterations;
  let current;
  if(typeof iterate==="function")engine._executeIterations=async function(ctx,...args){
    const restore=bindings?.size?applyLinkedSources(ctx,bindings):null;
    try{return await iterate.call(this,ctx,...args);}
    catch(e){if(Number.isInteger(ctx?.idx))current=ctx.idx+1;throw e;}
    finally{restore?.();}
  };
  try{return await execute();}
  catch(error){
    const message=pineDiagnostic(source,error,current);
    if(message===error?.message)throw error;
    throw Object.assign(Error(message,{cause:error}),{mappedPine:true,bar:current});
  }finally{
    if(typeof iterate==="function")engine._executeIterations=iterate;
  }
}

export function pineTimeframe(interval) {
  return Number(interval) === 1440 ? "1D" : String(interval);
}
export function period(text) {
  const raw = String(text);
  if (/^\d+$/.test(raw)) return { minutes: Number(raw) };
  const seconds = /^(1|5|10|15|30|45)?S$/i.exec(raw);
  if (seconds) return {seconds: Number(seconds[1] || 1), minutes: Number(seconds[1] || 1) / 60};
  const match = /^(\d*)([mhdwM])$/i.exec(raw);
  if (!match) throw Error("Unsupported timeframe " + raw);
  const count = Number(match[1] || 1);
  if (match[2] === "M") return { months: count, minutes: 43200 * count };
  const scale = { m: 1, h: 60, d: 1440, w: 10080 }[match[2].toLowerCase()];
  return { minutes: count * scale, weekly: match[2].toLowerCase() === "w" };
}
// A lower-timeframe request needs intrabars across the displayed primary candles.
export function pineHistoryStart(timeframe, interval, first, explicit = 0) {
  return period(timeframe).minutes < interval ? (explicit || first || 0) : explicit;
}
export function bucketStart(time, tf, sessionOffset = 0) {
  time -= sessionOffset;
  if (tf.months) {
    const date = new Date(time * 1000);
    const index = date.getUTCFullYear() * 12 + date.getUTCMonth(),
      month = index - (index % tf.months);
    return Date.UTC(Math.floor(month / 12), month % 12, 1) / 1000 + sessionOffset;
  }
  const offset = tf.weekly ? 4 * 86400 : tf.minutes < 1440 ? Math.floor(time / 86400) * 86400 : 0,
    size = tf.minutes * 60;
  return Math.floor((time - offset) / size) * size + offset + sessionOffset;
}
export function aggregate(bars, tf, sessionOffset = 0) {
  const result = [];
  let prices;
  for (const bar of bars) {
    const time = bucketStart(bar.time, tf, sessionOffset),
      last = result.at(-1);
    if (last?.time === time) {
      last.high = Math.max(last.high, bar.high);
      last.low = Math.min(last.low, bar.low);
      last.close = bar.close;
      last.volume = last.volume == null || bar.volume == null ? null : last.volume + bar.volume;
      if (last.footprint && bar.footprint) {
        prices ??= new Map(last.footprint.map(level => [level.price,{...level}]));
        for (const level of bar.footprint) {
          const prior = prices.get(level.price);
          if (!prior) prices.set(level.price,{...level});
          else {
            prior.buyVolume += level.buyVolume;
            prior.sellVolume += level.sellVolume;
          }
        }
      } else {
        delete last.footprint;
        prices = undefined;
      }
    } else {
      if (prices) last.footprint = Array.from(prices.values());
      prices = undefined;
      const candle = { ...bar, time };
      if (bar.closeTime != null || (sessionOffset && tf.minutes < 1440)) candle.closeTime = closeTime(time, tf, sessionOffset);
      result.push(candle);
    }
  }
  if (prices) result.at(-1).footprint = Array.from(prices.values());
  return result;
}

export function footprintBars(bars, {from,to,limit} = {}, timeScale = 1000) {
  const window = bars.filter(b => (from == null || b.time*timeScale >= from) && (to == null || b.time*timeScale < to));
  return (limit ? window.slice(-limit) : window).filter(b => b.footprint)
    .map(b => ({openTime:b.time*timeScale,levels:b.footprint}));
}
export function heikinAshi(bars) {
  let previous;
  return bars.map((bar) => {
    const open = previous
      ? (previous.open + previous.close) / 2
      : (bar.open + bar.close) / 2;
    const close = (bar.open + bar.high + bar.low + bar.close) / 4;
    previous = {
      ...bar,
      open,
      close,
      high: Math.max(bar.high, open, close),
      low: Math.min(bar.low, open, close),
    };
    return previous;
  });
}
export function closeTime(time, tf, sessionOffset = 0) {
  if (tf.minutes < 1440 && 1440 % tf.minutes !== 0) {
    const nextSession = (Math.floor((time - sessionOffset) / 86400) + 1) * 86400 + sessionOffset;
    return Math.min(time + tf.minutes * 60, nextSession) * 1000;
  }
  if (!tf.months) return (time + tf.minutes * 60) * 1000;
  const date = new Date(time * 1000);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + tf.months, 1) + (time % 86400) * 1000;
}
export function normalizeContractTicker(symbol, defaultVenue) {
  const raw = String(symbol).toUpperCase();
  const [prefix, ticker] = raw.includes(":") ? raw.split(":") : [defaultVenue.toUpperCase(), raw];
  if (raw.indexOf(":") !== raw.lastIndexOf(":")) return raw;
  if (["BITGET","BITGET-PERP","BITGET-USDC","BITGET-INVERSE"].includes(prefix)) {
    // Bitget's USDC and inverse exchange IDs differ from their Pine ticker.
    const usdc = /^([A-Z0-9]+)PERP$/.exec(ticker);
    if (usdc && (prefix === "BITGET" || prefix === "BITGET-USDC")) return "BITGET:" + usdc[1] + "USDC.P";
    const inverse = /^([A-Z0-9]+)USD_CM$/.exec(ticker);
    if (inverse && (prefix === "BITGET" || prefix === "BITGET-INVERSE")) return "BITGET:" + inverse[1] + "USD.P";
    if (prefix !== "BITGET") {
      const pair = ticker.replace(/\.P$/,"").replace(/-(?=USD[TC]?$)/,"");
      if (/^[A-Z0-9]+USD[TC]?$/.test(pair) && bitgetContractVenue(pair).toUpperCase() === prefix)
        return "BITGET:" + pair + ".P";
    }
  }
  if (["GATEIO","GATE.IO","GATE.IO-PERP"].includes(prefix) && ticker.includes(".P_"))
    return "GATEIO:" + ticker.replace(/[_-](?=USDT\.P_)/,"");
  if (prefix === "GATE.IO-PERP")
    return "GATEIO:" + ticker.replace(/\.P$/,"").replace(/[_-](?=USDT$)/,"") + ".P";
  if ((prefix === "GATEIO" || prefix === "GATE.IO") && (raw.includes(":") || ticker.includes("_")))
    return "GATEIO:" + ticker.replace(/^([A-Z0-9.]+)[_-]([A-Z0-9.]+)$/,"$1$2");
  if (["DERIBIT","DERIBIT-PERP","DERIBIT-USDC"].includes(prefix)) {
    const match = /^([A-Z0-9]+)(_USDC)?-PERPETUAL$/.exec(ticker);
    if (match) return "DERIBIT:" + match[1] + (match[2] ? "USDC.P" : "USD.P");
  }
  if (prefix === "OKX" || prefix === "OKX-SWAP") {
    const match = /^([A-Z0-9]+)-([A-Z0-9]+)-SWAP$/.exec(ticker);
    if (match) return "OKX:" + match[1] + match[2] + ".P";
  }
  return raw;
}
export function pineProvider(market, bars, load) {
  const info = pineSymbolInfo(market);
  const pages = new Map(), metadata = new Map();
  const resolve = async (symbol, timeframe) => {
    const tf = period(timeframe);
    const key = normalizeContractTicker(symbol || info.tickerid, market.venue);
    if (key.endsWith(";HEIKINASHI")) {
      const base = key.slice(0, -";HEIKINASHI".length);
      if (!base || base.includes(";"))
        throw Error("Invalid Heikin-Ashi ticker");
      const standard = await resolve(base, timeframe);
      return { ...standard, bars: heikinAshi(standard.bars) };
    }
    const primary = [
      info.tickerid,
      info.ticker,
      market.venue.toUpperCase() + ":" + market.pair.replace("-", ""),
      market.pair,
      market.pair.replace("-", ""),
    ].includes(key);
    if (primary && tf.minutes === market.interval && !tf.months && !tf.weekly)
      return { bars, market };
    if (load) {
      const id = JSON.stringify([key, timeframe]);
      if (!pages.has(id)) {
        const page = Promise.resolve().then(() => load(primary && market.pine ? info.tickerid : key, timeframe)).then(result => {
          metadata.set(key, result.market);
          return result;
        }).catch(error => {
          pages.delete(id);
          throw error;
        });
        pages.set(id, page);
      }
      return pages.get(id);
    }
    if (
      primary &&
      tf.minutes >= market.interval &&
      tf.minutes % market.interval === 0
    ) {
      const offset = ["Deribit-Perp","Deribit-USDC"].includes(market.venue) && tf.minutes >= 1440
        ? (market.interval === 1440 && bars.length ? bars[0].time % 86400 : 8 * 3600) : 0;
      return { bars: aggregate(bars, tf, offset), market };
    }
    throw Error(
      "Additional market data required for " + key + " at " + timeframe,
    );
  };
  return {
    configure() {},
    async getFootprintData(symbol, timeframe, limit, from, to) {
      const {bars:series} = await resolve(symbol,timeframe);
      return footprintBars(series,{from,to,limit});
    },
    async getMarketData(symbol, timeframe, limit, start, end) {
      const { bars: series } = await resolve(symbol, timeframe);
      const tf = period(timeframe),
        rows = series.filter(
          (b) =>
            (!start || b.time * 1000 >= start) &&
            (!end || b.time * 1000 <= end),
        );
      return (limit ? rows.slice(-limit) : rows).map((b) => ({
        ...b,
        openTime: b.time * 1000,
        closeTime: b.closeTime ?? closeTime(b.time, tf),
      }));
    },
    async getSymbolInfo(symbol) {
      const key = normalizeContractTicker(symbol || info.tickerid, market.venue);
      if (metadata.has(key)) return pineSymbolInfo(metadata.get(key));
      const { market: m } = await resolve(symbol, pineTimeframe(market.interval));
      return pineSymbolInfo(m);
    },
  };
}

export function bybitContractVenue(symbol) {
  return /USD(?:\.P)?$/i.test(symbol) ? "Bybit-Inverse" : "Bybit-Perp";
}
export function binanceContractVenue(symbol) {
  const ticker = symbol.toUpperCase().replace(/\.P$/, "");
  return ticker.endsWith("USD") ? "Binance-Inverse" : "Binance-Perp";
}
export function bitgetContractVenue(symbol) {
  const ticker = symbol.toUpperCase().replace(/\.P$/, "");
  if (ticker.endsWith("USDC")) return "Bitget-USDC";
  if (ticker.endsWith("USD")) return "Bitget-Inverse";
  return "Bitget-Perp";
}
export const perpetualPrefixes = new Map([
  ["Deribit-USDC", "DERIBIT"],
  ["Gate.io-Perp", "GATEIO"],
  ["Binance-Inverse", "BINANCE"],
  ["Bybit-Inverse", "BYBIT"],
  ["Bitget-Perp", "BITGET"], ["Bitget-USDC", "BITGET"], ["Bitget-Inverse", "BITGET"],
  ["Binance-Perp", "BINANCE"], ["Bybit-Perp", "BYBIT"], ["Deribit-Perp", "DERIBIT"], ["OKX-SWAP", "OKX"],
]);

export const deribitIndices = new Map([["DVOL", "BTC"], ["ETHDVOL", "ETH"]]);
export function pineSymbolInfo(m) {
  if (m.pine) m = {...m, ...m.pine};
  if (m.venue === "DERIBIT" && deribitIndices.has(m.pair))
    m = {...m, type: "index", currency: "", timezone: "UTC", tick: 0.01};
  const perpetual = perpetualPrefixes.has(m.venue);
  const prefix = m.prefix ?? perpetualPrefixes.get(m.venue) ?? (m.venue === "Gate.io" ? "GATEIO" : m.venue.toUpperCase());
  const ticker = m.ticker || m.tickerid || m.pair.replace("-", "") + (perpetual ? ".P" : "");
  const [basecurrency, quote] = m.pair.split("-"),
    currency = m.currency ?? quote,
    id = m.tickerid || prefix + ":" + ticker;
  const tick = m.tick > 0 && Number.isFinite(m.tick) ? m.tick : NaN;
  const [coefficient, exponent = 0] = String(tick).split("e");
  const decimals = (coefficient.split(".")[1]?.length || 0) - Number(exponent);
  const explicitScale = Number.isSafeInteger(m.pricescale) && m.pricescale > 0 &&
    Number.isSafeInteger(m.minmove) && m.minmove > 0 && m.minmove / m.pricescale === tick;
  const scale = explicitScale ? m.pricescale : Number.isSafeInteger(1 / tick) ? 1 / tick : 10 ** Math.max(0, decimals);
  return {
    prefix,
    ticker,
    tickerid: id,
    main_tickerid: id,
    root: m.root ?? basecurrency,
    basecurrency: m.basecurrency ?? (m.type ? "" : basecurrency),
    currency,
    type: m.type ?? "crypto",
    timezone: m.timezone ?? "Etc/UTC",
    session: m.sessionName ?? "regular",
    sessionHours: m.session ?? "24x7",
    description: m.pair,
    volumetype: m.volumetype ?? (["index", "forex"].includes(m.type) ? "n/a" : "base"),
    mintick: tick,
    pricescale: Number.isFinite(tick) ? scale : NaN,
    minmove: explicitScale ? m.minmove : Number.isFinite(tick) ? Math.round(tick * scale) : 1,
    pointvalue: m.pointvalue ?? 1,
  };
}
