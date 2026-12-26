import { average, constantWindow } from "./indicators.mjs";
import {requireThat as check} from "./core.mjs";
import {bookerSpecs,bookerStudy,isBooker} from "./booker.mjs";
const finite = Number.isFinite;
const compositePrices = {
  HL2:["high","low"], HLC3:["high","low","close"],
  OHLC4:["open","high","low","close"], HLCC4:["high","low","close","close"],
};
export const fields = ["open", "high", "low", "close", "volume", ...Object.keys(compositePrices)];
export function candleValue(bar, source) {
  if (!Object.hasOwn(compositePrices,source)) return bar[source];
  const keys=compositePrices[source];
  let total=0;
  for(const key of keys){
    if(!finite(bar[key]))return null;
    total+=bar[key];
  }
  return finite(total)?total/keys.length:null;
}

const sum = (a) => a.reduce((s, v) => s + v, 0);
// One definition for calculation, import, alert validation and numeric controls.
// The primary period remains in n. Absent options preserve existing saved outputs.
const lengthField=(label,value)=>({label,value,min:1,max:500,whole:true});
const decimal=(label,value,min=.01,max=100)=>({label,value,min,max});
const meanChoice=label=>({label,value:"EMA",choices:["EMA","SMA"]});
const twoAverages={slow:lengthField("Slow length",26),oscillatorMA:meanChoice("Oscillator MA")};
const withSignal={...twoAverages,signal:lengthField("Signal length",9),signalMA:meanChoice("Signal MA")};
const bands={deviations:decimal("Standard deviations",2)};
const deviationMode={label:"Deviation",value:"Population",choices:["Population","Sample"]};
const bollinger={...bands,deviationMode,
  basis:{label:"Basis MA",value:"SMA",choices:["SMA","EMA","RMA","WMA","VWMA"]}};
const envelope={percent:decimal("Envelope %",10),basis:{...meanChoice("Basis MA"),value:"SMA"}};
const exitBand={multiplier:decimal("ATR multiplier",3)};
const atrSmoothing={label:"ATR smoothing",value:"RMA",choices:["RMA","SMA","EMA","WMA"]};
const supertrendFields={
  ...exitBand,smoothing:atrSmoothing,
  reversal:{label:"Reversal test",value:"Close",choices:["Close","Wicks"]}
};
const stopRange={
  smoothing:atrSmoothing,
  atr:{...lengthField("ATR length (0 follows lookback)",0),min:0}
};
const chandelierFields={
  ...exitBand,...stopRange,
  extremes:{label:"Exit extremes",value:"High and low",choices:["High and low","Close"]},
  stopMode:{label:"Exit stops",value:"Rolling",choices:["Rolling","Trailing"]}
};
const channel={smoothing:atrSmoothing,atr:lengthField("ATR length",10),multiplier:decimal("Range multiplier",2),
  basis:meanChoice("Basis MA"),rangeStyle:{label:"Bands style",value:"ATR",choices:["ATR","True range","Range"]}};
const klingerPeriod={slow:lengthField("Slow length",55)};
const slowCross={slow:lengthField("Slow length",21)};
const kroll={...stopRange,multiplier:decimal("ATR multiplier",1),stop:lengthField("Stop length",9)};
const shortEma={short:lengthField("Short length",5)};
const ergodicSignal={...shortEma,signal:lengthField("Signal length",5)};
const kst={
  roc2:lengthField("ROC 2",15),roc3:lengthField("ROC 3",20),roc4:lengthField("ROC 4",30),
  sma1:lengthField("SMA 1",10),sma2:lengthField("SMA 2",10),
  sma3:lengthField("SMA 3",10),sma4:lengthField("SMA 4",15)
};
const shift=(label,value)=>({...lengthField(label,value),min:0});
const cloud={displacement:shift("Displacement",26)};
const studyFields={
  "SMA cross":slowCross,"EMA cross":slowCross,
  "Connors RSI":{price:lengthField("Price RSI length",3),streak:lengthField("Streak RSI length",2)},
  "Linear regression upper":bands,"Linear regression lower":bands,
  "Parabolic SAR":{sarMode:{label:"SAR method",value:"Close projection",choices:["Close projection","Directional movement"]},start:decimal("Start",.02,.001,1),step:decimal("Increment",.02,.001,1),cap:decimal("Maximum",.2,.001,1)},
  "Alligator jaw":{jaw:shift("Jaw offset",8)},"Alligator teeth":{teeth:shift("Teeth offset",5)},"Alligator lips":{lips:shift("Lips offset",3)},
  "Ichimoku span A":{conversion:lengthField("Conversion length",9),base:lengthField("Base length",26),...cloud},
  "Ichimoku span B":cloud,
  "SMI ergodic":shortEma,"SMI ergodic signal":ergodicSignal,"SMI ergodic oscillator":ergodicSignal,
  BBTrend:{slow:lengthField("Long length",50),...bands},
  KST:kst,"KST signal":{...kst,signal:lengthField("Signal length",9)},
  "Relative volatility index":{
    smoothing:lengthField("Smoothing",14),
    volatilityInput:{label:"Volatility inputs",value:"Source",choices:["Source","High and low","Source, high and low"]}
  },
  "Historical volatility":{
    annualBars:{label:"Bars per year",value:0,min:0,max:31622400,whole:true},
    deviationMode
  },
  "Price momentum oscillator":{second:lengthField("Second smoothing",20)},
  "Price momentum oscillator signal":{second:lengthField("Second smoothing",20),signal:lengthField("Signal length",10)},
  KAMA:{fast:lengthField("Fast length",2),slow:lengthField("Slow length",30)},
  "True strength index":{short:lengthField("Short length",13)},
  "True strength index signal":{short:lengthField("Short length",13),signal:lengthField("Signal length",13)},
  "Mass index":{ema:lengthField("EMA length",9)},
  "Volatility stop":{...supertrendFields,multiplier:decimal("ATR multiplier",2)},
  "Chande Kroll high":kroll,"Chande Kroll low":kroll,
  "Stochastic momentum index":{smoothing:lengthField("Double smoothing",3)},
  "Stochastic momentum index signal":{smoothing:lengthField("Double smoothing",3),signal:lengthField("Signal length",3)},
  Coppock:{longROC:lengthField("Long ROC",14),shortROC:lengthField("Short ROC",11)},
  MACD:twoAverages,"MACD signal":withSignal,"MACD histogram":withSignal,PPO:twoAverages,PVO:twoAverages,
  "PPO signal":withSignal,"PPO histogram":withSignal,"PVO signal":withSignal,"PVO histogram":withSignal,
  ALMA:{offset:decimal("Offset",.85,0,1),sigma:decimal("Sigma",6,.01,50),
    centerMode:{label:"Weight center",value:"Fractional",choices:["Fractional","Floor"]}},
  LSMA:{regressionOffset:{label:"Regression offset",value:0,min:-500,max:500,whole:true}},
  "Awesome oscillator":{slow:lengthField("Slow length",34)},
  "Chaikin oscillator":{slow:lengthField("Slow length",10)},
  "Klinger oscillator":klingerPeriod,"Klinger signal":{...klingerPeriod,signal:lengthField("Signal length",13)},
  "Bollinger upper":bollinger,"Bollinger lower":bollinger,"Bollinger %B":bollinger,"Bollinger width":bollinger,
  "Keltner upper":channel,"Keltner lower":channel,
  "Chandelier long":chandelierFields,"Chandelier short":chandelierFields,Supertrend:supertrendFields,"Supertrend direction":supertrendFields,
  "Envelope upper":envelope,"Envelope lower":envelope,
};
export function parameterFields(kind,n){
  if(kind.startsWith("Donchian "))return {
    channelWindow:{label:"Channel window",value:"Include current bar",choices:["Include current bar","Previous bars"]}
  };
  if(kind==="ATR")return {
    smoothing:atrSmoothing,
    missingClose:{label:"Missing prior close",value:"High minus low",choices:["High minus low","Skip range"]}
  };
  if(["VWAP","VWAP upper","VWAP lower"].includes(kind)){
    const anchor={label:"UTC anchor",value:"Day",choices:["Day","Week","Month","Quarter","Year"]};
    if(kind==="VWAP")return {anchor};
    return {anchor,bandMode:{label:"Band units",value:"Standard deviation",choices:["Standard deviation","Percent"]},
      multiplier:decimal("Band multiplier",1)};
  }
  if(kind==="CMO")return {
    momentumMode:{label:"Momentum smoothing",value:"Rolling",choices:["Rolling","Wilder"]}
  };
  if(kind==="RSI divergence")return {
    left:lengthField("Left bars",2),right:lengthField("Right bars",2),
    minDistance:lengthField("Minimum pivot spacing",1),
    maxDistance:{label:"Maximum pivot spacing",value:0,min:0,max:10000,whole:true},
    divergenceMode:{label:"Divergence",value:"Regular",choices:["Regular","Hidden","Both"]}
  };
  if(kind==="Pivot high"||kind==="Pivot low")return {
    right:lengthField("Right bars",n),
    pivotSource:{label:"Pivot source",value:"High/Low",choices:["High/Low","Close"]}
  };
  if(kind==="CCI"||kind==="Money flow index")return {
    price:{label:"Input price",value:"HLC3",choices:fields.filter(key=>key!=="volume")}
  };
  if(kind==="ADX"||kind.startsWith("DMI "))return {
    ...(kind==="ADX"?{smoothing:lengthField("ADX smoothing",n)}:{}),
    diSeed:{label:"Directional initialization",value:"Full window",choices:["Full window","Wilder sum"]}
  };
  if(kind==="Ultimate oscillator")return {
    middle:{...lengthField("Middle length",2*n),max:1000},slow:{...lengthField("Long length",4*n),max:2000}
  };
  if(["Stochastic %K","Stochastic %D","Stochastic RSI %K","Stochastic RSI %D"].includes(kind)){
    const rsi=kind.startsWith("Stochastic RSI");
    const method=label=>({label,value:"SMA",choices:["SMA","EMA","WMA"]});
    const fields={...(rsi&&{stochastic:lengthField("Stochastic length",n)}),
      k:lengthField("K smoothing",rsi?3:1),kMA:method("K average")};
    if(kind.endsWith("%D")){
      fields.d=lengthField("D smoothing",3);
      fields.dMA=method("D average");
    }
    return fields;
  }
  return Object.hasOwn(studyFields,kind)?studyFields[kind]:null;
}
// For regular divergence the second low is higher (or high lower), so
// its left window must exclude the first pivot. Hidden reverses that constraint.
function pivotSpacing({left,right,minDistance,divergenceMode}){
  const side=divergenceMode==="Regular"?left:divergenceMode==="Hidden"?right:Math.min(left,right);
  return Math.max(minDistance,side+1);
}
const oscillatorsWithHistory=new Set([
  ...["MACD","PPO","PVO"].flatMap(name=>[name,name+" signal",name+" histogram"]),
  "Stochastic %K","Stochastic %D","Stochastic RSI %K","Stochastic RSI %D",
  "Stochastic momentum index","Stochastic momentum index signal",
  "True strength index","True strength index signal",
]);
export const hasOscillatorHistory=kind=>oscillatorsWithHistory.has(kind);
export function oscillatorHistory(kind,n,input){
  if(!hasOscillatorHistory(kind))return 0;
  check(Number.isInteger(n)&&n>=1&&n<=500,"Choose a whole length from 1 to 500");
  const p=parameters(kind,n,input);
  // Each seeded EMA adds length minus one. TSI starts from a price change.
  const signal=(p.signal??1)-1;
  if(p.oscillatorMA)return Math.max(n,p.slow)+signal;
  if(p.short)return n+p.short+signal;
  if(p.smoothing)return n+2*(p.smoothing-1)+signal;
  // Wilder RSI needs n changes before its first observation.
  return n+(p.stochastic??0)+(p.k-1)+((p.d??1)-1);
}
// Follow source IDs, since saved layers may include unrelated studies.
export function alertHistoryMinimum(operand){
  const chain=operand.chain??[];
  const byId=new Map(chain.map(s=>[s.id,s]));
  const seen=new Set();
  function minimum(s){
    if(!s)return 1;
    check(!seen.has(s),"Circular study source");
    seen.add(s);
    const {kind,n,params}=s;
    const first=oscillatorHistory(kind,n,params);
    if(kind.startsWith("PVO")||kind.startsWith("Stochastic momentum index"))return first;
    const source=minimum(byId.get(s.source));
    if(kind==="Stochastic %K"||kind==="Stochastic %D")
      return Math.max(n,source)+(first-n);
    if(first)return source+first-1;
    if(["EMA","SMA","WMA"].includes(kind))return source+n-1;
    if(kind==="RSI"||kind==="ROC")return source+n;
    return 1;
  }
  return hasOscillatorHistory(operand.kind)?minimum(chain.at(-1)??operand):0;
}
export function divergenceHistory(n,input){
  const p=parameters("RSI divergence",n,input);
  return n+1+p.left+p.right+pivotSpacing(p);
}
export function parameters(kind,n,input){
  const fields=parameterFields(kind,n);
  if(input!==undefined){
    check(fields&&input&&typeof input==="object"&&!Array.isArray(input)&&
      Object.keys(input).every(k=>Object.hasOwn(fields,k)),"Invalid settings for "+kind);
  }
  if(!fields)return;
  const out={};
  for(const [key,rule] of Object.entries(fields)){
    const value=input!==undefined&&Object.hasOwn(input,key)?input[key]:rule.value;
    if(rule.choices)check(rule.choices.includes(value),"Choose "+rule.label);
    else check(finite(value)&&(!rule.whole||Number.isInteger(value))&&value>=rule.min&&value<=rule.max,
      rule.label+" must be "+(rule.whole?"a whole number ":"")+"from "+rule.min+" to "+rule.max);
    out[key]=value;
  }
  if(kind==="RSI divergence"&&out.maxDistance)
    check(out.maxDistance>=pivotSpacing(out),"Maximum pivot spacing must be at least "+pivotSpacing(out)+" bars for these pivots");
  if(kind==="Parabolic SAR")check(out.start<=out.cap,"Start cannot exceed Maximum");
  if(fields===bollinger&&out.deviationMode==="Sample")
    check(n>=2,"Sample deviation requires at least two prices");
  if(kind==="Historical volatility"&&out.deviationMode==="Sample")
    check(n>=2,"Sample deviation requires at least two returns");
  return out;
}
export const primaryPeriod=kind=>kind==="Coppock"?10:nativeInventory[kind]?.n??14;
export function parameterLabel(s){
  if(["VWAP","VWAP upper","VWAP lower"].includes(s.kind)){
    const p=parameters(s.kind,s.n,s.params);
    return s.kind+" · UTC "+p.anchor.toLowerCase()+(p.bandMode?" · "+p.multiplier+(p.bandMode==="Percent"?"%":"σ"):"");
  }
  const base=s.kind+" "+s.n;
  if(s.params===undefined)return base;
  const fields=parameterFields(s.kind,s.n);
  if(!fields)return base;
  return [base,...Object.entries(fields).flatMap(([key,f])=>s.params?.[key]!==undefined&&s.params[key]!==f.value?
    [f.label+" "+s.params[key]]:[])].join(" · ");
}
const diff = (a, b) =>
  a.map((v, i) => (finite(v) && finite(b[i]) ? v - b[i] : null));
