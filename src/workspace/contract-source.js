import {requireThat as check} from "./core.mjs";
import {gate,bitget,contractIntervals} from "./contract-studies.mjs";

const number=v=>typeof v==="number"&&Number.isFinite(v)?v:
  typeof v==="string"&&/^-?\d+(?:\.\d+)?(?:[Ee][+-]?\d+)?$/.test(v)&&Number.isFinite(+v)?+v:null;
function field(v,signed=false){
  if(v==null||v==="")return null;
  const n=number(v);
  check(n!=null&&(signed||n>=0),"Invalid perpetual observation");
  return n;
}
function request(venue,product,series,minutes){
  const pair=product?.pair;
  check(typeof pair==="string"&&/^[A-Z0-9.]{1,30}-USDT$/.test(pair)&&
    contractIntervals(series).includes(minutes),"Unknown perpetual market or interval");
  const contract=product.id;
  if(venue===gate){
    check(contract===pair.replace("-","_"),"Mismatched Gate.io contract");
    const root="https://api.gateio.ws/api/v4/futures/usdt/";
    const path={stats:"contract_stats",mark:"candlesticks",paid:"funding_rate",premium:"premium_index"}[series];
    const interval=minutes>=60?minutes/60+"h":minutes+"m";
    return root+path+"?"+new URLSearchParams({contract:series==="mark"?"mark_"+contract:contract,
      ...(minutes?{interval}:{}),limit:100});
  }
  check(venue===bitget&&contract===pair.replace("-","")&&["mark","paid"].includes(series),"Unsupported Bitget contract or metric");
  const root="https://api.bitget.com/api/v2/mix/market/";
  const args={symbol:contract,productType:"usdt-futures"};
  if(series==="paid")return root+"history-fund-rate?"+new URLSearchParams({...args,pageSize:100});
  return root+"history-mark-candles?"+new URLSearchParams({...args,granularity:minutes>=60?minutes/60+"H":minutes+"m",limit:100});
}

// The Gate.io premium endpoint supplies a usable close but its range fields
// do not consistently enclose that close. Never construct a candle from them.
export function contractRows(venue,product,series,minutes,payload,now){
  request(venue,product,series,minutes);
  const bg=venue===bitget;
  const rows=bg?payload?.data:payload;
  check(Number.isSafeInteger(now)&&(!bg||payload?.code==="00000")&&Array.isArray(rows)&&rows.length<=100,
    "Invalid perpetual history");
  const times=new Set(),seconds=minutes*60,out=[];
  for(const r of rows){
    const payment=series==="paid";
    const stamp=number(bg?(payment?r?.fundingTime:r?.[0]):series==="stats"?r?.time:r?.t);
    const time=bg?stamp/1000:stamp;
    check(Number.isSafeInteger(time)&&time>0&&time<=now&&(!seconds||time%seconds===0)&&!times.has(time),
      "Invalid or duplicate perpetual timestamp");
    times.add(time);
    if(time+seconds>now)continue;
    if(payment){
      const rate=number(bg?r.fundingRate:r.r);
      check((!bg||r.symbol===product.id)&&rate!==null&&Number.isFinite(rate*100),"Missing or mismatched funding settlement");
      out.push({time,rate});
    }else if(series==="mark"){
      check(!bg||Array.isArray(r),"Invalid Bitget mark price row");
      const [open,high,low,close]=(bg?r.slice(1,5):[r.o,r.h,r.l,r.c]).map(number);
      check([open,high,low,close].every(n=>n>0)&&low<=Math.min(open,close)&&high>=Math.max(open,close),"Invalid mark price candle");
      out.push({time,open,high,low,close});
    }else if(series==="premium"){
      const premium=number(r.c);
      check(premium!==null&&Number.isFinite(premium*100),"Invalid premium close");
      out.push({time,premium});
    }else{
      const contracts=field(r.open_interest);
      check(contracts==null||contracts<=Number.MAX_SAFE_INTEGER,"Open interest exceeds numeric precision");
      const usd=field(r.open_interest_usd),last=field(r.last_funding_rate,true);
      const long=field(r.long_liq_usd_new??r.long_liq_usd),short=field(r.short_liq_usd_new??r.short_liq_usd);
      check([contracts,usd,last,long,short].some(Number.isFinite)&&(last==null||Number.isFinite(last*100))&&
        Number.isFinite((long??0)+(short??0)),
        "Invalid perpetual statistics");
      out.push({time,contracts,usd,last,long,short});
    }
  }
  check(out.length,"No complete perpetual observations");
  return out.sort((a,b)=>a.time-b.time);
}

// Only user-selected chart studies reach this adapter. Share the identical
// request across all tiles, and discard results on venue changes or opt-out.
export function contractSource(read,clock=Date.now){
  const entries=new Map();
  function clear(venue){
    for(const [key,entry] of entries)if(entry.venue===venue)entries.delete(key);
  }
  async function get(venue,product,series,minutes,permitted){
    check(permitted(),"Contract source is unavailable or disabled");
    const url=request(venue,product,series,minutes),now=clock();
    for(const [key,e] of entries)if(!e.pending&&e.until<=now)entries.delete(key);
    let entry=entries.get(url);
    if(!entry){
      check(entries.size<40,"Too many different perpetual requests in one minute");
      entry={venue,pending:true};
      entries.set(url,entry);
      entry.task=(async()=>{
        try{
          const page=await read(url);
          check(entries.get(url)===entry&&permitted(),"Source changed during request");
          const asOf=Math.floor(clock()/1000);
          const rows=contractRows(venue,product,series,minutes,page,asOf);
          return {market:venue+"/"+product.pair,series,minutes,asOf,rows};
        }finally{
          entry.until=clock()+60000;
          entry.pending=false;
        }
      })();
    }
    const result=await entry.task;
    check(entries.get(url)===entry&&permitted(),"Source changed during request");
    return result;
  }
  return {get,clear};
}
