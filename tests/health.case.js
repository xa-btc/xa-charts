import test from "node:test";
import {supportsRuntime,workerVersion} from "../src/pine-worker-runtime.js";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {librarySources,libraryPage} from "../src/public/library-filter.js";

test("the service and Pine worker reject unpatched Node 26 builds", () => {
  for (const version of ["invalid", "22.0.0", "26.0.0", "26.13.1", "26.14.9", "26.15.0", "26.15.1-rc.1"])
    assert.equal(supportsRuntime(version), false, version);
  for (const version of ["24.23.0", workerVersion, "26.15.2", "26.16.0", "27.0.0"])
    assert.equal(supportsRuntime(version), true, version);
});

test("indicator collections reflect installed folders and preserve special views",async()=>{
  assert.deepEqual(librarySources({folders:["XA"]},true),["All","★ Favorites","Built-ins","XA","Volume"]);
  const data={folders:["All","Personal","TradingView","Volume","XA"],nested:true};
  assert.deepEqual(librarySources(data),["All","★ Favorites","folder:All","Personal","TradingView","LonesomeTheBlue","folder:Volume","XA"]);
  const params=async name=>new URL(await libraryPage(url=>url,name,{value:"ready"},"test",null),"http://localhost").searchParams;
  assert.equal((await params("folder:Volume")).get("folder"),"Volume");
  assert.equal((await params("Personal")).get("folder"),"Personal");
  assert.equal((await params("LonesomeTheBlue")).get("folder"),"TradingView");
  assert.equal((await params("All")).has("folder"),false);
});
import {sourceControls,sourceRequest} from "../src/source-controls.js";
import {sourceMeter} from "../src/source-metrics.js";

test("scanner connection counters isolate clock skew, late and expired trades and honor opt out",t=>{
  t.mock.timers.enable({apis:["Date"],now:1000000});
  const meter=sourceMeter(),a=meter.tradeGroup(1,100),b=meter.tradeGroup(2,99);
  const values=()=>meter.snapshot()?.tradeGroups;
  for(const age of [-1,15000,15001,60000,60001])a.record(Date.now()-age);
  for(const time of [0,NaN,null,Infinity])a.record(time);
  assert.deepEqual(values(),[
    {index:1,products:100,trades:5,late:3,expired:1,negativeClock:1,event:939999,received:1000000},
    {index:2,products:99}
  ]);
  assert.equal(meter.snapshot().updates,0);
  const before=values();
  a.recover(Date.now());
  a.recover(Date.now());
  assert.deepEqual(values()[0],{...before[0],recoveries:2,lastRecovery:Date.now()});
  assert.equal(values()[1].recoveries,undefined);
  a.record(Date.now());
  assert.equal(before[0].trades,5);
  meter.enable(false);
  a.recover(Date.now());
  a.record(Date.now());
  assert.equal(values(),undefined);
  meter.enable(true);
  assert.deepEqual(values(),[{index:1,products:100},{index:2,products:99}]);
  a.stop();a.stop();a.record(Date.now());b.record(Date.now());
  assert.equal(values().length,1);
  assert.equal(values()[0].trades,1);
  meter.clearQuotes();
  assert.deepEqual(values(),[{index:2,products:99}]);
  b.record(Date.now()-60001,Date.now()-2);
  assert.equal(values()[0].expired,0);
  assert.equal(values()[0].received,Date.now()-2);
  b.stop();
  assert.equal(values(),undefined);
});
import {chartTiming} from "../src/public/chart-timing.js";

const tick = () => new Promise(setImmediate);
const policy = {limit:3, probeMinutes:1, autoResume:true, metrics:true};

function fixture(t) {
  t.mock.timers.enable({apis:["setTimeout","Date"],now:100000});
  const db=new DatabaseSync(":memory:");
  t.after(()=>db.close());
  const runs=[], probes=[], changes=[];
  let code=503, wait;
  function launch() {
    const s=sourceControls(db,true,{},id=>changes.push(id));
    s.add("Feed","Markets","Feed","test",async()=>{
      probes.push(Date.now());
      if(wait)await wait.promise;
      return "usable";
    });
    s.every("Feed",1000,async()=>{
      runs.push(Date.now());
      if(code)throw Error("HTTP "+code);
      return "OK";
    },"feed");
    s.begin();
    return s;
  }
  return {db,runs,probes,changes,launch,setCode:v=>code=v,setWait:v=>wait=v,
    step:async ms=>{t.mock.timers.tick(ms);await tick();}};
}

