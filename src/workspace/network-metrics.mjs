// Fixed Coin Metrics field names. No market quote, provider key or URL is a study input.
export const networkDay = 86400;
export const networkAssets = ["btc","eth","ada","bch","doge","ltc","sol","trx","xrp","etc","dot","link","usdc","usdt","avaxc"];
export function networkAsset(pair) {
  const token = String(pair).split("-")[0].toLowerCase();
  const asset = token === "avax" ? "avaxc" : token;
  return networkAssets.includes(asset) ? asset : null;
}
const direct = value => value;
const ratio = (a,b) => b > 0 ? a/b : null;
const share = (a,b) => b > 0 && a <= b ? 100*(a/b) : null;
const usd = ["1","10","100","1K","10K","100K","1M","10M"];
const amounts = ["0.001","0.01","0.1","1","10","100","1K","10K","100K","1M"];
const fractions = ["1K","10K","100K","1M","10M","100M","1B","10B"];
const large = ["100k","1M","10M","100M"];
// These schemas describe user-supplied data only. They are never sent to Coin Metrics.
const localDefinitions=[];
function local(title,unit,fields,asset,note,formula=direct,dollars=false){
  localDefinitions.push([title,unit,fields,formula,asset,null,null,note]);
  if(dollars)localDefinitions.push([title+" in USD","USD",fields+" PriceUSD",(...values)=>{
    const price=values.pop(),amount=formula(...values);
    return price>0&&amount!=null?amount*price:null;
  },asset,null,null,note+" PriceUSD is the same day’s asset price in USD."]);
}
for(const action of ["Created","Spent"]){
  const note="BTC output values in satoshis. JSON also accepts "+action+"Outputs as [satoshis, count] pairs.";
  const title=" UTXO value "+action.toLowerCase();
  local(action+" UTXOs","outputs",action+"Count","btc",note);
  local("Total"+title,"BTC",action+"Sats","btc",note,n=>n/1e8,true);
  local("Mean"+title,"BTC",action+"Sats "+action+"Count","btc",note,(v,n)=>n>0?v/n/1e8:null,true);
  local("Median"+title,"BTC",action+"MedianSats","btc",note,n=>n/1e8,true);
}
local("Median block interval","seconds","BlockMedianSeconds",null,"Seconds between consecutive blocks.");
local("Median gas used","gas","GasUsedMedian","eth","Gas used per transaction.");
local("Median transaction gas limit","gas","GasLimitMedian","eth","Gas limit per transaction.");
local("Median transaction gas price","Gwei","GasPriceMedianWei","eth","Gas price per transaction in wei.",v=>v/1e9);
local("Median transaction gas price in USD","USD","GasPriceMedianWei PriceUSD","eth","Gas price in wei and ETH price in USD.",(v,p)=>p>0?v/1e18*p:null);
local("Ethereum new deposits","transactions","Deposit32Tx","eth","Transactions depositing exactly 32 ETH that day.");
local("Ethereum new unique depositors","addresses","First32Senders","eth","First-ever 32 ETH deposit senders on this day.");
local("Ethereum new value staked","ETH","DepositGwei","eth","All value sent to the deposit contract that day in Gwei.",v=>v/1e9,true);
local("Ethereum total number of deposits","transactions","DepositTxToDate","eth","All deposit transactions since launch.");
local("Ethereum total unique depositors","addresses","Senders32ToDate","eth","Distinct 32 ETH deposit senders since launch.");
local("Ethereum total value staked","ETH","ContractBalanceETH","eth","Closing deposit contract balance in ETH.",direct,true);
local("El Salvador Government balance","BTC","ONBTCBalanceSats","btc","Published address balance in satoshis from ONBTC.",v=>v/1e8,true);
const definitions = [
  // Title, unit, input fields, calculation, asset restriction, threshold choices.
  ["Blocks mined","blocks","BlkCnt"],
  ["Hash rate","TH/s","HashRate",direct,["btc","bch","doge","etc","ltc"]],
  ["Transaction rate","tx/s","TxCnt",v=>v/networkDay],
  ["Transfer count","transfers","TxTfrCnt"],
  ["Transfer rate","transfers/s","TxTfrCnt",v=>v/networkDay],
  ["Transaction fees","native","FeeTotNtv"],
  ["Mean transaction fees","native","FeeTotNtv TxCnt",ratio],
  ["Realized market cap","USD","CapMrktCurUSD CapMVRVCur",ratio],
  ["Active addresses","addresses","AdrActCnt"],
  ["Supply","native","SplyCur"],
  ["Transactions","transactions","TxCnt"],
  ["Market cap","USD","CapMrktCurUSD"],
  ["MVRV","ratio","CapMVRVCur"],
  ["1 year active supply","%","SplyAct1yr SplyCur",share],
  ["Supply equality ratio","ratio","SER"],
  ["Supply in profit","BTC","SplyUTXOProf",direct,"btc"],
  ["Supply in profit share","%","SplyUTXOProf SplyCur",share,"btc"],
  ["Spent output profit ratio","ratio","SOPR",direct,"btc"],
  ["RVT ratio 90d","ratio","RVTAdj90"],
  ["Total UTXOs","UTXOs","UTXOCnt",direct,"btc"],
  ["Active contract addresses","addresses","AdrActContCnt",direct,"eth"],
  ["Sending addresses","addresses","AdrActSentCnt"],
  ["Receiving addresses","addresses","AdrActRecCnt"],
  ["Block height","blocks","BlkHgt"],
  ["Mean block interval","seconds","BlkIntMean"],
  ["Mean block size","bytes","BlkSizeMeanByte"],
  ["Total block size","bytes","BlkSizeByte"],
  ["Difficulty","ratio","DiffLast",direct,"btc"],
  ["Mean transaction size","bytes","TxMeanByte"],
  ["Total transaction size","bytes","TxMeanByte TxCnt",(a,b)=>a*b],
  ["Median transaction fees","native","FeeMedNtv"],
  ["Transaction fees in USD","USD","FeeTotUSD"],
  ["Mean transfer volume","native","TxTfrValMeanNtv"],
  ["Median transfer volume","native","TxTfrValMedNtv"],
  ["Average transaction volume","native","TxTfrValNtv TxCnt",ratio],
  ["Average transaction volume in USD","USD","TxTfrValUSD TxCnt",ratio],
  ["Mean gas used","gas","GasUsedTxMean",direct,"eth"],
  ["Total gas used","gas","GasUsedTx",direct,"eth"],
  ["Mean transaction gas limit","gas","GasLmtTxMean",direct,"eth"],
  ["Mean transaction gas price","Gwei","GasPriceTxMean",direct,"eth"],
  ["ETF balances","native","SplyEtfNtv",direct,"btc"],
  ["ETF flows","native","FlowInEtfNtv FlowOutEtfNtv",(a,b)=>a-b,"btc"],
  ["ETF balances in USD","USD","SplyEtfUSD",direct,"btc"],
  ["ETF flows in USD","USD","FlowInEtfUSD FlowOutEtfUSD",(a,b)=>a-b,"btc"],
  ["Daily USD price","USD","PriceUSD"],
  ["Stock-to-flow 365d","years","SplyCur IssTotNtv",direct,"btc",null,"scarcity"],
  ["Power-law trend 365d","USD","PriceUSD",direct,"btc",null,"trend"],
  ["Power-law deviation 365d","%","PriceUSD",direct,"btc",null,"deviation"],
  ["Addresses by supply share","addresses","AdrBal1in#Cnt",direct,null,fractions],
  ["Addresses by USD balance","addresses","AdrBalUSD#Cnt",direct,null,usd],
  ["Tokens by supply share","native","SplyAdrBal1in#",direct,null,fractions],
  ["Tokens by USD balance","native","SplyAdrBalUSD#",direct,null,usd],
  ["Tokens by native balance","native","SplyAdrBalNtv#",direct,null,amounts],
  ["Large transaction volume","USD","TxTfrValAbUSD#USD",direct,null,large],
  ...localDefinitions,
];
export const networkKinds = definitions.map(([title]) => "Network · " + title);
const definitionsByName = new Map(definitions.map((row,i) => [networkKinds[i],row]));
export const isNetwork = kind => definitionsByName.has(kind);
export const localNetwork = kind => !!definitionsByName.get(kind)?.[7];
export const thresholds = kind => definitionsByName.get(kind)?.[5] ?? [];
export function networkSpec(kind,asset,threshold="") {
  const def = definitionsByName.get(kind);
  if (!def || !networkAssets.includes(asset)) throw Error("Select a supported network and metric");
  const [title,unit,fields,formula=direct,only,choices,model,local] = def;
  if (only && ![only].flat().includes(asset)) throw Error(title + " requires " + [only].flat().join(", ").toUpperCase());
  if (choices ? !choices.includes(threshold) : threshold !== "") throw Error("Invalid network threshold");
  const symbol = asset === "avaxc" ? "AVAX" : asset.toUpperCase();
  const suffix = choices === fractions ? " ≥ 1 in " + threshold :
    choices === large ? " > $" + threshold :
    choices === usd ? " ≥ $" + threshold :
    choices === amounts ? " ≥ " + threshold + " " + symbol : "";
  return {kind,asset,threshold,fields:fields.replace("#",threshold).split(" "),formula,model,local,
    title:title+suffix,unit:unit === "native" ? symbol : unit};
}
export function networkOptions(s) {
  const options=s.network;
  if (!isNetwork(s.kind) || s.source !== "close" || !Number.isInteger(s.n) || s.n<1 || s.n>500 ||
      !["provider","file"].includes(options?.mode) || !["line","histogram"].includes(options.style) ||
      (localNetwork(s.kind)&&options.mode!=="file") ||
      (thresholds(s.kind).length ? !thresholds(s.kind).includes(options.threshold) : options.threshold !== ""))
    throw Error("Invalid network study settings");
  return {mode:options.mode,threshold:options.threshold,style:options.style};
}
export function networkLabel(s,asset) {
  let title=s.kind;
  try {title=networkSpec(s.kind,asset,s.network.threshold).title+" · "+asset.toUpperCase();} catch {}
  return title+" · 1D"+(s.n>1 ? " SMA "+s.n : "");
}
const numeric = /^\d+(?:\.\d+)?(?:[Ee][+-]?\d+)?$/;
// Fit the prior 365 daily closes in log space. A revised close can never affect an earlier fit.
function dailyModel(model) {
  const window=[];
  const genesis=Date.UTC(2009,0,3)/1000;
  return (time,[first,issued])=>{
    if(window.length && time!==window.at(-1).time+networkDay)window.length=0;
    if(model==="scarcity"){
      window.push({time,issued});
      if(window.length<365)return null;
      const total=window.reduce((s,row)=>s+row.issued,0);
      window.shift();
      if(!Number.isFinite(total))throw Error("Invalid annual issuance");
      return ratio(first,total);
    }
    if(time<genesis||!(first>0)){window.length=0;return null;}
    const x=Math.log(1+(time-genesis)/networkDay),y=Math.log(first);
    let result=null;
    if(window.length===365){
      const x0=window.reduce((a,p)=>a+p.x,0)/365,y0=window.reduce((a,p)=>a+p.y,0)/365;
      let covariance=0,variance=0;
      for(const p of window){
        covariance+=(p.x-x0)*(p.y-y0);
        variance+=(p.x-x0)**2;
      }
      const fitted=Math.exp(y0+(x-x0)*covariance/variance);
      if(!(fitted>0&&Number.isFinite(fitted)))throw Error("Invalid model result");
      result=model==="trend"?fitted:100*(first/fitted-1);
      window.shift();
    }
    window.push({time,x,y});
    return result;
  };
}
// A weighted median counts individual observations. It never averages daily medians.
function distribution(bins){
  if(!Array.isArray(bins)||bins.length>100000)throw Error("Expected up to 100,000 [value, count] pairs");
  let count=0,total=0;
  for(const bin of bins){
    if(!Array.isArray(bin)||bin.length!==2||!bin.every(Number.isSafeInteger)||bin[0]<0||bin[1]<1)
      throw Error("Use nonnegative integers and positive counts");
    count+=bin[1];
    total+=bin[0]*bin[1];
    if(!Number.isSafeInteger(count))throw Error("Too many observations");
  }
  let seen=0,low=null,median=null;
  for(const [value,n] of bins.slice().sort((a,b)=>a[0]-b[0])){
    seen+=n;
    if(low==null&&seen>(count-1)/2)low=value;
    if(seen>count/2){median=low/2+value/2;break;}
  }
  return {count,total,median};
}
function localFields(row,spec){
  const first=spec.fields[0],action=first.match(/^(Created|Spent)/)?.[0];
  if(action&&Object.hasOwn(row,action+"Outputs")){
    const {count,total,median}=distribution(row[action+"Outputs"]);
    if(!Number.isSafeInteger(total))throw Error("Total satoshis exceed safe integer range");
    const result={...row};
    for(const [key,value] of Object.entries({Count:count,Sats:total,MedianSats:median})){
      if(Object.hasOwn(row,action+key))throw Error("Choose either grouped outputs or daily fields");
      result[action+key]=value;
    }
    return result;
  }
  return row;
}
export function dailySeries(spec, rows, now) {
  if (!Array.isArray(rows) || !rows.length || rows.length>10000 || !Number.isSafeInteger(now))
    throw Error("Expected 1–10,000 daily rows");
  const values=[];
  const model=spec.model&&dailyModel(spec.model);
  let previous=-1,missing=0,unfinished=0;
  for (const row of rows) {
    if (row?.asset!==spec.asset || typeof row.time!=="string" ||
        !/^\d{4}-\d\d-\d\d(?:T00:00:00(?:\.0{1,9})?Z)?$/.test(row.time))
      throw Error("Network asset or UTC date mismatch");
    const date=row.time.slice(0,10);
    const time=Date.parse(date+"T00:00:00Z")/1000;
    if (!Number.isSafeInteger(time) || time<=previous || new Date(time*1000).toISOString().slice(0,10)!==date)
      throw Error("Use unique UTC days in increasing order");
    previous=time;
    if (time+networkDay>now) { unfinished++; continue; }
    const source=spec.local?localFields(row,spec):row;
    const fields=spec.fields.map(key=>{
      if (!Object.hasOwn(source,key)) throw Error("Missing field "+key);
      const v=source[key];
      if (v===null || v==="") return null;
      if(Array.isArray(v)&&spec.local&&key.includes("Median")&&!/^(Created|Spent)/.test(key))
        return distribution(v).median;
      if ((typeof v!=="number" && (typeof v!=="string" || v.length>90 || !numeric.test(v))) ||
          !Number.isFinite(+v) || +v<0) throw Error("Invalid "+key+" value");
      if(spec.local&&key!=="PriceUSD"&&key!=="ContractBalanceETH"&&!key.includes("Median")&&!Number.isSafeInteger(+v))
        throw Error("Use an exact integer for "+key);
      return +v;
    });
    const value=fields.includes(null)?null:model?model(time,fields):spec.formula(...fields);
    if (value==null) {missing++;continue;}
    if (!Number.isFinite(value)) throw Error("Invalid metric result");
    values.push({time,value});
  }
  if (!values.length) throw Error("No complete daily values in this range");
  return {values,missing,unfinished};
}

