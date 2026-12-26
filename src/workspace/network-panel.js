import {isNetwork,metricPoints,networkAsset,networkDay,networkKinds,localNetwork,
  dailySeries,networkSpec,readMetricFile,thresholds} from "./network-metrics.mjs";
import {inherited,lockedItem} from "./object-tree.mjs";
import {studyOrder} from "./studies.js";
import {fundLists,fundSpec,fundOption,fundSeries,fundExample,isFundMetric,fundAverages} from "./financials.mjs";

// Never include provider bodies or imported files in saved workspaces or templates.
const records=new Map(), maximum=80;
const keyOf=(spec,mode)=>[mode,spec.asset,spec.kind,spec.threshold,spec.fund??""].join("/");
const date=time=>new Date(time*1000).toISOString().slice(0,10);
const reportURL="https://bitcoin.gob.sv/api/v1/wallet/ONBTC";
// SHA-256 of the National Bitcoin Office's sorted address keys, joined by LF.
// A change of address coverage needs review before combining the histories.
const addressSet="4f0ddfab0e4eae6a0d8c5a0c0c3f01047c1ad7a0b0ea970008b2d66142630e6d";
const reserve=s=>s.fields[0]==="ONBTCBalanceSats";

// Net changes are per address. An internal transfer can appear at both ends.
// Check its shared block metadata, then include each distinct address leg once.
export function walletDays(wallet,now){
  const day=t=>t-t%networkDay;
  const entries=Object.entries(wallet);
  const valid=n=>Number.isSafeInteger(n)&&n>=0;
  if(!valid(now)||!entries.length||entries.length>1000)throw Error("Invalid wallet report");
  let first=Infinity,end=day(now),expected=0,legs=0;
  const changes=new Map(),transactions=new Map();
  for(const [key,address] of entries){
    const {stats,transactions:txs,lastSync}=address??{};
    if(!/^[A-Za-z0-9]{20,90}$/.test(key)||key!==address?.address||!Array.isArray(txs)||
        !valid(lastSync)||lastSync<1231006505000||lastSync>=(now+1)*1000||
        txs.length!==stats?.tx_count||!valid(stats.funded_txo_sum)||!valid(stats.spent_txo_sum)||
        stats.spent_txo_sum>stats.funded_txo_sum)
      throw Error("Incomplete address history or invalid sync time");
    end=Math.min(end,day(Math.floor(lastSync/1000)));
    const seen=new Set();
    let sum=0;
    for(const tx of txs){
      const {txid,time,height,tx_position:position,value}=tx??{};
      if(typeof txid!=="string"||!/^[\da-f]{64}$/.test(txid)||seen.has(txid)||!valid(height)||height===0||
          !valid(position)||!valid(time)||time<1231006505||time*1000>lastSync||!Number.isSafeInteger(value))
        throw Error("Invalid or duplicate confirmed transaction");
      const block=height+"/"+position+"/"+time;
      if(transactions.has(txid)&&transactions.get(txid)!==block)throw Error("Inconsistent transfer details");
      transactions.set(txid,block);
      seen.add(txid);
      legs++;
      const t=day(time),delta=(changes.get(t)??0)+value;
      first=Math.min(first,t);
      sum+=value;
      if(!Number.isSafeInteger(sum)||!Number.isSafeInteger(delta))throw Error("Unsafe wallet amount");
      changes.set(t,delta);
    }
    if(sum!==stats.funded_txo_sum-stats.spent_txo_sum)throw Error("Address balance does not reconcile");
    expected+=sum;
    if(!valid(expected))throw Error("Unsafe wallet balance");
  }
  if(first>=end||day(now)-first>10000*networkDay)throw Error("No supported complete wallet days");
  const rows=[];
  let balance=0;
  for(let t=first;t<end;t+=networkDay){
    balance+=changes.get(t)??0;
    if(!valid(balance))throw Error("Invalid cumulative wallet balance");
    rows.push({asset:"btc",time:date(t),ONBTCBalanceSats:balance});
  }
  for(const [time,delta] of changes)if(time>=end)balance+=delta;
  if(balance!==expected)throw Error("Wallet balance does not reconcile");
  return {rows,addresses:entries.length,transactions:transactions.size,legs};
}

