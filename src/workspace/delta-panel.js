import {deltaAnchors,deltaCandles,deltaInterval,deltaKinds,deltaLabel,deltaSources,isDelta} from "./volume-delta.mjs";
import {flowMode} from "./capabilities.mjs";
import {inherited,lockedItem} from "./object-tree.mjs";
import {studyOrder} from "./studies.js";
import {candleChartKey} from "/chart-stream.js";
import {mergeCandlePage} from "/market-price.js";

// Keep one bounded source per resolution on this chart, including when
// multiple studies share it. Raw bars and trades never enter a workspace.
const limit=12000;
export function clearDelta(t){
  for(const source of t.deltaSources?.values()??[])source.pending?.abort();
  t.deltaSources?.clear();
}
// Existing chart subscriptions take precedence over optional intrabar feeds.
// The chart endpoint accepts 64 distinct venue/pair/interval keys per page.
export function deltaSubscriptions(tiles,cell){
  const wanted=new Map(tiles.map(t=>[candleChartKey(cell(t.i)),cell(t.i)]));
  for(const t of tiles)for(const source of t.deltaSources?.values()??[]){
    if(wanted.size>=64)break;
    if(source.interval&&!source.error&&source.rows.length)
      wanted.set(candleChartKey(source),source);
  }
  return [...wanted.values()];
}
export function applyDeltaFeed(t,updates){
  let changed=false;
  for(const source of t.deltaSources?.values()??[]){
    if(!source.interval||source.error||!source.rows.length)continue;
    const batch=updates.get(candleChartKey(source));
    if(!batch?.size)continue;
    const merged=mergeCandlePage(source.rows,[...batch.values()].sort((a,b)=>a.time-b.time));
    if(merged===source.rows)continue;
    source.rows=merged.length>limit?merged.slice(-limit):merged;
    changed=true;
  }
  return changed;
}
function fetchRows(t,source,api,repaint,earlier=false){
  const {venue,pair,interval}=source;
  const before=earlier?source.rows[0].time:undefined;
  const url=interval?"/api/candles?"+new URLSearchParams({venue,pair,interval,...(earlier?{before}:{})}):
    "/api/next/flow?"+new URLSearchParams({market:venue+"/"+pair,n:10,width:1});
  const request=new AbortController();
  const version=source.stream.version;
  source.pending=request;
  api(url,{signal:request.signal}).then(data=>{
    if(request.signal.aborted)return;
    const rows=interval?data:data.prints;
    if(!Array.isArray(rows))throw Error("Missing volume data");
    if(!interval){
      if(!rows.length)throw Error("No sampled trades");
      source.rows=rows;
    }else{
      if(rows.some((r,i)=>!Number.isSafeInteger(r?.time)||r.time%(interval*60)||i&&rows[i-1].time>=r.time))
        throw Error("Invalid lower candle history");
      if(earlier){
        const prior=rows.filter(r=>r.time<before);
        if(!prior.length){source.exhausted=true;return;}
        source.rows=[...prior,...source.rows].slice(-limit);
      }else{
        if(!rows.length)throw Error("No lower bars available");
        // Replace overlap, including any internal gaps introduced by repairs.
        const prior=source.rows.filter(r=>r.time<rows[0].time);
        source.rows=source.stream.reconcile(candleChartKey(source),version,prior,rows).slice(-limit);
      }
    }
  }).catch(e=>{if(!request.signal.aborted)source.error=e.message;}).finally(()=>{
    if(request.signal.aborted)return;
    source.next=Date.now()+15000;
    source.pending=null;
    if(t.alive&&t.bars.length)repaint(t);
  });
}
function history(t,c,s,api,repaint,disabled,stream){
  const interval=deltaInterval(s,Number(c.interval));
  const {venue,pair}=c;
  if(disabled)throw Error(venue+" is off in Data sources");
  if(t.sessionAt)throw Error("Restore original bars to use UTC volume delta");
  if(interval===Number(c.interval))return {rows:t.bars,interval,chart:true};
  if(!interval&&!flowMode(venue))throw Error("No trade sample for "+venue);
  const key=JSON.stringify([venue,pair,interval]);
  const source=t.deltaSources.get(key)??{venue,pair,interval,rows:[],next:0,stream};
  source.used=true;
  t.deltaSources.set(key,source);
  if(!source.error&&!source.pending&&Date.now()>=source.next&&t.bars.length&&!document.hidden)
    fetchRows(t,source,api,repaint);
  return source;
}
export function prepareDelta(t,c,api,disabled,repaint,stream,sync){
  const previous=t.deltaKeys;
  prepare(t,c,api,disabled,repaint,stream);
  if(!previous&&!t.deltaSources?.size)return;
  t.deltaKeys=[...t.deltaSources.values()].filter(s=>s.interval&&!s.error&&s.rows.length).map(candleChartKey).join("|");
  if(previous!==t.deltaKeys)sync();
}
function prepare(t,c,api,disabled,repaint,stream){
  t.deltaNotes=[];
  t.deltaData=null;
  if(!c.nextStudies?.some(s=>isDelta(s.kind))){
    clearDelta(t);
    return;
  }
  t.deltaSources??=new Map();
  for(const source of t.deltaSources.values())source.used=false;
  const needed=new Set(c.nextStudies.filter(s=>!s.hidden&&inherited(c,"n/"+s.id).shown&&
    (!s.intervals||s.intervals.includes(Number(c.interval)))).map(s=>s.id));
  // Let the normal study error handler report invalid imported references.
  try{
    for(const s of studyOrder(c.nextStudies).reverse())if(needed.has(s.id))needed.add(s.source);
  }catch{clearDelta(t);return;}
  const cache=new Map();
  t.deltaData=new Map();
  for(const s of c.nextStudies){
    if(!isDelta(s.kind)||!needed.has(s.id))continue;
    const label=deltaLabel(s);
    try{
      const source=history(t,c,s,api,repaint,disabled,stream);
      const {rows,interval,error}=source;
      if(error)throw Error(error+" · Edit to retry");
      if(!rows.length)throw Error("Loading…");
      const key=JSON.stringify([s.kind,s.delta.anchor,interval,s.color,s.delta.down]);
      if(!cache.has(key))cache.set(key,deltaCandles(s,Number(c.interval),t.bars,rows,Date.now()/1000));
      const result=cache.get(key);
      t.deltaData.set(s.id,{source,result});
      const info=[interval?interval+"m":"last "+rows.length+" prints only",result.count+"/"+t.bars.length+" bars"];
      if(result.rebased)info.push("partial period · "+result.rebased+" restart(s) at zero");
      if(result.forming)info.push("forming");
      const detail=label+" · "+info.join(" · ");
      t.deltaData.get(s.id).detail=detail;
      if(!result.count||result.rebased)t.deltaNotes.push(detail);
    }catch(e){
      t.deltaNotes.push(label+" · "+e.message);
    }
  }
  for(const [key,source] of t.deltaSources)if(!source.used){
    source.pending?.abort();
    t.deltaSources.delete(key);
  }
}

