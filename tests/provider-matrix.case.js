import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {products,candles,krakenTickerKey,venues} from "../src/markets.js";
import {dailyStats} from "../src/market-day.js";
import {historyBackup,advancedCandles} from "../src/history-backup.js";
import {usdSnapshot,representatives} from "../src/usd-markets.js";
import {marketCapabilities} from "../src/workspace/capabilities.mjs";
const now=Date.UTC(2026,11,21),time=now/1000-180;
const primary=[0,1,2].map(i=>({time:time+i*60,open:100,close:101,high:102,low:99,volume:3}));
const pair="BTC-USD",product={id:pair,pair};
test("H08 verified same venue failover, permission revision, transient failures and healthy return only",async t=>{
  const db=new DatabaseSync(":memory:");
  t.after(()=>db.close());
  let allowed=true,calls=0;
  const secondary={venue:"Coinbase",kind:"spot",id:pair,interval:1,units:"base",rows:primary};
  let fixture=secondary;
  const options={clock:()=>now,fetch:async()=>{calls++;return fixture;}};
  let service=historyBackup(db,null,()=>allowed,options);
  const run=(failure="HTTP 503",p=product)=>service.load(p,1,0,async()=>{if(failure)throw Error(failure);return primary;});
  await run(null);
  await assert.rejects(run(),/503/);
  service.set(true,0);
  service=historyBackup(db,null,()=>allowed,options);
  assert.equal(service.status().enabled,true);
  assert.throws(()=>service.set(false,0),/Reload/);
  await run(null);
  for(const msg of ["HTTP 403","HTTP 451","HTTP 429","disabled","Invalid response"])
    await assert.rejects(run(msg),new RegExp(msg));
  allowed=false;
  await assert.rejects(run(),/503/);
  allowed=true;
  assert.equal(calls,0);
  await assert.rejects(run("timeout",{id:"BCH-USD",pair:"BCH-USD"}),/timeout/);
  for(const bad of [{id:"ETH-USD"},{venue:"Binance"},{units:"quote"},{kind:"inverse"},{interval:5},
    {rows:primary.map(b=>({...b,volume:4}))},{rows:primary.slice(0,1)}]){
    fixture={...secondary,...bad};
    await assert.rejects(run(),/equivalent/);
  }
  fixture=secondary;
  const result=await run();
  assert.equal(result[0].historyProvider,"Coinbase Advanced");
  assert.equal(service.status().active[0].since,now);
  await assert.rejects(service.load(product,1,0,async()=>primary.map(b=>({...b,close:100}))),/agree/);
  assert.equal(service.status().active.length,1);
  assert.deepEqual(await run(null),primary);
  assert.equal(service.status().active.length,0);
  service.set(false,1);
  await assert.rejects(run(),/503/);
  const page=await advancedCandles(async url=>{
    assert.match(url,/products\/BTC-USD\/candles\?.*granularity=ONE_MINUTE/);
    return {candles:primary.map(b=>({...b,start:String(b.time)})).reverse()};
  },product,1,now/1000);
  assert.deepEqual(page.rows,primary);
});
test("H08 duplicate economic feeds cannot vote twice or use stale USD conversion",()=>{
  const markets=new Map([["Coinbase/BTC-USD",{price:100,time:now}],["Kraken/BTC-USD",{price:100,economicSource:"Coinbase",time:now}],
    ["Upbit/BTC-KRW",{price:150000,time:now}],["Coinbase/USDT-USD",{price:1,time:now}],
    ["Kraken/USDT-USD",{price:1,time:now,economicSource:"Coinbase"}],["Bitstamp/USDT-USD",{price:.98,time:now}]]);
  const v=usdSnapshot(markets,now,20,{base:"USD",date:"2026-01-01",rates:{KRW:1500}},"BTC");
  assert.equal(v.rates.USDT,.99);
  assert.equal(representatives(v.groups.get("BTC")).length,1);
});
test("M09 M10 catalog, price, precision, historical page, outage and recovery for five venues and a linear contract",async t=>{
  const old=globalThis.fetch;
  t.after(()=>globalThis.fetch=old);
  const binance={symbol:"BTCUSDT",baseAsset:"BTC",quoteAsset:"USDT",status:"TRADING",isSpotTradingAllowed:true,
    contractType:"PERPETUAL",filters:[{filterType:"PRICE_FILTER",tickSize:"0.01"}]};
  const binanceRows=[{symbols:[binance]},[{symbol:"BTCUSDT",lastPrice:"101",openPrice:"100",volume:3}],[[time*1000,100,102,99,101,3]]];
  const fixtures={
    Coinbase:[[{id:pair,status:"online",trading_disabled:false,quote_increment:".01"}],{[pair]:{stats_24hour:{last:101,open:100,volume:3}}},[[time,99,102,100,101,3]]],
    Binance:binanceRows,"Binance-Perp":binanceRows,
    KuCoin:[{code:"200000",data:[{symbol:"BTC-USDT",baseCurrency:"BTC",quoteCurrency:"USDT",priceIncrement:"0.01",enableTrading:true}]},
      {data:{ticker:[{symbol:"BTC-USDT",last:101,vol:3,changeRate:.01}]}},{code:"200000",data:[[time,100,101,102,99,3]]}],
    Bitget:[{code:"00000",data:[{symbol:"BTCUSDT",baseCoin:"BTC",quoteCoin:"USDT",pricePrecision:"2",status:"online"}]},
      {data:[{symbol:"BTCUSDT",lastPr:101,open24h:100,baseVolume:3}]},{code:"00000",data:[[time*1000,100,102,99,101,3]]}],
    Upbit:[[{market:"KRW-BTC"}],[{market:"KRW-BTC",trade_price:101,acc_trade_price_24h:300}],
      [{candle_date_time_utc:new Date(time*1000).toISOString().slice(0,19),opening_price:100,high_price:102,low_price:99,trade_price:101,candle_acc_trade_volume:3}]]
  };
  assert.deepEqual(Object.keys({...fixtures,...remainingAdapters()}).sort(),[...venues].sort());
  await replayAdapters(fixtures);
});
function remainingAdapters(){
  const ms=time*1000, bar=[ms,100,102,99,101], gate="BTC_USDT";
  const fixtures={
    Kraken:[{error:[],result:{XXBTZUSD:{status:"online",altname:"XBTUSD",wsname:"XBT/USD",tick_size:".01"}}},
      {result:{XXBTZUSD:{c:[101],v:[0,3],p:[0,100]}}},{error:[],result:{XXBTZUSD:[[time,100,102,99,101,100,3,2]],last:time}}],
    Bitstamp:[[{market_type:"SPOT",trading:"Enabled",matching:"Enabled",market_symbol:"btcusd",base_currency:"BTC",counter_currency:"USD",counter_decimals:2}],
      [{market:"BTC/USD",last:101,volume:3}],{data:{ohlc:[{timestamp:time,open:100,high:102,low:99,close:101,volume:3}]}}],
    "Gate.io":[[{id:gate,base:"BTC",quote:"USDT",trade_status:"tradable",precision:2}],
      [{currency_pair:gate,last:101,quote_volume:300}],[[time,300,101,102,99,100,3]]],
    "Gate.io-Perp":[[{name:gate,type:"direct",status:"trading",order_price_round:".01",quanto_multiplier:".1",in_delisting:false}],
      [{contract:gate,last:101,volume_24h_quote:300}],[{t:time,o:100,h:102,l:99,c:101,v:30}]]
  };
  for(const [venue,category,symbol,quoteCoin] of [["Bitget-Perp","USDT-FUTURES","BTCUSDT","USDT"],
    ["Bitget-USDC","USDC-FUTURES","BTCPERP","USDC"],["Bitget-Inverse","COIN-FUTURES","BTCUSD_CM","USD"]]){
    const wrap=row=>({code:"00000",data:[row]});
    fixtures[venue]=[wrap({category,symbol,baseCoin:"BTC",quoteCoin,type:"perpetual",status:"online",priceMultiplier:".01",pricePrecision:"2"}),
      wrap({category,symbol,lastPrice:101,volume24h:3}),wrap([...bar,3,300])];
  }
  for(const venue of ["Bybit","Bybit-Perp","Bybit-Inverse"]){
    const inverse=venue.endsWith("Inverse"),quoteCoin=inverse?"USD":"USDT",symbol="BTC"+quoteCoin;
    const wrap=row=>({retCode:0,result:{list:[row]}});
    fixtures[venue]=[wrap({symbol,quoteCoin,baseCoin:"BTC",status:"Trading",priceFilter:{tickSize:".01"},
      contractType:inverse?"InversePerpetual":"LinearPerpetual"}),wrap({symbol,lastPrice:101,turnover24h:300,volume24h:3}),
      wrap([...bar,...(inverse?[300,3]:[3,300])])];
  }
  for(const linear of [false,true]){
    const instrument_name=linear?"BTC_USDC-PERPETUAL":"BTC-PERPETUAL";
    fixtures[linear?"Deribit-USDC":"Deribit-Perp"]=[{result:[{instrument_name,instrument_type:linear?"linear":"reversed",
      settlement_period:"perpetual",is_active:true,base_currency:"BTC",quote_currency:linear?"USDC":"USD",tick_size:.01}]},
      {result:[{instrument_name,last:101,volume:3}]},{result:{status:"ok",ticks:[ms],open:[100],high:[102],low:[99],close:[101],volume:[3]}}];
    const instId=linear?"BTC-USDT-SWAP":"BTC-USDT";
    fixtures[linear?"OKX-SWAP":"OKX"]=[{code:"0",data:[{state:"live",instId,uly:"BTC-USDT",tickSz:".01"}]},
      {data:[{instId,last:101,volCcy24h:300}]},{code:"0",data:[[...bar,...(linear?[30,3]:[3,300])]]}];
    const symbol=linear?"BTCUSDT":"BTCUSD_PERP";
    fixtures[linear?"Binance.US":"Binance-Inverse"]=[{symbols:[{symbol,baseAsset:"BTC",quoteAsset:linear?"USDT":"USD",
      status:"TRADING",isSpotTradingAllowed:true,contractStatus:"TRADING",contractType:"PERPETUAL",contractSize:100,filters:[{filterType:"PRICE_FILTER",tickSize:".01"}]}]},
      [{symbol,lastPrice:101,baseVolume:3,volume:3}],[[...bar,linear?3:30,ms+59999,300/100]]];
  }
  return fixtures;
}
test("M09 remaining sixteen adapters replay bounded history and recover after 503",async t=>{
  const old=globalThis.fetch;
  t.after(()=>globalThis.fetch=old);
  await replayAdapters(remainingAdapters());
});
async function replayAdapters(fixtures){
  for(const [venue,[catalog,tickers,history]] of Object.entries(fixtures)){
    const answers=[catalog,history,history,null,history];
    globalThis.fetch=async ()=>{const row=answers.shift();return row?Response.json(row):new Response(null,{status:503});};
    const [item]=await products(venue);
    const meta=marketCapabilities(venue,{active:true,enabled:true,catalog:[item]});
    assert.equal(meta.example.kind,/Inverse|Deribit-Perp/.test(venue)?"inverse":/Perp|USDC|SWAP/.test(venue)?"linear":"spot",venue);
    if(venue!=="Upbit")assert.equal(item.tick,.01);
    else assert.equal(item.pair,"BTC-KRW");
    const stats=await dailyStats(venue,async url=>url.includes("/orderbook/instruments?")
      ?[{market:"KRW-BTC",tick_size:"1000"}]:tickers);
    const quote=stats.get(venue==="Kraken"?krakenTickerKey(item.id):item.id);
    assert.equal(quote.last,101);
    if(venue==="Upbit")assert.equal(quote.tick,1000);
    const page=()=>candles(venue,item.id,1,time+60,item.multiplier);
    assert.deepEqual(await page(),[primary[0]]);
    assert.deepEqual(await candles(venue,item.id,1,time,item.multiplier),[],venue);
    await assert.rejects(page(),/503/);
    assert.deepEqual(await page(),[primary[0]]);
    assert.equal(answers.length,0);
  }
}
