import {requireThat as check,positive} from "./core.mjs";
import {instrument} from "./capabilities.mjs";

const hour=3600000;
const num=x=>typeof x==="number"&&Number.isFinite(x)?x:
  typeof x==="string"&&/^-?\d+(?:\.\d+)?(?:[Ee][-+]?\d+)?$/.test(x)&&Number.isFinite(+x)?+x:null;
const validTime=x=>Number.isSafeInteger(x)&&x>0;
const fresh=(stamp,at)=>validTime(stamp)&&stamp<=at&&at-stamp<=60000;
const interval=(a,b)=>{
  if(!validTime(a)||!validTime(b))return null;
  const hours=Math.round((b-a)/hour);
  return hours>=1&&hours<=24&&Math.abs(b-a-hours*hour)<60000?hours:null;
};
export function contractView(row,cutoff,fx){
  const {spec,mark,markTime,oi,oiTime,hours,rate}=row;
  const ready=spec?.kind==="inverse"||spec?.kind==="linear";
  const fixed=ready&&positive(spec.multiplier)&&!!spec.settlement;
  const matched=fresh(markTime,cutoff)&&fresh(oiTime,cutoff)&&Math.abs(markTime-oiTime)<=30000;
  const quote=fixed&&matched&&positive(mark)&&Number.isFinite(oi)&&oi>=0?
    oi*spec.multiplier*(spec.kind==="inverse"?1:mark):null;
  const usdRate=spec?.quote==="USD"?1:fx?.(spec?.quote,cutoff)?.rate;
  return {...row,quoteNotional:quote,usd:quote!=null&&positive(usdRate)?quote*usdRate:null,
    dailyRate:fixed&&Number.isFinite(rate)&&positive(hours)&&validTime(row.fundingTime)?rate*24/hours:null};
}
// Separate settlement history from the provider's current indicative value.
// Missing endpoints never turn an absent field into a zero.
export function normalizeContract(venue,product,now,{interest,index,settled},fx){
  const spec=instrument(venue,product);
  check(["Binance-Perp","Binance-Inverse"].includes(venue)&&spec.quote,"Choose a perpetual contract");
  const match=value=>value?.symbol===product.id;
  const raw=Array.isArray(index)?index.find(match):match(index)?index:null;
  const paid=(Array.isArray(settled)?settled:[]).filter(r=>match(r)&&validTime(+r.fundingTime)&&r.fundingTime<=now&&num(r.fundingRate)!=null);
  const history=[...new Map(paid.map(item=>[+item.fundingTime,item])).values()].sort((a,b)=>a.fundingTime-b.fundingTime);
  const units=spec.kind==="inverse"?"contracts":spec.pair.split("-")[0];
  const payments=history.map((p,i)=>{
    const fundingTime=+p.fundingTime,mark=num(p.markPrice);
    return contractView({spec,units,kind:"paid",observed:fundingTime,available:now,
      fundingTime,rate:num(p.fundingRate),hours:interval(+history[i-1]?.fundingTime,fundingTime),
      mark:positive(mark)?mark:null,markTime:positive(mark)?fundingTime:null,oi:null,oiTime:null},fundingTime,fx);
  });
  const oi=match(interest)?num(interest.openInterest):null,mark=num(raw?.markPrice);
  const oiTime=match(interest)?num(interest.time):null,markTime=num(raw?.time);
  const next=num(raw?.nextFundingTime);
  const current=contractView({spec,units,kind:"indicative",observed:now,available:now,
    rate:fresh(markTime,now)&&next>now?num(raw?.lastFundingRate):null,
    fundingTime:next>now?next:null,hours:interval(payments.at(-1)?.fundingTime,next),
    mark:positive(mark)?mark:null,markTime,oi:oi>=0?oi:null,oiTime,
    index:fresh(markTime,now)&&positive(num(raw?.indexPrice))?num(raw.indexPrice):null},now,fx);
  const issues=[];
  if(!payments.length)issues.push("No paid funding history");
  if(!fresh(oiTime,now)||current.oi==null)issues.push("Open interest unavailable or stale");
  if(!fresh(markTime,now)||current.mark==null)issues.push("Mark unavailable or stale");
  if(!current.hours)issues.push("Funding interval unknown");
  if(current.usd==null)issues.push("USD value unavailable · verify multiplier, timestamps and FX coverage");
  return {current,payments,issues};
}