export function readMetricFile(spec, text, now) {
  if (typeof text!=="string" || text.length>8*1024*1024) throw Error("Choose a file up to 8 MiB");
  const content=text.trim();
  if (/^[\[{]/.test(content)) {
    let parsed;
    try {parsed=JSON.parse(content);}catch{throw Error("Invalid JSON file");}
    return dailySeries(spec,Array.isArray(parsed)?parsed:parsed.data,now);
  }
  const lines=content.split(/\r?\n/);
  if(lines.length>10001)throw Error("Use up to 10,000 daily rows");
  const split=line=>line.split(",").map(v=>v.trim().replace(/^"([^"]*)"$/,"$1"));
  const keys=split(lines.shift());
  if (keys.length>250 || new Set(keys).size!==keys.length || !keys.every(k=>/^[\w.]+$/.test(k)))
    throw Error("Invalid or duplicate CSV field");
  for (const key of ["asset","time",...spec.fields]) if(!keys.includes(key)) throw Error("Missing field "+key);
  const rows=lines.map(line=>{
    const parts=split(line);
    if (parts.length!==keys.length) throw Error("Unexpected CSV column count");
    return Object.fromEntries(["asset","time",...spec.fields].map(k=>[k,parts[keys.indexOf(k)]]));
  });
  return dailySeries(spec,rows,now);
}

// A missing UTC day breaks both the average and the intraday carry.
export function metricDays(rows,n) {
  if (!Number.isInteger(n) || n<1 || n>500) throw Error("Use 1–500 days");
  const byDay=new Map();
  let start=0;
  for(let i=0;i<rows.length;i++){
    const {time,value}=rows[i];
    if(i && time!==rows[i-1].time+networkDay)start=i;
    if(i-start+1<n)continue;
    if(n===1){byDay.set(time,value);continue;}
    // Recompute each bounded window so a large value cannot erase later small observations.
    let sum=0,correction=0;
    for(let j=i-n+1;j<=i;j++){
      const add=rows[j].value/n, next=sum+add;
      correction+=Math.abs(sum)>=Math.abs(add)?(sum-next)+add:(add-next)+sum;
      sum=next;
    }
    if(!Number.isFinite(sum+correction))throw Error("Daily average exceeds supported range");
    byDay.set(time,sum+correction);
  }
  return byDay;
}
export function metricPoints(rows, n, bars, minutes, cache) {
  const step=minutes*60;
  if (!Number.isSafeInteger(step) || step<=0 || networkDay%step) throw Error("Choose an interval that divides one UTC day");
  let byDay=cache?.get(n);
  if(!byDay){
    byDay=metricDays(rows,n);
    if(cache?.size>=4)cache.delete(cache.keys().next().value);
    cache?.set(n,byDay);
  }
  return bars.map(({time})=>{
    if (!Number.isSafeInteger(time) || time%step) return null;
    const day=time-time%networkDay;
    return byDay.get(step===networkDay?day:day-networkDay)??null;
  });
}
