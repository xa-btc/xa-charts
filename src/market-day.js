import {json,krakenTickerKey} from "./markets.js";
import {bitgetPerpetuals} from "./bitget-perps.js";

const binance = new Map([
  ["Binance","data-api.binance.vision/api/v3"],["Binance.US","api.binance.us/api/v3"],
  ["Binance-Perp","fapi.binance.com/fapi/v1"],["Binance-Inverse","dapi.binance.com/dapi/v1"]
]);

// Use rolling exchange statistics only. A UTC session open is not a 24h reference.
export async function dailyStats(venue,read=json){
  const result=new Map();
  function add(id,last,open,base,quote,rate,low,high){
    last=Number(last);
    if(!(last>0&&Number.isFinite(last)))return;
    if(!(+open>0)&&rate!=null&&Number(rate)>-1)open=last/(1+Number(rate));
    const volume=quote!=null?Number(quote):base!=null?Number(base)*last:NaN;
    result.set(id,{last,open:+open>0?+open:null,volume:Number.isFinite(volume)?volume:null,estimated:quote==null,
      ...(+low>0 && +high>=+low && Number.isFinite(+high)?{low:+low,high:+high}:{})});
  }
  if(venue==="Coinbase"){
    const rows=await read("https://api.exchange.coinbase.com/products/stats");
    for(const [id,item] of Object.entries(rows)){
      const s=item.stats_24hour;
      if(s)add(id,s.last,s.open,s.volume,null,null,s.low,s.high);
    }
  }else if(binance.has(venue)){
    for(const s of await read("https://"+binance.get(venue)+"/ticker/24hr"))
      add(s.symbol,s.lastPrice,s.openPrice,venue==="Binance-Inverse"?s.baseVolume:s.volume,s.quoteVolume,null,s.lowPrice,s.highPrice);
  }else if(venue==="KuCoin"){
    for(const s of (await read("https://api.kucoin.com/api/v1/market/allTickers")).data.ticker)
      add(s.symbol,s.last,null,s.vol,s.volValue,s.changeRate,s.low,s.high);
  }else if(venue==="Bitget"){
    for(const s of (await read("https://api.bitget.com/api/v2/spot/market/tickers")).data)
      add(s.symbol,s.lastPr,s.open24h,s.baseVolume,s.quoteVolume,s.change24h,s.low24h,s.high24h);
  }else if(bitgetPerpetuals.has(venue)){
    const category=bitgetPerpetuals.get(venue);
    const response=await read("https://api.bitget.com/api/v3/market/tickers?category="+category);
    if(response?.code!=="00000"||!Array.isArray(response.data)||!response.data.length)
      throw Error("Bitget "+category+" returned no tickers");
    for(const s of response.data)
      if(s.category===category)add(s.symbol,s.lastPrice,s.openPrice24h,s.volume24h,s.turnover24h,s.price24hPcnt,s.low24h??s.lowPrice24h,s.high24h??s.highPrice24h);
  }else if(venue.startsWith("Bybit")){
    const category=venue==="Bybit"?"spot":venue==="Bybit-Perp"?"linear":"inverse";
    for(const s of (await read("https://api.bybit.com/v5/market/tickers?category="+category)).result.list)
      add(s.symbol,s.lastPrice,s.prevPrice24h,null,category==="inverse"?s.volume24h:s.turnover24h,s.price24hPcnt,s.low24h??s.lowPrice24h,s.high24h??s.highPrice24h);
  }else if(venue==="OKX"||venue==="OKX-SWAP"){
    for(const s of (await read("https://www.okx.com/api/v5/market/tickers?instType="+(venue==="OKX"?"SPOT":"SWAP"))).data)
      add(s.instId,s.last,s.open24h,s.volCcy24h,venue==="OKX"?s.volCcy24h:null,null,s.low24h,s.high24h);
  }else if(venue==="Gate.io"||venue==="Gate.io-Perp"){
    const spot=venue==="Gate.io";
    for(const s of await read("https://api.gateio.ws/api/v4/"+(spot?"spot":"futures/usdt")+"/tickers"))
      add(s.currency_pair||s.contract,s.last,null,s.base_volume,s.quote_volume??s.volume_24h_quote,+s.change_percentage/100,s.low_24h,s.high_24h);
  }else if(venue==="Bitstamp"){
    for(const s of await read("https://www.bitstamp.net/api/v2/ticker/"))
      add(s.market.toLowerCase().replace("/",""),s.last,s.open_24,s.volume,undefined,+s.percent_change_24/100,s.low,s.high);
  }else if(venue==="Upbit"){
    for(const s of await read("https://api.upbit.com/v1/ticker/all?quote_currencies=KRW")){
      add(s.market,s.trade_price,null,null,s.acc_trade_price_24h);
      if(result.has(s.market)&&+s.prev_closing_price>0)result.get(s.market).sessionOpen=+s.prev_closing_price;
    }
    // The KRW market can change increments. Ask the venue in batches, never infer a tick from displayed digits.
    const ids=[...result.keys()].filter(id=>/^KRW-[A-Z0-9.]+$/.test(id));
    for(let i=0;i<ids.length;i+=100){
      try{
        const updates=await read("https://api.upbit.com/v1/orderbook/instruments?markets="+ids.slice(i,i+100).join(","));
        for(const p of updates)if(result.has(p.market)&&Number.isFinite(+p.tick_size)&&+p.tick_size>0)
          result.get(p.market).tick=+p.tick_size;
      }catch{break}
    }
  }else if(venue==="Kraken"){
    for(const [id,s] of Object.entries((await read("https://api.kraken.com/0/public/Ticker")).result)){
      add(id,s.c[0],null,null,s.v[1]*s.p[1],null,s.l?.[1],s.h?.[1]);
      if(result.has(id)&&+s.o>0)result.get(id).sessionOpen=+s.o;
    }
  }else if(venue.startsWith("Deribit")){
    for(const coin of venue==="Deribit-USDC"?["USDC"]:["BTC","ETH"]){
      const rows=await read("https://www.deribit.com/api/v2/public/get_book_summary_by_currency?kind=future&currency="+coin);
      for(const s of rows.result)add(s.instrument_name,s.last,null,s.volume,s.volume_usd,s.price_change/100,s.low,s.high);
    }
  }
  return result;
}