const period=300000;
const ratios={
  global:"globalLongShortAccountRatio",traders:"topLongShortAccountRatio",exposure:"topLongShortPositionRatio"
};
export const supportedSeries=(venue,kind)=>["Binance-Perp","Binance-Inverse"].includes(venue)&&
  (kind==="basis"||venue==="Binance-Perp"&&Object.hasOwn(ratios,kind));
function requests(venue,product,kind){
  const symbol=product.id;
  check(supportedSeries(venue,kind)&&typeof symbol==="string"&&/^[A-Z0-9_]+$/.test(symbol),"Unsupported contract study");
  const inverse=venue==="Binance-Inverse";
  const pair=inverse?symbol.replace(/_PERP$/,""):symbol;
  check(pair===product.pair.replace("-","")&&(!inverse||symbol.endsWith("_PERP")),"Mismatched contract pair");
  if(kind!=="basis")return ["https://fapi.binance.com/futures/data/"+ratios[kind]+"?symbol="+symbol+"&period=5m&limit=100"];
  const root=inverse?"https://dapi.binance.com/dapi/v1/":"https://fapi.binance.com/fapi/v1/";
  return [root+"klines?symbol="+symbol+"&interval=5m&limit=100",
    root+"indexPriceKlines?pair="+pair+"&interval=5m&limit=100"];
}
export function contractSeries(venue,product,kind,pages,now){
  const count=requests(venue,product,kind).length;
  check(validTime(now)&&Array.isArray(pages)&&pages.length===count,"Invalid contract response");
  const tables=pages.map(page=>{
    check(Array.isArray(page)&&page.length<=100,"Invalid contract history");
    const rows=new Map();
    for(const row of page){
      const basis=kind==="basis",stamp=num(basis?row?.[0]:row?.timestamp);
      check(validTime(stamp)&&stamp%period===0&&stamp<=now&&!rows.has(stamp),"Invalid 5-minute contract time");
      if(stamp+period>now)continue;
      if(basis){
        const close=num(row?.[4]);
        check(Array.isArray(row)&&num(row[6])===stamp+period-1&&positive(close),"Invalid contract candle");
        rows.set(stamp,close);
      }else{
        const long=num(row.longAccount),short=num(row.shortAccount);
        check(row.symbol===product.id&&[long,short].every(v=>v!=null&&v>=0&&v<=1)&&
          Math.abs(long+short-1)<=0.00021,"Invalid long/short shares");
        const ratio=short>0?long/short:null;
        check(ratio==null||Number.isFinite(ratio),"Invalid long/short ratio");
        rows.set(stamp,{long,short,ratio});
      }
    }
    return rows;
  });
  const rows=[];
  for(const [observed,value] of tables[0]){
    let fields=value;
    if(kind==="basis"){
      const index=tables[1].get(observed);
      if(index==null)continue;
      const basis=value-index;
      check(Number.isFinite(basis/index*100),"Invalid basis");
      fields={futures:value,index,basis,absolute:Math.abs(basis),percent:basis/index*100};
    }
    rows.push({observed,available:now,kind,...fields});
  }
  check(rows.length,"No matching completed contract samples");
  return rows.sort((a,b)=>a.observed-b.observed);
}