const gap = (v, n = 1) =>
  v.map((x, i) => (finite(x) && finite(v[i - n]) ? x - v[i - n] : null));
function smooth(values, n, alpha = 2 / (n + 1)) {
  let total = 0,
    count = 0,
    constant,
    last;
  return values.map((v) => {
    if (!finite(v)) {
      total = count = 0;
      last = null;
      return null;
    }
    if (count < n) {
      if (!count) constant = v;
      else if (v !== constant) constant = undefined;
      total += v;
      if (++count < n) return null;
      return (last = constant ?? total / n);
    }
    return (last += alpha * (v - last));
  });
}
function volumeAverage(v,volumes,n) {
    return windowed(v, n, (a, i) => {
      const weights = volumes.slice(i + 1 - n, i + 1);
      if (!weights.every(finite)) return null;
      const total = sum(weights);
      if (!total) return null;
      return constantWindow(a) ? a[0] : sum(a.map((p, j) => p * weights[j])) / total;
    });
}
function windowed(v, n, fn) {
  let start = 0;
  return v.map((x, i) => {
    if (!finite(x)) {
      start = i + 1;
      return null;
    }
    if (i - start + 1 < n) return null;
    return fn(v.slice(i - n + 1, i + 1), i);
  });
}
function cumulative(values, seed = 0) {
  let acc = seed;
  return values.map((x) => {
    if (!finite(x)) {
      acc = seed;
      return null;
    }
    return (acc += x);
  });
}
const ratio = (a, b, scale = 1) =>
  a.map((x, i) =>
    finite(x) && finite(b[i]) && b[i] !== 0 ? (scale * x) / b[i] : null,
  );
const hlc = (b) =>
  [b.high, b.low, b.close].every(finite)
    ? (b.high + b.low + b.close) / 3
    : null;
