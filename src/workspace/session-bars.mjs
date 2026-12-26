const MINUTE=60000, DAY=1440*MINUTE;
export const customVenues=["Coinbase","Binance","Binance.US","Binance-Perp","Binance-Inverse","Kraken","Upbit","Bitget","OKX","OKX-SWAP"];
const native=[1,3,5,15,30,60,240,1440];
export function intervalBase(venue,n) {
  if(native.includes(n))return n;
  if(!customVenues.includes(venue)||!Number.isSafeInteger(n)||n<2||n>240)return null;
  // Prefer a common non-synthetic native divisor. The adapter can obtain
  // missing 3m and 30m data separately on their existing native routes.
  return [60,15,5,1].find(m=>n%m===0 && n/m<=90)??null;
}
export const daySession=ms=>{
  const open=Math.floor(ms/DAY)*DAY;
  return {open,close:open+DAY};
};

export function latestKnown(rows,cutoff) {
  const byId=new Map();
  for(const row of rows){
    if(row.available>cutoff)continue;
    const key=row.id??[row.market,row.type??"session",row.time??row.open,!!row.extended].join("/");
    if(!byId.has(key)||(byId.get(key).available??0)<=(row.available??0))byId.set(key,row);
  }
  return [...byId.values()].filter(x=>!x.cancelled);
}

// The provider encodes UTC opens and closes, including DST and shortened sessions.
// An absent session is closed. A missing calendar never implies a crypto session.
export function tradingCalendar(feed,market,extended=false,cutoff=Date.now()) {
  const selected=latestKnown(feed.sessions.filter(r=>r.market===market),cutoff).filter(r=>extended||!r.extended)
    .sort((a,b)=>a.open-b.open);
  const sessions=[];
  for(const row of selected){
    const prev=sessions.at(-1);
    if(prev && row.open<prev.close)prev.close=Math.max(prev.close,row.close);
    else sessions.push({open:row.open,close:row.close});
  }
  return ms=>{
    let a=0,b=sessions.length;
    while(a<b){
      const i=(a+b)>>1;
      if(sessions[i].open<=ms)a=i+1;
      else b=i;
    }
    return a && ms<sessions[a-1].close ? sessions[a-1] : null;
  };
}

export function sessionView(raw,interval,feed,options,cutoff=Date.now()) {
  if(!options)return raw;
  const {market,extended,mode}=options;
  const session=tradingCalendar(feed,market,extended,cutoff);
  const quote=market.split("-").at(-1);
  const rows=[];
  for(const bar of raw){
    const open=bar.time*1000, period=session(open);
    if(!period||open>cutoff||bar.available>cutoff)continue;
    const closeTime=Math.min(bar.closeTime??open+interval*MINUTE,period.close);
    if(closeTime<=open)continue;
    rows.push({...bar,closeTime});
  }
  if(mode==="raw"||!rows.length)return rows;
  const actions=latestKnown(feed.actions.filter(r=>r.market===market),cutoff).filter(r=>r.time<=cutoff)
    .sort((a,b)=>b.time-a.time);
  let priceFactor=1,volumeFactor=1,j=0;
  for(let i=rows.length-1;i>=0;i--){
    const b=rows[i];
    while(j<actions.length && actions[j].time>=b.closeTime){
      const action=actions[j++];
      if(action.type==="split"){
        priceFactor/=action.ratio;
        volumeFactor*=action.ratio;
      }else if(mode==="total" && action.type==="dividend"){
        if(action.currency!==quote || !(b.close>action.amount))throw Error("Dividend needs a matching quote currency and a valid preceding close");
        priceFactor*=1-action.amount/b.close;
      }
    }
    if(!Number.isFinite(volumeFactor)||!Number.isFinite(priceFactor)||!(priceFactor>0))throw Error("Invalid corporate action factor");
    rows[i]={...b,volume:b.volume*volumeFactor,adjustment:priceFactor};
    for(const key of ["open","high","low","close"])rows[i][key]=b[key]*priceFactor;
  }
  return rows;
}

const same=(a,b)=>["open","high","low","close","volume"].every(k=>a[k]===b[k]);
export function canonicalRows(input) {
  const byTime=new Map(), conflicts=new Set();
  for(const b of input){
    if(!Number.isSafeInteger(b.time)||b.time<0)throw Error("Invalid candle time");
    const prior=byTime.get(b.time);
    if(!prior){byTime.set(b.time,b);continue;}
    if(same(prior,b) && !b.final && !(b.revision>prior.revision))continue;
    if(prior.final && !b.final)continue;
    if(prior.final && b.final && !same(prior,b) && (b.revision??0)===(prior.revision??0)){
      conflicts.add(b.time);
      continue;
    }
    if((b.revision??0)<(prior.revision??0))continue;
    if((b.revision??0)>(prior.revision??0))conflicts.delete(b.time);
    byTime.set(b.time,b);
  }
  for(const time of conflicts)byTime.delete(time);
  return {bars:[...byTime.values()].sort((a,b)=>a.time-b.time),conflicts:[...conflicts]};
}

