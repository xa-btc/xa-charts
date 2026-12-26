import {uiText} from "./workspace-controls.js";
import {createChart,CandlestickSeries} from "/charts.js";
import {volumeProfile} from "/volume-profile.js";
import {flowMode} from "./capabilities.mjs";
import {tapeRows} from "./flow-view.mjs";

export async function flow(x){
  const {box,el,btn,bar,field,select,input,fmt,table,market}=x;
  const available=flowMode(x.c.venue);
  const mode=select(["Depth","Time & Sales","Footprint","Tick bars","Volume profile"]);
  const source=select([["snapshot","Recent snapshot"],["live","Live stream"],["archive","Local recording"]]);
  const n=input(10,"number"),width=input(10,"number"),size=input(0,"number");
  const from=input("","datetime-local"),until=input("","datetime-local"),follow=input(false,"checkbox");
  const auto=input(false,"checkbox"),pause=input(false,"checkbox");
  const aggregation=select([[0,"Individual"],[100,"100 ms"],[1000,"1 second"],[5000,"5 seconds"]]);
  const group=select([["minutes","Chart candles"],["bars","Trade count"],["range","Entire range"]]);
  const min=input(70,"number"),ratio=input(3,"number"),stack=input(3,"number"),percent=input(70,"number");
  const basis=select(["Trades","Candle estimate"]);
  const controls=el("div"),out=el("div"),note=el("small","","nxFlowNote");
  let data,newest,plot,revision=0,busy=false,owner=null,before,skipped=0,scroll=0,followTimer;
  const recording=btn("Start recording",async()=>{
    if(owner)await stop();
    else{
      if(!confirm(uiText("Record this market for local use? Only continue if the provider permits storage. The archive keeps up to 7 UTC days and 128 MiB across markets. Capture stops when you leave this view.")))return;
      const result=await x.post(endpoint(),{record:true,permitted:true});
      owner=result.owner;
      if(!x.live()||source.value!=="live"){await stop();return;}
    }
    controlsForView();await load();
  });
  const older=btn("Older prints",async()=>{
    before=mode.value==="Time & Sales"?data?.tapeBefore:data?.next;
    scroll=0;await load();
  });
  const refresh=btn("Refresh",async()=>{before=null;await load();},true);
  const tf=()=>Number(x.c.interval);
  const estimate=()=>mode.value==="Volume profile"&&basis.value==="Candle estimate";
  const stamp=t=>new Date(t).toISOString().slice(11,23);
  const utc=t=>new Date(t).toISOString().slice(0,19).replace("T"," ");
  const range=()=>{
    if(follow.checked){
      const view=x.t.chart.timeScale().getVisibleRange();
      if(view)return [Math.floor(view.from)*1000,Math.floor(view.to+tf()*60)*1000];
    }
    return [from.value?Date.parse(from.value+"Z"):0,until.value?Date.parse(until.value+"Z"):Infinity];
  };
  function endpoint(){
    const [start,end]=range();
    const query=new URLSearchParams({market,n:n.value,width:width.value,min:min.value,ratio:ratio.value,
      stack:stack.value,percent:percent.value,live:source.value==="live"?"1":"0",
      archive:source.value==="archive"?"1":"0",from:start,
      minutes:mode.value==="Footprint"&&group.value==="minutes"?tf():0,
      byBar:mode.value==="Footprint"&&group.value==="bars"?"1":"0"});
    if(Number.isFinite(end))query.set("to",end);
    if(before)query.set("before",before);
    return "/api/next/flow?"+query;
  }
  async function stop(){
    const token=owner;owner=null;
    if(token)await x.post("/api/next/flow?"+new URLSearchParams({market}),{record:false,owner:token});
  }
  const axis=x.t.chart.timeScale();
  function pan(){
    if(!follow.checked||!x.live())return;
    clearTimeout(followTimer);
    followTimer=setTimeout(()=>{before=null;x.safe(load)();},250);
  }
  axis.subscribeVisibleTimeRangeChange(pan);
  x.dispose(()=>{
    clearTimeout(followTimer);
    axis.unsubscribeVisibleTimeRangeChange(pan);
    plot?.remove();stop().catch(()=>{});
  });
  from.step=until.step=1;
  source.options[0].disabled=!available;
  source.options[1].disabled=source.options[2].disabled=available!=="live";
  box.append(controls,note,out);
  function controlsForView(){
    const tape=mode.value==="Time & Sales",fp=mode.value==="Footprint",profile=mode.value==="Volume profile";
    const live=source.value==="live";
    const buttons=[field("View",mode),field("Data",source)];
    source.disabled=estimate();
    if(fp||mode.value==="Tick bars")buttons.push(field("Trades / bar",n));
    if(!tape&&mode.value!=="Tick bars")buttons.push(field("Ticks / bin",width));
    if(tape||mode.value==="Depth")buttons.push(field("Min size",size));
    if(tape)buttons.push(field("Group prints",aggregation),field("Pause display",pause));
    if(fp)buttons.push(field("Group by",group),field("Classified %",min),field("Imbalance ×",ratio),field("Stack",stack));
    if(profile)buttons.push(field("Basis",basis),field("Value area %",percent));
    if(!estimate()&&source.value==="snapshot")buttons.push(field("Poll 5s",auto));
    buttons.push(refresh);
    if(live&&!estimate()){
      recording.textContent=owner?"Stop recording":"Start recording";
      buttons.push(recording);
    }
    if(source.value==="archive"&&!estimate())buttons.push(older);
    const rows=[bar(...buttons)];
    if(mode.value!=="Depth"||source.value==="archive")
      rows.push(bar(field("Chart range",follow),field("From UTC",from),field("Until UTC",until)));
    from.disabled=until.disabled=follow.checked;
    controls.replaceChildren(...rows);
    note.textContent=estimate()?"Estimated from displayed OHLCV. Trade sides are unavailable.":
      !available?"No order book adapter here. Candle estimates are available in Volume profile.":
      source.value==="archive"?"Local data only · end time excludes later arrivals · depth uses the last valid snapshot at cutoff.":
      live?"5,000 most recent prints · recording off unless started here · 7 UTC days or 128 MiB.":
      "Sampled trades and partial depth. A time filter only narrows the received sample.";
  }
  // Keep a small DOM even when the recording has thousands of price levels.
  function grid(host,columns,rows){
    if(rows.length<=60){host.append(table(columns,rows));return;}
    const area=el("div","","nxFlowGrid"),body=table(columns,[]);
    const target=body.tBodies[0];
    const padding=height=>{
      const row=document.createElement("tr"),cell=row.insertCell();
      cell.colSpan=columns.length;cell.style.cssText="padding:0;border:0;height:"+height+"px";
      row.setAttribute("aria-hidden","true");return row;
    };
    function render(){
      const start=Math.max(0,Math.floor(scroll/26)-6),end=Math.min(start+44,rows.length);
      const temp=table(columns,rows.slice(start,end));
      target.replaceChildren(padding(start*26),...temp.tBodies[0].rows,padding((rows.length-end)*26));
    }
    scroll=Math.min(scroll,Math.max(0,rows.length*26-300));
    area.append(body);host.append(area);render();area.scrollTop=scroll;
    area.onscroll=()=>{scroll=area.scrollTop;render();};
  }
  function paint(){
    if(!x.live())return;
    plot?.remove();plot=null;
    const host=el("div");
    out.replaceChildren(host);
    if(estimate()){
      const [start,end]=range();
      const rows=x.t.bars.filter(b=>b.time*1000>=start&&b.time*1000<end);
      const tick=x.app().catalogs[x.c.venue]?.find(p=>p.pair===x.c.pair)?.tick;
      const v=volumeProfile(rows,{layout:tick?"Ticks per row":"Number of rows",rows:+width.value,area:+percent.value},tick);
      if(!v){host.append(el("p","No candle volume in this range"));return;}
      host.append(x.cards({"Estimated volume":fmt(v.total),"POC":fmt(v.poc),"Value low":fmt(v.val),"Value high":fmt(v.vah)}));
      grid(host,["Price from","Estimated volume"],Array.from(v.sizes,(amount,i)=>[fmt(v.low+i*v.step,9),fmt(amount,9)]).reverse());
      return;
    }
    if(!data)return;
    const store=data.storage,meta=[data.state??"Public snapshot",utc(data.time)+" UTC",(data.total??0)+" trades"];
    if(data.first)meta.push(utc(data.first)+" – "+utc(data.last)+" UTC");
    if(data.trimmed)meta.push(data.trimmed+" expired");
    if(store)meta.push((store.recording?"Recording":"Stored")+" "+(store.bytes/1048576).toFixed(2)+" MiB",
      store.watermark?"Last write "+utc(store.watermark)+" UTC":"",store.reason);
    if(mode.value==="Time & Sales")meta.push(pause.checked?"Paused · feed continues":skipped+" skipped while paused");
    if(mode.value==="Depth")meta.push(data.depthType,data.depthSequence!=null?"Sequence "+data.depthSequence:"");
    host.append(el("p",meta.concat(data.issues??[]).filter(Boolean).join(" · ")));
    older.disabled=!(mode.value==="Time & Sales"?data.tapeBefore:data.next);
    if(x.c.venue==="Binance-Perp")host.append(btn("Funding and open interest",()=>x.show("Funding")));
    if(mode.value==="Depth"){
      const bids=(data.bid??[]).filter(b=>b[1]>=+size.value),asks=(data.ask??[]).filter(a=>a[1]>=+size.value);
      grid(host,["Bid size","Bid","Ask","Ask size"],Array.from({length:Math.max(bids.length,asks.length)},(_,i)=>[
        fmt(bids[i]?.[1]),el("span",fmt(bids[i]?.[0],10),"nxGood"),el("span",fmt(asks[i]?.[0],10),"nxBad"),fmt(asks[i]?.[1])]));
    }
    if(mode.value==="Time & Sales"){
      const rows=tapeRows(data.prints??[],{size:Math.max(0,+size.value),ms:+aggregation.value});
      grid(host,["UTC","Side","Price","Size","Trades","Trade ID"],rows.reverse().map(r=>[
        stamp(r.time),el("span",r.aggressor,r.aggressor==="buy"?"nxGood":r.aggressor==="sell"?"nxBad":""),
        fmt(r.price,10),fmt(r.size,9),r.count,r.id+(r.endId?" … "+r.endId:"")]));
    }
    if(mode.value==="Footprint"){
      const candles=data.candles??[];
      const totals=candles.reduce((a,c)=>[a[0]+c.buy,a[1]+c.sell,a[2]+c.unknown],[0,0,0]);
      host.append(x.cards({"Newest groups":candles.length,"Buy":fmt(totals[0]),"Sell":fmt(totals[1]),"Unknown":fmt(totals[2])}));
      grid(host,["Start UTC","Price","Buy","Sell","Unknown","Delta","Total","Classified","Diagonal"],candles.toReversed().flatMap(c=>c.levels.map(v=>[
        utc(c.time),...[v.price,v.buy,v.sell,v.unknown,v.delta,v.total].map(q=>fmt(q,9)),fmt(v.coverage*100,1)+"%",
        ["buy","sell"].filter(side=>v[side+"Ratio"]).map(side=>el("span",side+" "+fmt(v[side+"Ratio"],1)+"×"+(v[side+"Stack"]?" stacked ":" "),side==="buy"?"nxGood":"nxBad"))
      ])));
    }
    if(mode.value==="Tick bars"&&data.bars?.length){
      const canvas=el("div","","nxPreview");
      host.append(canvas);
      const times=new Map(data.bars.map(b=>[b.ordinal,b.time]));
      plot=createChart(canvas,{autoSize:true,layout:{attributionLogo:false,background:{color:"#0c1621"},textColor:"#c2d1d4"},
        timeScale:{tickMarkFormatter:v=>"#"+v},localization:{timeFormatter:v=>x.date(times.get(v))}});
      plot.addSeries(CandlestickSeries).setData(data.bars.map(b=>({...b,time:b.ordinal})));
      plot.timeScale().fitContent();
      grid(host,["Bar","First ID","UTC","Open","High","Low","Close","Volume","Trades"],data.bars.toReversed().map(b=>[
        b.ordinal,b.id,stamp(b.time),b.open,b.high,b.low,b.close,fmt(b.volume,8),b.count+(b.closed?"":b.clipped?" · clipped":" · forming")]));
    }
    if(mode.value==="Volume profile"&&data.area){
      const v=data.area;
      host.append(x.cards({"Trade volume":fmt(v.total),"POC":fmt(v.poc*data.tick,10),"Value low":fmt(v.low*data.tick,10),
        "Value high":fmt((v.high+ +width.value)*data.tick,10),"Captured %":fmt(v.included/v.total*100,1)}));
      grid(host,["Bin start","Volume","Area"],data.profile.toSorted(([a],[b])=>b-a).map(([k,qty])=>[
        fmt(k*data.tick,10),fmt(qty,8),k===v.poc?"POC":k>=v.low&&k<=v.high?"VA":""]));
    }
  }
  async function load(){
    const request=++revision;
    busy=true;
    try{
      if(estimate()){paint();x.notice("");return;}
      const result=await x.api(endpoint(),owner?{headers:{"X-Flow-Owner":owner}}:undefined);
      if(request!==revision||!x.live())return;
      if(owner&&!result.storage?.recording){owner=null;controlsForView();}
      newest=result;
      x.notice("");
      if(mode.value==="Time & Sales"&&pause.checked&&data)return;
      data=result;paint();
    }catch(e){
      if(request===revision&&x.live()){
        data=newest=null;
        paint();x.notice(e);
      }
    }finally{if(request===revision)busy=false;}
  }
  pause.onchange=()=>{
    if(!pause.checked&&newest){
      skipped=Math.max(0,newest.cursor-(data?.cursor??0)-newest.prints.length);
      data=newest;scroll=0;
    }
    paint();
  };
  for(const control of [source,mode,basis,follow,from,until,n,width,min,ratio,stack,group,percent]){
    control.onchange=x.safe(async()=>{
      if(source.value!=="live"||estimate())await stop();
      skipped=scroll=0;before=null;pause.checked=false;data=newest=null;
      controlsForView();paint();await load();
    });
  }
  size.oninput=aggregation.onchange=()=>{scroll=0;paint();};
  controlsForView();
  x.every(750,()=>source.value==="live"&&!estimate()&&!busy&&load());
  x.every(5000,()=>source.value==="snapshot"&&auto.checked&&!estimate()&&!busy&&load());
  await load();
}
