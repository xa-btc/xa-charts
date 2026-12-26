import test from "node:test";
import assert from "node:assert/strict";
import {volumeProfile,profileOptions} from "../src/public/volume-profile.js";

const candles=[
  {time:100,low:10,high:14,open:10,close:13,volume:80},
  {time:160,low:11.5,high:13.5,open:13,close:12,volume:40},
  {time:220,low:14,high:14,open:14,close:14,volume:4}
];

test("visible profile splits candle volume by overlap, including flat bars and partial rows",()=>{
  const p=volumeProfile(candles,{rows:4,developingPOC:true},.01);
  assert.deepEqual([...p.up],[20,20,20,24]);
  assert.deepEqual([...p.down],[0,10,20,10]);
  assert.equal(p.total,124);
  assert.deepEqual([p.val,p.poc,p.vah],[10,12.5,14]);
  assert.equal(p.developing.length,3);
  assert.equal(p.developing.at(-1).poc,p.poc);
  const delta=volumeProfile(candles,{rows:4,mode:"Delta",area:30},.01);
  assert.deepEqual([...delta.sizes],[20,10,0,14]);
  assert.deepEqual([delta.val,delta.vah],[12,13]);
});

test("profile defaults and tick-size bounds handle unavailable volume and a single price",()=>{
  const d=profileOptions();
  assert.deepEqual([d.rows,d.width,d.side,d.mode,d.area],[200,5,"Right","Up/Down",100]);
  assert.deepEqual(d.intervals,[60,240,1440]);
  assert.equal(volumeProfile([],d),null);
  assert.equal(volumeProfile([{...candles[0],volume:0}],d),null);
  const flat=volumeProfile([candles[2]],d,.01);
  assert.equal(flat.poc,14);
  const p=volumeProfile(candles,{layout:"Ticks per row",rows:2},.25);
  assert.equal(p.sizes.length,8);
  assert.equal(p.step,.5);
  assert.ok(volumeProfile(candles,{layout:"Ticks per row",rows:1},1e-9).sizes.length<=2000);
});

import {measuredProfile} from "../src/public/volume-profile.js";
test("M05 M12 exact tick edges, alternate zoom, unknown fills and session close",()=>{
  const prints=[[59999,100,2,1],[60000,101,3,-1],[60001,101,4,0]];
  const p=measuredProfile(prints,{layout:"Ticks per row",rows:1,developingPOC:true},.01,[{time:0},{time:60}]);
  assert.equal(p.total,9);
  assert.deepEqual([...p.sizes],[2,7]);
  assert.deepEqual([...p.unknown],[0,4]);
  assert.equal(p.up[0]-p.down[1],-1);
  assert.equal(p.developing.length,2);
  assert.equal(p.developing[0].poc,1.005);
  const zoom=measuredProfile(prints.slice(1),{mode:"Delta"},.01);
  assert.equal(zoom.total,7);
  assert.equal(zoom.peak,0);
  assert.equal(measuredProfile(prints,{rows:1},.01).total,9);
});

test("Whole-row cap preserves the POC and agrees for candle and measured developing areas",()=>{
  const options={layout:"Ticks per row",rows:1,area:70,developingVA:true};
  const bars=[0,1,2].map((i)=>({time:i,low:10+i,high:10+i,open:10+i,close:10+i,volume:[2,5,3][i]}));
  const prints=bars.map(b=>[b.time*1000,b.close,b.volume,1]);
  for(const build of [cfg=>volumeProfile(bars,cfg,1),cfg=>measuredProfile(prints,cfg,1,bars)]){
    // Chart estimates include the high endpoint in the last row.
    const defaults=build(options),capped=build({...options,capArea:true});
    assert.equal(defaults.poc,capped.poc);
    assert.ok(capped.bottom<=capped.top);
    assert.equal(capped.developing.at(-1).vah,capped.vah);
    assert.equal(capped.developing.at(-1).val,capped.val);
  }
  const measured=area=>measuredProfile(prints,{...options,area,capArea:true},1,bars);
  for(const [target,lo,hi] of [[10,11,12],[70,11,12],[80,11,13],[100,10,13]]){
    const p=measured(target);
    assert.deepEqual([p.val,p.vah],[lo,hi]);
  }
  const byCandle=capArea=>volumeProfile(candles,{rows:4,area:55,capArea},.01);
  assert.equal(byCandle(false).vah,14);
  assert.equal(byCandle(true).vah,13);
  const bad=profileOptions({side:"Delta",mode:"Left",layout:"Total",capArea:"true"});
  assert.deepEqual([bad.side,bad.mode,bad.layout,bad.capArea],["Right","Up/Down","Number of rows",false]);
});