export function contractHistory(db,read,fx,clock=Date.now){
  db.exec(`CREATE TABLE IF NOT EXISTS contract_history(
    market TEXT,kind TEXT,at INTEGER,available INTEGER,body TEXT,
    PRIMARY KEY(market,kind,at,available)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS contract_retention ON contract_history(available);`);
  const insert=db.prepare("INSERT OR IGNORE INTO contract_history VALUES(?,?,?,?,?)");
  const trim=db.prepare("DELETE FROM contract_history WHERE available<?");
  const last=db.prepare("SELECT body FROM contract_history WHERE market=? AND kind=? AND at=? ORDER BY available DESC LIMIT 1");
  const range=db.prepare("SELECT body,available FROM contract_history WHERE market=? AND kind=? AND at>=? AND at<=? AND available<=? ORDER BY at DESC,available DESC LIMIT 1500");
  const cache=new Map(),studyCache=new Map();
  function save(key,row){
    const at=row.kind==="paid"?row.observed:Math.floor(row.observed/60000)*60000;
    const {available,usd,dailyRate,quoteNotional,...raw}=row;
    const existing=last.get(key,row.kind,at);
    const serialized=JSON.stringify(raw);
    if(existing&&(row.kind==="indicative"||existing.body===serialized))return;
    if(existing&&row.kind==="paid"&&row.hours==null&&JSON.parse(existing.body).hours!=null)return;
    insert.run(key,row.kind,at,available,serialized);
  }
  function list(key,kind,from,cutoff){
    const history=new Map();
    for(const record of range.all(key,kind,from,cutoff,cutoff)){
      const row=JSON.parse(record.body);
      if(!history.has(row.observed)){
        const item={...row,available:record.available};
        history.set(row.observed,row.spec?contractView(item,row.observed,fx):item);
      }
    }
    return [...history.values()].slice(0,500);
  }
  async function sample(venue,product,permitted=()=>true){
    const now=clock();
    check(["Binance-Perp","Binance-Inverse"].includes(venue)&&product&&/^[A-Za-z0-9_]+$/.test(product.id)&&permitted(),"No permitted contract adapter");
    const key=venue+"/"+product.pair;
    const hit=cache.get(key);
    if(hit&&hit.until>now)return hit.task;
    for(const [k,h] of cache)if(h.until<=now)cache.delete(k);
    check(cache.size<20,"Too many contract requests");
    const endpoint=venue==="Binance-Perp"?"https://fapi.binance.com/fapi/v1/":"https://dapi.binance.com/dapi/v1/";
    const base=endpoint+"openInterest?symbol="+product.id;
    const task=Promise.allSettled([read(base),read(endpoint+"premiumIndex?symbol="+product.id),
      read(endpoint+"fundingRate?symbol="+product.id+"&limit=100")]).then(([interest,index,settled])=>{
      check(permitted()&&cache.get(key)?.task===task,"Source changed");
      const result=normalizeContract(venue,product,clock(),{interest:interest.value,index:index.value,settled:settled.value},fx);
      db.exec("SAVEPOINT funding_update");
      try{
        if(result.current.mark!=null||result.current.oi!=null||result.current.index!=null)save(key,result.current);
        for(const p of result.payments)save(key,p);
        trim.run(now-31*24*hour);
        db.exec("RELEASE funding_update");
      }catch(e){
        db.exec("ROLLBACK TO funding_update;RELEASE funding_update");
        throw e;
      }
      return {current:result.current,issues:result.issues};
    });
    cache.set(key,{task,until:now+30000});
    return task;
  }
  async function collect(venue,product,kind,permitted){
    check(product&&permitted(),"No permitted contract adapter");
    const pages=requests(venue,product,kind),market=venue+"/"+product.pair,key=market+"/"+kind;
    const now=clock();
    for(const [k,h] of studyCache)if(h.until<=now)studyCache.delete(k);
    if(studyCache.has(key))return studyCache.get(key).task;
    check(studyCache.size<20,"Too many contract study requests");
    const task=Promise.all(pages.map(url=>read(url))).then(data=>{
      check(permitted()&&studyCache.get(key)?.task===task,"Source changed");
      const at=clock(),rows=contractSeries(venue,product,kind,data,at);
      db.exec("SAVEPOINT contract_study");
      try{
        for(const row of rows)save(market,row);
        trim.run(at-31*24*hour);
        db.exec("RELEASE contract_study");
      }catch(error){
        db.exec("ROLLBACK TO contract_study; RELEASE contract_study");
        throw error;
      }
      return rows.length;
    });
    studyCache.set(key,{task,until:now+60000});
    return task;
  }
  function clear(venue){
    for(const store of [cache,studyCache])for(const k of store.keys())if(k.startsWith(venue+"/"))store.delete(k);
  }
  return {sample,list,collect,clear};
}
