import {intervalLabel} from "../workspace/chart.mjs";
export const VRVP="VRVP · Visible Range Volume Profile";
const defaults={
  basis:"Chart candles",layout:"Number of rows",rows:200,mode:"Up/Down",area:100,capArea:false,width:5,side:"Right",
  profile:true,values:false,opacity:35,up:"#9096a3",down:"#777f8c",areaUp:"#a9aeb9",areaDown:"#878d99",
  vah:false,val:false,poc:false,developingPOC:false,developingVA:false,labels:true,
  vahColor:"#365bc7",valColor:"#365bc7",pocColor:"#d34d47",valueColor:"#e0e5ed",
  showName:false,showValues:false,showInputs:false,hideStatus:false
};
export function profileOptions(raw={}) {
  const out={...defaults};
  for(const [key,value] of Object.entries(out)){
    const x=raw?.[key];
    if(typeof x!==typeof value) continue;
    if(key==="basis"){
      if(["Chart candles","One-minute estimate","Recorded trades"].includes(x))out[key]=x;
      continue;
    }
    if(typeof x==="string"){
      const choices={layout:["Number of rows","Ticks per row"],mode:["Up/Down","Total","Delta"],side:["Left","Right"]};
      if(choices[key]?!choices[key].includes(x):!/^#[a-f0-9]{6}$/i.test(x))continue;
    }
    if(typeof x==="number" && !Number.isFinite(x)) continue;
    out[key]=x;
  }
  out.rows=Math.max(1,Math.min(1000,Math.round(out.rows)));
  for(const key of ["area","width","opacity"]) out[key]=Math.max(1,Math.min(100,out[key]));
  out.intervals=raw?.intervals===null?null:Array.isArray(raw?.intervals)?raw.intervals.filter(Number.isFinite):[60,240,1440];
  return out;
}
function levels(totals,total,cfg,low,step,preferLower=false) {
  let peak=0;
  for(let i=1;i<totals.length;i++) if(totals[i]>totals[peak]) peak=i;
  let bottom=peak,top=peak,covered=totals[peak];
  const target=total*cfg.area/100;
  while(covered<target && (bottom>0 || top<totals.length-1)){
    const higher=bottom===0 || (top<totals.length-1 &&
      (preferLower?totals[top+1]>totals[bottom-1]:totals[top+1]>=totals[bottom-1]));
    const next=totals[higher?top+1:bottom-1];
    // The point of control is always included, even if it exceeds the target.
    if(cfg.capArea&&cfg.area<100&&covered+next-target>total*1e-12)break;
    covered+=next;
    if(higher)top++;else bottom--;
  }
  return {bottom,top,poc:low+(peak+0.5)*step,val:low+bottom*step,vah:low+(top+1)*step};
}
// OHLCV does not identify individual trades. Allocate each candle's volume
// in proportion to the price span overlapping each row, including partial rows.
export function volumeProfile(bars,config,tick) {
  const cfg=profileOptions(config);
  let low=Infinity,high=-Infinity;
  const valid=bars.filter(b=>Number.isFinite(b.volume)&&b.volume>0&&Number.isFinite(b.low)&&Number.isFinite(b.high)&&b.high>=b.low);
  if(!valid.length) return null;
  for(const b of valid){low=Math.min(low,b.low);high=Math.max(high,b.high);}
  const span=high-low;
  let n=span?cfg.rows:1,step=span/n;
  if(cfg.layout==="Ticks per row" && tick>0 && Number.isFinite(tick)){
    step=tick*cfg.rows;
    n=Math.max(1,Math.ceil(span/step));
    if(n>2000){step*=Math.ceil(n/2000);n=Math.ceil(span/step);}
  }
  if(!span){step=step || (tick>0?tick:Math.max(Math.abs(low)*1e-6,1e-8));low-=step/2;}
  const up=new Float64Array(n),down=new Float64Array(n),totals=new Float64Array(n);
  const row=p=>Math.max(0,Math.min(n-1,Math.floor((p-low)/step)));
  let total=0;
  const developing=[];
  for(const b of valid){
    const side=b.close>=b.open?up:down;
    const first=row(b.low),last=row(b.high);
    for(let i=first;i<=last;i++){
      const overlap=Math.min(b.high,low+(i+1)*step)-Math.max(b.low,low+i*step);
      const amount=first===last?b.volume:b.volume*Math.max(0,overlap)/(b.high-b.low);
      side[i]+=amount;totals[i]+=amount;
    }
    total+=b.volume;
    if(cfg.developingVA||cfg.developingPOC) developing.push({time:b.time,...levels(totals,total,cfg,low,step)});
  }
  const sizes=cfg.mode==="Delta"?totals.map((_,i)=>Math.abs(up[i]-down[i])):totals;
  return {low,step,up,down,sizes,peak:Math.max(...sizes),total,developing,...levels(totals,total,cfg,low,step)};
}

// Price bins use integer venue ticks. A missing aggressor is never a sale.
export function measuredProfile(points,config,tick,bars=[]){
  if(!points.length||!(tick>0))return null;
  const cfg=profileOptions(config);
  let min=Infinity,max=-Infinity;
  for(const [,p,size] of points){
    if(!Number.isSafeInteger(p)||!(size>0)||!Number.isFinite(size))throw Error("Invalid recorded print");
    min=Math.min(min,p);max=Math.max(max,p);
  }
  const span=max-min+1;
  let width=cfg.layout==="Ticks per row"?cfg.rows:Math.ceil(span/cfg.rows);
  width=Math.max(width,Math.ceil(span/1999));
  const start=Math.floor(min/width)*width,n=1+Math.floor((max-start)/width);
  const low=start*tick,step=width*tick;
  const up=new Float64Array(n),down=new Float64Array(n),unknown=new Float64Array(n),totals=new Float64Array(n);
  let total=0,other=0;
  const developing=[];
  const sorted=points.toSorted(([a],[b])=>a-b);
  let cursor=0;
  for(let j=0;j<sorted.length;j++){
    const [time,p,size,side]=sorted[j];
    const k=Math.floor((p-start)/width);
    if(side===1)up[k]+=size;
    else if(side===-1)down[k]+=size;
    else{unknown[k]+=size;other+=size;}
    totals[k]+=size;total+=size;
    if((cfg.developingPOC||cfg.developingVA)&&bars.length){
      while(cursor+1<bars.length&&bars[cursor+1].time*1000<=time)cursor++;
      if(j===sorted.length-1||cursor+1<bars.length&&bars[cursor+1].time*1000<=sorted[j+1][0])
        developing.push({time:bars[cursor].time,...levels(totals,total,cfg,low,step,true)});
    }
  }
  const sizes=cfg.mode==="Delta"?totals.map((v,i)=>v>0&&(up[i]+down[i])/v>=.7?Math.abs(up[i]-down[i]):0):totals;
  return {low,step,up,down,unknown,other,sizes,peak:Math.max(...sizes),total,developing,...levels(totals,total,cfg,low,step,true)};
}

export function attachProfile(t,cfg,updateStatus,{api,market,interval}={}) {
  const {chart,series}=t,axis=chart.timeScale();
  let key="",result=null,redraw=()=>{},frame,timer,job,closed=false,version=0;
  const cache=new Map();
  const format=price=>t.quoteFormat?.format(price) ?? String(price);
  const remote=api&&cfg.basis!=="Chart candles";
  function render(output,info){
    result=output;t.profileInfo=info;updateStatus(result);redraw();
  }
  function refresh(){
    const range=axis.getVisibleRange();
    const next=[market,interval,range?.from,range?.to,remote?Math.floor(Date.now()/5000):t.barRevision,t.tick,cfg.basis,cfg.rows].join("/");
    if(next===key||closed)return;
    key=next;
    const current=++version;
    const bars=range?t.bars.filter(b=>b.time>=range.from&&b.time<=range.to):[];
    if(!remote||!bars.length){
      render(volumeProfile(bars,cfg,t.tick),"Chart candle estimate");return;
    }
    clearTimeout(timer);job?.abort();
    if(t.sessionAt){render(null,"Select chart candles for adjusted sessions");return;}
    const from=bars[0].time*1000,to=bars.at(-1).closeTime??(bars.at(-1).time+interval*60)*1000;
    const cacheKey=[market,interval,from,to,cfg.basis,cfg.rows,t.tick].join("/");
    const saved=cache.get(cacheKey);
    if(saved&&saved.until>Date.now()){render(saved.value,saved.info);return;}
    if(!saved)render(null,"Checking volume coverage…");
    timer=setTimeout(async()=>{
      if(closed||current!==version)return;
      job=new AbortController();
      try{
        let value,info;
        if(cfg.basis==="Recorded trades"){
          const query=new URLSearchParams({market,n:1,width:1,archive:1,profile:1,from,to});
          const page=await api("/api/next/flow?"+query,{signal:job.signal});
          value=measuredProfile(page.points,cfg,page.tick,bars);
          info=page.points.length+" captured prints"+(page.gaps?" · partial coverage":" · recorded sample")+
            (value?.other?" · unknown side "+value.other.toPrecision(4):"");
        }else{
          const [venue,pair]=market.split("/");
          const end=Math.min(to,Math.floor(Date.now()/60000)*60000);
          if(end<=from||end-from>300*60000||interval<=1)throw Error("Zoom to 300 closed minutes or less on a larger interval");
          const query=new URLSearchParams({venue,pair,interval:1,before:end/1000});
          const page=await api("/api/candles?"+query,{signal:job.signal});
          const minutes=page.filter(b=>b.time*1000>=from&&b.time*1000<end&&!b.partial);
          value=volumeProfile(minutes,cfg,t.tick);
          info="1m estimate · "+minutes.length+"/"+Math.floor((end-from)/60000)+" minutes";
        }
        if(closed||current!==version)return;
        if(cache.size>=8)cache.delete(cache.keys().next().value);
        cache.set(cacheKey,{value,info,until:Date.now()+5000});
        render(value,info);
      }catch(error){
        if(!closed&&current===version)render(null,"Volume profile · "+error.message);
      }
    },240);
  }
  function schedule(){
    if(!frame) frame=requestAnimationFrame(()=>{frame=null;refresh();});
  }
  const view={zOrder:()=>"normal",renderer:()=>({draw(target){
    const p=result;
    if(!p) return;
    target.useMediaCoordinateSpace(({context:g,mediaSize:{width,height}})=>{
      const y=v=>series.priceToCoordinate(v),right=cfg.side==="Right",max=width*cfg.width/100;
      g.save();
      if(cfg.profile && p.peak>0) {
        for(let i=0;i<p.sizes.length;i++){
          if(!p.sizes[i]) continue;
          const a=y(p.low+i*p.step),b=y(p.low+(i+1)*p.step);
          if(a==null||b==null) continue;
          const top=Math.min(a,b),h=Math.max(0.5,Math.abs(b-a));
          if(top>height||top+h<0) continue;
          const w=max*p.sizes[i]/p.peak, x=right?width-w:0;
          const value=i>=p.bottom && i<=p.top;
          const u=value?cfg.areaUp:cfg.up,d=value?cfg.areaDown:cfg.down;
          const split=cfg.mode==="Up/Down"?w*p.up[i]/p.sizes[i]:w;
          g.globalAlpha=cfg.opacity/100;
          g.fillStyle=cfg.mode==="Delta"&&p.down[i]>p.up[i]?d:u;
          g.fillRect(x,top,split,h);
          if(split<w){
            const neutral=p.unknown?w*p.unknown[i]/p.sizes[i]:0;
            g.fillStyle=d;g.fillRect(x+split,top,Math.max(0,w-split-neutral),h);
            if(neutral>0){g.fillStyle="#98a4b4";g.fillRect(x+w-neutral,top,neutral,h);}
          }
          if(cfg.values && h>=10){
            g.globalAlpha=1;g.fillStyle=cfg.valueColor;g.font="10px Segoe UI";
            g.textAlign=right?"right":"left";
            const v=cfg.mode==="Delta"?p.up[i]-p.down[i]:p.sizes[i];
            g.fillText(v.toLocaleString("en-US",{notation:"compact"}),right?width-2:2,top+h/2+3);
          }
        }
      }
      g.globalAlpha=1;
      for(const id of ["poc","vah","val"]){
        g.strokeStyle=cfg[id+"Color"];
        const py=y(p[id]);
        if(cfg[id] && py!=null){g.beginPath();g.moveTo(0,py);g.lineTo(width,py);g.stroke();}
        if(id==="poc"?cfg.developingPOC:cfg.developingVA){
          g.beginPath();
          for(const point of p.developing){
            const x=axis.timeToCoordinate(point.time),v=y(point[id]);
            if(x!=null && v!=null) g.lineTo(x,v);
          }
          g.stroke();
        }
      }
      g.restore();
    });
  }})};
  const labels=["poc","vah","val"].filter(id=>cfg[id]&&cfg.labels).map(id=>({
    coordinate:()=>result?series.priceToCoordinate(result[id])??-100:-100,
    text:()=>result?id.toUpperCase()+" "+format(result[id]):"",
    textColor:()=>"#ffffff",backColor:()=>cfg[id+"Color"],visible:()=>!!result
  }));
  const primitive={attached({requestUpdate}){redraw=requestUpdate;},paneViews:()=>[view],priceAxisViews:()=>labels};
  series.attachPrimitive(primitive);
  axis.subscribeVisibleLogicalRangeChange(schedule);
  schedule();
  return {schedule,get current(){return result;},dispose(){
    closed=true;clearTimeout(timer);job?.abort();cancelAnimationFrame(frame);
    axis.unsubscribeVisibleLogicalRangeChange(schedule);
    series.detachPrimitive(primitive);
  }};
}


export function profileEditor({panel,el,checkbox,config,intervals,apply,average=false,current}) {
  const normalize=average?averageOptions:profileOptions;
  const draft=normalize(config), form=el("form","","layerSettings"), tabs=el("div"), actions=el("div");
  const inputs=el("section"),styles=el("section"),visibility=el("section");
  for(const [name,section] of [["Inputs",inputs],["Style",styles],["Visibility",visibility]]){
    const button=el("button",name);
    button.type="button";
    button.onclick=()=>{
      for(const s of [inputs,styles,visibility]) s.hidden=s!==section;
      for(const tab of tabs.children) tab.setAttribute("aria-pressed",String(button===tab));
    };
    tabs.append(button);
  }
  function field(parent,key,title,options){
    const value=draft[key];
    if(typeof value==="boolean"){
      const check=checkbox(parent,title,value);
      check.onchange=()=>{
        draft[key]=check.checked;
        if(["showName","showInputs","showValues"].includes(key))draft.hideStatus=false;
      };
      return;
    }
    const label=el("label",title),input=el(options?"select":"input");
    if(options) for(const option of options) input.add(Array.isArray(option)?new Option(option[1],option[0]):new Option(option,option));
    else if(typeof value==="number") Object.assign(input,{type:"number",min:1,max:key==="rows"?1000:100,step:1,required:true});
    else input.type="color";
    input.setAttribute("aria-label",title);
    input.value=value;
    input.oninput=()=>draft[key]=input.type==="number"?input.valueAsNumber:typeof value==="number"?Number(input.value):input.value;
    label.append(input);parent.append(label);
  }
  if(average){
    field(inputs,"source","Price source",Object.keys(averageFields));
    inputs.append(el("p","Each visible candle has equal weight. The XA option HLCC4 counts the close twice and the high and low once each. The average updates as you move or zoom the chart and includes the live candle when it is in view."));
    field(styles,"showName","Show indicator name on chart");
    field(styles,"color","Line color");
    field(styles,"width","Line width",[1,2,3,4].map(n=>[n,n+" px"]));
    field(styles,"lineStyle","Line style",["Solid","Dotted","Dashed","Long dash","Sparse dots"].map((name,i)=>[i,name]));
    field(styles,"labels","Label on price scale");
  }else{
    field(inputs,"basis","Profile data",["Chart candles","One-minute estimate","Recorded trades"]);
    field(inputs,"layout","Row layout",["Number of rows","Ticks per row"]);
    field(inputs,"rows","Row size");
    field(inputs,"mode","Volume",["Up/Down","Total","Delta"]);
    field(inputs,"area","Value area volume (%)");
    field(inputs,"capArea","Stop before exceeding the value area target");
    inputs.append(el("p","XA option. Always include the point of control. Stop if adding the next whole row would exceed the target."));
    inputs.append(el("p","Candles estimate volume across the high–low range. Recorded trades use the local Flow archive, with unknown side in gray and delta hidden below 70% coverage. Fine bins are combined above 2,000 rows."));
    field(styles,"showName","Show indicator name on chart");
    field(styles,"profile","Volume profile");
    field(styles,"values","Values");
    field(styles,"valueColor","Value text");
    field(styles,"width","Width (% of chart)");
    field(styles,"side","Placement",["Right","Left"]);
    field(styles,"opacity","Opacity (%)");
    for(const [key,title] of Object.entries({up:"Up volume",down:"Down volume",areaUp:"Value area up",areaDown:"Value area down"})) field(styles,key,title);
    for(const key of ["vah","val","poc"]){
      field(styles,key,key.toUpperCase());
      field(styles,key+"Color",key.toUpperCase()+" color");
    }
    field(styles,"developingPOC","Developing POC");
    field(styles,"developingVA","Developing VA");
    field(styles,"labels","Labels on price scale");
  }
  field(styles,"showValues","Values in status line");
  field(styles,"showInputs","Inputs in status line");
  const choices=[...new Set([...intervals,...(draft.intervals??[]),...(Number.isFinite(current)?[current]:[])])].sort((a,b)=>a-b);
  const checks=choices.map(n=>[n,checkbox(visibility,intervalLabel(n),!draft.intervals||draft.intervals.includes(n))]);
  let unrestricted=!draft.intervals;
  const presets=[["All intervals",()=>true],["Hourly and higher",n=>n>=60]];
  if(average)presets.push(["Current only",n=>n===current],["None",()=>false]);
  for(const [title,match] of presets){
    const button=el("button",title);button.type="button";
    button.onclick=()=>{unrestricted=title==="All intervals";checks.forEach(([n,c])=>c.checked=match(n));};
    visibility.append(button);
  }
  const sync=checkbox(actions,"Sync settings to every chart using this indicator");
  const restore=el("button","Defaults"),cancel=el("button","Cancel");
  restore.type=cancel.type="button";
  restore.onclick=()=>apply(normalize(),sync.checked);
  cancel.onclick=()=>panel.closest("dialog").close();
  actions.append(restore,cancel,el("button","Apply","accent"));
  form.append(tabs,inputs,styles,visibility,actions);
  form.onsubmit=e=>{
    e.preventDefault();
    draft.intervals=unrestricted&&checks.every(([,c])=>c.checked)?null:checks.filter(([,c])=>c.checked).map(([n])=>n);
    apply(normalize(draft),sync.checked);
  };
  form.addEventListener("invalid",e=>tabs.children[[inputs,styles,visibility].findIndex(s=>s.contains(e.target))]?.click(),true);
  panel.append(form);tabs.firstChild.click();
}

export const VAP="Visible Average Price";
const averageFields={
  Close:["close"],Open:["open"],High:["high"],Low:["low"],
  HL2:["high","low"],HLC3:["high","low","close"],OHLC4:["open","high","low","close"],
  HLCC4:["high","low","close","close"]
};
export function averageOptions(raw={}) {
  const out={source:"Close",color:"#2962ff",width:2,lineStyle:0,labels:true,showName:true,
    showInputs:false,showValues:false,hideStatus:false,hidden:false,intervals:null};
  if(typeof raw?.source==="string"&&Object.hasOwn(averageFields,raw.source))out.source=raw.source;
  if(typeof raw?.color==="string"&&/^#[a-f0-9]{6}$/i.test(raw.color))out.color=raw.color;
  for(const key of ["width","lineStyle"]){
    if(Number.isFinite(raw?.[key]))out[key]=Math.max(key==="width"?1:0,Math.min(4,Math.round(raw[key])));
  }
  for(const key of Object.keys(out)){
    if(typeof out[key]==="boolean"&&typeof raw?.[key]==="boolean")out[key]=raw[key];
  }
  if(Array.isArray(raw?.intervals))out.intervals=raw.intervals.filter(n=>Number.isFinite(n)&&n>0);
  return out;
}

export function visibleAverage(bars,range,source="Close") {
  return averageRange(bars,range,source,null);
}

function averageRange(bars,range,source,preview) {
  if(!bars?.length||!Number.isFinite(range?.from)||!Number.isFinite(range.to)||range.from>range.to)return null;
  const fields=Object.hasOwn(averageFields,source)?averageFields[source]:averageFields.Close;
  // Seek into sorted history so live ticks only scan the visible candles.
  let first=0,end=bars.length;
  while(first<end){
    const mid=Math.floor((first+end)/2),time=bars[mid]?.time;
    if(!Number.isFinite(time))break;
    if(time<range.from)first=mid+1;
    else end=mid;
  }
  let sum=0,count=0;
  function include(bar){
    if(!Number.isFinite(bar?.time)||bar.time<range.from||bar.time>range.to)return;
    let value=0;
    for(const field of fields){
      if(!Number.isFinite(bar[field]))return;
      value+=bar[field];
    }
    if(!Number.isFinite(value))return;
    sum+=value/fields.length;
    count++;
  }
  const last=bars.at(-1)?.time;
  const live=Number.isFinite(preview?.time)&&preview.time>=last;
  const limit=live&&preview.time===last?bars.length-1:bars.length;
  for(let i=first;i<limit;i++){
    if(Number.isFinite(bars[i]?.time)&&bars[i].time>range.to)break;
    include(bars[i]);
  }
  if(live)include(preview);
  return count&&Number.isFinite(sum)?{price:sum/count,count}:null;
}

export function attachAverage(t,config,updateStatus) {
  const cfg=averageOptions(config),{series}=t,axis=t.chart.timeScale();
  let frame=null,line=null,result=null,closed=false;
  function clearLine(){
    if(line)series.removePriceLine(line);
    line=null;
  }
  function refresh(){
    frame=null;
    if(closed)return;
    const transformed=t.appearance?.type==="Heikin Ashi";
    const bars=transformed?series.data():t.bars;
    const preview=transformed||t.reference||t.sessionAt?null:t.tradeBar;
    const next=cfg.hidden?null:averageRange(bars,axis.getVisibleRange(),cfg.source,preview);
    if(next?.price===result?.price&&next?.count===result?.count)return;
    if(!next)clearLine();
    else if(!line){
      line=series.createPriceLine({price:next.price,color:cfg.color,lineWidth:cfg.width,
        lineStyle:cfg.lineStyle,axisLabelVisible:cfg.labels,title:""});
    }else if(next.price!==result.price)line.applyOptions({price:next.price});
    result=next;
    updateStatus(result);
  }
  function schedule(){
    if(!closed&&frame===null)frame=requestAnimationFrame(refresh);
  }
  axis.subscribeVisibleLogicalRangeChange(schedule);
  schedule();
  return {schedule,get current(){return result;},dispose(){
    if(closed)return;
    closed=true;
    if(frame!==null)cancelAnimationFrame(frame);
    axis.unsubscribeVisibleLogicalRangeChange(schedule);
    clearLine();
    result=null;
  }};
}