const hl = (b) => ([b.high, b.low].every(finite) ? (b.high + b.low) / 2 : null);
const vol = (b) => (finite(b.volume) && b.volume >= 0 ? b.volume : null);
const swingSpecs = [
  ["Auto Fib extension 61.8%", 13, 3, true],
  ["Auto Fib extension 100%", 13, 3, true],
  ["Auto Fib extension 161.8%", 13, 3, true],
  ["Auto Fib extension 261.8%", 13, 3, true],
  ["Auto Fib retracement 23.6%", 14, 3, true],
  ["Auto Fib retracement 38.2%", 14, 3, true],
  ["Auto Fib retracement 50%", 14, 3, true],
  ["Auto Fib retracement 61.8%", 14, 3, true],
  ["Auto Fib retracement 78.6%", 14, 3, true],
  ["Auto key support", 15, 3, true],
  ["Auto key resistance", 15, 3, true],
  ["Auto pitchfork upper", 16, 3, true],
  ["Auto pitchfork median", 16, 3, true],
  ["Auto pitchfork lower", 16, 3, true],
  ["Auto trendline high", 17, 3, true],
  ["Auto trendline low", 17, 3, true],
  ["Pivot high", 127, 3, true],
  ["Pivot low", 127, 3, true],
];
const specs = [
  ["RMA", 158, 14, true],
  ["DEMA", 52, 9, true],
  ["TEMA", 187, 9, true],
  ["HMA", 73, 9, true],
  ["ALMA", 10, 9, true],
  ["LSMA", 82, 25, true],
  ["VWMA", 201, 20, true],
  ["Median", 101, 20, true],
  ["Momentum", 110, 10],
  ["Williams %R", 205, 14],
  ["CMO", 36, 9],
  ["CCI", 40, 20],
  ["MACD", 113, 12],
  ["MACD signal", 113, 12],
  ["MACD histogram", 113, 12],
  ["PPO", 124, 12],
  ["PPO signal", 124, 12],
  ["PPO histogram", 124, 12],
  ["PVO", 125, 12],
  ["PVO signal", 125, 12],
  ["PVO histogram", 125, 12],
  ["TRIX", 188, 18],
  ["TRIX log (bp)", 188, 18],
  ["Awesome oscillator", 22, 5],
  ["Balance of power", 23, 1],
  ["Bull bear power", 32, 13],
  ["Bollinger upper", 29, 20, true],
  ["Bollinger lower", 29, 20, true],
  ["Bollinger %B", 28, 20],
  ["Bollinger width", 30, 20],
  ["Donchian high", 51, 20, true],
  ["Donchian low", 51, 20, true],
  ["Donchian basis", 51, 20, true],
  ["Aroon up", 11, 14],
  ["Aroon down", 11, 14],
  ["Aroon oscillator", 12, 14],
  ["DMI +DI", 49, 14],
  ["DMI −DI", 49, 14],
  ["ADX", 19, 14],
  ["Volume", 198, 1],
  ["OBV", 121, 1],
  ["PVT", 134, 1],
  ["ADL", 2, 1],
  ["Chaikin money flow", 33, 20],
  ["Chaikin oscillator", 34, 3],
  ["Money flow index", 111, 14],
  ["Force index", 55, 13],
  ["Net volume", 120, 1],
  ["Positive volume index", 129, 1],
  ["Negative volume index", 119, 1],
  ["Choppiness index", 39, 14],
  ["Supertrend", 165, 10, true],
  ["Supertrend direction", 165, 10, false],
  ["Ulcer index", 190, 14],
  ["Vortex +VI", 202, 14],
  ["Vortex −VI", 202, 14],
  ["Keltner upper", 77, 20, true],
  ["Keltner lower", 77, 20, true],
  ["Chandelier long", 37, 22, true],
  ["Chandelier short", 37, 22, true],
  ["Ultimate oscillator", 191, 7],
  ["Trend strength index", 186, 14],
  ["True strength index", 189, 25],
  ["True strength index signal", 189, 25],
  ["Mass index", 89, 25],
  ["Relative vigor index", 142, 10],
  ["Relative vigor index signal", 142, 10],
  ["DPO", 47, 20],
  ["Ease of movement", 53, 14],
  ["Envelope upper", 56, 20, true],
  ["Envelope lower", 56, 20, true],
  ["Stochastic momentum index", 162, 10],
  ["Stochastic momentum index signal", 162, 10],
  ["KAMA", 76, 10, true],
  ["RCI", 136, 9],
  ["Fisher transform", 66, 9],
  ["Fisher trigger", 66, 9],
  ["Historical volatility", 72, 10],
  ["SMI ergodic", 156, 20],
  ["SMI ergodic signal", 156, 20],
  ["SMI ergodic oscillator", 157, 20],
  ["Stochastic RSI %K", 163, 14],
  ["Stochastic RSI %D", 163, 14],
  ["McGinley dynamic", 90, 14, true],
  ["BBTrend", 25, 20],
  ["KST", 79, 10],
  ["KST signal", 79, 10],
  ["Chande Kroll high", 35, 10, true],
  ["Chande Kroll low", 35, 10, true],
  ["Relative volatility index", 143, 10],
  ["Price momentum oscillator", 132, 35],
  ["Price momentum oscillator signal", 132, 35],
  ["Connors RSI", 41, 100],
  ["Linear regression", 83, 100, true],
  ["Linear regression upper", 83, 100, true],
  ["Linear regression lower", 83, 100, true],
  ["Parabolic SAR", 123, 1, true],
  ["Klinger oscillator", 78, 34],
  ["Klinger signal", 78, 34],
  ["Williams fractal high", 207, 2, true],
  ["Williams fractal low", 207, 2, true],
  ["TWAP UTC", 169, 1, true],
  ["Volatility stop", 197, 20, true],
  ["Up volume", 193, 1],
  ["Down volume", 193, 1],
  ["Alligator jaw", 206, 13, true],
  ["Alligator teeth", 206, 8, true],
  ["Alligator lips", 206, 5, true],
  ["Ichimoku conversion",74,9,true],
  ["Ichimoku base",74,26,true],
  ["Ichimoku span A",74,1,true],
  ["Ichimoku span B",74,52,true],
  ["ADR UTC",18,14],
  ["Pivot UTC",128,1,true],
  ["R1 UTC",128,1,true],
  ["S1 UTC",128,1,true],
  ["R2 UTC",128,1,true],
  ["S2 UTC",128,1,true],
  ["Relative volume at UTC time",144,10],
  ["Rolling 24h volume",1,1],
  ["Advance/decline bars",8,14],
  ["SMA cross",87,9],
  ["Price SMA cross",116,14],
  ["EMA cross",117,9],
  ["VWAP weekly UTC",203,1,true],
  ["VWAP upper",203,1,true],
  ["VWAP lower",203,1,true],
  ["Price volume correlation",43,20],
  ["Performance %",126,1],
  ["MA ribbon score",114,10],
  ["RCI ribbon mean",138,9],
  ["RSI divergence",151,14],
  ["Special K",135,1],
  ["Zigzag reversal level",209,5,true],
  ["Chop zone angle",38,34],
  ["Lunar illumination %",112,1],
  ["Period open UTC",118,24,true],
  ["Period high UTC",118,24,true],
  ["Period low UTC",118,24,true],
  ...bookerSpecs,
  ...swingSpecs,
];
export const nativeInventory = Object.fromEntries(
  specs.map(([name, reference, n, overlay = false]) => [
    name,
    { reference, n, overlay },
  ]),
);
export const chartSources = new Set([
  ...bookerSpecs.map(([name])=>name),
  ...swingSpecs.map(([name]) => name),
  "Relative volume",
  "Chop zone angle",
  "Lunar illumination %",
  "Period open UTC",
  "Period high UTC",
  "Period low UTC",
  "Williams %R",
  "CCI",
  "Awesome oscillator",
  "Balance of power",
  "Donchian high",
  "Donchian low",
  "Donchian basis",
  "Aroon up",
  "Aroon down",
  "Aroon oscillator",
  "DMI +DI",
  "DMI −DI",
  "ADX",
  "Volume",
  "ADL",
  "Chaikin money flow",
  "Chaikin oscillator",
  "Money flow index",
  "PVO", "PVO signal", "PVO histogram",
  "Choppiness index",
  "Supertrend", "Supertrend direction",
  "Vortex +VI",
  "Vortex −VI",
  "Chandelier long",
  "Chandelier short",
  "Ultimate oscillator",
  "Mass index",
  "Relative vigor index", "Relative vigor index signal",
  "Ease of movement",
  "Stochastic momentum index", "Stochastic momentum index signal",
  "Fisher transform",
  "Fisher trigger",
  "Chande Kroll high",
  "Chande Kroll low",
  "Parabolic SAR",
  "Klinger oscillator",
  "Klinger signal",
  "Williams fractal high",
  "Williams fractal low",
  "Volatility stop",
  "Up volume",
  "Down volume",
  "Alligator jaw",
  "Alligator teeth",
  "Alligator lips",
  "Ichimoku conversion",
  "Ichimoku base",
  "Ichimoku span A",
  "Ichimoku span B",
  "ADR UTC",
  "Pivot UTC",
  "R1 UTC",
  "S1 UTC",
  "R2 UTC",
  "S2 UTC",
  "Relative volume at UTC time",
  "Rolling 24h volume",
]);
function deviation(a) {
  if (constantWindow(a)) return 0;
  const mean = sum(a) / a.length;
  return Math.sqrt(sum(a.map((x) => (x - mean) ** 2)) / a.length);
}
function percentMoves(v, length) {
  // A missing price anywhere within the return horizon breaks the window.
  return windowed(v, length + 1, (a) =>
    a[0] > 0 ? 100 * (a.at(-1) / a[0] - 1) : null,
  );
}
function rankCorrelation(a) {
  // Spearman correlation against bar order. Midranks preserve the variance
  // loss due to ties, unlike the formula based on untied rank differences.
  const order = a.map((_, i) => i).sort((i, j) => a[i] - a[j]);
  const center = (a.length - 1) / 2;
  let cross = 0, rankSS = 0;
  for (let i = 0; i < a.length;) {
    let end = i + 1;
    while (end < a.length && a[order[end]] === a[order[i]]) end++;
    const rank = (i + end - 1) / 2 - center;
    rankSS += (end - i) * rank ** 2;
    for (; i < end; i++) cross += (order[i] - center) * rank;
  }
  const timeSS = a.length * (a.length ** 2 - 1) / 12;
  return rankSS ? 100 * cross / Math.sqrt(timeSS * rankSS) : null;
}
export function stochasticLines(raw,params){
  const filter=(values,length,method)=>length===1?values:
    method==="EMA"?smooth(values,length):average(values,length,method==="WMA");
  const k=filter(raw,params.k,params.kMA);
  return params.d===undefined?k:filter(k,params.d,params.dMA);
}
function wilderRSI(values, n) {
  const moves = gap(values);
  const side = (sign) => smooth(moves.map((x) => finite(x) ? Math.max(sign * x, 0) : null), n, 1 / n);
  const gains = side(1), losses = side(-1);
  return gains.map((x, i) =>
    !finite(x) ? null : x + losses[i] ? 100 * x / (x + losses[i]) : 50,
  );
}
function connors(v, n, params) {
  let run = 0;
  const streak = v.map((x, i) => {
    if (!finite(x)) return null;
    const direction = finite(v[i - 1]) ? Math.sign(x - v[i - 1]) : 0;
    return (run = direction && direction === Math.sign(run) ? run + direction : direction);
  });
  const price = wilderRSI(v, params.price), runs = wilderRSI(streak, params.streak);
  return windowed(percentMoves(v, 1), n + 1, (a, i) => {
    if (!finite(price[i]) || !finite(runs[i])) return null;
    const rank = a.filter((x) => x < a[n]).length / n;
    return (price[i] + runs[i] + 100 * rank) / 3;
  });
}
function regression(a, band, offset=0) {
  if (constantWindow(a)) return a[0];
  const n = a.length, center = (n - 1) / 2, mean = sum(a) / n;
  const slope = sum(a.map((x, i) => (x - mean) * (i - center))) * 12 / (n * (n ** 2 - 1));
  const end = mean + slope * (center-offset);
  if (!band) return end;
  const squared = a.map((x, i) => (x - mean - slope * (i - center)) ** 2);
  return end + band * Math.sqrt(sum(squared) / n);
}
// Directional SAR tests the current stop before projecting the next bar.
// A touch reverses the trend. The seed comparison uses high and low changes.
function directionalSar(bars,{start,step,cap}) {
  let previous, rising, stop, extreme, acceleration;
  return bars.map(bar=>{
    const {high,low}=bar;
    if(!finite(high)||!finite(low)||low>high){
      previous=null;
      stop=null;
      return null;
    }
    if(!previous){
      previous=bar;
      return null;
    }
    if(stop==null){
      rising=previous.low-low<=Math.max(0,high-previous.high);
      stop=rising?previous.low:previous.high;
      extreme=rising?high:low;
      acceleration=start;
      // On the first projection only the current bar constrains the stop.
      previous=bar;
    }
    const floor=Math.min(previous.low,low),ceiling=Math.max(previous.high,high);
    if(rising?low<=stop:high>=stop){
      stop=rising?Math.max(extreme,ceiling):Math.min(extreme,floor);
      rising=!rising;
      extreme=rising?high:low;
      acceleration=start;
    }else if(rising?high>extreme:low<extreme){
      extreme=rising?high:low;
      acceleration=Math.min(cap,acceleration+step);
    }
    const current=stop;
    const projection=stop+acceleration*(extreme-stop);
    stop=rising?Math.min(projection,floor):Math.max(projection,ceiling);
    previous=bar;
    return current;
  });
}
function parabolic(bars, params) {
  if(params.sarMode==="Directional movement")return directionalSar(bars,params);
  let prev, older, rising, extreme, sar, acceleration;
  return bars.map((b) => {
    if (!finite(hlc(b)) || b.high < b.low) {
      prev = older = null;
      return null;
    }
    if (!prev) {
      prev = b;
      return null;
    }
    if (!older) {
      rising = b.close > prev.close;
      sar = rising ? prev.low : prev.high;
      extreme = rising ? b.high : b.low;
      acceleration = params.start;
    }
    // Test the projection even on the seed bar. Limiting it to prior lows
    // or highs before this test can hide a turn on the current candle.
    sar += acceleration * (extreme - sar);
    if (rising ? b.low < sar : b.high > sar) {
      sar = rising ? Math.max(extreme, b.high) : Math.min(extreme, b.low);
      rising = !rising;
      extreme = rising ? b.high : b.low;
      acceleration = params.start;
    } else if (rising ? b.high > extreme : b.low < extreme) {
      extreme = rising ? b.high : b.low;
      acceleration = Math.min(params.cap, acceleration + params.step);
    }
    const prior = older ?? prev;
    sar = rising ? Math.min(sar, prev.low, prior.low) : Math.max(sar, prev.high, prior.high);
    older = prev;
    prev = b;
    return sar;
  });
}
function klinger(bars, volumes, n, slow) {
  let previous, priorRange, trend, cumulativeRange;
  const force = bars.map((b, i) => {
    const price = hlc(b), range = b.high - b.low;
    if (!finite(price) || !finite(volumes[i]) || range < 0) {
      previous = null;
      return null;
    }
    if (!finite(previous)) {
      previous = price;
      priorRange = range;
      trend = 0;
      return null;
    }
    const direction = Math.sign(price - previous) || trend;
    cumulativeRange = (direction && direction === trend ? cumulativeRange : priorRange) + range;
    previous = price;
    priorRange = range;
    trend = direction;
    return cumulativeRange ? 200 * volumes[i] * trend * Math.abs(range / cumulativeRange - 1) : 0;
  });
  return diff(smooth(force, n), smooth(force, slow));
}
function confirmedLevel(values, n, high) {
  let level = null, start = 0;
  return values.map((value, i) => {
    if (!finite(value)) {
      start = i + 1;
      return (level = null);
    }
    if (i - start < 2 * n) return null;
    const pivot = values[i - n];
    for (let j = i - 2 * n; j <= i; j++)
      if (j !== i - n && (high ? values[j] >= pivot : values[j] <= pivot)) return level;
    return (level = pivot);
  });
}
// Keep the rightmost occurrence of a tied extreme in the trailing left + right + 1 window.
function swingLevels(kind, reference, bars, left, right = left) {
  const highs = [], lows = [], swings = [], levels = [];
  const ratio = parseFloat(kind.split(" ").at(-1)) / 100;
  const highSide = kind.endsWith("high");
  let start = 0;
  function confirm(queue, field, sign, i) {
    if (queue[0] < i - left - right) queue.shift();
    while (queue.length && sign * bars[queue.at(-1)][field] <= sign * bars[i][field]) queue.pop();
    queue.push(i);
    return i - start >= left + right && queue[0] === i - right;
  }
  function remember(point) {
    if (reference === 15) {
      levels.push(point.price);
      if (levels.length > 50) levels.shift();
      return;
    }
    if (reference === 17 || reference === 127) {
      if (point.high !== highSide) return;
    } else {
      const last = swings.at(-1);
      if (last?.high === point.high) {
        if (point.high ? point.price >= last.price : point.price <= last.price)
          swings[swings.length - 1] = point;
        return;
      }
      if (last && (point.high ? point.price <= last.price : point.price >= last.price)) return;
    }
    swings.push(point);
    if (swings.length > 3) swings.shift();
  }
  return bars.map(({high, low, close}, i) => {
    if (!finite(high) || !finite(low) || high < low || (reference === 15 && !finite(close))) {
      start = i + 1;
      highs.length = lows.length = swings.length = levels.length = 0;
      return null;
    }
    const top = confirm(highs, "high", 1, i), bottom = confirm(lows, "low", -1, i);
    const j = i - right;
    // An outside bar gives no evidence of which extreme came first.
    if (!(top && bottom && [13, 14, 16].includes(reference))) {
      if (top) remember({index: j, price: bars[j].high, high: true});
      if (bottom) remember({index: j, price: bars[j].low, high: false});
    }
    if (reference === 15) {
      const support = kind.endsWith("support");
      let nearest = null;
      for (const price of levels) {
        if (support ? price >= close : price <= close) continue;
        if (nearest === null || Math.abs(price - close) < Math.abs(nearest - close)) nearest = price;
      }
      return nearest;
    }
    const a = swings.at(-3), b = swings.at(-2), c = swings.at(-1);
    if (reference === 127) return c?.price ?? null;
    if (!b) return null;
    if (reference === 17) return c.price + (i - c.index) * (c.price - b.price) / (c.index - b.index);
    if (reference === 14) return c.price + ratio * (b.price - c.price);
    if (!a) return null;
    if (reference === 13) return c.price + ratio * (b.price - a.price);
    // Andrews median through A and the midpoint of BC, with parallels through B and C.
    const slope = (b.price + c.price - 2 * a.price) / (b.index + c.index - 2 * a.index);
    const median = a.price + slope * (i - a.index);
    const offset = Math.abs(b.price - a.price - slope * (b.index - a.index));
    if (kind.endsWith("median")) return median;
    return kind.endsWith("upper") ? median + offset : median - offset;
  });
}
const daySeconds = 86400;
// UTC blocks start on the Unix epoch grid. Never project a later high or
// low back onto earlier bars, or treat a partial first block as complete.
function periodLevel(kind,bars,hours) {
  const span=hours*3600;
  let previous,step,open,high,low;
  return bars.map(b=>{
    const t=b.time, elapsed=t-previous;
    const valid=Number.isSafeInteger(t) && [b.open,b.high,b.low].every(finite) &&
      b.low<=b.open && b.open<=b.high;
    const aligned=valid && t%span===0;
    const gap=finite(previous) && (elapsed<=0 || span%elapsed!==0 || (step && step!==elapsed));
    if(!valid || gap)open=undefined;
    if(!valid)step=undefined;
    if(valid && !gap && finite(previous))step=elapsed;
    previous=valid?t:undefined;
    if(aligned){
      open=b.open;high=b.high;low=b.low;
    }
    if(!finite(open))return null;
    high=Math.max(high,b.high);
    low=Math.min(low,b.low);
    return kind==="Period open UTC"?open:kind==="Period high UTC"?high:low;
  });
}
function chopAngle(bars,n) {
  const close=bars.map(b=>[b.high,b.low,b.close].every(finite)&&b.high>=b.close&&b.close>=b.low?b.close:null);
  const slope=gap(smooth(close,n));
  return windowed(close,n,(_,i)=>{
    if(!finite(slope[i]))return null;
    let high=-Infinity,low=Infinity;
    for(let j=i-n+1;j<=i;j++){
      high=Math.max(high,bars[j].high);
      low=Math.min(low,bars[j].low);
    }
    return high===low?0:Math.atan(25*slope[i]/(high-low))*180/Math.PI;
  });
}
function dailyLevels(kind, bars, n) {
  let prev, step, high, low, close, level = null;
  const ranges = [];
  return bars.map((b) => {
    const t = b.time, dt = t - prev;
    if (![t, b.high, b.low, b.close].every(finite) || b.high < b.low) {
      prev = step = high = undefined;
      ranges.length = 0;
      return (level = null);
    }
    if (finite(prev) && (dt <= 0 || daySeconds % dt || (step && step !== dt))) {
      ranges.length = 0;
      high = step = undefined;
      level = null;
    } else if (finite(prev)) step = dt;
    prev = t;
    if (t % daySeconds === 0) {
      if (finite(high)) {
        const range = high - low, pivot = (high + low + close) / 3;
        ranges.push(range);
        if (ranges.length > n) ranges.shift();
        level = {
          "ADR UTC": ranges.length === n ? sum(ranges) / n : null,
          "Pivot UTC": pivot, "R1 UTC": 2 * pivot - low, "S1 UTC": 2 * pivot - high,
          "R2 UTC": pivot + range, "S2 UTC": pivot - range,
        }[kind];
      }
      high = b.high;
      low = b.low;
    } else if (finite(high)) {
      high = Math.max(high, b.high);
      low = Math.min(low, b.low);
    }
    close = b.close;
    return level;
  });
}
function timedVolume(bars, volumes, n, rolling) {
  let start = 0, step, total = 0;
  const history = new Map();
  return bars.map(({time}, i) => {
    const x = volumes[i];
    if (!finite(x) || !finite(time)) {
      history.clear();
      start = i + 1;
      step = total = 0;
      return null;
    }
    if (!rolling) {
      history.set(time, x);
      history.delete(time - (n + 1) * daySeconds);
      let base = 0;
      for (let j = 1; j <= n; j++) {
        const prior = history.get(time - j * daySeconds);
        if (!finite(prior)) return null;
        base += prior;
      }
      return base ? n * x / base : null;
    }
    if (i > start) {
      const dt = time - bars[i - 1].time;
      if (dt <= 0 || daySeconds % dt || (step && dt !== step)) {
        start = i;
        total = step = 0;
      } else step = dt;
    }
    total += x;
    while (time - bars[start].time >= daySeconds) total -= volumes[start++];
    return (i - start + 1) * step === daySeconds ? Math.max(0, total) : null;
  });
}
function specialK(v) {
  const periods = [10, 15, 20, 30, 40, 65, 75, 100, 195, 265, 390, 530];
  const lengths = [10, 10, 10, 15, 50, 65, 75, 100, 130, 130, 130, 195];
  const result = v.map(() => 0);
  periods.forEach((period, j) => {
    let count = 0, total = 0;
    const width = lengths[j];
    const change = (i) => 100 * (v[i] / v[i - period] - 1);
    for (let i = 0; i < v.length; i++) {
      if (!finite(v[i]) || v[i] <= 0) count = total = 0;
      else count++;
      if (count > period) total += change(i);
      if (count > period + width) total -= change(i - width);
      if (count < period + width) result[i] = null;
      else if (finite(result[i])) result[i] += (1 + j % 4) * total / width;
    }
  });
  return result;
}
function zigzag(v, n) {
  let high, low, direction, level;
  return v.map((x) => {
    if (!finite(x) || x <= 0) {
      high = undefined;
      return null;
    }
    if (!finite(high)) {
      high = low = x;
      direction = 0;
      return (level = null);
    }
    high = Math.max(high, x);
    low = Math.min(low, x);
    if (direction <= 0 && (x - low) * 100 >= n * low) {
      level = low;
      high = x;
      direction = 1;
    } else if (direction >= 0 && (high - x) * 100 >= n * high) {
      level = high;
      low = x;
      direction = -1;
    }
    return level;
  });
}
function divergence(v,n,{left,right,minDistance,maxDistance,divergenceMode}) {
  const rsi=wilderRSI(v,n);
  let bottom,top,count=0;
  function matches(j,previous,direction){
    if(previous===undefined||j-previous<minDistance||maxDistance&&j-previous>maxDistance)return false;
    const price=direction*(v[j]-v[previous]),strength=direction*(rsi[j]-rsi[previous]);
    return (divergenceMode!=="Hidden"&&price<0&&strength>0)||
      (divergenceMode!=="Regular"&&price>0&&strength<0);
  }
  return rsi.map((x,i)=>{
    if(!finite(x)){
      bottom=top=undefined;
      count=0;
      return null;
    }
    if(++count<=left+right)return null;
    // Emit on the confirming bar. Neither side of a tied pivot qualifies.
    const j=i-right;
    let low=true,high=true;
    for(let k=j-left;k<=i&&(low||high);k++)if(k!==j){
      if(rsi[k]<=rsi[j])low=false;
      if(rsi[k]>=rsi[j])high=false;
    }
    if(low){
      const bull=matches(j,bottom,1);
      bottom=j;
      return bull?1:0;
    }
    if(high){
      const bear=matches(j,top,-1);
      top=j;
      return bear?-1:0;
    }
    return 0;
  });
}
// Future slots consume only the last contiguous run of calculated values.
// They are drawing coordinates, never extra rows in the study or alert history.
function displaced(line,shift,visual){
  let count=0;
  const values=line.map((x,i)=>{
    count=finite(x)?count+1:0;
    return count>shift?line[i-shift]:null;
  });
  if(visual)visual.forward=Array.from({length:shift},(_,i)=>{
    const j=line.length-shift+i;
    return j<line.length-count?null:line[j];
  });
  return values;
}
// Anchor to the opening timestamp. Missing samples leave a gap without
// discarding earlier trades in the same period or creating synthetic volume.
export function anchoredVWAP(bars,values,anchor,band){
  let key,total,weight,moment;
  return bars.map((bar,i)=>{
    if(!finite(bar.time))return null;
    const day=Math.floor(bar.time/daySeconds);
    let period=day;
    if(anchor==="Week")period=Math.floor((day+3)/7);
    else if(anchor!=="Day"){
      const date=new Date(bar.time*1000);
      const months=anchor==="Month"?1:anchor==="Quarter"?3:12;
      period=date.getUTCFullYear()*12+Math.floor(date.getUTCMonth()/months);
      if(!finite(period))return null;
    }
    if(period!==key){
      key=period;
      total=weight=moment=0;
    }
    const volume=vol(bar);
    if(volume===null||!finite(values[i]))return null;
    const previous=weight?total/weight:values[i];
    total+=volume*values[i];
    weight+=volume;
    if(!weight)return null;
    const center=total/weight;
    if(!band)return center;
    // Accumulate weighted central moments without subtracting squared prices.
    moment+=volume*(values[i]-previous)*(values[i]-center);
    const unit=band.bandMode==="Percent"?Math.abs(center)/100:Math.sqrt(Math.max(0,moment/weight));
    return center+band.direction*band.multiplier*unit;
  });
}

