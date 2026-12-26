import assert from "node:assert/strict";
import test from "node:test";
import {dailyStats,dayCache,dayHistory,scheduleDaySamples} from "../src/market-day.js";

test("Coinbase daily open, estimate and live quote share a cached venue request",async()=>{
  const pair="BTC-USD",id=pair,venue="Coinbase",markets=new Map();
  let reads=0;
  const snapshot=dayCache(v=>dailyStats(v,async()=>{
    reads++;
    return {[pair]:{stats_24hour:{open:"100",last:"120",volume:"50"}}};
  }));
  const load=()=>snapshot(venue,[{pair,id}],markets);
  assert.deepEqual((await load())[pair],{open:100,last:120,volume:6000,estimated:true,time:undefined});
  markets.set(venue+"/"+pair,{price:122,time:Date.now()});
  assert.equal((await load())[pair].last,122);
  assert.equal(reads,1);
});

test("rolling rates use exchange units and native quote turnover",async()=>{
  const kucoin=await dailyStats("KuCoin",async()=>({data:{ticker:[{symbol:"ETH-USDT",last:"95",changeRate:"-0.05",volValue:"8000"}]}}));
  assert.deepEqual(kucoin.get("ETH-USDT"),{open:100,last:95,volume:8000,estimated:false});
});

test("session opens do not masquerade as rolling change, samples expire",async t=>{
  t.mock.timers.enable({apis:["Date"],now:1800000000000});
  const history=dayHistory(),market="Upbit/BTC-KRW";
  history.sample(new Map([[market,{price:105,time:Date.now()}]]));
  const load=dayCache(v=>dailyStats(v,async()=>[{market:"KRW-BTC",trade_price:108,prev_closing_price:90,acc_trade_price_24h:300}]),history);
  const row=async()=>(await load("Upbit",[{id:"KRW-BTC",pair:"BTC-KRW"}],new Map()))["BTC-KRW"];
  assert.equal((await row()).open,null);
  t.mock.timers.tick(86400000);
  assert.equal((await row()).open,105);
  t.mock.timers.tick(300000);
  assert.equal((await row()).open,null);
});

import {pineSpotHistory} from "../src/markets.js";
test("Pine spot candles respect exchange fields, ordering and history cutoff",async()=>{
  const load=async url=>{
    assert.match(url,/trade:1m:tBTCUSD/);
    return [[360000,102,103,104,101,1],[240000,101,102,104,99,3],[180000,100,101,102,98,2]];
  };
  const expected=[{time:180,open:100,close:102,high:104,low:98,volume:5}];
  assert.deepEqual(await pineSpotHistory("BITFINEX","BTC",3,360,load),expected);
  assert.deepEqual(await pineSpotHistory("COINEX","BTC",3,360,async url=>{
    assert.match(url,/market=BTCUSDT&period=3min/);
    return {code:0,data:[{created_at:180000,open:"100",high:"104",low:"98",close:"102",volume:"5"}]};
  }),expected);
  await assert.rejects(pineSpotHistory("COINEX","BTC",5,0,async()=>({code:1})),/unavailable/);
});

test("Bitget inverse daily prices use the same v3 symbol as the chart and reject empty ticker data",async()=>{
  const data=await dailyStats("Bitget-Inverse",async url=>{
    assert.equal(url,"https://api.bitget.com/api/v3/market/tickers?category=COIN-FUTURES");
    return {code:"00000",data:[{symbol:"BTCUSD_CM",category:"COIN-FUTURES",lastPrice:"120",openPrice24h:"100",volume24h:"53",turnover24h:"5301"}]};
  });
  assert.deepEqual(data.get("BTCUSD_CM"),{last:120,open:100,volume:5301,estimated:false});
  await assert.rejects(dailyStats("Bitget-Inverse",async()=>({code:"00000",data:[]})),/no tickers/);
});
test("Kraken and Upbit restore rolling 24h samples after a restart and discard stale buckets",async t=>{
  const {DatabaseSync}=await import("node:sqlite");
  const db=new DatabaseSync(":memory:");
  t.after(()=>db.close());
  t.mock.timers.enable({apis:["Date"],now:1800000000000});
  const history=dayHistory(db);
  const market="Kraken/BTC-USD",krw="Upbit/BTC-KRW";
  history.sample(new Map([[market,{price:100,time:Date.now()}],[krw,{price:150000,time:Date.now()}]]));
  t.mock.timers.tick(86400000);
  const restored=dayHistory(db);
  assert.equal(restored.open(market),100);
  assert.equal(restored.open(krw),150000);
  t.mock.timers.tick(300000);
  restored.sample(new Map());
  assert.equal(restored.open(market),undefined);
  assert.equal(db.prepare("SELECT count(*) n FROM day_samples").get().n,0);
});

