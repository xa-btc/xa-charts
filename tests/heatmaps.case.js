import assert from "node:assert/strict";
import test from "node:test";
import { heatHistory, initialMaps, rankMap, validMaps, treemap } from "../src/workspace/columns.mjs";
import { marketCaps } from "../src/market-caps.js";

const now = Date.UTC(2026,11,26);
const rows = [-12,4,0,-3,null].map((change,i) => ({
  change, volume:i*100, key:"T"+i, pair:"T"+i+"-USD", last:10,
}));
const rank = kind => rankMap(kind,rows,initialMaps,{},new Map(),{},now);

test("loss area uses magnitude while retaining the signed change",()=>{
  const {size,rows:losses}=rank("losers");
  assert.deepEqual(losses.map(r=>r.change),[-12,-3]);
  assert.ok(Math.abs(treemap(losses,size).cells[0].w - .8) < 1e-10);
  assert.deepEqual(rank("gainers").rows.map(r=>r.change),[4]);
  assert.deepEqual(rank("volume").rows.map(r=>r.volume),[400,300,200,100]);
  assert.equal(rankMap("volume",[...rows,{pair:"BTC-EUR",volume:12}],initialMaps).rows.length,0);
});

test("map selections validate, rank before limiting and tolerate no matches",()=>{
  assert.ok(validMaps(initialMaps));
  for (const selected of [["volume","volume"],["unknown"],"cap"])
    assert.equal(validMaps({...initialMaps,selected}),false);
  const many=Array.from({length:30},(_,i)=>({change:i,key:String(i)}));
  const result=rankMap("gainers",many,{...initialMaps,limit:"10"});
  assert.equal(result.rows.length,10);
  assert.equal(result.rows.at(-1).change,20);
  assert.deepEqual(rankMap("losers",many,initialMaps).rows,[]);
});

test("market caps prefer local USD supply, deduplicate and skip missing or expired quotes",()=>{
  const caps={T0:{usd:999,time:now},T1:{usd:600,time:now},T2:{usd:5,time:now-86400000}};
  const pool=[...rows,{...rows[1],pair:"T1-EUR"}];
  const result=rankMap("cap",pool,initialMaps,{},new Map([["T0",{supply:20}]]),caps,now);
  assert.deepEqual(result.rows.map(r=>[r.key,r.weight]),[["T1",600],["T0",200]]);
});

test("public cap feed coalesces requests, rejects ambiguous symbols and expires cache",async()=>{
  let clock=now, calls=0;
  const load=marketCaps(async()=>{
    calls++;
    return ["BTC","ETH","eth","BAD"].map(symbol=>({symbol,last_updated:new Date(clock).toISOString(),
      quotes:{USD:{market_cap:symbol==="BAD"?0:50}}}));
  },()=>clock);
  await Promise.all([load(),load()]);
  assert.deepEqual(await load(),{BTC:{usd:50,time:now}});
  assert.equal(calls,1);
  clock+=600001;
  await load();
  assert.equal(calls,2);
});

test("Custom uses both signs by magnitude before limiting and filters by 24h direction",()=>{
  const spec={size:"change",color:"change",sort:"volume",direction:"Descending"};
  const custom=(side,pool=rows,settings=spec)=>rankMap("custom",pool,{...initialMaps,side,limit:"10"},settings);
  const both=custom("Both");
  assert.deepEqual(both.rows.map(r=>r.change),[-12,4,-3]);
  assert.deepEqual(both.rows.map(r=>r._area),[12,4,3]);
  assert.equal(both.excluded.length,2);
  assert.equal(treemap(both.rows,both.size).cells.length,3);
  assert.deepEqual(custom("Gainers").rows.map(r=>r.change),[4]);
  assert.deepEqual(custom("Losers").rows.map(r=>r.change),[-12,-3]);
  assert.deepEqual(custom("Losers",rows,{...spec,size:"volume"}).rows.map(r=>r.volume),[300]);
  const pool=Array.from({length:30},(_,i)=>({key:String(i),change:i-20,volume:i}));
  assert.equal(custom("Both",pool).rows.at(-1).change,-11);
  assert.equal(validMaps({...initialMaps,side:"invalid"}),false);
  assert.equal(validMaps({...initialMaps,side:undefined}),true);
});

