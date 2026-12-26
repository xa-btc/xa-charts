import {sourceRequest} from "../source-controls.js";
import {networkAssets,networkSpec,dailySeries,networkDay} from "./network-metrics.mjs";

const maxBytes=3*1024*1024;
class ProviderError extends Error {}
async function readJSON(res) {
  if (!res.ok) {
    await res.body?.cancel();
    throw new ProviderError("Coin Metrics HTTP "+res.status+([401,403].includes(res.status)?" · check access in Data sources":""));
  }
  if (+res.headers.get("content-length")>maxBytes) {
    await res.body.cancel();
    throw new ProviderError("Coin Metrics response too large");
  }
  const chunks=[];
  let size=0;
  for await(const chunk of res.body){
    if((size+=chunk.byteLength)>maxBytes)throw new ProviderError("Coin Metrics response too large");
    chunks.push(chunk);
  }
  const page=JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (!Array.isArray(page?.data) || page.next_page_token)throw new ProviderError("Coin Metrics response incomplete");
  return page.data;
}
export function networkSource({clock=Date.now,request=sourceRequest,apiKey=process.env.XIEW_COINMETRICS_API_KEY}={}) {
  const catalog=new Map(), history=new Map();
  const tier=apiKey?"Configured":"Community";
  const host=apiKey?"api.coinmetrics.io":"community-api.coinmetrics.io";
  let pending=0,backoff=0;
  async function fetchRows(path,params) {
    if(clock()<backoff)throw Error("Coin Metrics temporarily unavailable. Retry later.");
    if(pending>=4)throw Error("Coin Metrics busy. Retry shortly.");
    const query=new URLSearchParams(params);
    if(apiKey)query.set("api_key",apiKey);
    pending++;
    try{
      const res=await request("https://"+host+"/v4/"+path+"?"+query,
        {signal:AbortSignal.timeout(15000),redirect:"error"});
      if([401,403,429,451].includes(res.status)){
        const retry=res.headers.get("retry-after");
        const wait=retry && /^\d+$/.test(retry)? +retry*1000 : (Date.parse(retry)-clock() || 0);
        backoff=Math.max(backoff,clock()+Math.max(60000,Number.isFinite(wait)?wait:0));
      }
      return await readJSON(res);
    }catch(error){
      if(error.name==="AbortError") throw Error("Coin Metrics request cancelled");
      if(error.name==="TimeoutError") throw Error("Coin Metrics timed out");
      if(error instanceof ProviderError)throw error;
      throw Error("Coin Metrics request failed");
    }finally{pending--;}
  }
  function cached(store,id,ttl,limit,fn) {
    const hit=store.get(id);
    if(hit && hit.until>clock())return hit.promise;
    for(const [key,row] of store)if(row.until<=clock())store.delete(key);
    if(store.size>=limit)store.delete(store.keys().next().value);
    const promise=fn();
    store.set(id,{promise,until:clock()+ttl});
    promise.catch(()=>{if(store.get(id)?.promise===promise)store.delete(id);});
    return promise;
  }
  function available(asset) {
    return cached(catalog,asset,900000,32,async()=>{
      const data=await fetchRows("catalog-v2/asset-metrics",{assets:asset,page_size:1});
      if(data.length!==1 || data[0].asset!==asset || !Array.isArray(data[0].metrics))
        throw Error("No matching Coin Metrics asset catalog");
      const names=data[0].metrics.filter(m=>typeof m?.metric==="string" && /^[a-zA-Z0-9_.]{1,100}$/.test(m.metric) &&
        Array.isArray(m.frequencies)&&m.frequencies.some(f=>f?.frequency==="1d")).map(m=>m.metric);
      if(!names.length)throw Error("No daily Coin Metrics fields available");
      return {asset,tier,names};
    });
  }
  return async query=>{
    const asset=query.get("asset"),kind=query.get("kind"),threshold=query.get("threshold")??"";
    if(!networkAssets.includes(asset))throw Error("Unknown network asset");
    if(!kind && !threshold)return available(asset);
    const spec=networkSpec(kind,asset,threshold);
    if(spec.local)throw Error("This network study requires a local file");
    const now=Math.floor(clock()/1000),end=now-now%networkDay;
    const toDate=t=>new Date(t*1000).toISOString().slice(0,10);
    const info=await available(asset);
    const missing=spec.fields.filter(f=>!info.names.includes(f));
    if(missing.length)throw Error(tier+" access lacks "+missing.join(", ")+" for "+asset.toUpperCase());
    // One bounded page, shared between charts, including the 500-day SMA warm-up.
    const cacheKey=[asset,end,...spec.fields].join("/");
    const raw=await cached(history,cacheKey,900000,64,async()=>{
      const rows=await fetchRows("timeseries/asset-metrics",{assets:asset,metrics:spec.fields.join(","),
        frequency:"1d",start_time:toDate(end-2000*networkDay),end_time:toDate(end-networkDay),page_size:2000});
      if(rows.length>2000)throw Error("Unexpected Coin Metrics history length");
      return rows;
    });
    try{
      const result=dailySeries(spec,raw,now);
      if(result.unfinished || result.values[0].time<end-2000*networkDay)
        throw Error("Coin Metrics day outside requested history");
      return {...result,tier,kind,asset,threshold,fields:spec.fields,unit:spec.unit};
    }catch(error){history.delete(cacheKey);throw error;}
  };
}