test("H10 rolling observations cover 24 hours across a restart without substituting session opens",async t=>{
  const {DatabaseSync}=await import("node:sqlite");
  const db=new DatabaseSync(":memory:");
  t.after(()=>db.close());
  t.mock.timers.enable({apis:["Date"],now:1800000000000});
  let history=dayHistory(db);
  const products=[{id:"BTC",pair:"BTC-USD"}];
  const loader=async()=>new Map([["BTC",{last:105,open:null,sessionOpen:85}]]);
  for(let i=0;i<=288;i++){
    if(i===144)history=dayHistory(db);
    const current=new Map(["Upbit","Kraken"].map(v=>[v+"/BTC-USD",{price:i?105:100,time:Date.now()}]));
    history.sample(current);
    const read=dayCache(loader,history);
    for(const venue of ["Upbit","Kraken"]){
      const r=(await read(venue,products,current))["BTC-USD"];
      if(i<288)assert.equal(r.open,null);
      else{
        assert.equal(r.open,100);
        assert.equal((r.last-r.open)/r.open*100,5);
        assert.equal(r.sampleTime,Date.now()-86400000);
        assert.equal(r.sampleAvailable,r.sampleTime);
        assert.equal(r.sessionOpen,85);
      }
    }
    t.mock.timers.tick(300000);
  }
});

test("H10 unavailable, stale and future observations are not backdated into a rolling change",t=>{
  t.mock.timers.enable({apis:["Date"],now:1800000000000});
  const history=dayHistory();
  const key="Kraken/ETH-USD",at=Date.now();
  history.sample(new Map([[key,{price:100,time:at+1}]]));
  t.mock.timers.tick(150000);
  history.sample(new Map([[key,{price:105,time:at+5000}]]));
  t.mock.timers.tick(86400000-150000);
  assert.equal(history.open(key),undefined);
  t.mock.timers.tick(150000);
  assert.equal(history.open(key),105);
  t.mock.timers.tick(155000);
  assert.equal(history.open(key),undefined);
});

test("a restart retains the first quote snapshot and adds only a missing venue",async t=>{
  const {DatabaseSync}=await import("node:sqlite");
  const db=new DatabaseSync(":memory:");
  t.after(()=>db.close());
  const start=1800000000000,a="Kraken/BTC-USD",b="Upbit/BTC-KRW";
  t.mock.timers.enable({apis:["Date","setTimeout"],now:start});
  const markets=new Map([[a,{price:42,time:start}],[b,{price:77,time:start}]]);
  const health={};
  const run=(enabled=()=>true)=>scheduleDaySamples(dayHistory(db),markets,enabled,health);
  const rows=()=>db.prepare("SELECT prices FROM day_samples ORDER BY bucket").all().map(r=>new Map(JSON.parse(r.prices)));
  const first=run(venue=>venue==="Kraken");
  t.mock.timers.tick(15000);
  assert.deepEqual([...rows()[0].keys()],[a]);
  first();
  t.mock.timers.tick(200000);
  markets.set(a,{price:90,time:Date.now()});
  markets.set("Kraken/ETH-USD",{price:5,time:Date.now()});
  markets.set(b,{price:78,time:Date.now()+20000});
  const second=run();
  t.mock.timers.tick(15000);
  assert.deepEqual([...rows()[0].keys()],[a]);
  t.mock.timers.tick(15000);
  assert.deepEqual([...rows()[0]],[
    [a,{price:42,observed:start,available:start+15000}],
    [b,{price:78,observed:start+235000,available:start+245000}]
  ]);
  t.mock.timers.tick(70000);
  assert.equal(rows().length,2);
  assert.equal(rows()[1].get(a).available,start+315000);
  second();
  const reader=dayHistory(db);
  assert.equal(reader.observation(a,start+86400000+14999),undefined);
  assert.equal(reader.observation(a,start+86400000+15000).price,42);
  assert.equal(reader.observation(b,start+86400000+244999),undefined);
  assert.equal(reader.observation(b,start+86400000+245000).price,78);
  assert.deepEqual(health,{});
});