export function deltaPanel(x,editing,refresh,commitSpecial){
  const {c,t,bar,btn,input,el,field,select}=x;
  const panel=el("details","","nxDelta");
  panel.open=!!editing;
  const old=editing?.delta;
  const kind=select(deltaKinds,editing?.kind);
  const resolution=select(deltaSources.map(v=>[v,v==="auto"?"Automatic":v==="ticks"?"Sampled trades":v+" min"]),old?.resolution);
  const anchor=select(deltaAnchors,old?.anchor??"Day"),reset=field("Reset (UTC)",anchor);
  const style=select([["candle","Candles"],["histogram","Close columns"],["line","Close line"]],old?.style);
  const up=input(editing?.color??"#46cfaa","color"),down=input(old?.down??"#ed7788","color");
  const note=el("small"),status=el("p");
  status.setAttribute("role","status");
  const read=()=>({...editing,kind:kind.value,source:"volume",binding:{kind:"bar",field:"volume"},
    n:1,color:up.value,overlay:false,delta:{resolution:resolution.value,anchor:anchor.value,style:style.value,down:down.value}});
  function describe(){
    reset.hidden=kind.value!==deltaKinds[1];
    try{
      const sub=deltaInterval(read(),Number(c.interval));
      note.textContent=(sub?(sub===Number(c.interval)?"Uses chart candles. ":"Uses "+sub+"m lower bars. ")+
        "Estimates direction from each close against its open. Missing intervals stay blank.":
        "Recent trades only. Uses the reported side, then price direction. This rolling sample can change or disappear.")+
        " Live lower bars use spare chart stream slots when supported. External snapshots refresh on chart updates at most every 15s. Excluded from alerts and replay."+
        (reset.hidden?"":" Partial periods restart at zero after a gap or at the first available bar.");
    }catch(e){note.textContent=e.message;}
  }
  kind.onchange=resolution.onchange=anchor.onchange=describe;
  describe();
  function report(){
    const rows=[...t.deltaData?.values()??[]];
    status.textContent=[...new Set([...rows.map(v=>v.detail),...t.deltaNotes??[]])].join(" · ");
    const source=t.deltaData?.get(editing?.id)?.source;
    more.hidden=!source?.interval||source.chart;
    more.disabled=!source||!!source.pending||source.exhausted||source.rows.length>=limit;
  }
  const more=btn("Earlier intrabars",()=>{
    const source=t.deltaData?.get(editing?.id)?.source;
    if(!source?.interval||source.pending||source.chart||source.exhausted||source.rows.length>=limit)return;
    fetchRows(t,source,x.api,x.renderStyledPlots,true);
  });
  const apply=btn(editing?"Update delta":"Add delta",()=>{
    if(editing&&lockedItem(c,"n/"+editing.id))throw Error("Unlock this study before editing");
    const draft={...read(),id:editing?.id??crypto.randomUUID()};
    const sub=deltaInterval(draft,Number(c.interval));
    if(!sub&&!flowMode(c.venue))throw Error("No trade sample for "+c.venue);
    const list=c.nextStudies??[];
    const next=editing?list.map(s=>s.id===editing.id?draft:s):[...list,draft];
    studyOrder(next);
    const source=t.deltaSources?.get(JSON.stringify([c.venue,c.pair,sub]));
    if(source?.error){source.error=null;source.next=0;}
    if(editing&&commitSpecial){
      commitSpecial(draft,(dest,tile,study)=>{
        const interval=deltaInterval(study,Number(dest.interval));
        if(!interval&&!flowMode(dest.venue))throw Error("No trade sample for "+dest.venue);
      });
    }else{
      c.nextStudies=next;
      refresh();
    }
  },true);
  panel.append(el("summary","Volume Delta · Cumulative Volume Delta"),
    bar(field("Delta study",kind),field("Intrabars",resolution),reset,field("Delta style",style),
      field("Delta up",up),field("Delta down",down),apply,more),note,status);
  if(editing)panel.append(btn("Cancel edit",()=>x.show("Studies")));
  report();
  x.every(1000,()=>{if(panel.open)report();});
  return panel;
}