export async function readNetworkFiles(spec,text,now,prices){
  const raw=reserve(spec)&&text.trimStart().startsWith("{");
  if(text.length>8*1024*1024)throw Error("Choose a file up to 8 MiB");
  let wallet;
  if(raw){
    try{wallet=JSON.parse(text);}catch{throw Error("Invalid JSON file");}
  }
  if(!wallet||Object.hasOwn(wallet,"data")){
    if(prices!=null)throw Error("Use a separate price file only with an ONBTC wallet report");
    return readMetricFile(spec,text,now);
  }
  const keys=Object.keys(wallet).sort();
  const bytes=new TextEncoder().encode(keys.join("\n"));
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
  if(hash!==addressSet)throw Error("Wallet addresses differ from the reviewed ONBTC list. Check the report source.");
  const {rows,addresses,transactions}=walletDays(wallet,now);
  if(spec.unit==="USD"){
    if(prices==null)throw Error("Choose a daily BTC price file for the USD balance");
    const quotes=readMetricFile(networkSpec("Network · Daily USD price","btc"),prices,now);
    const byDate=new Map(quotes.values.map(v=>[date(v.time),v.value]));
    for(const row of rows)row.PriceUSD=byDate.get(row.time)??null;
  }
  return {...dailySeries(spec,rows,now),summary:addresses+" addresses · "+transactions+" transactions"};
}
function put(key,row) {
  if(!records.has(key)&&records.size>=maximum)
    throw Error("Network data limit reached. Clear unused rows or reload this tab.");
  records.set(key,row);
}
function readProvider(spec,api,refresh=false) {
  if(spec.local)throw Error("Choose a local daily file");
  const key=keyOf(spec,"provider"), current=records.get(key);
  const today=Math.floor(Date.now()/(networkDay*1000));
  if(current?.promise || current && !refresh && (current.error||current.day===today))return current;
  const entry={day:today};
  put(key,entry);
  const params=new URLSearchParams({asset:spec.asset,kind:spec.kind,threshold:spec.threshold});
  entry.promise=api("/api/next/network?"+params).then(result=>{
    if(result.asset!==spec.asset||result.kind!==spec.kind||result.threshold!==spec.threshold||
        !Array.isArray(result.values)||!result.values.length)throw Error("Unexpected network data");
    const {values,missing,unfinished,tier}=result;
    Object.assign(entry,{values,missing,unfinished,tier});
  }).catch(error=>{entry.error=error.message;}).finally(()=>{delete entry.promise;});
  return entry;
}

export function clearProvider() {
  for(const key of records.keys())if(key.startsWith("provider/"))records.delete(key);
}