const dayVenues=["Kraken","Upbit"], span=300000;
// Kraken and Upbit bulk tickers report session opens. Retain a bounded
// five-minute sample ring for these markets without extra exchange requests.
export function dayHistory(db) {
  const buckets=new Map(), day=86400000;
  const bucket=time=>Math.floor(time/span);
  db?.exec("CREATE TABLE IF NOT EXISTS day_samples(bucket INTEGER PRIMARY KEY, prices TEXT NOT NULL)");
  const write=db?.prepare("INSERT OR REPLACE INTO day_samples VALUES(?,?)");
  const trim=db?.prepare("DELETE FROM day_samples WHERE bucket < ? OR bucket > ?");
  const lookup=db?.prepare("SELECT prices FROM day_samples WHERE bucket=?");
  function load(slot){
    if(!buckets.has(slot)){
      if(!db)return;
      if(buckets.size>=4)buckets.delete(buckets.keys().next().value);
      buckets.set(slot,new Map(JSON.parse(lookup.get(slot)?.prices||"[]")));
    }
    return buckets.get(slot);
  }
  function sample(markets,enabled=()=>true){
    const available=Date.now(),slot=bucket(available);
    // Keep each venue's first timestamped snapshot intact across restarts.
    // A later startup or retry can contribute the other venue in this slot.
    const values=new Map(load(slot)), wanted=new Set(dayVenues.filter(venue=>enabled(venue)));
    for(const [key,row] of values){
      if(Number.isSafeInteger(row?.available))wanted.delete(key.split("/",1)[0]);
    }
    const found=new Set();
    if(wanted.size)for(const [key,q] of markets){
      const venue=key.startsWith("Kraken/")?"Kraken":key.startsWith("Upbit/")?"Upbit":null;
      if(!venue||!wanted.has(venue))continue;
      if(!Number.isSafeInteger(q.time)||q.time>available||available-q.time>=span||
         !Number.isFinite(q.price)||q.price<=0)continue;
      values.set(key,{price:q.price,observed:q.time,available});
      found.add(venue);
    }
    const oldest=slot-289;
    const prior=load(oldest);
    const keepPrior=prior&&[...prior.values()].some(v=>v?.observed>available-day-span);
    const lower=keepPrior?oldest:oldest+1;
    if(db){
      trim.run(lower,slot);
      if(found.size)write.run(slot,JSON.stringify([...values]));
    }
    if(found.size)buckets.set(slot,values);
    for(const k of buckets.keys())if(k<lower||k>slot)buckets.delete(k);
    return found.size===wanted.size;
  }
  function observation(key,now=Date.now()){
    const target=now-day, slot=bucket(target);
    for(const index of [slot,slot-1]){
      const row=load(index)?.get(key);
      // Older databases stored only the price. Keep that reader for inspection
      // but never infer an exact observation time or a return from those rows.
      if(row && row.available<=target && row.observed<=row.available &&
         row.observed>target-span && Number.isFinite(row.price) && row.price>0)return row;
    }
  }
  return {sample,observation,open:key=>observation(key)?.price,
    legacy(key){const prior=load(bucket(Date.now()-day))?.get(key);return Number.isFinite(prior)?prior:undefined;}};
}
// Allow feeds to populate, retry only for missing enabled venues and realign
// to wall time after stalls. Never synthesize samples for past buckets.
export function scheduleDaySamples(history,markets,enabled,health) {
  const grace=15000;
  let timer;
  function schedule(complete,initial=false){
    const remaining=span-Date.now()%span;
    const delay=complete||(!initial&&remaining<=1000) ? remaining+grace : Math.min(grace,Math.max(250,remaining-1000));
    timer=setTimeout(tick,delay);
    timer.unref();
  }
  function tick(){
    let complete=false;
    try {
      complete=history.sample(markets,enabled);
      delete health["24h samples"];
    } catch(error) {
      health["24h samples"]="Save failed · "+error.message;
    }
    schedule(complete);
  }
  schedule(false,true);
  return ()=>clearTimeout(timer);
}
export function dayCache(load=dailyStats,history){
  const cache=new Map();
  return async function snapshot(venue,products,markets){
    let entry=cache.get(venue);
    if(!entry||entry.until<Date.now()){
      entry={until:Date.now()+60000,rows:load(venue).catch(()=>new Map())};
      cache.set(venue,entry);
    }
    const rows=await entry.rows,output=Object.create(null);
    for(const {id,pair} of products){
      const stats=rows.get(venue==="Kraken"?krakenTickerKey(id):id);
      const q=markets.get(venue+"/"+pair);
      if(!stats&&!q)continue;
      const now=Date.now();
      const sample=!stats?.open&&history?.observation(venue+"/"+pair,now);
      const useQuote=q&&q.time<=now&&now-q.time<60000;
      if(!useQuote&&!stats)continue;
      output[pair]={...stats,...(sample?{open:sample.price,sampled:true,sampleTime:sample.observed,sampleAvailable:sample.available}:{}),
        last:useQuote?q.price:stats.last,time:useQuote?q.time:undefined};
    }
    return output;
  };
}
