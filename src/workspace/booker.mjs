// XA variants based on the public study descriptions. No vendor scripts are loaded.
const [adx,knox,intra,miss,reverse,ghost] = [
  "Rob Booker ADX Breakout","Rob Booker Knoxville Divergence","Rob Booker Intraday Pivot Points",
  "Rob Booker Missed Pivot Points","Rob Booker Reversal","Rob Booker Ziv Ghost Pivots"
];
export const bookerSpecs=[
  [adx,145,14],[knox,146,150],[intra,147,30,true],[miss,148,30,true],[reverse,149,12],[ghost,150,1,true],
];
const periodNames={"1h":"1 hour","4h":"4 hours","8h":"8 hours","1D":"Daily","1W":"Weekly","1M":"Monthly"};
const period=(initial,...values)=>["Pivot period",initial,values.map(v=>[v,periodNames[v]])];
const width=["Line width",2,1,4],marks=["Price markers",true],down=["Down color","#f76881"];
const bands={upper:["Stochastic upper",80,1,100],lower:["Stochastic lower",20,0,99]};
export const bookerFields={
  [adx]:{level:["ADX threshold",25,1,99],quiet:["Bars below threshold",30,1,500],width,marks},
  [knox]:{momentum:["Momentum period",20,1,500],rsi:["RSI period",14,1,500],strength:["Bars on each side",2,1,30],
    upper:["RSI upper",70,1,100],lower:["RSI lower",30,0,99],width,down,marks},
  [intra]:{period:period("1h","1h","4h","8h"),width},
  [miss]:{period:period("1D","1D","1W","1M"),width},
  [reverse]:{slow:["Slow MA period",26,2,500],k:["K period",14,1,500],smooth:["Slowing",3,1,500],...bands,down,marks},
  [ghost]:{period:period("1W","4h","8h","1W","1M"),width},
};
export const isBooker=kind=>Object.hasOwn(bookerFields,kind);
export const signedBooker=kind=>kind===knox||kind===reverse;
export const levelBooker=kind=>kind===intra||kind===miss;
export const bookerLength=kind=>bookerSpecs.find(row=>row[0]===kind)?.[2];
export const bookerHelp={
  [adx]:"Length is the ADX period. A dot marks the first rise through the threshold after a quiet stretch.",
  [knox]:"Length limits bars between confirmed swings. The signal appears after the right-hand bars. +1 bullish, −1 bearish.",
  [intra]:"Length sets how many completed UTC levels to draw. Each pivot uses the previous period’s high, low and close.",
  [miss]:"Length is the maximum age in periods. Untouched pivots appear after the test period closes and retire on contact.",
  [reverse]:"Length is the fast MA period. MACD zero crossing and smoothed %K must agree. +1 bullish, −1 bearish.",
  [ghost]:"Projection from the current UTC period’s running high, low and close. It can move until the period closes.",
};
export function bookerOptions(kind,n,input={}){
  if(!isBooker(kind)||!input||typeof input!=="object"||Array.isArray(input)||
      !Number.isInteger(n)||n<1||n>500)throw Error("Invalid Booker settings");
  const out={};
  if(Object.keys(input).some(key=>!Object.hasOwn(bookerFields[kind],key)))throw Error("Unknown Booker setting");
  for(const [key,[label,initial,min,max]] of Object.entries(bookerFields[kind])){
    const v=Object.hasOwn(input,key)?input[key]:initial;
    const valid=Array.isArray(min)?min.some(([id])=>id===v):typeof initial==="number"?
      Number.isInteger(v)&&v>=min&&v<=max:typeof initial==="boolean"?typeof v==="boolean":
      typeof v==="string"&&/^#[a-fA-F0-9]{6}$/.test(v);
    if(!valid)throw Error("Check "+label);
    out[key]=v;
  }
  if(out.lower>=out.upper)throw Error("Lower must be below upper");
  if(kind===reverse&&n>=out.slow)throw Error("Fast MA period must be below slow MA period");
  return out;
}
export function bookerLabel(s){
  let o;
  try{o=bookerOptions(s.kind,s.n,s.booker);}
  catch{return s.kind+" · Check settings";}
  if(s.kind===reverse)return s.kind+" · "+[s.n,o.slow,o.k,o.smooth].join("/")+" · "+o.lower+"–"+o.upper;
  if(s.kind===knox)return s.kind+" · "+[s.n,o.momentum,o.rsi,o.strength].join("/")+" · "+o.lower+"–"+o.upper;
  if(s.kind===adx)return s.kind+" · "+s.n+" · "+o.level+" / "+o.quiet;
  return s.kind+" · "+o.period+" UTC"+(s.kind===ghost?"":" · "+s.n);
}

