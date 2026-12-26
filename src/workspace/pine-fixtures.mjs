// Offline, closed-bar captures only. Nothing in this resolver can fetch or enable a provider.
import {createHash} from "node:crypto";
import {aggregate,period,closeTime} from "../pine-data.js";
export const digest=value=>createHash("sha256").update(typeof value==="string"?value:JSON.stringify(value)).digest("hex");
export function classify(row){
  const reason=row?.reason??"";
  if(row?.preview)return /unexpected token EOF/i.test(reason)?"truncated preview":"preview";
  if(row?.status==="executed")return "executed";
  if(/^Additional market data required for /.test(reason))return "market";
  if(/^Unsupported Pine Script version [123]\b/.test(reason))return "legacy";
  if(/unexpected token|parse error|failed to transpile/i.test(reason))return "syntax";
  if(/(?:out of bounds|not a function|Cannot read properties|heap limit|timed out)/i.test(reason))return "runtime";
  if(/(?:time ?frame|use (?:a |standard |binance:)|only available|minute|candles|reference market:|set a symbol|daily|supports ES\/NQ|1D, 1W)/i.test(reason))return "setup";
  return "unresolved";
}
export function verifyRows(rows,tf){
  if(!Array.isArray(rows)||!rows.length)throw Error("Missing closed candles");
  for(const [i,b] of rows.entries()){
    if(!Number.isSafeInteger(b.time)||b.time%(tf.minutes*60)!==0||
       ![b.open,b.high,b.low,b.close,b.volume].every(Number.isFinite)||b.volume<0||
       b.low>Math.min(b.open,b.close)||b.high<Math.max(b.open,b.close)||
       (i>0&&rows[i-1].time+tf.minutes*60!==b.time))throw Error("Invalid or incomplete capture at bar "+(i+1));
  }
}
export function offlineSeries({symbol,market,pages,disabled=[]}){
  const buckets=new Map(), hashes={};
  for(const [key,rows] of Object.entries(pages)){
    const tf=period(key);verifyRows(rows,tf);
    hashes[key]=digest(rows);buckets.set(tf.minutes,structuredClone(rows));
  }
  function read(target,resolution,cutoff){
    if(target!==symbol)throw Error("No captured market · "+target);
    if(disabled.includes(market.venue))throw Error("Provider disabled · "+market.venue);
    if(!Number.isSafeInteger(cutoff))throw Error("Missing capture cutoff");
    const tf=period(resolution), minutes=tf.minutes;
    let rows=buckets.get(minutes);
    if(!rows||tf.weekly||tf.months){
      const unit=[...buckets.keys()].filter(u=>u<minutes&&Number.isInteger(minutes/u)).sort((a,b)=>b-a)[0];
      if(!unit)throw Error("No captured resolution · "+target+" "+resolution);
      const raw=buckets.get(unit),start=raw[0].time,end=raw.at(-1).time+unit*60;
      rows=aggregate(raw,tf).filter(b=>b.time>=start&&closeTime(b.time,tf)<=end*1000);
    }
    const bars=rows.filter(b=>closeTime(b.time,tf)<=cutoff*1000);
    if(!bars.length)throw Error("No completed candles · "+target+" "+resolution);
    return {bars:structuredClone(bars),market:{...market,interval:minutes}};
  }
  return {read,hashes};
}
export function requests(text){
  const found=[];
  const src=text.replace(/\/\/[^\n]*/g,"");
  for(const m of src.matchAll(/\b(?:request\.)?security(_lower_tf)?\s*\(/g)){
    let depth=1,quote="",part="",args=[];
    for(let i=m.index+m[0].length;i<src.length;i++){
      const c=src[i];
      if(quote){
        if(c==="\\"){part+=c+src[++i];continue;}
        if(c===quote)quote="";
      }else if(c==="'"||c==='"')quote=c;
      else if(c==="("||c==="[")depth++;
      else if(c===")"||c==="]"){if(!--depth){args.push(part.trim());break;}}
      else if(c===","&&depth===1){args.push(part.trim());part="";continue;}
      part+=c;
    }
    const field=(name,index,otherwise)=>args.find(s=>new RegExp("^"+name+"\\s*=").test(s))?.split(/=(.*)/s)[1]?.trim()??
      (index>=0&&!/^\w+\s*=(?!=)/.test(args[index])?args[index]:undefined)??otherwise;
    found.push({kind:m[1]?"lower":"security",symbol:field("symbol",0,"dynamic"),timeframe:field("timeframe",1,"chart"),
      expression:field("expression",2,"dynamic"),session:"instrument",lookback:field("calc_bars_count",m[1]?6:7,"available history"),
      gaps:m[1]?"intrabars":field("gaps",3,"barmerge.gaps_off"),
      lookahead:m[1]?"closed":field("lookahead",4,"barmerge.lookahead_off")});
  }
  return found;
}
export function matchReports(before,after){
  if(Object.keys(before).length!==Object.keys(after).length)throw Error("Inventory size changed");
  const result=[];
  for(const id of Object.keys(before).sort()){
    const row=after[id],old=before[id];
    if(!Object.hasOwn(after,id)||!old.sourceHash||old.sourceHash!==row.sourceHash||old.libraryHash!==row.libraryHash)
      throw Error("Source or dependency changed · "+id);
    const market=/^Additional market data required for (.+) at (\S+)$/.exec(old.reason??"");
    result.push({id,sourceHash:row.sourceHash,libraryHash:row.libraryHash,status:classify(row),original:classify(old),
      ...(market?{symbol:market[1],resolution:market[2]}:{}),...(row.bar?{bar:row.bar}:{}),...(row.reason?{reason:row.reason}:{})});
  }
  return result;
}