export function nativeStudy(kind, bars, n, v, settings) {
  const params=parameters(kind,n,settings?.params);
  if(isBooker(kind))return bookerStudy(kind,bars,n,settings,{
    diff,smooth,average,windowed,wilderRSI,adx:(history,length)=>nativeStudy("ADX",history,length,history.map(b=>b.close))
  });
  const reference = nativeInventory[kind].reference;
  if(reference===118)return periodLevel(kind,bars,n);
  if(kind==="Chop zone angle")return chopAngle(bars,n);
  if(kind==="Lunar illumination %"){
    // Mean synodic month, anchored at the Jan 6, 2000 new moon (18:14 UTC).
    const origin=Date.UTC(2000,0,6,18,14)/1000, cycle=29.530588853*daySeconds;
    return bars.map(({time})=>finite(time)?50*(1-Math.cos(2*Math.PI*((time-origin)%cycle)/cycle)):null);
  }
  if (reference === 127) {
    const inputs = params.pivotSource === "Close"
      ? bars.map(({close}) => ({high:close, low:close})) : bars;
    return swingLevels(kind, reference, inputs, n, params.right);
  }
  if ([13, 14, 15, 16, 17].includes(reference)) return swingLevels(kind, reference, bars, n);
  const volumes = bars.map(vol);
  const avg = (values, len = n) => smooth(values, len, 1 / len);
  if (kind.startsWith("Ichimoku")) {
    const midpoint = (length) => windowed(bars.map(hl), length, (_, i) => {
      let high = -Infinity, low = Infinity;
      for (let j = i - length + 1; j <= i; j++) {
        high = Math.max(high, bars[j].high);
        low = Math.min(low, bars[j].low);
      }
      return (high + low) / 2;
    });
    if (!kind.includes("span")) return midpoint(n);
    const line = kind.endsWith("A") ? midpoint(params.base) : midpoint(n);
    if (kind.endsWith("A")) {
      const fast = midpoint(params.conversion);
      line.forEach((x, i) => { line[i] = finite(x) && finite(fast[i]) ? (fast[i] + x) / 2 : null; });
    }
    return displaced(line,params.displacement,settings?.visual);
  }
  if (reference === 18 || reference === 128) return dailyLevels(kind, bars, n);
  if (reference === 1 || reference === 144) return timedVolume(bars, volumes, n, reference === 1);
  if (kind === "Special K") return specialK(v);
  if (kind === "Zigzag reversal level") return zigzag(v, n);
  if (kind === "RSI divergence") return divergence(v,n,params);
  if (kind === "Advance/decline bars") return windowed(gap(v), n, (a) => {
    const down = a.filter(x => x < 0).length;
    return down ? a.filter(x => x > 0).length / down : null;
  });
  if (kind.endsWith(" cross")) {
    const ma = kind === "EMA cross" ? smooth : average;
    const delta = kind === "Price SMA cross" ? diff(v, ma(v, n)) : diff(ma(v, n), ma(v, params.slow));
    return delta.map((x, i) => {
      const prev = delta[i - 1];
      if (!finite(x) || !finite(prev)) return null;
      return x > 0 && prev <= 0 ? 1 : x < 0 && prev >= 0 ? -1 : 0;
    });
  }
  if(kind==="VWAP weekly UTC")return anchoredVWAP(bars,v,"Week");
  if(kind==="VWAP upper"||kind==="VWAP lower")
    return anchoredVWAP(bars,v,params.anchor,{...params,direction:kind==="VWAP upper"?1:-1});
  if (kind === "Price volume correlation") return windowed(v, n, (a, i) => {
    const b = volumes.slice(i - n + 1, i + 1);
    if (!b.every(finite)) return null;
    const x = sum(a) / n, y = sum(b) / n, scale = deviation(a) * deviation(b);
    return scale ? sum(a.map((z, j) => (z - x) * (b[j] - y))) / (n * scale) : null;
  });
  if (kind === "Performance %") {
    let first;
    return v.map(x => {
      if (!finite(x)) first = undefined;
      else first ??= x;
      return first ? 100 * (x / first - 1) : null;
    });
  }
  if (kind === "MA ribbon score" || kind === "RCI ribbon mean") {
    const score = kind === "MA ribbon score";
    const lines = score ? [1, 2, 3, 4].map(k => average(v, k * n))
      : [1, 3, 6].map(k => windowed(v, k * n, rankCorrelation));
    return v.map((_, i) => {
      const values = lines.map(line => line[i]);
      if (!values.every(finite)) return null;
      return score ? sum(values.slice(1).map((x, j) => Math.sign(values[j] - x))) : sum(values) / 3;
    });
  }
  if (kind === "Connors RSI") return connors(v, n, params);
  if (kind.startsWith("Linear regression")) {
    const band = kind.endsWith("upper") ? 1 : kind.endsWith("lower") ? -1 : 0;
    return windowed(v, n, (a) => regression(a, band ? band * params.deviations : 0));
  }
  if (kind === "Parabolic SAR") return parabolic(bars, params);
  if (kind.startsWith("Klinger")) {
    const line = klinger(bars, volumes, n, params.slow);
    return kind === "Klinger signal" ? smooth(line, params.signal) : line;
  }
  if (kind.startsWith("Williams fractal")) {
    const high = kind.endsWith("high");
    return confirmedLevel(bars.map((b) => high ? b.high : b.low), n, high);
  }
  if (kind.startsWith("Alligator")) {
    const offset = params.jaw ?? params.teeth ?? params.lips;
    const line = avg(bars.map(hl));
    return displaced(line,offset,settings?.visual);
  }
  if (kind === "TWAP UTC") {
    let day, total = 0, count = 0;
    return bars.map((b, i) => {
      if (!finite(b.time) || !finite(v[i])) {
        day = undefined;
        return null;
      }
      const session = Math.floor(b.time / 86400);
      if (session !== day) {
        day = session;
        total = count = 0;
      }
      total += v[i];
      return total / ++count;
    });
  }
  if (kind === "Up volume" || kind === "Down volume") {
    let direction = 0, prior;
    return bars.map((b, i) => {
      if (![b.open, b.close, volumes[i]].every(finite)) {
        direction = 0;
        prior = null;
        return null;
      }
      direction = Math.sign(b.close - b.open) || (finite(prior) && Math.sign(b.close - prior)) || direction;
      prior = b.close;
      return direction === (kind === "Up volume" ? 1 : -1) ? volumes[i] : 0;
    });
  }
  if (kind === "RMA") return avg(v);
  if (kind === "RCI") return windowed(v, n, rankCorrelation);
  if (kind.startsWith("Fisher")) {
    let level = 0, fisher = 0;
    return windowed(bars.map(hl), n, (a) => {
      const bottom = Math.min(...a), span = Math.max(...a) - bottom;
      return span ? 2 * (a.at(-1) - bottom) / span - 1 : null;
    }).map((x, i, raw) => {
      if (!finite(x)) {
        level = fisher = 0;
        return null;
      }
      const previous = finite(raw[i - 1]) ? fisher : null;
      level = Math.min(0.999, Math.max(-0.999, 0.33 * x + 0.67 * level));
      fisher = Math.atanh(level) + 0.5 * fisher;
      return kind === "Fisher trigger" ? previous : fisher;
    });
  }
  if (kind === "Historical volatility") {
    const seconds = gap(bars.map((b) => b.time));
    const returns = gap(v.map((x) => finite(x) && x > 0 ? Math.log(x) : null));
    return windowed(returns, n, (a, i) => {
      const step = seconds[i];
      if (!(step > 0)) return null;
      for (let j = i - n + 1; j < i; j++)
        if (seconds[j] !== step) return null;
      const annualBars=params.annualBars||365*86400/step;
      const correction=params.deviationMode==="Sample"?Math.sqrt(n/(n-1)):1;
      return 100 * deviation(a) * correction * Math.sqrt(annualBars);
    });
  }
  if (kind.startsWith("SMI ergodic")) {
    const moves = gap(v),
      twice = (a) => smooth(smooth(a, n), params.short),
      series = ratio(
        twice(moves),
        twice(moves.map((x) => finite(x) ? Math.abs(x) : null)),
      );
    if (kind === "SMI ergodic") return series;
    const signal = smooth(series, params.signal);
    return kind === "SMI ergodic signal" ? signal : diff(series, signal);
  }
  if (kind.startsWith("Stochastic RSI")) {
    const rsi = wilderRSI(v, n);
    const raw = windowed(rsi, params.stochastic, (a) => {
      const lo = Math.min(...a), width = Math.max(...a) - lo;
      return width ? 100 * (a.at(-1) - lo) / width : null;
    });
    return stochasticLines(raw,params);
  }
  if (kind === "McGinley dynamic") {
    let last = null, count = 0, total = 0;
    function restart() {
      total = count = 0;
      return (last = null);
    }
    return v.map((x) => {
      if (!finite(x) || x <= 0) return restart();
      if (last === null) {
        total += x;
        if (++count < n) return null;
        last = total / n;
      } else {
        last += (x - last) / (n * (x / last) ** 4);
      }
      return finite(last) && last > 0 ? last : restart();
    });
  }
  if (kind === "BBTrend") {
    const bands = (length) => windowed(v, length, (a) => {
      const mean = sum(a) / length, half = params.deviations * deviation(a);
      return [mean - half, mean + half];
    });
    const slow = bands(params.slow);
    return bands(n).map((fast, i) => {
      const long = slow[i];
      if (!long || !fast || fast[1] === fast[0]) return null;
      return 100 * (Math.abs(fast[0] - long[0]) - Math.abs(fast[1] - long[1]))
        / (fast[1] - fast[0]);
    });
  }
  if (kind.startsWith("KST")) {
    const curves = [n, params.roc2, params.roc3, params.roc4].map((period, j) =>
      average(percentMoves(v, period), params["sma"+(j+1)]),
    );
    const line = v.map((_, i) =>
      curves.every((a) => finite(a[i]))
        ? sum(curves.map((a, j) => (1 + j) * a[i]))
        : null,
    );
    return kind === "KST" ? line : average(line, params.signal);
  }
  if (kind === "Relative volatility index") {
    // Smooth each series independently before averaging its normalized index.
    const index=values=>{
      const moves=gap(values),spread=windowed(values,n,deviation);
      const path=direction=>smooth(spread.map((x,i)=>
        finite(x)&&finite(moves[i])?(direction*moves[i]>0?x:0):null
      ),params.smoothing);
      const up=path(1),down=path(-1);
      return up.map((x,i)=>finite(x)&&finite(down[i])&&x+down[i]>0?100*x/(x+down[i]):null);
    };
    if(params.volatilityInput==="Source")return index(v);
    const upper=index(bars.map(b=>b.high)),lower=index(bars.map(b=>b.low));
    const source=params.volatilityInput==="High and low"?null:index(v);
    return upper.map((x,i)=>{
      if(!finite(x)||!finite(lower[i]))return null;
      if(!source)return (x+lower[i])/2;
      return finite(source[i])?(x+lower[i]+source[i])/3:null;
    });
  }
  if (kind === "Price momentum oscillator" || kind === "Price momentum oscillator signal") {
    const first = smooth(percentMoves(v, 1), n, Math.min(1, 2 / n));
    const line=smooth(first, params.second, Math.min(1, 2 / params.second)).map((x) => finite(x) ? 10 * x : null);
    return params.signal?smooth(line,params.signal):line;
  }
  if (kind === "KAMA") {
    // Seed with the preceding close when the first full efficiency window arrives.
    const noise = windowed(gap(v), n, sumAbs);
    function sumAbs(a) {
      return sum(a.map(Math.abs));
    }
    let last;
    return v.map((x, i) => {
      if (!finite(noise[i])) {
        last = undefined;
        return null;
      }
      const efficiency = noise[i] ? Math.abs(x - v[i - n]) / noise[i] : 0;
      const slow = 2 / (params.slow + 1), fast = 2 / (params.fast + 1);
      const weight = (slow + efficiency * (fast - slow)) ** 2;
      last ??= v[i - 1];
      return (last += weight * (x - last));
    });
  }
  if (kind === "Trend strength index") {
    // Pearson correlation with the local bar index, independent of the time origin.
    const indexSS = (n * (n ** 2 - 1)) / 12;
    return windowed(v, n, (a) => {
      if (a.every((x) => x === a[0])) return null;
      const mean = sum(a) / n;
      let cross = 0,
        priceSS = 0;
      for (let i = 0; i < n; i++) {
        const delta = a[i] - mean;
        cross += delta * (i - (n - 1) / 2);
        priceSS += delta ** 2;
      }
      return priceSS ? cross / Math.sqrt(indexSS * priceSS) : null;
    });
  }
  if (kind === "True strength index" || kind === "True strength index signal") {
    const moves = gap(v),
      twice = (a) => smooth(smooth(a, n), params.short);
    const line=ratio(
      twice(moves),
      twice(moves.map((x) => (finite(x) ? Math.abs(x) : null))),
      100,
    );
    return params.signal?smooth(line,params.signal):line;
  }
  if (kind === "DPO") {
    // Uncentered DPO uses a past average, never a backdated future result.
    const lag = Math.floor(n / 2) + 1;
    return windowed(v, n + lag, (a) => a.at(-1) - sum(a.slice(0, n)) / n);
  }
  if (kind.startsWith("Envelope")) {
    const factor = 1+(kind === "Envelope upper" ? 1 : -1)*params.percent/100;
    const center=params.basis==="EMA"?smooth(v,n):average(v,n);
    return center.map((x) => (finite(x) ? x * factor : null));
  }
  if (kind === "Ease of movement")
    return average(
      gap(bars.map(hl)).map((x, i) =>
        finite(x) && volumes[i] > 0
          ? (1e8 * x * (bars[i].high - bars[i].low)) / volumes[i]
          : null,
      ),
      n,
    );
  if (kind === "Mass index") {
    const span = bars.map((b) => (finite(hl(b)) ? b.high - b.low : null)),
      single = smooth(span, params.ema);
    return windowed(ratio(single, smooth(single, params.ema)), n, sum);
  }
  if (kind === "Relative vigor index" || kind === "Relative vigor index signal") {
    const symmetric = values => windowed(values,4,([a,b,c,d])=>(a+2*b+2*c+d)/6);
    const vigor = a => average(symmetric(a),n);
    const body = bars.map((b) =>
        finite(b.close) && finite(b.open) ? b.close - b.open : null,
      ),
      span = bars.map((b) => (finite(hl(b)) ? b.high - b.low : null));
    const line=ratio(vigor(body),vigor(span));
    return kind.endsWith(" signal")?symmetric(line):line;
  }
  if (kind === "HMA") {
    const fast = average(v, Math.max(1, Math.floor(n / 2)), true),
      slow = average(v, n, true);
    return average(
      fast.map((x, i) =>
        finite(slow[i]) && finite(x) ? 2 * x - slow[i] : null,
      ),
      Math.round(Math.sqrt(n)),
      true,
    );
  }
  if (kind === "ALMA") {
    const position = params.offset * (n - 1);
    const center = params.centerMode==="Floor" ? Math.floor(position) : position;
    const w = Array.from({ length: n }, (_, i) =>
      Math.exp(-0.5 * ((i - center) / (n / params.sigma)) ** 2),
    );
    const total = sum(w);
    return windowed(v, n, (a) => constantWindow(a) ? a[0] : sum(a.map((x, i) => x * w[i])) / total);
  }
  // Evaluate the current fit at a different x without reading any future bars.
  if (kind === "LSMA" && params.regressionOffset)
    return windowed(v,n,a=>regression(a,0,params.regressionOffset));
  if (kind === "LSMA")
    return windowed(v, n, (a) =>
      constantWindow(a)
        ? a[0]
        : sum(
            a.map(
              (x, i) => x * (1 / n + (6 * (i - (n - 1) / 2)) / (n * (n + 1))),
            ),
          ),
    );
  if (kind === "TRIX log (bp)") {
    const alpha = 2 / (n + 1);
    let first, second, third;
    return v.map(value => {
      if (!finite(value) || value <= 0) {
        first = second = third = undefined;
        return null;
      }
      const price = Math.log(value);
      if (third === undefined) {
        first = second = third = price;
        return null;
      }
      const previous = third;
      first += alpha * (price - first);
      second += alpha * (first - second);
      third += alpha * (second - third);
      return 10000 * (third - previous);
    });
  }
  if (kind === "DEMA" || kind === "TEMA" || kind === "TRIX") {
    const a = smooth(v, n),
      b = smooth(a, n),
      c = smooth(b, n);
    if (kind === "TRIX")
      return ratio(
        gap(c),
        c.map((_, i) => c[i - 1]),
        100,
      );
    if (kind === "DEMA")
      return b.map((x, i) => (finite(x) ? 2 * a[i] - x : null));
    return c.map((x, i) => (finite(x) ? 3 * (a[i] - b[i]) + x : null));
  }
  if (kind === "VWMA") return volumeAverage(v,volumes,n);
  if (kind === "Median")
    return windowed(v, n, (a) => {
      a.sort((x, y) => x - y);
      return (a[Math.floor((n - 1) / 2)] + a[Math.floor(n / 2)]) / 2;
    });
  if (kind === "Momentum") return gap(v, n);
  if(kind==="CMO"&&params.momentumMode==="Wilder"){
    const moves=gap(v);
    const side=sign=>avg(moves.map(x=>finite(x)?Math.max(0,sign*x):null));
    const gains=side(1),losses=side(-1);
    return gains.map((gain,i)=>{
      const loss=losses[i];
      if(!finite(gain)||!finite(loss))return null;
      return gain+loss?100*(gain-loss)/(gain+loss):0;
    });
  }
  if (kind === "CMO")
    return windowed(gap(v), n, (a) =>
      sum(a.map(Math.abs)) ? (100 * sum(a)) / sum(a.map(Math.abs)) : 0,
    );
  if (kind === "CCI")
    return windowed(bars.map(b=>candleValue(b,params.price)), n, (a) => {
      if (constantWindow(a)) return 0;
      const m = sum(a) / n,
        deviation = sum(a.map((x) => Math.abs(x - m))) / n;
      return deviation ? (a.at(-1) - m) / (0.015 * deviation) : 0;
    });
  if (kind.startsWith("MACD") || kind.startsWith("PPO") || kind.startsWith("PVO")) {
    const values = kind.startsWith("PVO") ? volumes : v;
    const mean=params.oscillatorMA==="SMA"?average:smooth;
    const fast = mean(values, n),
      slow = mean(values, params.slow),
      spread = diff(fast, slow);
    const oscillator=kind.startsWith("MACD")?spread:ratio(spread,slow,100);
    if(!kind.includes(" "))return oscillator;
    const signal=params.signalMA==="SMA"?average(oscillator,params.signal):smooth(oscillator,params.signal);
    return kind.endsWith(" signal")?signal:diff(oscillator,signal);
  }
  if (kind === "Awesome oscillator")
    return diff(average(bars.map(hl), n), average(bars.map(hl), params.slow));
  if (kind === "Balance of power")
    return bars.map((b) =>
      [b.open, b.close, b.high, b.low].every(finite) && b.high > b.low
        ? (b.close - b.open) / (b.high - b.low)
        : null,
    );
  if (kind === "Bull bear power")
    return smooth(v, n).map((x, i) =>
      finite(x) && finite(hl(bars[i])) ? 2 * (hl(bars[i]) - x) : null,
    );
  if (kind.startsWith("Bollinger")) {
    const basis=params.basis==="VWMA"?volumeAverage(v,volumes,n):
      params.basis==="EMA"?smooth(v,n):params.basis==="RMA"?avg(v):
      params.basis==="WMA"?average(v,n,true):null;
    return windowed(v, n, (a,i) => {
      // Measure spread around the arithmetic mean for every basis.
      const flat=constantWindow(a), mean=flat?a[0]:sum(a)/n;
      const m=basis?basis[i]:mean;
      if (!finite(m)) return null;
      const divisor=params.deviationMode==="Sample"?n-1:n;
      const s=flat?0:Math.sqrt(sum(a.map(x=>(x-mean)**2))/divisor);
      const d=params.deviations;
      if (kind === "Bollinger %B")
        return s ? (a.at(-1) - m + d * s) / (2 * d * s) : null;
      if (kind === "Bollinger width") return m ? (200 * d * s) / m : null;
      return m + (kind === "Bollinger upper" ? d : -d) * s;
    });
  }
  if (kind === "Volume") return volumes;
  if (
    kind === "OBV" ||
    kind === "PVT" ||
    kind === "Net volume" ||
    kind === "Force index"
  ) {
    const raw = gap(v).map((d, i) => {
      const size = volumes[i];
      if (!finite(d) || !finite(size)) return null;
      if (kind === "PVT") return v[i - 1] ? (size * d) / v[i - 1] : null;
      return size * (kind === "Force index" ? d : Math.sign(d));
    });
    if (kind === "Net volume") return raw;
    return kind === "Force index" ? smooth(raw, n) : cumulative(raw);
  }
  if (kind === "Positive volume index" || kind === "Negative volume index") {
    let index = 1000;
    return v.map((p, i) => {
      if (!finite(p) || !finite(volumes[i])) {
        index = 1000;
        return null;
      }
      if (
        v[i - 1] > 0 &&
        finite(volumes[i - 1]) &&
        (volumes[i] - volumes[i - 1]) *
          (kind === "Positive volume index" ? 1 : -1) >
          0
      )
        index *= p / v[i - 1];
      return index;
    });
  }
  if (kind === "Money flow index") {
    const prices = bars.map(b=>candleValue(b,params.price)),
      flow = gap(prices).map((d, i) =>
        finite(d) && finite(volumes[i])
          ? Math.sign(d) * volumes[i] * prices[i]
          : null,
      );
    return windowed(flow, n, (a) => {
      const total = sum(a.map(Math.abs));
      return total ? (100 * sum(a.map((x) => Math.max(0, x)))) / total : 50;
    });
  }
  if (kind === "ADL" || kind.startsWith("Chaikin")) {
    const flow = bars.map((b, i) =>
      !finite(hlc(b)) || !finite(volumes[i])
        ? null
        : b.high === b.low
          ? 0
          : (volumes[i] * (2 * b.close - b.low - b.high)) / (b.high - b.low),
    );
    if (kind === "Chaikin money flow")
      return ratio(windowed(flow, n, sum), windowed(volumes, n, sum));
    const ad = cumulative(flow);
    return kind === "ADL" ? ad : diff(smooth(ad, n), smooth(ad, params.slow));
  }
  if (kind === "Ulcer index") {
    const sq = windowed(v, n, (a) => {
      const max = Math.max(...a);
      return max ? (100 * (a.at(-1) / max - 1)) ** 2 : null;
    });
    return windowed(sq, n, (a) => Math.sqrt(sum(a) / n));
  }
  const highs = bars.map((b) => b.high),
    lows = bars.map((b) => b.low),
    closes = bars.map((b) => b.close);
  if(kind.startsWith("Donchian ")){
    // Every line requires the same complete high/low window.
    const valid=bars.map(({high,low})=>finite(high)&&finite(low)&&high>=low);
    const prior=params.channelWindow==="Previous bars";
    let start=0;
    return valid.map((ok,i)=>{
      if(!ok){start=i+1;return null;}
      const end=prior?i:i+1;
      if(end-start<n)return null;
      const top=Math.max(...highs.slice(end-n,end));
      const bottom=Math.min(...lows.slice(end-n,end));
      if(kind==="Donchian high")return top;
      if(kind==="Donchian low")return bottom;
      return bottom+(top-bottom)/2;
    });
  }
  if (kind.startsWith("Aroon")) {
    const up = windowed(
      highs,
      n + 1,
      (a) => (100 * a.lastIndexOf(Math.max(...a))) / n,
    );
    const down = windowed(
      lows,
      n + 1,
      (a) => (100 * a.lastIndexOf(Math.min(...a))) / n,
    );
    return kind === "Aroon up"
      ? up
      : kind === "Aroon down"
        ? down
        : diff(up, down);
  }
  const volatilityStop=kind==="Volatility stop";
  const rollingStop=kind.startsWith("Chandelier") || kind.startsWith("Chande Kroll");
  const keltner=kind.startsWith("Keltner");
  const resetRange=keltner || volatilityStop || rollingStop || kind==="Supertrend" || kind==="Supertrend direction";
  const tr = bars.map((b, i) => {
    if(!finite(hlc(b)) || (resetRange && b.high<b.low)){
      // A short ATR can recover before the longer stop anchor has a full window.
      if(rollingStop)highs[i]=lows[i]=closes[i]=null;
      return null;
    }
    const prior=bars[i-1];
    if(resetRange && (!prior || !finite(hlc(prior)) || prior.high<prior.low))
      return b.high-b.low;
    return Math.max(b.high-b.low,
      Math.abs(b.high-(prior?.close ?? b.low)),
      Math.abs(b.low-(prior?.close ?? b.high)));
  });
  const smoothedRange = length => params.smoothing==="RMA" ? avg(tr,length)
    : params.smoothing==="EMA" ? smooth(tr,length)
    : average(tr,length,params.smoothing==="WMA");
  if (volatilityStop) {
    let rising, extreme, stop;
    return smoothedRange(n).map((atr, i) => {
      if (!finite(atr)) return (stop = null);
      const x = closes[i], width = params.multiplier * atr;
      const probe=params.reversal==="Wicks" ? (rising?lows[i]:highs[i]) : x;
      if (!finite(stop) || (rising ? probe < stop : probe > stop)) {
        rising = !finite(stop) || !rising;
        extreme = x;
        return (stop = rising ? x - width : x + width);
      }
      extreme = rising ? Math.max(x, extreme) : Math.min(x, extreme);
      return (stop = rising ? Math.max(stop, extreme - width) : Math.min(stop, extreme + width));
    });
  }
  if (keltner) {
    const center = params.basis==="SMA"?average(v,n):smooth(v,n),
      width = params.rangeStyle==="True range"?tr:
        params.rangeStyle==="Range"?avg(bars.map(({high,low})=>
          finite(high)&&finite(low)&&high>=low?high-low:null),n):smoothedRange(params.atr),
      factor = kind === "Keltner upper" ? params.multiplier : -params.multiplier;
    return width.map((atr, i) =>
      finite(atr) && finite(center[i]) ? center[i] + factor * atr : null,
    );
  }
  if (kind.startsWith("Vortex") || kind === "Ultimate oscillator") {
    const previous = bars.map((b, i) =>
      finite(tr[i]) && finite(tr[i - 1]) ? closes[i - 1] : null,
    );
    const ranges = tr.map((x, i) => (finite(previous[i]) ? x : null));
    const relativeSum = (values, length) =>
      ratio(windowed(values, length, sum), windowed(ranges, length, sum));
    if (kind.startsWith("Vortex"))
      return relativeSum(
        previous.map((p, i) =>
          !finite(p)
            ? null
            : kind === "Vortex +VI"
              ? Math.abs(highs[i] - lows[i - 1])
              : Math.abs(lows[i] - highs[i - 1]),
        ),
        n,
      );
    const buying = previous.map((p, i) =>
        finite(p) ? closes[i] - Math.min(p, lows[i]) : null,
      ),
      fast = relativeSum(buying, n),
      mid = relativeSum(buying, params.middle),
      slow = relativeSum(buying, params.slow);
    return fast.map((x, i) =>
      finite(x) && finite(mid[i]) && finite(slow[i])
        ? (100 * (4 * x + 2 * mid[i] + slow[i])) / 7
        : null,
    );
  }
  if (kind === "Supertrend" || kind === "Supertrend direction") {
    let upper,
      lower,
      direction = -1;
    const top=params.reversal==="Wicks"?highs:closes;
    const bottom=params.reversal==="Wicks"?lows:closes;
    const ranges=smoothedRange(n);
    return ranges.map((atr, i) => {
      if (!finite(atr)) {
        upper = lower = undefined;
        direction = -1;
        return null;
      }
      const mid = hl(bars[i]),
        u = mid + params.multiplier * atr,
        l = mid - params.multiplier * atr;
      upper = upper == null || u < upper || top[i - 1] > upper ? u : upper;
      lower = lower == null || l > lower || bottom[i - 1] < lower ? l : lower;
      if (direction < 0 && top[i] > upper) direction = 1;
      else if (direction > 0 && bottom[i] < lower) direction = -1;
      // Pine ta.supertrend uses negative values for an uptrend.
      if (kind === "Supertrend direction") return -direction;
      return direction > 0 ? lower : upper;
    });
  }
  if (kind === "ADX" || kind.startsWith("DMI")) {
    // Wilder accumulates n-1 changes before the first decay on change n.
    function directional(values) {
      if (params.diSeed !== "Wilder sum" || n === 1) return avg(values);
      let sum = 0, count = 0;
      return values.map(value => {
        if (!finite(value)) {
          sum = count = 0;
          return null;
        }
        if (++count < n) {
          sum += value;
          return null;
        }
        sum += value - sum / n;
        return sum;
      });
    }
    const rise = gap(highs),
      fall = gap(lows).map((x) => (finite(x) ? -x : null)),
      base = directional(
        tr.map((v, i) => (finite(rise[i]) && finite(fall[i]) ? v : null)),
      );
    const di = (a, b) =>
      directional(
        a.map((x, i) =>
          finite(x) && finite(b[i]) ? (x > b[i] && x > 0 ? x : 0) : null,
        ),
      ).map((x, i) =>
        finite(x) && finite(base[i])
          ? base[i]
            ? (100 * x) / base[i]
            : 0
          : null,
      );
    const pos = di(rise, fall),
      neg = di(fall, rise);
    if (kind === "ADX")
      return avg(
        pos.map((x, i) =>
          finite(x) && finite(neg[i])
            ? x + neg[i]
              ? (100 * Math.abs(x - neg[i])) / (x + neg[i])
              : 0
            : null,
        ),
        params.smoothing,
      );
    return kind === "DMI +DI" ? pos : neg;
  }
  const upper = windowed(highs, n, (a) => Math.max(...a)),
    lower = windowed(lows, n, (a) => Math.min(...a)),
    range = diff(upper, lower);
  if (kind.startsWith("Chande Kroll")) {
    const high = kind === "Chande Kroll high";
    const stops = smoothedRange(params.atr || n).map((atr, i) =>
      !finite(atr) || !finite(range[i])
        ? null
        : high ? upper[i] - params.multiplier * atr : lower[i] + params.multiplier * atr,
    );
    return windowed(stops, params.stop, (a) => high ? Math.max(...a) : Math.min(...a));
  }
  if (kind.startsWith("Chandelier")) {
    const long = kind === "Chandelier long";
    const extreme=long?Math.max:Math.min;
    const anchors=params.extremes==="Close"?windowed(closes,n,a=>extreme(...a)):long?upper:lower;
    let stop=null;
    return smoothedRange(params.atr || n).map((atr,i)=>{
      if(!finite(atr)||!finite(anchors[i])||!finite(range[i]))return (stop=null);
      const candidate=anchors[i]+(long?-1:1)*params.multiplier*atr;
      // Only a completed prior close can release a trailing stop. A touch holds.
      if(params.stopMode==="Trailing"&&finite(stop)&&
        (long?closes[i-1]>=stop:closes[i-1]<=stop))stop=extreme(stop,candidate);
      else stop=candidate;
      return stop;
    });
  }
  if (kind === "Stochastic momentum index" || kind === "Stochastic momentum index signal") {
    const position = range.map((r, i) =>
        finite(r) && finite(closes[i]) ? closes[i] - lower[i] - r / 2 : null,
      ),
      twice = (a) => smooth(smooth(a, params.smoothing), params.smoothing);
    const line=ratio(twice(position), twice(range), 200);
    return params.signal?smooth(line,params.signal):line;
  }
  if (kind === "Choppiness index")
    return ratio(windowed(tr, n, sum), range).map((r) =>
      r > 0 && n > 1 ? (100 * Math.log(r)) / Math.log(n) : null,
    );
  if (kind === "Williams %R") return ratio(diff(closes, upper), range, 100);
  throw Error("Unsupported study");
}