test("H06 success resets consecutive failures and manual checks do not change policy",async t=>{
  const f=fixture(t),s=f.launch();
  s.configure("Feed",policy,0);
  await tick();
  await f.step(1000);
  assert.equal(s.snapshot().sources[0].policy.failures,2);
  await s.check("Feed");
  assert.equal(s.snapshot().sources[0].policy.failures,2);
  f.setCode(0);
  await f.step(1000);
  assert.equal(s.snapshot().sources[0].policy.failures,0);
  f.setCode(503);
  for(let i=0;i<3;i++)await f.step(1000);
  assert.equal(s.enabled("Feed"),false);
  assert.equal(s.snapshot().sources[0].suspended,true);
  assert.deepEqual(f.changes,["Feed"]);
  f.setCode(0);
  await f.step(60000);
  assert.equal(s.enabled("Feed"),false);
  await f.step(60000);
  assert.equal(s.enabled("Feed"),true);
  assert.equal(f.probes.length,3);
  assert.deepEqual(f.changes,["Feed","Feed"]);
});

test("H06 H07 451 deadline and suspension survive restart, manual off cancels queued recovery",async t=>{
  const f=fixture(t);
  f.setCode(451);
  const s=f.launch();
  s.configure("Feed",{...policy,limit:1},0);
  await tick();
  assert.equal(s.enabled("Feed"),false);
  s.close();
  const resumed=f.launch();
  await f.step(3599999);
  assert.deepEqual([f.runs.length,f.probes.length],[1,0]);
  const delayed=Promise.withResolvers();
  f.setWait(delayed);
  await f.step(1);
  assert.equal(f.probes.length,1);
  resumed.set("Feed",false);
  delayed.resolve();
  await tick();
  assert.equal(resumed.snapshot().sources[0].test,null);
  await f.step(3600000);
  assert.equal(f.probes.length,1);
  assert.equal(resumed.snapshot().sources[0].policy.probeMinutes,0);
  assert.equal(resumed.enabled("Feed"),false);
});

test("H07 scheduled checks of manually disabled feeds require consent and never auto-enable",async t=>{
  const f=fixture(t),s=f.launch();
  s.set("Feed",false);
  await f.step(7200000);
  assert.equal(f.probes.length,0);
  const rev=s.snapshot().sources[0].policy.revision;
  assert.throws(()=>s.configure("Feed",policy,rev-1),/changed/);
  assert.throws(()=>s.configure("Feed",{...policy,limit:-5},rev));
  s.configure("Feed",{...policy,autoResume:false},rev);
  await f.step(60000);
  await f.step(60000);
  assert.equal(f.probes.length,2);
  assert.equal(s.enabled("Feed"),false);
  s.set("Feed",false);
  await f.step(120000);
  assert.equal(f.probes.length,2);
});

test("H02 H03 H09 account for 6000 equal-price observations separately from frames and heartbeats",t=>{
  t.mock.timers.enable({apis:["Date"],now:200000});
  const meter=sourceMeter();
  for(let seq=1;seq<=6000;seq++){
    t.mock.timers.tick(10);
    meter.quote("BTC-USD",Date.now()-20,seq,42);
  }
  const sample=meter.snapshot();
  assert.equal(sample.updates,6000);
  assert.equal(sample.rate,100);
  const prior=sample.lastQuote;
  t.mock.timers.tick(30000);
  meter.message(10);
  assert.equal(meter.snapshot().lastQuote,prior);
  assert.equal(meter.snapshot().rate,0);
  assert.equal(meter.snapshot().bytes,10);
  assert.equal(meter.snapshot().stale,true);
  meter.enable(false);
  meter.quote("BTC-USD",Date.now(),6001,42);
  assert.equal(meter.snapshot(),null);
});

test("H02 time calibration, coalescing and invalid clocks",()=>{
  const timing=chartTiming();
  timing.calibrate(1000,1003,1002);
  timing.frame("Coinbase/BTC-USD",{sequence:10,event:1001,received:1004,sent:1006},1008,1012);
  timing.frame("Coinbase/BTC-USD",{sequence:12,event:1002,received:1005,sent:1007},1009,1013);
  const result=timing.snapshot("Coinbase/BTC-USD");
  assert.equal(result.paint.p95,4);
  assert.equal(result.total.p95,13);
  assert.equal(result.coalesced,1);
  assert.equal(result.sequence,12);
  timing.calibrate(2000,2000,4000);
  timing.frame("Test",{sequence:5,event:1,received:2003,sent:2006},2010,2020);
  assert.equal(timing.snapshot("Test").total.n,0);
  assert.equal(timing.snapshot("Test").paint.p50,10);
});

