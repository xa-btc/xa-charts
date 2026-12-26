export const spotVenues = new Set(["Coinbase","Kraken","Bitstamp","Bitget","Gate.io","KuCoin","Binance","Binance.US","Bybit","OKX","Upbit"]);
const priority = ["USD","USDT","USDC","KRW"];
export function median(values) {
  const a = [...values].sort((x,y)=>x-y), i = Math.floor(a.length/2);
  return a.length%2 ? a[i] : (a[i-1]+a[i])/2;
}
export function usdSnapshot(markets, now, seconds, fx, asset) {
  const rates = {USD:1}, sources = {USD:"USD"}, paths = {USD:[]};
  const fresh = q => q && q.time <= now && now-q.time <= seconds*1000 && Number.isFinite(q.price) && q.price>0;
  for (const unit of priority.slice(1)) {
    const legs = [],observed=new Set();
    for (const venue of spotVenues) {
      const direct = markets.get(venue+"/"+unit+"-USD"), inverse = markets.get(venue+"/USD-"+unit);
      const origin=(fresh(direct)?direct:inverse)?.economicSource??venue;
      if(observed.has(origin))continue;
      if(fresh(direct)||fresh(inverse))observed.add(origin);
      if (fresh(direct)) legs.push({venue,pair:unit+"-USD",time:direct.time,rate:direct.price});
      else if (fresh(inverse)) legs.push({venue,pair:"USD-"+unit,time:inverse.time,rate:1/inverse.price});
    }
    if (legs.length) {
      rates[unit] = median(legs.map(x=>x.rate));
      paths[unit]=legs;
      sources[unit] = unit+"/USD spot median";
    }
  }
  const age = now-Date.parse(fx?.date);
  if (!rates.KRW && fx?.base==="USD" && age>=0 && age<=5*86400000 && Number.isFinite(fx.rates?.KRW) && fx.rates.KRW>0) {
    rates.KRW = 1/fx.rates.KRW;
    paths.KRW=[{venue:"FX",pair:"USD-KRW",time:Date.parse(fx.date),rate:rates.KRW,reference:true}];
    sources.KRW = "Frankfurter USD/KRW "+fx.date+" reference";
  }
  const groups = new Map();
  for (const [key,q] of markets) {
    if (!fresh(q)) continue;
    const [venue,pair] = key.split("/"), [base,unit,...extra] = pair.split("-");
    if (base==="USD" || base===unit || (asset && base!==asset) || !spotVenues.has(venue) || extra.length || !Object.hasOwn(rates,unit)) continue;
    const usd = q.price*rates[unit];
    if (!Number.isFinite(usd) || usd<=0) continue;
    if (!groups.has(base)) groups.set(base,[]);
    groups.get(base).push({venue,pair,usd,time:q.time,unit,...(q.economicSource&&{economicSource:q.economicSource})});
  }
  return {rates,sources,groups,paths};
}
export function representatives(rows) {
  const best = new Map();
  for (const row of rows) {
    const key=row.economicSource??row.venue;
    const old = best.get(key);
    if (!old || priority.indexOf(row.unit)<priority.indexOf(old.unit)) best.set(key,row);
  }
  return [...best.values()];
}