const day=86400;
function bounds(time,period){
  if(period==="1M"){
    const dt=new Date(time*1000),y=dt.getUTCFullYear(),m=dt.getUTCMonth();
    return [Date.UTC(y,m,1)/1000,Date.UTC(y,m+1,1)/1000];
  }
  const duration={"1h":3600,"4h":14400,"8h":28800,"1D":day,"1W":7*day}[period];
  const offset=period==="1W"?4*day:0;
  const start=Math.floor((time-offset)/duration)*duration+offset;
  return [start,start+duration];
}
const valid=b=>b!=null&&[b.high,b.low,b.close].every(Number.isFinite)&&b.high>=b.close&&b.close>=b.low;
const pivot=b=>(b.high+b.low+b.close)/3;
function levels(kind,bars,n,o,seconds,visual){
  let bucket,step=seconds,previous,number=0,active=[];
  const segments=[];
  const reset=()=>{bucket=undefined;active=[];number=0;};
  const values=bars.map((b,i)=>{
    const t=b?.time;
    if(!valid(b)||!Number.isSafeInteger(t)||t<0||t>253402300799||b.partial||b.shortSession||b.holiday){
      reset();previous=undefined;step=seconds;return null;
    }
    if(previous!=null){
      const delta=t-previous;
      if(!step&&delta>0)step=delta;
      if(delta!==step||delta<=0)reset();
    }
    previous=t;
    if(!bucket||t>=bucket.end){
      const [start,end]=bounds(t,o.period);
      if(t!==start||(step&&((end-start)%step||t%step))){reset();return null;}
      ++number;
      const level=bucket?.end===t?pivot(bucket):null;
      if(kind===miss){
        active=active.filter(r=>number-r.number<n);
        if(bucket?.level!=null&&!bucket.touched)active.push({level:bucket.level,number,from:i});
      }
      bucket={start,end,high:b.high,low:b.low,close:b.close,level,touched:false};
      if(kind===intra&&visual&&level!=null){
        segments.push({from:i,to:i,level});
        if(segments.length>n)segments.shift();
      }
    }
    if(step&&((bucket.end-bucket.start)%step||t%step||t+step>bucket.end)){reset();return null;}
    bucket.high=Math.max(b.high,bucket.high);
    bucket.low=Math.min(b.low,bucket.low);
    bucket.close=b.close;
    if(kind===ghost)return pivot(bucket);
    if(kind===intra){
      if(visual&&bucket.level!=null)segments.at(-1).to=i;
      return bucket.level;
    }
    const touched=value=>b.low<=value&&b.high>=value;
    if(bucket.level!=null&&touched(bucket.level))bucket.touched=true;
    active=active.filter(row=>!touched(row.level));
    return active.at(-1)?.level??null;
  });
  if(visual){
    if(kind===miss)for(const row of active)segments.push({...row,to:bars.length-1});
    visual.segments=segments;
  }
  return values;
}