test("day recorder retries a failed save, skips stale and disabled quotes and does not backfill missed buckets",t=>{
  const start=1800000000000;
  t.mock.timers.enable({apis:["Date","setTimeout"],now:start+295000});
  const history=dayHistory(),health={},key="Upbit/ETH-KRW";
  const quotes=new Map([[key,{price:13,time:start-5000}],["Kraken/BTC-USD",{price:42,time:Date.now()}]]);
  const calls=[];
  const stop=scheduleDaySamples({sample(...args){
    calls.push(Date.now()-start);
    if(calls.length===1)throw Error("fixture disk busy");
    return history.sample(...args);
  }},quotes,venue=>venue==="Upbit",health);
  t.mock.timers.tick(4000);
  assert.match(health["24h samples"],/fixture disk busy/);
  t.mock.timers.tick(16000);
  assert.deepEqual(health,{});
  assert.deepEqual(calls,[299000,315000]);
  quotes.set(key,{price:15,time:start+1220000});
  t.mock.timers.tick(910000);
  stop();
  t.mock.timers.tick(600000);
  assert.deepEqual(calls,[299000,315000,1225000]);
  for(const lag of [299000,315000,620000,920000,1224999]){
    assert.equal(history.observation(key,start+86400000+lag),undefined);
    assert.equal(history.observation("Kraken/BTC-USD",start+86400000+lag),undefined);
  }
  assert.equal(history.observation(key,start+86400000+1225000).price,15);
});

test("a rolling day with repeating mid-slot restarts keeps one snapshot per venue and slot",async t=>{
  const {DatabaseSync}=await import("node:sqlite");
  const db=new DatabaseSync(":memory:");
  t.after(()=>db.close());
  const start=1800000000000;
  t.mock.timers.enable({apis:["Date","setTimeout"],now:start});
  const health={},markets=new Map(),a="Upbit/ETH-KRW",b="Kraken/ETH-USD";
  const run=()=>scheduleDaySamples(dayHistory(db),markets,()=>true,health);
  let stop=run();
  for(let slot=0;slot<=288;slot++){
    for(const key of [a,b])markets.set(key,{price:100+slot,time:Date.now()});
    if(slot%8===1){
      stop();
      t.mock.timers.tick(240000);
      stop=run();
    }
    t.mock.timers.tick(15000);
    if(slot%8===2){
      stop();
      markets.set(a,{price:40000,time:Date.now()});
      stop=run();
      t.mock.timers.tick(15000);
    }
    if(slot===288)break;
    t.mock.timers.tick(start+300000*(slot+1)-Date.now());
  }
  stop();
  const rows=db.prepare("SELECT bucket,prices FROM day_samples ORDER BY bucket").all();
  assert.equal(rows.length,289);
  rows.forEach(({bucket,prices},slot)=>{
    assert.equal(bucket,start/300000+slot);
    const entries=JSON.parse(prices);
    assert.deepEqual(entries.map(([key,q])=>[key,q.price,q.observed]),[a,b].map(key=>[key,100+slot,start+slot*300000]));
    assert.ok(entries.every(([,q])=>Math.floor(q.available/300000)===bucket));
  });
  assert.equal(dayHistory(db).open(a),100);
  assert.deepEqual(health,{});
});
