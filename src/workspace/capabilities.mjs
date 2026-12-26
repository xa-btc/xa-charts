// These describe installed adapters. They are independent of network availability.
const live = new Set(["Coinbase","Binance","Binance.US","Binance-Perp"]);
const snapshot = new Set(["Bitget","KuCoin","Upbit"]);
const inverse = new Set(["Bitget-Inverse","Binance-Inverse","Bybit-Inverse","Deribit-Perp"]);
export function flowMode(venue){
  return live.has(venue)?"live":snapshot.has(venue)?"snapshot":null;
}
export function marketCapabilities(venue,{catalog=[],journal=[],headlines=[],active=false,enabled=false}={}){
  const mode=flowMode(venue);
  const kind=inverse.has(venue)?"inverse":/-(Perp|USDC|SWAP)$/.test(venue)?"linear":"spot";
  const timed=venue==="Binance-Perp"||venue==="Binance-Inverse";
  const first=catalog.find(p=>!p.reference&&p.id);
  const selected=active&&enabled;
  const name=venue.split("-")[0];
  return {
    kind,selected,mode,
    catalog:catalog.length,
    example:first?instrument(venue,first,kind):null,
    history:venue==="Kraken"?"Native with local archive":venue==="Coinbase"?"300 per request · 3m derived":"Native · provider limits apply",
    tick:venue==="Upbit"?"KRW order book policy":catalog.length?catalog.filter(p=>p.tick>0).length+" increments reported":"Awaiting metadata",
    trades:mode==="live"?(venue==="Binance-Perp"?"Aggregated stream":"Stream and snapshot"):mode?"Recent snapshot":journal.includes(venue)?"Pine journal only":"No Flow trade adapter",
    depth:venue==="Coinbase"?"Sequenced snapshot and deltas":mode==="live"?"Top 20 snapshots":mode?"Snapshot only":"No depth adapter",
    contract:timed?"Funding and open interest on demand · index, basis"+(venue==="Binance-Perp"?", long/short":""):
      venue==="Gate.io-Perp"?"On-demand USDT chart studies · funding, open interest, liquidations, mark and premium":
      venue==="Bitget-Perp"?"On-demand USDT chart studies · settled funding and mark":"No funding or open interest adapter",
    news:headlines.includes(name)?name+" · separate switch":"No native news feed",
    timing:"180 ms request spacing per host · 12 s timeout · honor retry limits",
    rights:"Local display only by default · check provider terms before recording or redistributing",
    region:!enabled?"Off or suspended":!active?"On demand only":"Subject to local availability",
    reconnect:mode==="live"?"Fresh snapshot after loss · 1–30 s backoff":"No Flow socket",
    volume:"Base volume where published · gaps stay unknown",
  };
}
export function instrument(venue,p,kind=marketCapabilities(venue).kind){
  const quote=p.pair?.split("-").at(-1);
  return {venue,product:p.id,pair:p.pair,kind,quote,
    settlement:kind==="spot"?null:kind==="inverse"?p.pair?.split("-")[0]:quote,
    multiplier:p.multiplier??p.contractSize??(kind==="spot"||venue==="Binance-Perp"?1:null),
    tick:p.tick>0?p.tick:null};
}

const positive=v=>Number.isFinite(+v)&&+v>0;
const side=value=>({buy:"buy",sell:"sell",bid:"buy",ask:"sell"})[String(value).toLowerCase()]??"unknown";
export function snapshotEndpoints(venue,id) {
  const key=encodeURIComponent(id);
  if(venue==="KuCoin")return ["https://api.kucoin.com/api/v1/market/orderbook/level2_20?symbol="+key,
    "https://api.kucoin.com/api/v1/market/histories?symbol="+key];
  if(venue==="Bitget")return ["https://api.bitget.com/api/v2/spot/market/orderbook?type=step0&limit=100&symbol="+key,
    "https://api.bitget.com/api/v2/spot/market/fills?limit=100&symbol="+key];
  if(venue==="Upbit")return ["https://api.upbit.com/v1/orderbook?markets="+key,
    "https://api.upbit.com/v1/trades/ticks?count=100&market="+key,
    "https://api.upbit.com/v1/orderbook/instruments?markets="+key];
}
function unpack(venue,r){
  if(venue==="Upbit")return r;
  if(r?.code!==(venue==="Bitget"?"00000":"200000"))throw Error("Provider rejected request");
  return r.data;
}
export function snapshotBook(venue,id,result){
  const data=unpack(venue,result);
  if(venue==="Upbit"){
    const book=data.find(r=>r.market===id);
    return {sequence:book.timestamp,bids:book.orderbook_units.map(r=>[r.bid_price,r.bid_size]),
      asks:book.orderbook_units.map(r=>[r.ask_price,r.ask_size])};
  }
  return {...data,sequence:Number(data.time??data.ts??data.sequence)};
}
export function snapshotTrades(venue,id,result,tick){
  const data=unpack(venue,result);
  if(!Array.isArray(data)||!positive(tick))throw Error("No price increment");
  return data.map((r,i)=>{
    if((r.market??r.symbol??id)!==id)throw Error("Different market");
    const value=r.tradeId??r.sequence??r.sequential_id;
    if(!(typeof value==="string"&&/^\d+$/.test(value)||Number.isSafeInteger(value)))throw Error("Missing exact trade ID");
    const price=Number(r.price??r.trade_price),size=Number(r.size??r.trade_volume);
    const time=venue==="KuCoin"?Math.trunc(Number(BigInt(r.time)/1000000n)):Number(r.ts??r.timestamp);
    if(!positive(price)||!positive(size)||!Number.isSafeInteger(time)||time<1)throw Error("Bad trade");
    return {id:String(value),time,seq:data.length-i,price,size,ticks:Math.round(price/tick),aggressor:side(r.side??r.ask_bid)};
  }).sort((a,b)=>a.time-b.time||Number(BigInt(a.id)-BigInt(b.id))).map((t,seq)=>({...t,seq}));
}
