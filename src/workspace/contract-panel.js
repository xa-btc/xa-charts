import {contractKinds,contractLabel,contractStyles,contractMetrics,contractGroup,contractIntervals,contractQuery,
  contractPoints,checkContractBar,gate,bitget,isContract} from "./contract-studies.mjs";
import {inherited,lockedItem} from "./object-tree.mjs";
import {studyOrder} from "./studies.js";

// Saved workspaces carry display settings only. Reads and automatic updates
// must be enabled in this tab. No timers run for inactive market histories.
const records=new Map();
const panels=new Set();
function notify(key){for(const update of panels)update(key);}
const keyOf=q=>[q.market,q.series,q.minutes].join("/");
const base=pair=>pair.split("-")[0];
const stamp=t=>new Date(t*1000).toISOString().slice(0,16).replace("T"," ")+" UTC";
function permitted(state,market){
  const [venue,pair]=market.split("/");
  return !state.disabledVenues?.includes(venue)&&state.catalogs?.[venue]?.some(p=>p.pair===pair);
}
export function forgetContracts(state,changed){
  for(const [key,r] of records)if(!permitted(state,r.q.market)){
    r.cancel?.abort();
    records.delete(key);
  }
  if(changed)notify();
}
function read(q,api){
  const key=keyOf(q);
  let r=records.get(key);
  if(r?.task)return r.task;
  if(!r){
    if(records.size>=64)throw Error("Clear an unused perpetual history or reload this tab");
    r={q,auto:false};
    records.set(key,r);
  }
  r.cancel=new AbortController();
  const cancel=r.cancel;
  r.error="";
  r.task=Promise.resolve().then(()=>api("/api/next/contract-chart?"+new URLSearchParams({...q,read:"1"}),{signal:cancel.signal}))
    .then(data=>{
      if(cancel.signal.aborted||records.get(key)!==r)return;
      if(data.market!==q.market||data.series!==q.series||data.minutes!==q.minutes||!Number.isSafeInteger(data.asOf)||
          !Array.isArray(data.rows)||!data.rows.length||data.rows.length>100||
          data.rows.some((p,i)=>!Number.isSafeInteger(p?.time)||p.time<=0||p.time+q.minutes*60>data.asOf||i&&p.time<=data.rows[i-1].time))
        throw Error("Unexpected perpetual history");
      r.data=data;
    }).catch(e=>{
      r.error=e.message;r.auto=false;r.data=null;
    }).finally(()=>{r.task=null;r.cancel=null;r.next=Date.now()+60000;notify(key);}).then(()=>r);
  notify(key);
  return r.task;
}