function reversal(bars,close,n,o,math){
  const macd=math.diff(math.smooth(close,n),math.smooth(close,o.slow));
  const k=math.average(math.windowed(close,o.k,(_,i)=>{
    let high=-Infinity,low=Infinity;
    for(let j=i-o.k+1;j<=i;j++){
      high=Math.max(high,bars[j].high);
      low=Math.min(low,bars[j].low);
    }
    return high===low?null:100*(close[i]-low)/(high-low);
  }),o.smooth);
  return macd.map((v,i)=>{
    const prior=macd[i-1];
    if(![v,prior,k[i]].every(Number.isFinite))return null;
    if(prior<=0&&v>0&&k[i]<o.lower)return 1;
    if(prior>=0&&v<0&&k[i]>o.upper)return -1;
    return 0;
  });
}
function knoxville(bars,close,n,o,math,visual){
  const rsi=math.wilderRSI(close,o.rsi),span=o.strength;
  let priorHigh,priorLow,first=0;
  return bars.map((b,i)=>{
    if(close[i]==null){priorHigh=priorLow=undefined;first=i+1;return null;}
    const j=i-span;
    if(j-first<Math.max(o.momentum,span)||!Number.isFinite(rsi[j]))return null;
    const {high,low}=bars[j];
    let top=true,bottom=true;
    for(let p=j-span;p<=i;p++){
      if(j===p)continue;
      if(bars[p].high>high||(p>j&&bars[p].high===high))top=false;
      if(bars[p].low<low||(p>j&&bars[p].low===low))bottom=false;
    }
    if(top===bottom)return 0;
    const previous=top?priorHigh:priorLow;
    const item={index:j,price:top?high:low,momentum:close[j]-close[j-o.momentum]};
    if(top)priorHigh=item;else priorLow=item;
    if(!previous||j-previous.index>n)return 0;
    const signal=top?
      high>previous.price&&item.momentum<previous.momentum&&rsi[j]>=o.upper:
      low<previous.price&&item.momentum>previous.momentum&&rsi[j]<=o.lower;
    if(!signal)return 0;
    if(visual)visual.segments.push({from:previous.index,to:j,level:previous.price,end:item.price,bear:top,confirmed:i});
    return top?-1:1;
  });
}
export function bookerStudy(kind,bars,n,settings,math){
  const o=bookerOptions(kind,n,settings?.booker);
  if(settings?.seconds!==undefined&&(!Number.isSafeInteger(settings.seconds)||settings.seconds<1))
    throw Error("Use a positive whole number of seconds per candle");
  const visual=settings?.visual;
  if(visual){visual.segments=[];visual.breakouts=[];visual.options=o;}
  if(o.period)return levels(kind,bars,n,o,settings?.seconds,visual);
  if(settings?.seconds||bars.some(b=>!valid(b))){
    let start=0;
    const joined=[];
    for(let i=0;i<bars.length;i++){
      if(!valid(bars[i])){joined.push(null);start=i+1;continue;}
      if(i<bars.length-1&&valid(bars[i+1])&&(!settings?.seconds||bars[i+1].time-bars[i].time===settings.seconds))continue;
      if(!start&&i===bars.length-1)break;
      const part=visual?{}:null;
      const values=bookerStudy(kind,bars.slice(start,i+1),n,{booker:o,visual:part},math);
      for(const value of values)joined.push(value);
      if(visual){
        for(const p of part.segments)visual.segments.push({...p,from:p.from+start,to:p.to+start,confirmed:p.confirmed+start});
        if(part.breakouts)(visual.breakouts??=[]).push(...part.breakouts.map(index=>index+start));
      }
      start=i+1;
    }
    if(start)return joined;
  }
  const close=bars.map(b=>valid(b)?b.close:null);
  if(kind===reverse)return reversal(bars,close,n,o,math);
  if(kind===knox)return knoxville(bars,close,n,o,math,visual);
  const values=math.adx(bars.map((b,i)=>close[i]==null?{}:b),n);
  if(visual&&o.marks){
    let count=0;
    visual.breakouts=[];
    values.forEach((v,i)=>{
      if(v!=null&&v>=o.level&&count>=o.quiet)visual.breakouts.push(i);
      count=v!=null&&v<o.level?count+1:0;
    });
  }
  return values;
}

export function bookerDrawings(s,bars,visual){
  const {options:o,segments,breakouts=[]}=visual,items=[];
  const base={layer:s.id,forceOverlay:true};
  if(s.kind===knox&&!o.marks)return items;
  for(const p of segments.slice(-500)){
    items.push({...base,kind:"line",a:{time:bars[p.from].time},b:{time:bars[p.to].time,offset:p.from===p.to?1:0},
      price:p.level,end:p.end??p.level,color:p.bear?o.down:s.color,width:o.width});
  }
  if(!o.marks)return items;
  const mark=(i,value)=>{
    const b=bars[i],up=value>0;
    items.push({...base,kind:"label",style:"style_none",text:s.kind===adx?"●":up?"▲":"▼",size:"large",
      a:{time:b.time},price:up?b.low:b.high,above:!up,below:up,ink:up?s.color:o.down});
  };
  if(s.kind===adx)for(const i of breakouts.slice(-500))mark(i,1);
  else if(signedBooker(s.kind)){
    const indices=[];
    for(let i=s.values.length-1;i>=0&&indices.length<500;i--)if(s.values[i])indices.push(i);
    for(let i=indices.length-1;i>=0;i--)mark(indices[i],s.values[indices[i]]);
  }
  return items;
}