// Each observation belongs to one session bucket, closed early at a session boundary.
// A complete shortened bucket differs from one missing a constituent.
export function sessionAggregate(input,interval,base,session=daySession) {
  // A tile stores a null session when it uses the regular UTC calendar.
  session??=daySession;
  if(!Number.isSafeInteger(base)||base<1||!Number.isSafeInteger(interval)||interval<base||interval%base)throw Error("Unsupported source granularity");
  const step=base*MINUTE, span=interval*MINUTE, groups=new Map();
  const {bars,conflicts}=canonicalRows(input);
  if(conflicts.length)throw Error("Conflicting final candles need a new snapshot");
  for(const bar of bars){
    const ms=bar.time*1000, period=session(ms);
    if(!period)continue;
    if((ms-period.open)%step!==0)throw Error("Candle is not aligned to its session");
    const start=period.open+Math.floor((ms-period.open)/span)*span;
    const closeTime=Math.min(start+span,period.close);
    if(!groups.has(start))groups.set(start,{time:start/1000,closeTime,open:bar.open,high:bar.high,
      low:bar.low,volume:0,count:0,partial:false,shortened:closeTime<start+span});
    const g=groups.get(start);
    if(ms!==start+g.count*step||bar.partial||bar.final===false)g.partial=true;
    g.high=Math.max(g.high,bar.high);
    g.low=Math.min(g.low,bar.low);
    g.close=bar.close;
    if(!Number.isFinite(bar.volume)){g.volume=null;g.partial=true;}
    else if(g.volume!==null)g.volume+=bar.volume;
    if(Number.isFinite(bar.available))g.available=Math.max(g.available??0,bar.available);
    if(Number.isFinite(bar.revision))g.revision=Math.max(g.revision??0,bar.revision);
    g.count++;
  }
  for(const [start,g] of groups){
    if(g.count!==Math.ceil((g.closeTime-start)/step))g.partial=true;
  }
  return [...groups.values()];
}

export function missingWindows(bars,interval,session=daySession,limit=4) {
  const result=[], step=interval*60;
  for(let i=bars.length-1;i>0 && result.length<limit;i--){
    const left=bars[i-1],right=bars[i];
    if(right.time-left.time<=step)continue;
    const period=session(left.time*1000);
    if(!period || right.time*1000>=period.close && session!==daySession)continue;
    if(right.time-left.time>step*300)continue;
    const start=left.time+step;
    if(session!==daySession && start*1000>=period.close)continue;
    result.push({after:left.time,before:right.time,missing:Math.ceil((right.time-start)/step)});
  }
  return result;
}

export async function customHistory(venue,n,before,fetchPage,session=daySession,limit=300) {
  const base=intervalBase(venue,n);
  if(!base || base===n)throw Error("Choose a supported native candle interval");
  let cursor=before, raw=[], output=[];
  for(let pages=0;pages<4;pages++){
    const page=await fetchPage(base,cursor);
    const earlier=page.filter(b=>!cursor || b.time<cursor);
    if(!earlier.length)break;
    raw=earlier.concat(raw);
    output=sessionAggregate(raw,n,base,session);
    // Do not truncate the first bucket at a page boundary.
    if(output.length>limit || !raw.length)break;
    const first=Math.min(...earlier.map(b=>b.time));
    if(first<=0 || cursor && first>=cursor)break;
    cursor=first;
  }
  if(output.length>1 && output[0].time<Math.min(...raw.map(b=>b.time)) && output[0].partial)output.shift();
  return output.filter(b=>!before||b.time<before).slice(-limit);
}

// Only continuous feeds documenting scheduled candles may trigger gap reads.
// Trade-only markets such as Coinbase can legitimately omit a quiet minute.
export function expectsBuckets(venue,interval) {
  return ["Binance","Binance.US","Binance-Perp","Binance-Inverse"].includes(venue) && native.includes(interval);
}
export async function repairPage(input,interval,session,fetchPage) {
  const {bars,conflicts}=canonicalRows(input);
  const found=new Map(bars.map(b=>[b.time,b]));
  const rejected=new Set(conflicts);
  let repaired=0;
  for(const gap of missingWindows(bars,interval,session,2)){
    let result;
    try {result=await fetchPage(gap.before);}
    catch(error){
      if(error?.name==="AbortError")return null;
      // A failed optional read must leave the good portion of the page available.
      // Do not try another gap against a provider that just failed.
      break;
    }
    if(!result)return null;
    const page=canonicalRows(result.bars??result);
    for(const time of page.conflicts)rejected.add(time);
    for(const bar of page.bars){
      if(bar.time<=gap.after || bar.time>=gap.before || (bar.time-gap.after)%(interval*60) ||
         rejected.has(bar.time) || found.has(bar.time))continue;
      if(session && !session(bar.time*1000))continue;
      found.set(bar.time,bar);
      repaired++;
    }
  }
  const merged=[...found.values()].sort((a,b)=>a.time-b.time);
  return {bars:merged,conflicts:[...rejected],repaired,unresolved:missingWindows(merged,interval,session,32)};
}