test("7 and 30 completed UTC days share history and exclude the current candle",()=>{
  const end=now/1000;
  const bars=Array.from({length:31},(_,i)=>({
    time:end-i*86400,open:100-i,close:i===0?999:110,volume:2,
  }));
  const data=heatHistory(bars,end);
  assert.deepEqual(data[7],{open:93,last:110,volume:1540,estimated:true,time:now});
  assert.equal(data[30].open,70);
  assert.equal(data[30].volume,6600);
  assert.equal(heatHistory(bars.slice(0,18),end)[30],undefined);
  assert.deepEqual(heatHistory(bars.filter((_,i)=>i!==5),end),{});
  bars[8].volume=null;
  assert.equal(heatHistory(bars,end)[30].volume,null);
  assert.equal(heatHistory(bars,end)[7].volume,1540);
  for (const bar of bars) bar.quoteVolume=45;
  assert.equal(heatHistory(bars,end)[30].volume,1350);
  assert.equal(heatHistory(bars,end)[30].estimated,false);
  assert.equal(validMaps({...initialMaps,period:"1 month"}),true);
  assert.equal(validMaps({...initialMaps,period:"2 days"}),false);
});

import {calendarWindow,returnCalendar,monthlyReturns} from "../src/workspace/data-window.mjs";

test("returns calendar matches Seasonality across leap February and excludes incomplete periods",()=>{
  const end=Date.UTC(2024,2,8)/1000,day=86400;
  const bars=Array.from({length:400},(_,i)=>({time:end-(399-i)*day,close:100+i}));
  const monthly=returnCalendar(bars,end,"Monthly",12);
  assert.equal(monthly.count,12);
  assert.equal(monthly.start,Date.UTC(2023,3,1)/1000);
  assert.equal(monthly.rows[0][1][1].value,monthlyReturns(bars,1440,end).rows[0].values[1]);
  assert.equal(monthly.rows[0][1][2].mtd,true);
  assert.equal(monthly.rows[0][1][2].value,(499-491)/491*100);
  assert.equal(returnCalendar(bars,end,"Daily",12).count,366);
  const weekly=returnCalendar(bars,end,"Weekly",12);
  assert.equal(weekly.count,52);
  assert.equal(weekly.end,Date.UTC(2024,2,4)/1000);
  const gap=bars.filter(b=>b.time!==Date.UTC(2024,1,12)/1000);
  assert.equal(returnCalendar(gap,end,"Monthly",12).count,11);
  assert.equal(returnCalendar(gap,end,"Daily",12).count,364);
  assert.equal(returnCalendar(gap,end,"Weekly",12).count,51);
  assert.equal(calendarWindow(Date.UTC(2024,1,29)/1000,"Daily",12).start,Date.UTC(2023,1,28)/1000);
});

test("December fills a ten-year grid and falls back to the latest completed day",()=>{
  const today=Date.UTC(2026,11,26)/1000, day=86400;
  const bars=Array.from({length:3650},(_,i)=>({time:today-(3649-i)*day,close:i===3649?110:100}));
  const result=returnCalendar(bars,today,"Monthly",120);
  assert.equal(result.rows.length,10);
  assert.equal(result.count,120);
  assert.equal(result.rows[0][1][11].value,10);
  assert.equal(result.start,Date.UTC(2017,0,1)/1000);
  const closed=returnCalendar(bars.slice(0,-1),today,"Monthly",120);
  assert.equal(closed.end,today);
  assert.equal(closed.rows[0][1][11].value,0);
  assert.equal(returnCalendar(bars.filter(b=>b.time!==today-day),today,"Monthly",120).rows[0][1][11].value,null);
});

test("daily returns use the previous close, including losses and unchanged prices",()=>{
  const day=86400, end=Date.UTC(2025,0,4)/1000;
  const bars=[100,80,80,120,999].map((close,i)=>({time:end+(i-4)*day,close}));
  const result=returnCalendar(bars,end,"Daily",12);
  assert.deepEqual(result.rows[0][1].slice(0,3).map(cell=>cell.value),[-20,0,50]);
  assert.equal(result.count,3);
  assert.equal(result.positive,1);
  assert.equal(result.negative,1);
});