test("H06 delayed 403 jobs stay delayed when the installation restarts",async t=>{
  const f=fixture(t);
  f.setCode(403);
  const first=f.launch();
  await tick();
  first.close();
  const second=f.launch();
  await f.step(3599999);
  assert.equal(f.runs.length,1);
  assert.match(second.snapshot().sources[0].status.detail,/403/);
  await f.step(1);
  assert.equal(f.runs.length,2);
  second.close();
});
test("H06 installation offline never probes a suspended feed even with previous consent",async t=>{
  const f=fixture(t),s=f.launch();
  s.configure("Feed",{...policy,limit:1},0);
  await tick();
  assert.equal(s.snapshot().sources[0].suspended,true);
  s.close();
  const offline=sourceControls(f.db,false,{});
  offline.add("Feed","Markets","Feed","fixture",()=>assert.fail());
  offline.begin();
  await f.step(86400000);
  assert.deepEqual(f.probes,[]);
});

test("H03 stale spot prices cannot enter the median after a catalog poll and heartbeat",async t=>{
  const {usdSnapshot}=await import("../src/usd-markets.js");
  t.mock.timers.enable({apis:["Date"],now:200000});
  const meter=sourceMeter(),market=new Map([["Coinbase/BTC-USD",{time:Date.now(),price:101}]]);
  meter.quote("BTC-USD",Date.now(),1,101);
  t.mock.timers.tick(1000);
  assert.equal(meter.symbolRate("BTC-USD"),1);
  assert.equal(meter.symbolRate("OTHER"),0);
  assert.equal(usdSnapshot(market,Date.now(),15).groups.get("BTC").length,1);
  t.mock.timers.tick(15000);
  meter.message(15);
  meter.request()(true,24);
  const m=meter.snapshot();
  assert.equal(m.lastQuote,200000);
  assert.equal(m.lastMessage,216000);
  assert.equal(m.lastSuccess,216000);
  assert.equal(meter.stamp("BTC-USD").event,200000);
  assert.equal(m.stale,true);
  assert.equal(usdSnapshot(market,Date.now(),15).groups.size,0);
  meter.clearQuotes();
  assert.equal(meter.stamp("BTC-USD"),undefined);
});

test("H02 missing event times and large clock offsets do not invent cross-clock timing",()=>{
  const timing=chartTiming();
  timing.calibrate(2000,4000,2002);
  timing.frame("M",{sequence:1,received:4001,sent:4002},2005,2010);
  const s=timing.snapshot("M");
  assert.deepEqual([s.network.n,s.total.n,s.transit.n,s.queue.p50,s.paint.p50],[0,0,0,1,5]);
});

test("H06 H07 deferred recovery keeps Retry-After across restart and leaves sibling feeds running",async t=>{
  const f=fixture(t), db=f.db, probes=[];
  t.mock.method(globalThis,"fetch",async()=>new Response("",{status:429,headers:{"retry-after":"180"}}));
  const launch=()=>{
    const s=sourceControls(db,true,{});
    for(const id of ["perp","spot","news"]){
      s.add(id,"Markets",id,"fixture",async()=>{probes.push(Date.now());return "valid";});
      s.every(id,1000,async()=>{
        if(id==="perp"){
          const response=await sourceRequest("https://invalid.invalid");
          throw Error("HTTP "+response.status);
        }
        return "OK";
      });
    }
    if(!s.snapshot().sources[0].policy.revision)s.configure("perp",{...policy,limit:1,autoResume:false},0);
    s.begin();
    return s;
  };
  const one=launch();
  await tick();
  assert.deepEqual(one.snapshot().sources.map(x=>x.enabled),[false,true,true]);
  assert.equal(one.snapshot().sources[0].policy.suspendedAt,100000);
  await f.step(30000);
  one.close();
  const two=launch();
  assert.equal(two.snapshot().sources[2].policy.lastGood,130000);
  await f.step(149999);
  assert.deepEqual(probes,[]);
  await f.step(1);
  assert.deepEqual(probes,[280000]);
  await f.step(20000);
  two.close();
  const three=launch();
  await f.step(39999);
  assert.deepEqual(probes,[280000]);
  await f.step(1);
  assert.deepEqual(probes,[280000,340000]);
  assert.equal(three.enabled("perp"),false);
  three.close();
});