export function prepareNetwork(tile,cell,api,enabled,repaint) {
  tile.networkValues=null;
  tile.networkNotes=[];
  tile.networkUnits=null;
  if(!cell.nextStudies?.some(s=>isNetwork(s.kind)))return;
  tile.networkUnits=new Map();
  tile.networkPending??=new Set();
  const asset=networkAsset(cell.pair);
  const needed=new Set(cell.nextStudies.filter(s=>!s.hidden&&inherited(cell,"n/"+s.id).shown&&
    (!s.intervals||s.intervals.includes(Number(cell.interval)))).map(s=>s.id));
  for(let i=0;i<cell.nextStudies.length;i++){
    const size=needed.size;
    for(const s of cell.nextStudies)if(needed.has(s.id))needed.add(s.source);
    if(size===needed.size)break;
  }
  tile.networkValues=s=>{
    const empty=()=>Array(tile.bars.length).fill(null);
    if(!needed.has(s.id))return empty();
    try {
      const spec=s.fund===undefined?networkSpec(s.kind,asset,s.network.threshold):fundSpec(s.kind,fundOption(s),asset);
      tile.networkUnits.set(s.id,spec.unit);
      const step=Number(cell.interval)*60;
      if(!Number.isSafeInteger(step)||step<=0||networkDay%step)throw Error("Choose an interval that divides one UTC day");
      const {mode}=s.network;
      if(mode==="provider" && !enabled)throw Error("Coin Metrics disabled in Data sources");
      const entry=mode==="file"?records.get(keyOf(spec,mode)):readProvider(spec,api);
      if(!entry)throw Error("Reload the daily file in Studies → Network data");
      if(entry.promise){
        const task=entry.promise;
        if(!tile.networkPending.has(task)){
          tile.networkPending.add(task);
          task.then(()=>{
            tile.networkPending.delete(task);
            if(tile.alive && tile.bars?.length)repaint(tile);
          });
        }
        throw Error("Loading Coin Metrics…");
      }
      if(entry.error)throw Error(entry.error);
      if(spec.fund&&entry.incomplete)tile.networkNotes.push(spec.title+" · "+entry.summary);
      const averages=entry.averages??=new Map();
      if(spec.fund&&!averages.has(s.n)){
        if(averages.size>=4)averages.delete(averages.keys().next().value);
        averages.set(s.n,fundAverages(entry.values,s.n));
      }
      const values=metricPoints(entry.values,s.n,tile.bars,Number(cell.interval),averages);
      if(!values.some(Number.isFinite))throw Error("No matching completed days. Data through "+date(entry.values.at(-1).time)+" UTC. Check history and smoothing.");
      const last=tile.bars.at(-1).time;
      const required=last-last%networkDay-(step===networkDay?0:networkDay);
      if(entry.values.at(-1).time<required&&required+networkDay<=Date.now()/1000)
        tile.networkNotes.push(spec.title+" · data through "+date(entry.values.at(-1).time)+" UTC");
      return values;
    }catch(e){
      tile.networkNotes.push(s.kind+" · "+e.message);
      return empty();
    }
  };
}

