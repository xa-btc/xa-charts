import {createChart,LineSeries,HistogramSeries,ColorType} from "/charts.js";

export async function funding(x){
  const {box,el,field,bar,input,select,btn,fmt,table}=x;
  const symbol=x.c.pair.split("-")[0];
  box.append(bar(btn("Perpetual chart studies",()=>{
    x.state.openContract="Funding Rate";
    x.show("Studies");
  }),el("small","Gate.io and Bitget · USDT perpetuals for "+symbol+" · choose a study to read reports")));
  const options=["Binance-Perp","Binance-Inverse"].flatMap(venue=>
    (x.app().catalogs[venue]??[]).map(p=>venue+"/"+p.pair));
  if(!options.includes(x.market)&&["Binance-Perp","Binance-Inverse"].includes(x.c.venue))options.unshift(x.market);
  const markets=select(options,options.includes(x.market)?x.market:options.find(m=>m.includes("/"+symbol+"-")));
  const from=input("","datetime-local"),until=input("","datetime-local"),poll=input(false,"checkbox");
  const view=select([["estimates","Indicative & OI"],["paid","Paid funding"],["basis","Index price & basis"],
    ["global","All accounts"],["traders","Top trader accounts"],["exposure","Top trader positions"]]);
  const study=()=>!["estimates","paid"].includes(view.value);
  const plot=select([]),plotField=field("Plot",plot);
  const style=select(["Line","Columns"]),color=input("#50dbaf","color"),second=input("#fc7284","color");
  const look=bar(field("Plot style",style),field("Series color",color),field("Short color",second));
  const host=el("div");
  const percent=v=>v==null?"—":fmt(v*100,6)+"%";
  const utc=time=>time?new Date(time).toISOString().slice(0,19).replace("T"," "):"—";
  let revision=0,pending=false,saved,chart;
  const discard=()=>{chart?.remove();chart=null;};
  x.dispose(discard);
  const read=btn("Read provider",()=>load(true),true);
  box.append(bar(field("Contract",markets),field("History",view),plotField,field("From UTC",from),field("As of UTC",until),
    btn("Local history",()=>load(false)),read,field("Update 1m",poll)),look,
    el("small","Provider reads save local observations for 31 days. Daily rates scale each known period to 24 hours without compounding. Historical cutoffs exclude later reports.","nxFlowNote"),host);
  function choices(){
    const linear=markets.value.startsWith("Binance-Perp/");
    for(const option of view.options)option.disabled=!linear&&["global","traders","exposure"].includes(option.value);
    if(view.selectedOptions[0].disabled)view.value="basis";
    look.hidden=plotField.hidden=!study();
    const items=view.value==="basis"?[["basis","Signed basis"],["absolute","Absolute spread"],["percent","Basis %"],
      ["index","Index price"],["futures","Futures close"]]:[["shares","Long & short %"],["ratio","Long / short"]];
    const prior=plot.value;
    plot.replaceChildren(...items.map(([id,name])=>new Option(name,id)));
    if(items.some(([id])=>id===prior))plot.value=prior;
    second.disabled=plot.value!=="shares";
    style.disabled=!second.disabled;
  }
  choices();
  if(!options.length){
    read.disabled=poll.disabled=true;
    host.append(el("p","Choose an available Binance linear or inverse perpetual in Data sources. Spot data cannot supply funding."));
    return;
  }
  function studyView(){
    const {rows,series,asOf}=saved,basis=series==="basis";
    const title=view.selectedOptions[0].text+" · 5m · "+markets.value;
    host.append(el("h4",title),el("small",basis?
      "Futures close minus the same contract’s spot index close, in quote units. Basis % uses the index as denominator.":
      (series==="exposure"?"Top traders by position size. ":"Net accounts, independent of size. ")+
      "Long / short divides the reported shares. A zero short share leaves a gap.","nxFlowNote"));
    if(!rows.length){
      host.append(el("p","No local observations in this window. Read provider loads the selected 5m history only."));
      return;
    }
    if(asOf-rows[0].observed>900000)host.append(el("p","Last sample · "+utc(rows[0].observed)+" UTC","nxBad"));
    const graph=el("div","","nxPreview"),caption=el("small","","nxFlowNote");
    host.append(caption,graph);
    chart=createChart(graph,{autoSize:true,layout:{attributionLogo:false,background:{type:ColorType.Solid,color:"#0b131c"},textColor:"#a3b6c6"},
      grid:{vertLines:{color:"#172332"},horzLines:{color:"#172332"}},timeScale:{timeVisible:true,secondsVisible:false}});
    const keys=plot.value==="shares"?["long","short"]:[plot.value];
    const value=(r,k)=>r[k]==null?null:["long","short"].includes(k)?r[k]*100:r[k];
    const samples=new Map(rows.map(r=>[r.observed/1000,r]));
    function describe(r){
      caption.textContent=utc(r.observed)+" UTC · "+keys.map(k=>k+" "+fmt(value(r,k),8)+
        (["long","short","percent"].includes(k)?"%":"")).join(" · ");
    }
    describe(rows[0]);
    chart.subscribeCrosshairMove(e=>describe(samples.get(e.time)??rows[0]));
    for(const [i,key] of keys.entries()){
      const points=rows.slice().reverse().flatMap(r=>value(r,key)==null?[]:[{time:r.observed/1000,value:value(r,key)}]);
      const sparse=points.some((p,j)=>j&&p.time!==points[j-1].time+300);
      const columns=style.value==="Columns"&&keys.length===1;
      const line=chart.addSeries(columns?HistogramSeries:LineSeries,{color:i?second.value:color.value,lineWidth:2,priceLineVisible:false,
        lastValueVisible:false,lineVisible:!sparse,pointMarkersVisible:sparse||points.length===1,
        priceFormat:{type:"custom",formatter:n=>fmt(n,8),minMove:1e-8}});
      line.setData(points);
    }
    chart.timeScale().fitContent();
    const grid=el("div","","nxFlowGrid");
    grid.append(basis?table(["UTC","Futures","Index","Basis","Absolute","Basis %","Received UTC"],
      rows.map(r=>[utc(r.observed),fmt(r.futures,10),fmt(r.index,10),fmt(r.basis,10),fmt(r.absolute,10),fmt(r.percent)+"%",utc(r.available)])):
      table(["UTC","Long","Short","Long / short","Received UTC"],
      rows.map(r=>[utc(r.observed),percent(r.long),percent(r.short),fmt(r.ratio,6),utc(r.available)])));
    host.append(grid);
  }
  function paint(){
    if(!saved)return;
    discard();
    host.replaceChildren();
    if(study())return studyView();
    const current=saved.current??saved.estimates[0],spec=current?.spec??saved.paid[0]?.spec;
    if(spec)host.append(el("h4",spec.product+" · "+spec.kind+" · settles in "+spec.settlement+
      " · multiplier "+fmt(spec.multiplier,10)+" · "+(current?.units??"contracts")+" open interest units"));
    if(current)host.append(x.cards({
      "Observed UTC":utc(current.observed),"Mark":fmt(current.mark,10),"Index":fmt(current.index,10),"Open interest":fmt(current.oi),
      "USD notional":fmt(current.usd,2),"Indicative":percent(current.rate),"Simple daily":percent(current.dailyRate),
      "Next funding UTC":utc(current.fundingTime)}));
    if(saved.issues?.length)host.append(el("p",saved.issues.join(" · ")));
    const rows=saved[view.value];
    if(!rows.length)host.append(el("p","No observations in this window. Use Read provider to collect the current contract."));
    else host.append(table(["UTC","Type","Period","Rate","Simple daily","Mark","Mark price time (UTC)","OI","Open interest time (UTC)","USD notional","Received UTC"],
      rows.map(r=>[utc(r.observed),r.kind,r.hours?r.hours+"h":"—",percent(r.rate),percent(r.dailyRate),
        fmt(r.mark,10),utc(r.markTime),fmt(r.oi),utc(r.oiTime),fmt(r.usd,2),utc(r.available)])));
  }
  async function load(live){
    const request=++revision;
    pending=true;
    const q=new URLSearchParams({market:markets.value});
    if(study())q.set("series",view.value);
    if(from.value)q.set("from",Date.parse(from.value+"Z"));
    if(until.value)q.set("until",Date.parse(until.value+"Z"));
    else if(live)q.set("read","1");
    try{
      const data=await x.api("/api/next/contracts?"+q);
      if(request===revision&&x.live()){saved=data;x.notice("");paint();}
    }catch(e){
      if(request===revision&&x.live()){poll.checked=false;saved=null;discard();host.replaceChildren();x.notice(e);}
    }finally{if(request===revision)pending=false;}
  }
  plot.onchange=()=>{choices();paint();};
  style.onchange=color.onchange=second.onchange=paint;
  for(const control of [markets,from,until,view])control.onchange=x.safe(()=>{
    saved=null;discard();host.replaceChildren();choices();
    poll.checked=false;read.disabled=poll.disabled=!!until.value;
    return load(false);
  });
  poll.onchange=x.safe(()=>poll.checked&&load(true));
  x.every(60000,()=>poll.checked&&!pending&&load(true));
  await load(false);
}
