import {median,spotVenues} from "./usd-markets.js";

const minute=60000, day=86400000;
const supported=new Set(["USD","USDT","USDC","KRW"]);
const valid=price=>Number.isFinite(price)&&price>0;
const maxAge=90000;

// Each row describes a direct USD leg observed locally. Keep first reception
// within a minute immutable so a later quote cannot revise a saved cutoff.
export function rateHistory(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS rate_samples (
    unit TEXT NOT NULL, provider TEXT NOT NULL, pair TEXT NOT NULL,
    bucket INTEGER NOT NULL, observed INTEGER NOT NULL, available INTEGER NOT NULL,
    rate REAL NOT NULL, PRIMARY KEY(unit,provider,bucket)
  ) WITHOUT ROWID;
  CREATE INDEX IF NOT EXISTS rate_at_time ON rate_samples(unit,available);
  CREATE INDEX IF NOT EXISTS rate_retention ON rate_samples(bucket);`);
  const save=db.prepare("INSERT OR IGNORE INTO rate_samples VALUES (?,?,?,?,?,?,?)");
  const trim=db.prepare("DELETE FROM rate_samples WHERE bucket<?");
  const near=db.prepare("SELECT * FROM rate_samples WHERE unit=? AND available BETWEEN ? AND ? AND provider!='FX' ORDER BY available DESC");
  const reference=db.prepare("SELECT * FROM rate_samples WHERE unit='KRW' AND provider='FX' AND bucket BETWEEN ? AND ? AND available<=? ORDER BY bucket DESC LIMIT 1");
  const latest=new Map();
  let nextTrim=0;
  function record(unit,provider,pair,observed,available,rate) {
    if(!valid(rate)||!Number.isSafeInteger(observed)||!Number.isSafeInteger(available)||observed>available||observed<=0)return;
    const bucket=Math.floor(available/minute), key=provider+"/"+unit;
    if(latest.get(key)===bucket)return;
    save.run(unit,provider,pair,bucket,observed,available,rate);
    latest.set(key,bucket);
    if(available>=nextTrim){
      trim.run(bucket-31*1440);
      nextTrim=available+3600000;
    }
  }
  function observe(venue,pair,time,price,now=Date.now()){
    if(!spotVenues.has(venue)||!valid(price)||now-time>15000)return;
    const [base,quote,extra]=pair.split("-");
    if(extra!==undefined || base===quote)return;
    if(quote==="USD" && supported.has(base))record(base,venue,pair,time,now,price);
    else if(base==="USD" && supported.has(quote))record(quote,venue,pair,time,now,1/price);
  }
  function fx(value,now=Date.now()){
    const time=Date.parse(value?.date);
    if(value?.base==="USD" && valid(value.rates?.KRW) && now-time<=5*day)
      record("KRW","FX","USD-KRW",time,now,1/value.rates.KRW);
  }
  function at(unit,cutoff,allowed=()=>true) {
    if(!Number.isSafeInteger(cutoff)||cutoff<=0||!supported.has(unit))return null;
    if(unit==="USD")return {rate:1,kind:"native",legs:[]};
    const byVenue=new Map();
    for(const row of near.all(unit,cutoff-maxAge,cutoff)){
      if(byVenue.has(row.provider)||!allowed(row.provider)||row.observed>cutoff||cutoff-row.observed>maxAge)continue;
      byVenue.set(row.provider,row);
    }
    const legs=[...byVenue.values()];
    if(legs.length)return {rate:median(legs.map(x=>x.rate)),kind:"spot median",legs};
    if(unit!=="KRW"||!allowed("FX"))return null;
    const row=reference.get(Math.floor((cutoff-5*day)/minute),Math.floor(cutoff/minute),cutoff);
    if(!row||row.observed>cutoff||cutoff-row.observed>5*day)return null;
    return {rate:row.rate,kind:"daily reference",legs:[row]};
  }
  function convert(bars,pair,interval,allowed,now=Date.now()) {
    const [base,unit,extra]=pair.split("-");
    if(!base||!supported.has(unit)||extra!==undefined||base===unit||base==="USD"||!Number.isFinite(interval)||interval<=0)
      throw Error("A non-circular USD conversion path is required");
    const converted=[];
    const providers=new Set();
    let missing=0, references=0;
    for(const b of bars){
      const close=b.closeTime??(b.time+interval*60)*1000;
      const cutoff=Math.min(close-1,now);
      const result=b.time*1000>now?null:at(unit,cutoff,allowed);
      if(!result){missing++;continue;}
      const {rate,kind,legs}=result;
      if(kind==="daily reference")references++;
      for(const leg of legs)providers.add(leg.provider+" "+leg.pair);
      const values={};
      for(const k of ["open","high","low","close"])values[k]=b[k]*rate;
      if(!Object.values(values).every(Number.isFinite)){missing++;continue;}
      converted.push({...b,...values,conversion:{unit,rate,cutoff,kind,legs:legs.map(
        ({provider,pair,observed,available,rate})=>({provider,pair,observed,available,rate}))}});
    }
    return {bars:converted,coverage:{unit,total:bars.length,missing,references,providers:[...providers],estimated:unit!=="USD"}};
  }
  return {observe,fx,at,convert};
}