export function networkPanel(x,editing,before,commitSpecial) {
  const {el,btn,field,bar,select,input,api,c,t}=x;
  const asset=networkAsset(c.pair);
  const panel=el("details","","nxNetwork"),info=el("p"),feedback=el("p"),description=el("small");
  feedback.setAttribute("role","status");
  const kinds=networkKinds.filter(kind=>{
    if(kind===editing?.kind||asset==="eth"&&isFundMetric(kind))return true;
    try{networkSpec(kind,asset,thresholds(kind)[0]??"");return true;}catch{return false;}
  });
  const initial=editing??x.state.openNetwork;
  const kind=select(kinds.map(k=>[k,k.slice("Network · ".length)]),initial?.kind);
  const names=fundLists[asset]??[];
  const fund=select([...(asset==="btc"?[["","Tracked wallets"]]:[]),
    [asset+"/US","US spot basket ("+names.length+")"],...names.map(name=>[asset+"/"+name,name])],initial?.fund);
  const fundField=field("ETF coverage",fund);
  const customFund=()=>isFundMetric(kind.value)&&!!names.length&&!!fund.value;
  const mode=select([["provider","Coin Metrics"],["file","Local CSV or JSON"]],editing?.network.mode);
  const cutoff=select([]),n=input(editing?.n??1,"number"),color=input(editing?.color??"#57dcba","color");
  const averageField=field("SMA days",n);
  const style=select([["line","Line"],["histogram","Columns"]],editing?.network.style??(initial?.kind?.includes("ETF flows")?"histogram":"line"));
  const file=input("","file"),thresholdField=field("Balance or transfer threshold",cutoff);
  file.accept=".csv,.json";file.setAttribute("aria-label","Daily file");
  const priceFile=input("","file"),priceField=field("Daily BTC prices · asset,time,PriceUSD",priceFile);
  priceFile.accept=".csv,.json";
  const walletInfo=el("div"),reportLink=el("a","Open ONBTC report ↗");
  reportLink.href=reportURL;
  reportLink.style.color="var(--green)";
  reportLink.target="_blank";
  reportLink.rel="noopener noreferrer";
  walletInfo.append(reportLink,el("small"," Save the official JSON and select it as the daily file. XA checks the address list and totals. Use only a trusted report. No automatic downloads."),priceField);
  n.min=1;n.max=500;n.step=1;
  let inventory,revision=0;
  const labels=new Map([...kind.options].map(option=>[option.value,option.textContent]));
  function labelChoices() {
    for(const item of kind.options){
      let available=false;
      const options=thresholds(item.value);
      if(inventory&&mode.value==="provider")for(const choice of options.length?options:[""]){
        try{if(networkSpec(item.value,asset,choice).fields.every(k=>inventory.names.includes(k)))available=true;}catch{}
      }
      item.textContent=labels.get(item.value)+(localNetwork(item.value)||asset==="eth"&&isFundMetric(item.value)||inventory&&mode.value==="provider"&&!available?" · file required":"");
    }
  }
  const spec=()=>customFund()?fundSpec(kind.value,fund.value,asset):networkSpec(kind.value,asset,cutoff.value);
  const example=btn("Example holdings",()=>x.download("ETF-example.json",fundExample(spec())));
  const specKey=()=>keyOf(spec(),mode.value);
  const message=(msg,bad=false)=>{feedback.className=bad?"nxBad":"";feedback.textContent=msg;};
  function thresholdsForKind(selected) {
    cutoff.replaceChildren();
    for(const value of thresholds(kind.value)){
      const label=kind.value.includes("supply share")?"1 in "+value:
        kind.value.includes("native balance")?value+" "+asset?.toUpperCase():"$"+value;
      cutoff.add(new Option(label,value));
    }
    if(selected)cutoff.value=selected;
    thresholdField.hidden=!cutoff.options.length;
  }
  function describe() {
    revision++;
    const localFund=customFund();
    const averageName=localFund?"SMA reports":"SMA days";
    averageField.firstChild.textContent=averageName;
    n.setAttribute("aria-label",averageName);
    fundField.hidden=!isFundMetric(kind.value)||!names.length;
    file.multiple=localFund;
    example.hidden=!localFund;
    mode.options[0].disabled=localNetwork(kind.value)||localFund;
    if(mode.options[0].disabled)mode.value="file";
    clear.hidden=mode.value!=="file";
    labelChoices();
    const provider=mode.value==="provider";
    file.hidden=provider;
    walletInfo.hidden=true;
    check.hidden=!provider;
    refresh.hidden=!provider;
    message("");
    info.textContent="";
    description.textContent="";
    try{
      const s=spec();
      walletInfo.hidden=!reserve(s);
      priceField.hidden=s.unit!=="USD";
      info.textContent=asset.toUpperCase()+" · "+s.title+" · "+s.unit+" · Daily UTC";
      if(localFund){
        const issuer=asset==="btc"?"IBIT":"ETHA";
        description.textContent="CSV · "+s.fields.join(",")+" · Use "+asset+" and YYYY-MM-DD. "+
          (s.basket?"Each day requires "+names.join(", ")+". ":"Choose "+s.ticker+" holdings. ")+
          (s.flow?"Flow is the change since the previous report, including gaps. Partial dates reset the comparison. ":"")+
          (s.usd?"XA multiplies native "+(s.flow?"change":"holdings")+" by that day’s USD price. ":"")+
          (s.ticker===issuer?"You can also select dated "+issuer+" issuer CSVs. USD uses the reported value and implied unit price. ":"")+
          "Import authorized reports only. Up to 500 files, 8 MiB total. Matching studies share data in this tab until cleared or reloaded.";
      }else description.textContent=(provider?"Fields · ":"CSV header · asset,time,")+s.fields.join(",")+
        (s.local?" · "+s.local:"")+
        (s.model==="scarcity"?" · Supply divided by trailing 365 days of issuance.":
          s.model?" · XA rolling model fitted to the prior 365 complete BTC closes using days since 3 January 2009.":"")+
        (s.title.startsWith("ETF ")?" · Aggregate tracked ETF wallets. No fund or country filter.":"")+
        (provider?" · Requests share a 15 minute cache.":" · Rows must use "+asset+" and YYYY-MM-DD in ascending order. Replacing or clearing this file affects matching studies in this tab. Files are cleared on reload.");
      const existing=records.get(specKey());
      if(existing?.values)message((existing.summary?existing.summary+" · ":"")+existing.values.length+" days · "+date(existing.values[0].time)+" to "+date(existing.values.at(-1).time)+
        " · "+existing.missing+" missing or warming up · "+existing.unfinished+" unfinished");
      if(existing?.error)message(existing.error,true);
      if(provider&&!x.app().networkEnabled)message("Coin Metrics is off in Data sources. Local files remain available.",true);
      else if(provider && inventory){
        const missing=s.fields.filter(key=>!inventory.names.includes(key));
        if(missing.length)message(inventory.tier+" access lacks "+missing.join(", ")+". Select a local file or another metric.",true);
        else if(!existing)message(inventory.tier+" · daily fields available");
      }
    }catch(error){message(error.message,true);}
  }
  function repaint() {
    for(const tile of x.tiles())if(tile.alive && x.cell(tile.i).nextStudies?.some(s=>isNetwork(s.kind)))x.renderStyledPlots(tile);
  }
  const check=btn("Check available data",async()=>{
    if(!x.app().networkEnabled)throw Error("Coin Metrics is off in Data sources");
    const token=revision;
    const result=await api("/api/next/network?"+new URLSearchParams({asset}));
    if(token!==revision||!x.live()||!x.app().networkEnabled)return;
    inventory=result;
    labelChoices();
    describe();
  });
  const refresh=btn("Refresh data",()=>load(false)),apply=btn(editing?"Update network study":"Add network study",()=>load(true),true);
  const clear=btn("Clear file",()=>{
    if(mode.value!=="file")return;
    records.delete(specKey());file.value=priceFile.value="";describe();repaint();
  });
  async function load(add) {
    const item=spec(), key=specKey(), token=revision, days=+n.value;
    if(!Number.isInteger(days)||days<1||days>500)throw Error("Choose 1–500 "+(item.fund?"reports":"days"));
    if(editing&&lockedItem(c,"n/"+editing.id))throw Error("Unlock this study before editing");
    if(add&&!editing&&(c.nextStudies?.length??0)>=32)throw Error("Use up to 32 studies");
    const keep=JSON.stringify(c.nextStudies);
    const valid=()=>x.live()&&x.cell(t.i)===c&&networkAsset(c.pair)===asset&&token===revision&&key===specKey()&&JSON.stringify(c.nextStudies)===keep;
    try{
      let entry;
      if(mode.value==="file"){
        const picked=file.files[0],prices=priceFile.files[0];
        entry=records.get(key);
        if(prices&&!picked)throw Error("Choose the ONBTC wallet report with the BTC price file");
        if(picked){
          if(item.fund){
            const reports=[...file.files];
            if(reports.length>500||reports.reduce((n,f)=>n+f.size,0)>8*1024*1024)
              throw Error("Choose up to 500 files and 8 MiB in total");
            const texts=await Promise.all(reports.map(f=>f.text()));
            if(!valid())return;
            entry=fundSeries(item,texts,Math.floor(Date.now()/1000));
          }else{
            if(picked.size>8*1024*1024||prices?.size>8*1024*1024)throw Error("Choose files up to 8 MiB each");
            const [text,quotes]=await Promise.all([picked.text(),prices?.text()]);
            if(!valid()||file.files[0]!==picked||priceFile.files[0]!==prices)return;
            entry=await readNetworkFiles(item,text,Math.floor(Date.now()/1000),quotes);
          }
          if(!valid()||file.files[0]!==picked||priceFile.files[0]!==prices)return;
          if(editing&&lockedItem(c,"n/"+editing.id))throw Error("Unlock this study before editing");
          put(key,entry);
        }
        if(!entry)throw Error("Choose a matching CSV or JSON file");
      }else{
        if(!x.app().networkEnabled)throw Error("Coin Metrics is off in Data sources");
        message("Loading daily data…");
        entry=readProvider(item,api,!add || !!records.get(key)?.error);
        await entry.promise;
        if(!valid()||!x.app().networkEnabled||entry!==records.get(key))return;
        if(entry.error){repaint();throw Error(entry.error);}
      }
      if(!valid())return;
      describe();
      if(!add){repaint();return;}
      if(editing&&lockedItem(c,"n/"+editing.id))throw Error("Unlock this study before editing");
      const draft={...editing,kind:item.kind,n:days,id:editing?.id??crypto.randomUUID(),color:color.value,
        source:"close",binding:{kind:"bar",field:"close"},overlay:false,
        network:{mode:mode.value,threshold:item.threshold,style:style.value}};
      if(item.fund)draft.fund=item.fund;
      else delete draft.fund;
      const list=c.nextStudies??[];
      const next=editing?list.map(s=>s.id===editing.id?draft:s):[...list,draft];
      studyOrder(next);
      if(editing&&commitSpecial){
        commitSpecial(draft,(dest,tile,study)=>{
          const asset=networkAsset(dest.pair),step=Number(dest.interval)*60;
          if(!Number.isSafeInteger(step)||step<=0||networkDay%step)throw Error("Choose an interval that divides one UTC day");
          const spec=study.fund===undefined?networkSpec(study.kind,asset,study.network.threshold):fundSpec(study.kind,fundOption(study),asset);
          if(study.network.mode==="file"&&!records.has(keyOf(spec,"file")))throw Error("Load the matching data file for "+dest.pair);
        });
        repaint();
      }else{
        c.nextStudies=next;
        x.recordChartEdit(t,before);x.save();repaint();x.show("Studies");
      }
    }catch(error){if(x.live()&&token===revision)message(error.message,true);}
  }
  kind.onchange=()=>{thresholdsForKind();file.value=priceFile.value="";describe();};
  fund.onchange=()=>{file.value="";describe();};
  cutoff.onchange=()=>{file.value="";describe();};
  mode.onchange=()=>{clear.hidden=mode.value!=="file";labelChoices();describe();};
  n.oninput=style.onchange=color.oninput=file.onchange=priceFile.onchange=()=>{revision++;message("");};
  const heading=el("summary",editing?"Edit network data":"Network data · daily metrics");
  panel.append(heading);
  if(asset){
    thresholdsForKind(editing?.network.threshold);
    panel.append(bar(field("Network study",kind),thresholdField,fundField,field("Data source",mode),averageField,
      field("Network style",style),field("Network color",color),check,refresh,file,example,clear,apply),info,walletInfo,description,feedback,
      el("small","Daily charts use completed UTC days. Intraday charts show the previous UTC day. Provider history can be revised. Network studies are excluded from alerts and replay."));
    clear.hidden=mode.value!=="file";
    describe();
  }else panel.append(el("p","Open a supported cryptocurrency pair to use network data."));
  if(editing)panel.append(btn("Cancel edit",()=>x.show("Studies")));
  panel.open=!!editing||!!x.state.openNetwork;
  if(x.state.openNetwork)requestAnimationFrame(()=>{if(x.live()&&panel.isConnected)panel.scrollIntoView({block:"nearest"});});
  delete x.state.openNetwork;
  return panel;
}