export function contractDue(t,state){
  if(!t.contractKeys?.size)return false;
  return [...t.contractKeys.keys()].some(key=>{
    const r=records.get(key);
    if(!r)return true;
    return !permitted(state,r.q.market)||t.contractKeys.get(key)!==(r.data??r.error)||
      (r.task?!t.contractPending?.has(r.task):r.auto&&Date.now()>=r.next&&!document.hidden);
  });
}
export function prepareContracts(t,c,state,api,repaint){
  t.contractData=null;
  t.contractNotes=[];
  t.contractKeys=null;
  if(!c.nextStudies?.some(s=>isContract(s.kind))){t.contractCache=null;return;}
  t.contractKeys=new Map();
  t.contractData=new Map();
  const minutes=Number(c.interval);
  const needed=new Set(c.nextStudies.filter(s=>!s.hidden&&inherited(c,"n/"+s.id).shown&&
    (!s.intervals||s.intervals.includes(minutes))).map(s=>s.id));
  try{
    for(const s of studyOrder(c.nextStudies).reverse())if(needed.has(s.id))needed.add(s.source);
  }catch{return;}
  const old=t.contractCache;
  const cache=t.contractCache=new Map();
  for(const study of c.nextStudies){
    if(!isContract(study.kind)||!needed.has(study.id))continue;
    try{
      checkContractBar(study,minutes);
      if(t.sessionAt)throw Error("Use original UTC bars");
      const q=contractQuery(study),key=keyOf(q),r=records.get(key);
      if(base(q.market.split("/")[1])!==base(c.pair))throw Error("Select a matching contract for "+c.pair);
      if(!permitted(state,q.market))throw Error(q.market+" unavailable or disabled");
      if(!r)throw Error("Edit to load "+q.market+" in this tab");
      t.contractKeys.set(key,r.data??r.error);
      if(r.error)throw Error(r.error+" · Edit to retry");
      if(r.auto&&!r.task&&Date.now()>=r.next&&!document.hidden)read(q,api);
      if(r.task){
        t.contractPending??=new Set();
        const task=r.task;
        if(!t.contractPending.has(task)){
          t.contractPending.add(task);
          task.then(()=>{
            t.contractPending.delete(task);
            if(t.alive&&t.bars.length&&t.contractKeys?.has(key))repaint(t);
          });
        }
      }
      if(!r.data)throw Error("Loading "+q.market);
      const signature=JSON.stringify([study.kind,study.contract,study.color,minutes,t.bars.length,t.bars[0]?.time,t.bars.at(-1)?.time]);
      let saved=old?.get(study.id);
      if(!saved||saved.data!==r.data||saved.signature!==signature||
          saved.times.some((time,i)=>time!==t.bars[i].time)){
        saved={data:r.data,signature,times:t.bars.map(b=>b.time),result:contractPoints(study,minutes,t.bars,r.data.rows)};
      }
      cache.set(study.id,saved);
      t.contractData.set(study.id,saved.result);
      if(!saved.result.count)throw Error("No matching completed bars · "+q.market+" through "+stamp(r.data.rows.at(-1).time));
    }catch(e){t.contractNotes.push(study.kind+" · "+e.message);}
  }
}

