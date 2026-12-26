import {requireThat as check} from "./workspace/core.mjs";
const intervals=new Map([[1,"ONE_MINUTE"],[5,"FIVE_MINUTE"],[15,"FIFTEEN_MINUTE"],[60,"ONE_HOUR"],[1440,"ONE_DAY"]]);
const name="Coinbase Advanced";
export async function advancedCandles(read,product,interval,before){
  const seconds=interval*60,end=before?before-1:Math.floor(Date.now()/1000);
  const start=Math.max(0,(Math.floor(end/seconds)-299)*seconds);
  const granularity=intervals.get(interval);
  check(granularity&&product.id===product.pair,"Unsupported secondary product");
  const query=new URLSearchParams({start,end,limit:300,granularity});
  const data=await read("https://api.coinbase.com/api/v3/brokerage/market/products/"+encodeURIComponent(product.id)+"/candles?"+query);
  check(Array.isArray(data?.candles)&&data.candles.length<=300&&(!data.product_id||data.product_id===product.id),"Wrong secondary instrument");
  const times=new Set();
  const rows=data.candles.map(b=>{
    const time=+b.start,open=+b.open,high=+b.high,low=+b.low,close=+b.close,volume=+b.volume;
    check(Number.isSafeInteger(time)&&time>=start&&time<=end&&time%seconds===0&&!times.has(time)&&
      [open,high,low,close].every(x=>Number.isFinite(x)&&x>0)&&Number.isFinite(volume)&&volume>=0&&b.volume!=null&&
      low<=Math.min(open,close)&&high>=Math.max(open,close),"Invalid secondary candle");
    times.add(time);
    return {time,open,high,low,close,volume};
  }).sort((a,b)=>a.time-b.time);
  return {venue:"Coinbase",id:product.id,kind:"spot",interval,units:"base",rows};
}
const overlap=(baseline,incoming,span,now)=>{
  const prior=new Map(baseline.filter(b=>b.time+span<=now&&!b.partial).map(b=>[b.time,b]));
  let matches=0;
  for(const bar of incoming){
    const existing=prior.get(bar.time);
    if(!existing||bar.time+span>now||bar.partial)continue;
    for(const k of ["open","high","low","close","volume"])
      if(!(Math.abs(existing[k]-bar[k])<=1e-9*Math.max(1,Math.abs(existing[k]))))return false;
    matches++;
  }
  return matches>=2;
};
export function historyBackup(db,read,allowed,{fetch=advancedCandles,clock=Date.now}={}){
  db.exec("CREATE TABLE IF NOT EXISTS history_permissions(venue TEXT PRIMARY KEY,permitted INTEGER,revision INTEGER)");
  const saved=db.prepare("SELECT * FROM history_permissions WHERE venue='Coinbase'").get();
  let enabled=!!saved?.permitted,revision=saved?.revision??0;
  const pages=new Map();
  function clear(){pages.clear();}
  function set(value,expected){
    check(typeof value==="boolean"&&expected===revision,"Reload history permission");
    db.prepare("INSERT OR REPLACE INTO history_permissions VALUES('Coinbase',?,?)").run(+value,revision+1);
    enabled=value;revision++;clear();
  }
  function status(){
    return {name,enabled,revision,active:[...pages.values()].filter(v=>v.since).slice(-10).map(v=>({pair:v.pair,interval:v.interval,since:v.since}))};
  }
  async function load(product,interval,before,primary){
    if(!enabled||!allowed()||!intervals.has(interval)||product.reference||product.id!==product.pair)return primary();
    const key=[product.id,interval,before].join("/");
    const current=revision,stamp=clock(),span=interval*60;
    const last=pages.get(key);
    function remember(rows,since){
      if(revision!==current||!allowed())return;
      pages.delete(key);
      pages.set(key,{rows:rows.slice(-16),stamp,since,pair:product.pair,interval});
      if(pages.size>128)pages.delete(pages.keys().next().value);
    }
    let rows;
    try{rows=await primary();}
    catch(error){
      // Never retry restrictions, source policy, malformed data or quota errors elsewhere.
      const transient=/HTTP 5\d\d\b|fetch failed|timeout|timed out|ECONNRESET|ENOTFOUND|EAI_AGAIN/i.test(error.message);
      if(!transient||/HTTP 4\d\d\b|rate limit|disabled|abort/i.test(error.message)||!last||
        stamp-last.stamp>Math.max(900000,2*span*1000)||current!==revision||!allowed()||pages.get(key)!==last)throw error;
      const backup=await fetch(read,product,interval,before);
      check(enabled&&current===revision&&allowed()&&pages.get(key)===last,"History permission changed");
      const now=clock()/1000;
      check(backup.venue==="Coinbase"&&backup.id===product.id&&backup.kind==="spot"&&backup.interval===interval&&
        backup.units==="base"&&overlap(last.rows,backup.rows,span,now)&&
        backup.rows.at(-1)?.time>=last.rows.at(-1)?.time&&
        (before||backup.rows.at(-1).time+span*2>=now),"No verified equivalent history");
      const since=last.since??stamp;
      remember(backup.rows,since);
      return backup.rows.map(b=>({...b,historyProvider:name,historySince:since}));
    }
    if(!enabled||current!==revision||!allowed())return rows;
    if(last?.since)check(overlap(last.rows,rows,span,clock()/1000),"Primary history no longer agrees with the recorded overlap");
    if(rows.length)remember(rows,null);
    return rows;
  }
  return {load,status,set,clear};
}