export function contractPanel(x,editing,refresh,commitSpecial){
  const {c,t,el,bar,btn,field,select,input}=x;
  const panel=el("details","","nxContracts");
  const initial=editing?.kind??x.state.openContract;
  delete x.state.openContract;
  panel.open=!!initial;
  const old=editing?.contract;
  const kind=select(contractKinds,initial);
  const market=select([]),metric=select([]),resolution=select([]),style=select([]);
  const up=input(editing?.color??"#46cfaa","color"),down=input(old?.down??"#ed7788","color");
  const auto=input(false,"checkbox"),notes=el("small"),status=el("p");
  status.setAttribute("role","status");
  const interval=field("Report interval",resolution),negative=field("Negative or down",down);
  const list=(node,choices,prior)=>{
    node.replaceChildren(...choices.map(([v,label])=>new Option(label,v)));
    if(choices.some(([v])=>String(v)===String(prior)))node.value=prior;
  };
  const draft=()=>({...editing,kind:kind.value,n:1,source:"close",binding:{kind:"bar",field:"close"},
    color:up.value,overlay:false,contract:{market:market.value,metric:metric.value,minutes:+resolution.value,style:style.value,down:down.value}});
  const message=(msg,bad=false)=>{status.textContent=msg;status.className=bad?"nxBad":"";};
  let revision=0,busy=false;
  const stored=()=>market.value?records.get(keyOf(contractQuery(draft()))):null;
  function paint(){
    if(busy)return;
    const entry=stored();
    if(!market.value)return message(market.disabled?"No enabled "+base(c.pair)+" perpetual available for this study. Check Data sources.":
      "Choose a contract for "+base(c.pair)+" to replace "+(old?.market??"the unavailable market")+".",true);
    if(entry?.error)return message(entry.error+" · Refresh stopped",true);
    if(entry?.task)return message("Loading "+market.value+"…");
    const history=entry?.data;
    message(history?history.rows.length+" reports · "+stamp(history.rows[0].time)+" to "+stamp(history.rows.at(-1).time)+
      " · Read "+stamp(history.asOf)+(entry.auto?" · Updating every minute":" · Snapshot"):"No reports loaded in this tab.");
  }
  function describe(sourceChanged){
    revision++;
    const group=contractGroup(metric.value),paid=group==="paid";
    interval.hidden=paid;
    negative.hidden=style.value==="line";
    let problem="";
    if(market.value){
      try{checkContractBar(draft(),Number(c.interval));}
      catch(e){problem=e.message;}
    }
    const entry=stored();
    if(sourceChanged)auto.checked=!!entry?.auto;
    const help={
      contracts:"Outstanding contracts, as reported by Gate.io.",usd:"Provider-reported USD value of open interest.",
      change:"Contract change from the prior completed chart bar.",usdChange:"Change in reported USD notional, including price moves.",
      paid:"Most recent settled rate in each chart bar. Empty bars have no payment.",sum:"Sum of reported settlement percentages within each bar, without compounding.",
      last:"Last funding rate from each contract statistics report. This series can repeat between payments.",
      mark:"Exchange mark price, in USDT. Mark candles use only complete exchange bars.",
      premium:"Exchange premium close × 100. A negative number is a discount to the index.",
      total:"Long and short liquidations added together.",long:"Long positions liquidated in USD.",short:"Short positions liquidated in USD.",
      net:"Long minus short liquidations in USD. Negative values indicate more shorts were liquidated."
    }[metric.value];
    notes.textContent=problem||[help,Number(resolution.value)>Number(c.interval)?"Reports appear only on the last bar of each reporting interval.":"",
      style.value==="line"?"Isolated or gapped reports use dots.":"",
      "Up to 100 reports. Matching studies share data and refresh settings in this tab. Reload clears both. Excluded from alerts and replay."].filter(Boolean).join(" ");
    apply.disabled=reload.disabled=busy||!!entry?.task||!market.value||!!problem;
    auto.disabled=busy||!market.value||!!problem||!!entry?.task;
    metric.disabled=resolution.disabled=!market.value;
    clear.disabled=busy||!entry;
    paint();
  }
  function intervals(first=false){
    const group=contractGroup(metric.value),widths=contractIntervals(group);
    const defaultWidth=widths.filter(n=>n<=Number(c.interval)&&Number(c.interval)%n===0).at(-1)??widths[0];
    list(resolution,widths.map(n=>[n,n+" min"]),first&&old?old.minutes:defaultWidth);
    describe(true);
  }
  function metrics(first=false){
    list(metric,contractMetrics(kind.value,market.value.split("/")[0]),first?old?.metric:metric.value);
    intervals(first);
  }
  const available=()=>[gate,bitget].filter(v=>contractMetrics(kind.value,v).length)
      .map(venue=>venue+"/"+base(c.pair)+"-USDT").filter(name=>permitted(x.app(),name));
  function choices(first=false,changed=false){
    const names=available(),prior=first?old?.market:market.value;
    const options=names.map(m=>[m,m]);
    if(!names.length||(prior||changed)&&!names.includes(prior))options.unshift(["",names.length?"Choose contract":"No matching contract"]);
    list(market,options,prior??x.market);
    market.disabled=!names.length;
    if(changed&&prior===market.value)return paint();
    const defaults={"Open Interest":"line","Funding Rate":"histogram","Mark Price":"candle","Premium Index":"line","Liquidations":"histogram"};
    const labels={line:"Line",candle:"Candlesticks",histogram:"Columns"};
    list(style,contractStyles(kind.value).map(k=>[k,labels[k]]),first&&old?old.style:defaults[kind.value]);
    metrics(first);
  }
  function redraw(){
    for(const tile of x.tiles())if(tile.alive&&tile.bars.length&&x.cell(tile.i).nextStudies?.some(s=>isContract(s.kind)))x.renderStyledPlots(tile);
  }
  async function load(add){
    if(busy)return;
    const item={...draft(),id:editing?.id??crypto.randomUUID()},q=contractQuery(item);
    const list=c.nextStudies??[],keep=JSON.stringify(list);
    const next=editing?list.map(s=>s.id===editing.id?item:s):[...list,item];
    const valid=()=>x.live()&&x.cell(t.i)===c&&revision===token&&JSON.stringify(c.nextStudies??[])===keep;
    const locked=()=>editing&&lockedItem(c,"n/"+editing.id);
    busy=true;
    describe(false);
    const token=revision;
    message("Checking "+q.market+"…");
    try{
      if(locked())throw Error("Unlock this study before editing");
      if(!permitted(x.app(),q.market))throw Error("Source disabled");
      if(add)studyOrder(next);
      checkContractBar(item,Number(c.interval));
      const current=stored();
      const r=add&&current?.data&&!current.task&&(!auto.checked||Date.now()<current.next)?current:await read(q,x.api);
      if(!valid())return;
      if(locked())throw Error("Unlock this study before editing");
      if(records.get(keyOf(q))!==r||!permitted(x.app(),q.market))throw Error("Source changed during request");
      if(r.error)throw Error(r.error);
      const synced=add&&editing&&commitSpecial;
      if(synced){
        commitSpecial(item,(dest,tile,study)=>{
          checkContractBar(study,Number(dest.interval));
          if(tile.sessionAt)throw Error("Use original UTC bars");
          if(base(q.market.split("/")[1])!==base(dest.pair))throw Error("Select a matching contract for "+dest.pair);
        });
      }else if(add)c.nextStudies=next;
      r.auto=auto.checked;
      redraw();
      if(add){if(!synced)refresh();}
      else{busy=false;describe(true);}
    }catch(e){if(valid()){busy=false;describe(true);message(e.message,true);redraw();}}
    finally{if(busy){busy=false;if(x.live())describe(true);}}
  }
  // The panel owns these disabled states, including after a request settles.
  function action(label,fn,primary=false){
    const button=el("button",label,primary?"nxAction":"");
    button.type="button";
    button.onclick=x.safe(fn);
    return button;
  }
  const apply=action(editing?"Update perpetual study":"Load and add",()=>load(true),true);
  const reload=action("Read reports",()=>load(false));
  const clear=action("Clear reports",()=>{
    const q=contractQuery(draft()),key=keyOf(q);
    records.get(key)?.cancel?.abort();records.delete(key);describe(true);redraw();
  });
  const update=key=>{
    if(!x.live())return;
    if(!key){
      const current=[...market.options].map(o=>o.value).filter(Boolean);
      if(current.join()!==available().join())choices(false,true);
    }
    else if(!busy&&market.value&&key===keyOf(contractQuery(draft())))describe(true);
  };
  panels.add(update);
  x.dispose(()=>panels.delete(update));
  kind.onchange=()=>choices();
  market.onchange=()=>metrics(!!old&&kind.value===editing.kind&&!metric.value);
  metric.onchange=()=>intervals();
  resolution.onchange=()=>describe(true);
  style.onchange=up.oninput=down.oninput=()=>describe(false);
  auto.onchange=()=>{
    revision++;
    const entry=stored();
    if(entry?.data)entry.auto=auto.checked;
    paint();
  };
  panel.append(el("summary","Perpetual studies · funding, open interest, mark, premium and liquidations"),
    bar(field("Perpetual study",kind),field("Perpetual market",market),field("Measure",metric),interval,
      field("Perpetual style",style),field("Series or up",up),negative,field("Refresh 1m",auto),apply,reload,clear),notes,status);
  if(editing)panel.append(btn("Cancel edit",()=>x.show("Studies")));
  choices(true);
  if(initial)requestAnimationFrame(()=>{if(x.live()&&panel.isConnected)panel.scrollIntoView({block:"nearest"});});
  return panel;
}
