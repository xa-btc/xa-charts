import {snapshotText,exportPalette,uiText} from "/workspace/workspace-controls.js";
import {clipFor,saveClip,setDefaultClip} from "./alert-clips.js";
import {mutedUntil,muteKey} from "./desktop-alerts.js";
import {chartTick,priceAtTick,marketPriceFormat} from "./market-price.js";
import {tones,toneOptions,durationOptions,patterns,dominant,tierIndex} from "./tones.js";
import {CrosshairMode,PriceScaleMode,CandlestickSeries,LineSeries,HistogramSeries,AreaSeries,LineStyle,createSeriesMarkers} from "/charts.js";

export function bindChartZoom(host,chart,bars,t) {
  // Keep the native time guide snapped to the chart's logical bar. The price
  // guide follows the exchange increment even in empty future time slots.
  const guide=document.createElement("div"),label=document.createElement("span");
  guide.className="tickCrosshair";
  guide.hidden=true;
  guide.append(label);
  host.append(guide);
  let hovering=false,increment,formatter;
  function leave(){
    guide.hidden=true;
    if(!hovering)return;
    hovering=false;
    const enabled=t.appearance?.crosshair!==false;
    chart.applyOptions({crosshair:{horzLine:{visible:enabled,labelVisible:enabled}}});
  }
  function move(event){
    if(event.pointerType!=="mouse")return;
    const rect=host.getBoundingClientRect(),left=chart.priceScale("left").width();
    const {width,height}=chart.paneSize(0);
    const x=event.clientX-rect.left-left,y=event.clientY-rect.top;
    if(!bars().length||x<0||x>=width||y<0||y>=height||t.appearance?.crosshair===false)return leave();
    const tick=chartTick(t);
    const price=priceAtTick(t.series.coordinateToPrice(y),tick);
    if(!Number.isFinite(price))return leave();
    const cy=t.series.priceToCoordinate(price);
    if(!hovering){
      hovering=true;
      chart.applyOptions({crosshair:{horzLine:{visible:false,labelVisible:false}}});
    }
    guide.hidden=!Number.isFinite(cy)||cy<0||cy>=height;
    if(guide.hidden)return;
    if(increment!==tick){increment=tick;formatter=marketPriceFormat(tick).quote;}
    guide.style.left=left+"px";
    guide.style.width=width+"px";
    guide.style.top=cy+"px";
    label.hidden=t.priceAxis===false;
    label.classList.toggle("onLeft",t.series.options().priceScaleId==="left");
    label.textContent=(t.quoteFormat??formatter).format(price);
    guide.dataset.price=price;
  }
  host.addEventListener("pointermove",move);
  host.addEventListener("pointerleave",leave);
  chart.applyOptions({crosshair:{mode:CrosshairMode.Normal},handleScale:{mouseWheel:false},handleScroll:{mouseWheel:false}});
  function wheel(event) {
    const axis = chart.timeScale(), range = axis.getVisibleLogicalRange(), data = bars();
    if (!range || !data.length || !(event.deltaY||event.shiftKey&&event.deltaX)) return;
    event.preventDefault();
    event.stopPropagation();
    const width = axis.width();
    if (!width) return;
    if(event.shiftKey){
      const step=(range.to-range.from)*Math.sign(event.deltaX||event.deltaY)*.08;
      axis.setVisibleLogicalRange({from:range.from+step,to:range.to+step});
      return;
    }
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1);
    const span = range.to-range.from;
    if (span <= 0) return;
    const size = Math.max(3,Math.min(width*2,span*Math.exp(Math.max(-.6,Math.min(.6,delta*.0017)))));
    const pointer = axis.coordinateToLogical(event.clientX-host.getBoundingClientRect().left);
    const last = axis.coordinateToLogical(axis.timeToCoordinate(data.at(-1).time) ?? width);
    const anchor = event.ctrlKey ? pointer ?? range.to : Math.max(range.from,Math.min(Math.floor(range.to),last ?? range.to));
    const from = anchor-(anchor-range.from)*size/span;
    if (Math.abs(size - span) < 1e-6) return;
    t.wheelSource = true;
    axis.setVisibleLogicalRange({from,to:from+size});
  }
  host.addEventListener("wheel",wheel,{passive:false,capture:true});
  return ()=>{
    host.removeEventListener("wheel",wheel,true);
    host.removeEventListener("pointermove",move);
    host.removeEventListener("pointerleave",leave);
    guide.remove();
  };
}

// Temporary measurements stay on the price pane. Time anchors survive new bars
// and history prepends, unlike canvas coordinates or absolute array indices.
let activeRange;
export function clearMeasurement() {activeRange?.clear();}
export function bindMeasurement(host,t,interval,quote=()=>"USD") {
  const {chart}=t, axis=chart.timeScale(), listeners=new AbortController();
  let start,end,drag,pinned=false,redraw=()=>{},owner;
  const pane=()=>chart.paneSize(0);
  function point(event) {
    const rect=host.getBoundingClientRect(), {width,height}=pane();
    const x=event.clientX-rect.left-chart.priceScale("left").width(),y=event.clientY-rect.top;
    if (!t.bars.length || x<0 || x>=width || y<0 || y>=height) return;
    const price=priceAtTick(t.series.coordinateToPrice(y),chartTick(t)),logical=axis.coordinateToLogical(x);
    if (!Number.isFinite(price)||!Number.isFinite(logical)) return;
    const index=Math.round(logical), nearest=Math.min(t.bars.length-1,Math.max(0,index));
    const bar=t.bars[nearest];
    return {price,time:bar.time,offset:index-nearest,fraction:0};
  }
  function project(anchor) {
    const x=axis.timeToCoordinate(anchor.time);
    if (x==null) return;
    const logical=axis.coordinateToLogical(x);
    if (logical==null) return;
    const i=Math.round(logical)+anchor.offset;
    return {x:axis.logicalToCoordinate(i+anchor.fraction),y:t.series.priceToCoordinate(anchor.price),i,
      time:anchor.time+anchor.offset*interval()*60};
  }
  function draw(ctx,width,height) {
    if (!start || !end) return;
    const a=project(start),b=project(end);
    if (!a || !b || ![a.x,a.y,b.x,b.y].every(Number.isFinite)) return;
    const delta=end.price-start.price,positive=delta>=0;
    const color=positive?"#3888f8":"#ef535c";
    const sign=positive?"+":"";
    const format=t.quoteFormat || new Intl.NumberFormat("en-US",{maximumSignificantDigits:7});
    const change=sign+format.format(delta)+(start.price?"  ("+sign+(100*delta/Math.abs(start.price)).toFixed(2)+"%)":"");
    const minutes=Math.round(Math.abs(b.time-a.time)/60);
    const elapsed=[Math.floor(minutes/1440)+"d",Math.floor(minutes%1440/60)+"h",minutes%60+"m"].filter(s=>!s.startsWith("0")).join(" ") || "0m";
    const count=Math.abs(b.i-a.i);
    const lang=document.documentElement.lang||"en";
    const bars=lang==="en"&&count===1?"bar":uiText("bars");
    const rows=[change,count+" "+bars+"  ·  "+elapsed];
    const first=t.bars.findIndex(bar=>bar.time===start.time)+start.offset;
    const last=t.bars.findIndex(bar=>bar.time===end.time)+end.offset;
    const left=Math.min(first,last),right=Math.max(first,last);
    if (left>=0 && right<t.bars.length) {
      let volume=0,estimated=false;
      for(let i=left;i<=right;i++){
        const bar=t.bars[i];
        if(Number.isFinite(bar.quoteVolume))volume+=bar.quoteVolume;
        else if(bar.volume>0){volume+=bar.volume*bar.close;estimated=true;}
      }
      if(volume>0)rows.push(uiText("Vol")+"  "+(estimated?"~":"")+volume.toLocaleString(lang,{notation:"compact",maximumFractionDigits:2})+" "+quote());
    }
    host.dataset.measurement=rows.join(" · ");
    ctx.save();
    ctx.fillStyle=color+"33";
    ctx.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);
    ctx.strokeStyle=color;
    ctx.lineWidth=1;
    ctx.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y);
    const midX=(a.x+b.x)/2, midY=(a.y+b.y)/2;
    function arrow(x,y,u,v) {
      if (Math.hypot(u-x,v-y)<8) return;
      const angle=Math.atan2(v-y,u-x);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
      for(const d of [-0.55,0.55]){
        ctx.moveTo(u,v);ctx.lineTo(u-6*Math.cos(angle+d),v-6*Math.sin(angle+d));
      }
      ctx.stroke();
    }
    arrow(a.x,midY,b.x,midY);arrow(midX,a.y,midX,b.y);
    ctx.font="600 12px Segoe UI, sans-serif";
    const w=Math.min(width,Math.max(...rows.map(row=>ctx.measureText(row).width))+20),h=rows.length*16+10;
    const x=Math.max(0,Math.min(width-w,midX-w/2));
    let y=positive?b.y-h-8:b.y+8;
    if (y<0 || y+h>height) y=positive?b.y+8:b.y-h-8;
    y=Math.max(0,Math.min(height-h,y));
    ctx.fillStyle=positive?"#1962cb":"#bf3343";
    ctx.beginPath();ctx.roundRect(x,y,w,h,5);ctx.fill();
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff";
    rows.forEach((row,i)=>ctx.fillText(row,x+w/2,y+13+i*16,Math.max(1,w-10)));
    ctx.restore();
  }
  const view={zOrder:()=>"top",renderer:()=>({draw(target){
    target.useMediaCoordinateSpace(({context,mediaSize})=>draw(context,mediaSize.width,mediaSize.height));
  }})};
  const primitive={attached({requestUpdate}){redraw=requestUpdate;},paneViews:()=>start?[view]:[]};
  let armed=false;
  const tool={arm(){armed=true;},active:()=>activeRange===tool,dispose(){tool.clear();listeners.abort();},clear(){
    if (activeRange!==tool) return;
    activeRange=start=end=drag=null;
    pinned=false;
    delete host.dataset.measurement;
    redraw();
  }};
  const on=(name,fn,capture=false)=>host.addEventListener(name,fn,{capture,signal:listeners.signal});
  on("pointerdown",event=>{
    if (event.button!==0 || event.altKey || event.ctrlKey || event.metaKey) return;
    const measure=armed||event.shiftKey;
    armed=false;
    if (!measure && !activeRange) return;
    const anchor=point(event);
    if (!anchor) return;
    if (!measure) {
      clearMeasurement();
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (activeRange===tool && !pinned) {
      end=anchor;pinned=true;redraw();return;
    }
    clearMeasurement();
    if (owner!==t.series) {
      owner=t.series;
      owner.attachPrimitive(primitive);
    }
    activeRange=tool;
    start=end=anchor;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
    host.setPointerCapture(event.pointerId);
    redraw();
  },true);
  on("pointermove",event=>{
    if (activeRange!==tool || pinned) return;
    const next=point(event);
    if (!next) return;
    if (drag && Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>3) drag.moved=true;
    end=next;
    redraw();
  });
  on("pointerup",event=>{
    if (drag?.id!==event.pointerId) return;
    pinned=drag.moved;
    drag=null;
    redraw();
  });
  on("pointercancel",()=>tool.clear());
  return tool;
}
window.addEventListener("keydown",event=>{
  if(event.key==="Escape" && activeRange) {event.preventDefault();clearMeasurement();}
},true);


function paintPineTable(ctx,d,width,height,inset=0){
  const widths=[],heights=[];
  const fontSize=c=>({tiny:9,small:11,normal:13,large:16,huge:20})[c.size]||13;
  ctx.save();
  d.cells.forEach((row,i)=>row.forEach((cell,j)=>{
    const size=fontSize(cell);
    ctx.font=size+"px Segoe UI, sans-serif";
    widths[j]=Math.max(widths[j]||0,cell.width>0?Math.min(100,cell.width)*width/100:ctx.measureText(cell.text).width+10);
    heights[i]=Math.max(heights[i]||0,cell.height>0?Math.min(100,cell.height)*height/100:size+6);
  }));
  const w=widths.reduce((a,b)=>a+b,0),h=heights.reduce((a,b)=>a+b,0);
  const [v,u]=String(d.position).split("_");
  const left=u==="left"?0:u==="right"?width-w:(width-w)/2;
  let top=v==="top"?inset:v==="bottom"?height-h:(height-h)/2;
  ctx.fillStyle=d.bg||"transparent";ctx.fillRect(left,top,w,h);
  ctx.setLineDash([]);
  const origin=top;
  ctx.textBaseline="middle";
  const spans=new Map(),covered=new Set();
  for(const m of d.merges??[]){
    spans.set([m.startRow,m.startCol].join("/"),m);
    for(let i=m.startRow;i<=m.endRow;i++)for(let j=m.startCol;j<=m.endCol;j++)
      if(i!==m.startRow||j!==m.startCol)covered.add(i+"/"+j);
  }
  d.cells.forEach((row,i)=>{
    let x=left;
    row.forEach((cell,j)=>{
      if(covered.has(i+"/"+j)){x+=widths[j];return;}
      const merged=spans.get(i+"/"+j);
      const cw=merged?widths.slice(j,merged.endCol+1).reduce((a,b)=>a+b,0):widths[j];
      const ch=merged?heights.slice(i,merged.endRow+1).reduce((a,b)=>a+b,0):heights[i];
      ctx.fillStyle=cell.bg||"transparent";ctx.fillRect(x,top,cw,ch);
      ctx.font=fontSize(cell)+"px Segoe UI, sans-serif";
      ctx.fillStyle=cell.ink||"#fff";
      ctx.textAlign=cell.align||"center";
      const dx=cell.align==="left"?5:cell.align==="right"?cw-5:cw/2;
      const dy=cell.valign==="top"?fontSize(cell)/2+2:cell.valign==="bottom"?ch-fontSize(cell)/2-2:ch/2;
      ctx.save();ctx.beginPath();ctx.rect(x,top,cw,ch);ctx.clip();
      ctx.fillText(cell.text,x+dx,top+dy);
      ctx.restore();
      if(d.borderWidth>0){
        ctx.lineWidth=Math.min(12,d.borderWidth);ctx.strokeStyle=d.border||"transparent";
        ctx.strokeRect(x,top,cw,ch);
      }
      x+=widths[j];
    });
    top+=heights[i]||0;
  });
  if(d.frameWidth>0){
    ctx.lineWidth=Math.min(12,d.frameWidth);ctx.strokeStyle=d.frame||"transparent";
    ctx.strokeRect(left,origin,w,h);
  }
  ctx.restore();
}
function paintBox(ctx,d,x,y,x2,y2,width){
  const left=/left|both/.test(d.extend)?0:Math.min(x,x2),right=/right|both/.test(d.extend)?width:Math.max(x,x2);
  const top=Math.min(y,y2),w=right-left,h=Math.abs(y-y2);
  if(right<0||left>width||w<0)return;
  ctx.save();
  ctx.fillStyle=d.bg||"transparent";ctx.fillRect(left,top,w,h);
  if(d.width>0){
    ctx.setLineDash(/dashed/.test(d.style)?[6,4]:/dotted/.test(d.style)?[2,3]:[]);
    ctx.strokeStyle=d.color||"transparent";ctx.lineWidth=Math.min(12,d.width);
    ctx.strokeRect(left,top,w,h);
  }
  if(d.text&&w>2&&h>2){
    ctx.beginPath();ctx.rect(left,top,w,h);ctx.clip();
    const size=({tiny:9,small:11,normal:12,large:16,huge:20})[d.size]||Math.max(6,Math.min(13,h-3));
    ctx.font=size+"px Segoe UI, sans-serif";ctx.textAlign=d.align||"center";
    ctx.textBaseline="middle";ctx.fillStyle=d.ink||"#fff";
    const rows=d.text.split(/\r?\n/).slice(0,32),step=size+2;
    const dx=d.align==="left"?3:d.align==="right"?w-3:w/2;
    const dy=d.valign==="top"?0:d.valign==="bottom"?h-step*rows.length:(h-step*rows.length)/2;
    rows.forEach((s,i)=>ctx.fillText(s,left+dx,top+dy+step*(i+.5)));
  }
  ctx.restore();
}
const pineZ={fill:0,region:1,line:2,path:2,box:3,label:4,table:5};
export function pineDrawingLayer(t,series=t.series) {
  const axis=t.chart.timeScale();
  let drawings=[], redraw=()=>{};
  const view={
    zOrder:()=>"top",
    renderer:()=>({draw(target) {
      target.useMediaCoordinateSpace(({context:ctx,mediaSize:{width,height}})=>{
        function horizontal(anchor) {
          const x=axis.timeToCoordinate(anchor.time);
          if (x==null || !anchor.offset) return x;
          const index=axis.coordinateToLogical(x);
          return index==null?null:axis.logicalToCoordinate(index+anchor.offset);
        }
        ctx.save();
        ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();
        const polygon=(points,color)=>{
          if(!color||points.some(p=>!p.every(Number.isFinite)))return;
          ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);
          for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
          ctx.closePath();ctx.fill();
        };
        for(const d of drawings){
          ctx.globalAlpha=(d.plotOpacity??100)/100;
          if(d.kind==="table"){paintPineTable(ctx,d,width,height,series===t.series?t.info?.offsetHeight||0:0);continue;}
          if(d.kind==="path"){
            const points=d.points.map(p=>[horizontal(p.a),series.priceToCoordinate(p.price)]);
            if(points.some(p=>!p.every(Number.isFinite)))continue;
            ctx.beginPath();ctx.moveTo(...points[0]);
            for(let i=1;i<points.length;i++){
              const [x,y]=points[i];
              if(d.curved&&i+1<points.length)ctx.quadraticCurveTo(x,y,(x+points[i+1][0])/2,(y+points[i+1][1])/2);
              else ctx.lineTo(x,y);
            }
            if(d.closed)ctx.closePath();
            if(d.bg){ctx.fillStyle=d.bg;ctx.fill();}
            ctx.lineWidth=Math.max(1,Math.min(12,d.width||1));ctx.strokeStyle=d.color||"#2962ff";
            ctx.setLineDash(/dashed/.test(d.style)?[6,4]:/dotted/.test(d.style)?[2,3]:[]);
            ctx.stroke();
            continue;
          }
          if(d.kind==="region"){
            polygon(d.points.map(p=>[horizontal(p.a),series.priceToCoordinate(p.price)]),d.color);continue;
          }
          if(d.kind==="fill"){
            const range=axis.getVisibleRange?.();
            const rows=d.samples;
            const start=range?Math.max(0,lowerTime(rows,range.from)-1):0;
            const end=range?Math.min(rows.length,lowerTime(rows,range.to)+2):rows.length;
            let prev;
            for(let i=start;i<end;i++){
              const sample=rows[i],edge=[[horizontal(sample),series.priceToCoordinate(sample.top)],
                [horizontal({time:sample.endTime}),series.priceToCoordinate(sample.bottom)]];
              if(prev&&!sample.gap)polygon([prev[0],...edge,prev[1]],sample.color);
              prev=edge;
            }
            continue;
          }
          const x=horizontal(d.a), y=series.priceToCoordinate(d.price);
          if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
          if (d.kind==="line"||d.kind==="box") {
            const x2=horizontal(d.b),y2=series.priceToCoordinate(d.end);
            if (!Number.isFinite(x2) || !Number.isFinite(y2)) continue;
            if(d.kind==="box"){paintBox(ctx,d,x,y,x2,y2,width);continue;}
            ctx.lineWidth=Math.min(8,Math.max(1,d.width||1));
            ctx.strokeStyle=d.color || "transparent";
            ctx.setLineDash(/dashed/.test(d.style)?[6,4]:/dotted/.test(d.style)?[2,3]:[]);
            const dx=x2-x,dy=y2-y;
            const scale=(width+height+Math.abs(x)+Math.abs(y))/Math.max(1,Math.abs(dx),Math.abs(dy));
            const start=/left|both/.test(d.extend)?-scale:0;
            const end=/right|both/.test(d.extend)?1+scale:1;
            ctx.beginPath();
            ctx.moveTo(x+dx*start,y+dy*start);
            ctx.lineTo(x+dx*end,y+dy*end);
            ctx.stroke();
            continue;
          }
          const size=({tiny:9,small:11,normal:12,large:16,huge:20})[d.size] || 12;
          ctx.font="500 "+size+"px Segoe UI, sans-serif";
          const text=d.text.trimEnd().split(/\r?\n/).slice(0,32);
          const w=Math.max(22,...text.map(line=>ctx.measureText(line).width+12));
          const lineHeight=size+2,h=text.length*lineHeight+10;
          if (x < -w || x > width+w || y < -h || y > height+h) continue;
          const up=/label_up/.test(d.style),down=/label_down/.test(d.style);
          const gap=/style_none/.test(d.style)?lineHeight*text.length/2+3:4;
          const tip=y+(d.above?-gap:d.below?gap:0);
          const left=x-w/2,top=up?tip+7:down?tip-h-7:tip-h/2;
          if (!/style_none/.test(d.style)) {
            ctx.fillStyle=d.color || "transparent";
            ctx.beginPath();
            ctx.roundRect(left,top,w,h,3);
            ctx.fill();
            if(up||down){
              ctx.beginPath();
              const edge=up?top+1:top+h-1;
              ctx.moveTo(x-6,edge);ctx.lineTo(x,tip);ctx.lineTo(x+6,edge);
              ctx.fill();
            }
          }
          ctx.fillStyle=d.ink || "#ffffff";
          ctx.textAlign=d.align||"center";ctx.textBaseline="middle";
          const tx=d.align==="left"?left+6:d.align==="right"?left+w-6:x;
          text.forEach((line,i)=>ctx.fillText(line,tx,top+5+(i+0.5)*lineHeight));
        }
        ctx.restore();
      });
    }})
  };
  const primitive={
    attached({requestUpdate}) {redraw=requestUpdate;},
    autoscaleInfo(from,to){
      if(series===t.series)return null;
      let minValue=Infinity,maxValue=-Infinity;
      for(const d of drawings){
        if(!d.a||!Number.isFinite(d.price))continue;
        const index=a=>{
          const x=axis.timeToCoordinate(a.time);
          if(x==null)return NaN;
          return axis.coordinateToLogical(x)+(a.offset??0);
        };
        const left=index(d.a),right=d.b?index(d.b):left;
        if(Math.max(left,right)<from||Math.min(left,right)>to)continue;
        minValue=Math.min(minValue,d.price,d.end??d.price);maxValue=Math.max(maxValue,d.price,d.end??d.price);
      }
      return minValue<maxValue?{priceRange:{minValue,maxValue}}:null;
    },
    paneViews:()=>drawings.length?[view]:[],
  };
  series.attachPrimitive(primitive);
  return {series,get count(){return drawings.length;},update(items){
    // One complete snapshot per evaluation. Absence also deletes provisional objects after rollback.
    const byId=new Map();
    items.forEach((d,i)=>byId.set(JSON.stringify([d.layer,d.kind,d.id??i]),d));
    drawings=Array.from(byId.values()).sort((a,b)=>(pineZ[a.kind]??2)-(pineZ[b.kind]??2));
    redraw();
  }};
}


function lowerTime(points,start) {
  let a=0,b=points.length;
  while(a<b){
    const mid=(a+b)>>1;
    if(points[mid].time<start)a=mid+1;
    else b=mid;
  }
  return a;
}
function firstVisibleValue(points,start) {
  for(let i=lowerTime(points,start);i<points.length;i++){
    const value=points[i].value??points[i].close;
    if(Number.isFinite(value))return value;
  }
}
function updateObjects(t,data,routed){
  // Group every layer's labels and markers with its first visible plot.
  function partition(items) {
    const grouped=new Map();
    for(const item of items??[]){
      if(!routed.has(item.layer)&&t.filteredLayers?.has(item.layer))continue;
      const target=item.forceOverlay?t.series:routed.get(item.layer)??t.series;
      if(!grouped.has(target))grouped.set(target,[]);
      grouped.get(target).push(item);
    }
    return grouped;
  }
  const drawings=partition(data.drawings),markers=partition(data.markers);
  if(drawings.has(t.series))t.pineDrawings??=pineDrawingLayer(t);
  t.pineDrawings?.update(drawings.get(t.series)??[]);
  for(const layer of t.paneDrawings)if(!drawings.has(layer.series))layer.update([]);
  for(const [owner,items] of drawings)if(owner!==t.series){
    let layer=t.paneDrawings.find(item=>item.series===owner);
    if(!layer){layer=pineDrawingLayer(t,owner);t.paneDrawings.push(layer);}
    layer.update(items);
  }
  for(const marker of t.paneMarkers)marker.detach();
  t.paneMarkers=[];
  if(markers.has(t.series))t.pineMarkers??=createSeriesMarkers(t.series,[]);
  t.pineMarkers?.setMarkers(markers.get(t.series)??[]);
  for(const [owner,items] of markers)if(owner!==t.series)t.paneMarkers.push(createSeriesMarkers(owner,items));
}
// Native plots have one immutable point per chart bar. Compare the
// full prefix so a history repair or a study source edit cannot leave stale values.
function equalPoint(a,b) {
  return a.time===b.time&&a.value===b.value&&a.color===b.color&&
    a.open===b.open&&a.high===b.high&&a.low===b.low&&a.close===b.close&&
    a.borderColor===b.borderColor&&a.wickColor===b.wickColor;
}
function updateNativePlot(series,old,points) {
  const end=points.length-1;
  if(end<0)return old.length===0;
  if(old.length!==points.length&&old.length!==end)return false;
  for(let i=0;i<end;i++){
    if(!equalPoint(old[i],points[i]))return false;
  }
  const last=points[end];
  if(old.length===points.length){
    if(old[end].time!==last.time)return false;
    if(equalPoint(old[end],last))return true;
    if(!Number.isFinite(old[end].value??old[end].close))return false;
  }else if(!end||last.time<=old[end-1].time)return false;
  if(!Number.isFinite(last.value??last.close))return false;
  series.update(last);
  return true;
}
// Use logical slots after the last real candle. Inventing timestamps here
// would change the time axis for drawings, other plots and session charts.
function spanPosition(axis,row,i,last) {
  const n=row.points.length;
  if(i<n)return axis.timeToCoordinate(row.points[i].time);
  return last==null?null:axis.logicalToCoordinate(last+1+i-n);
}
function spanValue(row,i) {
  return i<row.points.length?row.points[i].value:row.forward?.[i-row.points.length];
}
function spanBreak(row,i,step){
  const j=i-row.shift;
  return step>0&&j>0&&row.points[j].time-row.points[j-1].time>step;
}
function spanY(t,series,row,y){
  if(!Number.isFinite(y))return null;
  const price=series.priceToCoordinate(y);
  if(price!=null)return price;
  if(row.overlay&&series.options().priceScaleId===t.series.options().priceScaleId)
    return t.series.priceToCoordinate(y);
  return null;
}
function attachSpan(t,row,series){
  const axis=t.chart.timeScale();
  const view={zOrder:()=>"normal",renderer:()=>({draw(target){
    const range=axis.getVisibleRange(),n=row.points.length;
    if(!range||!n)return;
    const last=axis.timeToIndex(row.points[n-1].time,false);
    const step=Math.round(t.intervalMinutes?.()*60);
    target.useMediaCoordinateSpace(({context:ctx})=>{
      ctx.save();
      ctx.lineWidth=row.lineWidth;
      const dash=row.lineStyle==="linestyle_dashed"?2:row.lineStyle==="linestyle_dotted"?1:0;
      ctx.setLineDash(dash?[dash*row.lineWidth,dash*row.lineWidth]:[]);
      ctx.lineJoin="round";
      function draw(start,end,color,lag){
        ctx.strokeStyle=color;
        ctx.beginPath();
        let prev;
        for(let i=start;i<end;i++){
          const source=lag?row.lagBars[i+row.shift]:null;
          const value=lag?source?.close:spanValue(row,i);
          const x=spanPosition(axis,row,i,last),y=spanY(t,series,row,value);
          if(!Number.isFinite(x)||!Number.isFinite(y)){prev=null;continue;}
          const time=row.points[i]?.time;
          if(!prev||(lag?step>0&&(time-prev.time>step||source.time-prev.source>step):spanBreak(row,i,step)))ctx.moveTo(x,y);
          else ctx.lineTo(x,y);
          prev={time,source:source?.time};
        }
        ctx.stroke();
      }
      if(row.forward.length)draw(n-1,n+row.forward.length,row.color,false);
      if(row.shiftStyle.lagging){
        const first=Math.max(0,lowerTime(row.points,range.from)-1);
        const end=Math.min(n-row.shift,lowerTime(row.points,range.to)+2);
        draw(first,end,row.shiftStyle.lagColor,true);
      }
      ctx.restore();
    });
  }})};
  series.attachPrimitive({paneViews:()=>[view],
    autoscaleInfo(from,to){
      const n=row.points.length;
      if(!n)return null;
      let minValue=Infinity,maxValue=-Infinity;
      const include=value=>{
        if(!Number.isFinite(value))return;
        minValue=Math.min(minValue,value);
        maxValue=Math.max(maxValue,value);
      };
      const last=axis.timeToIndex(row.points[n-1].time,false);
      if(last!=null){
        for(let i=Math.max(0,from-last-1);i<row.forward.length&&last+i+1<=to;i++)include(row.forward[i]);
      }
      if(row.shiftStyle.lagging){
        // Other chart series can own additional times between these candles.
        // Locate the first real bar instead of treating logical indices as rows.
        let lo=0,hi=n-row.shift;
        while(lo<hi){
          const mid=(lo+hi)>>1;
          if(axis.timeToIndex(row.points[mid].time,true)<from)lo=mid+1;
          else hi=mid;
        }
        for(let i=lo;i<n-row.shift;i++){
          const index=axis.timeToIndex(row.points[i].time,false);
          if(index==null||index>to)break;
          include(row.lagBars[i+row.shift]?.close);
        }
      }
      return minValue<=maxValue?{priceRange:{minValue,maxValue}}:null;
    },
    attached({requestUpdate}){row.redrawSpan=requestUpdate;},
    detached(){delete row.redrawSpan;}});
}
// Fill only where both visible spans have data, including their common projection.
function attachOscillatorFill(series,{lower,upper,fillColor,fillOpacity}){
  const view={zOrder:()=>"bottom",renderer:()=>({draw(target){
    const a=series.priceToCoordinate(lower),b=series.priceToCoordinate(upper);
    if(!Number.isFinite(a)||!Number.isFinite(b))return;
    target.useMediaCoordinateSpace(({context:ctx,mediaSize:{width,height}})=>{
      const top=Math.max(0,Math.min(a,b)),bottom=Math.min(height,Math.max(a,b));
      if(bottom<=top)return;
      ctx.save();
      ctx.fillStyle=fillColor;
      ctx.globalAlpha=fillOpacity/100;
      ctx.fillRect(0,top,width,bottom-top);
      ctx.restore();
    });
  }})};
  series.attachPrimitive({paneViews:()=>[view]});
}
function attachCloud(t,a,b) {
  const axis=t.chart.timeScale();
  const view={zOrder:()=>"bottom",renderer:()=>({draw(target){
    const range=axis.getVisibleRange();
    const n=a.row.points.length,opacity=a.row.channel?.fill?.opacity??a.row.shiftStyle?.opacity??18;
    if(!range||!opacity||!n||n!==b.row.points.length)return;
    const last=axis.timeToIndex(a.row.points[n-1].time,false);
    const extra=Math.min(a.row.forward?.length??0,b.row.forward?.length??0);
    const first=Math.max(0,lowerTime(a.row.points,range.from)-1);
    const end=range.to>=a.row.points[n-1].time?n+extra:Math.min(n,lowerTime(a.row.points,range.to)+2);
    const step=Math.round(t.intervalMinutes?.()*60);
    const inverted=a.series.priceScale().options().invertScale;
    target.useMediaCoordinateSpace(({context:ctx})=>{
      let run=[],prev;
      // Fill a whole run at once to avoid anti-aliased seams between bars.
      function flush(){
        if(run.length>1){
          const sign=run.find(p=>p.delta)?.delta;
          if(sign){
            ctx.fillStyle=a.row.channel?.fill?.color??((sign>0)!==inverted?t.appearance.up:t.appearance.down);
            ctx.beginPath();
            ctx.moveTo(run[0].x,run[0].top);
            for(let i=1;i<run.length;i++)ctx.lineTo(run[i].x,run[i].top);
            for(let i=run.length-1;i>=0;i--)ctx.lineTo(run[i].x,run[i].bottom);
            ctx.closePath();
            ctx.fill();
          }
        }
        run=[];
      }
      ctx.save();
      ctx.globalAlpha=opacity/100;
      for(let i=first;i<end;i++){
        const time=a.row.points[i]?.time;
        const x=spanPosition(axis,a.row,i,last);
        const top=spanY(t,a.series,a.row,spanValue(a.row,i));
        const bottom=spanY(t,b.series,b.row,spanValue(b.row,i));
        if(b.row.points[i]?.time!==time||![x,top,bottom].every(Number.isFinite)){
          flush();prev=null;continue;
        }
        const point={time,x,top,bottom,delta:bottom-top};
        if(prev&&(step>0&&time-prev.time>step||
          i>=n&&(spanBreak(a.row,i,step)||spanBreak(b.row,i,step))))flush();
        else if(prev&&prev.delta*point.delta<0){
          // Intersect in screen space so log and inverted scales follow both lines.
          const f=prev.delta/(prev.delta-point.delta);
          const y=prev.top+f*(top-prev.top);
          const cross={x:prev.x+f*(x-prev.x),top:y,bottom:y,delta:0};
          run.push(cross);
          flush();
          run.push(cross);
        }
        run.push(point);
        if(!point.delta){flush();run.push(point);}
        prev=point;
      }
      flush();
      ctx.restore();
    });
  }})};
  a.series.attachPrimitive({paneViews:()=>[view]});
}
export function fadePlotColor(color,opacity=100){
  if(opacity===100||!/^#[a-f0-9]{6}([a-f0-9]{2})?$/i.test(color))return color;
  const alpha=parseInt(color.slice(7)||"ff",16);
  return color.slice(0,7)+Math.round(alpha*Math.min(100,Math.max(0,opacity))/100).toString(16).padStart(2,"0");
}
export function renderPlots(t,data) {
  const candleSide=t.series.options().priceScaleId;
  const lower=data.series.filter(p=>!p.overlay).sort((a,b)=>(a.nextSettings?.rank??100)-(b.nextSettings?.rank??100));
  const plots=[...data.series.filter(p=>p.overlay),...lower];
  // Keep pane handles and manual ranges stable when only plotted values change.
  const signature=
    JSON.stringify([candleSide,t.appearance?.indicatorTitles,t.appearance?.indicatorMode,t.priceAxis,
      plots.map(p=>[p.layer,p.nextId,p.name,p.overlay,p.nextPane,p.nextSettings,p.nextMaximize,
        p.plotOpacity,p.volumeOverlay,p.independent,p.style,p.color,p.base,p.lineWidth,p.lineStyle,p.track,p.hideName,p.woodies,p.oscillatorLevels,p.decoration,
        p.shiftStyle,p.shift,p.channel])]);
  if(signature && signature===t.plotSignature && t.plotParent===t.series &&
      t.overlays.length===plots.length && t.plotAxes){
    for(const [i,p] of plots.entries()){
      const row=t.plotRows[i];
      const series=t.overlays[i];
      if(!row.nativePlot||!p.nativePlot||!updateNativePlot(series,row.points,p.points))series.setData(p.points);
      row.points=p.points;
      if(row.shiftStyle){
        row.forward=p.forward;
        row.lagBars=p.lagBars;
        row.redrawSpan?.();
      }
      row.nativePlot=p.nativePlot;
    }
    t.updatePlotModes(true);
    updateObjects(t,data,t.plotRoutes);
    return;
  }
  t.plotSignature=null;
  const previous=new Map();
  for(const [key,{scale,mode}] of t.plotAxes??[]){
    if(!scale.options().autoScale)previous.set(key,{mode,range:scale.getVisibleRange()});
  }
  for(const marker of t.paneMarkers??[])marker.detach();
  t.paneMarkers=[];
  t.paneDrawings=[];
  t.plotAxes=new Map();
  if(t.pineDrawings?.series!==t.series)t.pineDrawings=null;
  for (const series of t.overlays) t.chart.removeSeries(series);
  t.overlays = [];
  const other=candleSide==="left"?"right":"left";
  const routed=new Map();
  const weights=new Map();
  const panes = new Map([...new Set(lower.map(p=>p.nextPane??p.layer))].map((k,i)=>[k,i+1]));
  t.nextPaneSlots=new Map(lower.filter(p=>p.nextId).map(p=>[p.nextId,panes.get(p.nextPane??p.layer)]));

  const clouds=new Map(),guides=new Set();
  function guideRange(p){
    if(p.overlay)return;
    if(p.oscillatorLevels)return [p.oscillatorLevels.lower,p.oscillatorLevels.upper];
    if(p.nativeKind==="CCI"&&p.woodies?.guides)return [-p.woodies.level,p.woodies.level];
  }
  for (const [index,p] of plots.entries()) {
    const style = p.style?.replace(/^style_/,"");
    const type = style==="candle"?CandlestickSeries:["columns","histogram"].includes(style) ? HistogramSeries :
      ["area","areabr"].includes(style) ? AreaSeries : LineSeries;
    const color = fadePlotColor(typeof p.color === "string" && p.color.startsWith("#") ? p.color :
      ["#ffc46c","#a09afb","#63c3ee"][index%3],p.plotOpacity);
    const cfg=p.nextSettings??{},pane=p.overlay?0:panes.get(p.nextPane??p.layer);
    const side=cfg.side??(p.overlay?candleSide:"right");
    const separate=!p.volumeOverlay && (!p.overlay || (cfg.side && cfg.side!==candleSide));
    const axis=JSON.stringify([pane?p.nextPane??p.layer:"price",side]);
    const digits=cfg.digits??4;
    const bounds=guideRange(p);
    const series = t.chart.addSeries(type,{
      ...(bounds&&{autoscaleInfoProvider:original=>{
        const info=original();
        if(!info?.priceRange)return info;
        const {minValue,maxValue}=info.priceRange;
        return {...info,priceRange:{minValue:Math.min(bounds[0],minValue),maxValue:Math.max(bounds[1],maxValue)}};
      }}),
      ...(p.volumeOverlay?{priceScaleId:"volume",priceFormat:{type:"volume"}}:
        separate?{priceScaleId:cfg.hideAxis?"hidden-"+side:side,priceFormat:marketPriceFormat(Number("1e-"+digits)).series}:
        p.independent?{priceScaleId:"pine-"+p.layer}:{priceScaleId:candleSide}),
      title:p.volumeOverlay||t.appearance?.indicatorTitles===false||p.hideName?"":p.name,color,lineColor:color,topColor:fadePlotColor(color.slice(0,7)+"55",p.plotOpacity),bottomColor:fadePlotColor(color.slice(0,7)+"05",p.plotOpacity),
      base:p.base,lineWidth:Math.min(4,Math.max(1,p.lineWidth)),lineType:style?.includes("step") ? 1 : 0,
      lineStyle:p.lineStyle === "linestyle_dashed" ? LineStyle.Dashed :
        p.lineStyle === "linestyle_dotted" ? LineStyle.Dotted : LineStyle.Solid,
      pointMarkersVisible:["cross","circles"].includes(style),lineVisible:!["cross","circles"].includes(style),
      lastValueVisible:!p.decoration&&(Boolean(p.track)||t.appearance?.indicatorMode?.includes("Value")),priceLineVisible:!p.decoration&&(Boolean(p.track)||t.appearance?.indicatorMode?.toLowerCase().includes("line"))
    },pane);
    if(pane&&p.oscillatorLevels){
      const {lower,middle,upper,color,fillColor,fillOpacity}=p.oscillatorLevels;
      if(fillOpacity){
        const key=JSON.stringify(["fill",pane,series.options().priceScaleId,lower,upper,fillColor,fillOpacity]);
        if(!guides.has(key)){
          guides.add(key);
          attachOscillatorFill(series,p.oscillatorLevels);
        }
      }
      for(const price of [lower,middle,upper]){
        const lineStyle=price===middle?LineStyle.Dotted:LineStyle.Dashed;
        const key=JSON.stringify([pane,series.options().priceScaleId,price,color,lineStyle]);
        if(guides.has(key))continue;
        guides.add(key);
        series.createPriceLine({price,color,lineStyle,lineWidth:1,axisLabelVisible:false});
      }
    }
    if(p.nativeKind==="CCI"&&!p.overlay&&p.woodies?.guides){
      for(const price of [-p.woodies.level,0,p.woodies.level])
        series.createPriceLine({price,color:p.woodies.guide,lineWidth:1,axisLabelVisible:false,
          lineStyle:price===0?LineStyle.Solid:LineStyle.Dashed});
    }
    t.overlays.push(series);
    if(p.nativePlot&&p.channel){
      const key=JSON.stringify([pane,series.options().priceScaleId,p.channel.key]);
      if(!clouds.has(key))clouds.set(key,{A:[],B:[]});
      clouds.get(key)[p.channel.side].push({row:p,series});
    }
    if(p.nativePlot&&(p.nativeKind==="Ichimoku span A"||p.nativeKind==="Ichimoku span B")){
      const key=JSON.stringify([pane,series.options().priceScaleId]);
      if(!clouds.has(key))clouds.set(key,{A:[],B:[]});
      clouds.get(key)[p.nativeKind.at(-1)].push({row:p,series});
    }
    series.setData(p.points);
    if(p.shiftStyle)attachSpan(t,p,series);
    if(p.volumeOverlay)series.priceScale().applyOptions({scaleMargins:{top:.83,bottom:0}});
    if(!p.decoration&&!routed.has(p.layer))routed.set(p.layer,separate?series:t.series);
    if(separate){
      if(!t.plotAxes.has(axis))t.plotAxes.set(axis,{scale:series.priceScale(),cfg,plots:[],pane,side});
      t.plotAxes.get(axis).plots.push(p);
      if(pane && !weights.has(pane))weights.set(pane,p.nextMaximize?16:cfg.weight??1);
    }
  }
  // Independent studies have no persistent pair ID. Never guess among duplicates.
  for(const {A,B} of clouds.values())if(A.length===1&&B.length===1&&(!A[0].row.channel||A[0].row.channel.fill))attachCloud(t,A[0],B[0]);
  const priorMargin=t.spanMargin??0;
  t.spanMargin=plots.reduce((m,p)=>Math.max(m,p.forward?.length??0),0);
  if(t.spanMargin!==priorMargin&&t.bars?.length){
    const axis=t.chart.timeScale(),view=axis.getVisibleLogicalRange();
    const last=axis.timeToIndex(t.bars.at(-1).time,false);
    // Open room once at the live edge. Do not force a panned chart back to live.
    const margin=Math.max(t.appearance.rightBars??0,t.spanMargin);
    const auto=view&&last!=null&&Math.abs(view.to-last-priorMargin)<.001;
    if(view&&last!=null&&view.to>=last-.001&&(view.to<last+margin||auto&&view.to>last+margin)&&
       view.from<last+margin){
      axis.setVisibleLogicalRange({from:view.from,to:last+margin});
    }
  }
  // Lightweight Charts allocates the same axis gutter on every pane. Toggle
  // the gutter on the chart and use private scales for individual hidden axes.
  t.extraPriceSide=[...t.plotAxes.values()].some(row=>!row.cfg.hideAxis && row.side===other)?other:null;
  const visible=t.priceAxis!==false;
  t.chart.applyOptions({
    leftPriceScale:{visible:visible && (candleSide==="left" || t.extraPriceSide==="left")},
    rightPriceScale:{visible:visible && (candleSide==="right" || t.extraPriceSide==="right")}
  });
  for(const [key,row] of t.plotAxes) {
    const {scale,cfg,plots,pane,side}=row;
    const requested={linear:PriceScaleMode.Normal,log:PriceScaleMode.Logarithmic,percent:PriceScaleMode.Percentage,indexed:PriceScaleMode.IndexedTo100}[cfg.mode]??PriceScaleMode.Normal;
    let signed=false;
    row.applyMode=(start,dataChanged)=>{
      if(dataChanged)signed=requested===PriceScaleMode.Logarithmic && plots.some(p=>guideRange(p)?.[0]<=0||p.points.some(x=>(x.value??x.low)<=0));
      const zero=(requested===PriceScaleMode.Percentage || requested===PriceScaleMode.IndexedTo100) &&
        plots.some(p=>firstVisibleValue(p.points,start)===0);
      row.warning=signed?"Log scale needs positive values. Showing linear.":zero?"Percentage and indexed scales need a nonzero starting value. Showing linear.":"";
      const mode=zero||signed?PriceScaleMode.Normal:requested;
      if(row.mode===mode)return;
      const prior=row.mode===undefined?previous.get(key):null;
      row.mode=mode;
      scale.applyOptions({mode,autoScale:true,invertScale:!!cfg.inverted});
      if(prior?.mode===mode && prior.range)scale.setVisibleRange(prior.range);
    };
  }
  t.updatePlotModes=(dataChanged=false)=>{
    const start=t.chart.timeScale().getVisibleRange()?.from??-Infinity;
    const warnings=new Set();
    for(const row of t.plotAxes.values()){
      row.applyMode(start,dataChanged);
      if(row.warning)warnings.add(row.warning);
    }
    const message=[...warnings].join(" ");
    const changed=message!==t.axisWarning;
    t.axisWarning=message;
    return changed;
  };
  t.updatePlotModes(true);
  const panesNow=t.chart.panes();
  const ratios=[1,...weights.values()];
  const total=ratios.reduce((sum,r)=>sum+r,0);
  const room=Math.max(1,(t.host?.clientHeight??600)-26-weights.size);
  const floor=Math.min(44/room,1/ratios.length);
  const extra=ratios.map(w=>Math.max(0,w/total-floor));
  const available=extra.reduce((sum,w)=>sum+w,0);
  const adjusted=extra.map(w=>floor+(1-floor*ratios.length)*w/(available||1));
  for(const index of weights.keys()){
    const ratio=adjusted[index]/adjusted[0];
    panesNow[index].setStretchFactor(panesNow[0].getStretchFactor()*ratio);
  }

  t.plotRoutes=routed;
  updateObjects(t,data,routed);
  t.plotParent=t.series;
  t.plotRows=plots;
  t.plotSignature=signature;
}

const defaults = {
  type:"Candles",up:"#46cfaa",down:"#ed7788",wick:true,border:false,volume:true,volumeOpacity:100,plotOpacity:100,volumeUp:"#284e47",volumeDown:"#583840",
  background:"#10161e",grid:"#1a2530",vertical:true,horizontal:true,text:"#8192a6",
  priceLine:true,lastValue:true,crosshair:true,alertLines:true,alertColor:"#e4ad61",
  countdown:false,listingEvents:false,liquidationEvents:false,priceEvents:false,precision:"Auto",readout:false,top:15,bottom:21,font:10,zone:"UTC",quotes:true,status:true,venue:false,
  calendar:[],previousColor:false,body:true,borderUp:"#46cfaa",borderDown:"#ed7788",wickUp:"#46cfaa",wickDown:"#ed7788",boxSize:10,
  bollingerWick:"#4385f5",bollingerWidth:76,
  logo:false,titleVisible:true,titleFormat:"Symbol",marketStatus:false,barChange:true,barVolume:false,dayVisible:true,
  indicatorTitles:true,indicatorInputs:false,indicatorValues:false,statusBackground:false,statusOpacity:50,
  currency:"Hidden",scaleMode:"Hidden",lockRatio:false,ratio:1,placement:"Auto",alignLabels:true,symbolMode:"Value and line",priceText:"Price",
  prevClose:"Hidden",prevColor:"#8899ab",indicatorMode:"Hidden",highLow:"Hidden",highColor:"#46cfaa",lowColor:"#ed7788",
  bidAsk:"Hidden",bidColor:"#4b7de2",askColor:"#ee545c",weekday:false,dateFormat:"DD MMM YY",hours:"24-hours",keepLeft:false,
  backgroundMode:"Solid",gradientEnd:"#060a10",horizontalColor:"#1a2530",gridStyle:"Solid",cursorColor:"#989898",cursorStyle:"Dashed",watermark:"Hidden",watermarkColor:"#354359",scaleColor:"#354252",
  navigation:"Visible on mouse over",paneButtons:"Visible on mouse over",rightBars:0,resetBars:75,activeOnly:true,
  tradeButtons:false,instant:false,switchOrder:true,executionSound:false,executionLevel:35,executionTone:"Alarm Clock",rejectOnly:false,
  positions:true,reverseButton:true,tradeControls:"Visible on mouse over",projectOrder:false,profit:true,positionProfit:true,positionUnit:"Money",bracketProfit:true,bracketUnit:"Money",
  executionMarks:true,executionLabels:false,extendOrders:true,orderAlign:"Right",snapshotXA:true,tradeSnapshots:false,
  ideas:true,ideaScope:"This workspace",sessionBreaks:false,sessionColor:"#4e7da7",economic:false,futureOnly:false,eventBreaks:false,eventColor:"#758396",latestNews:false,notifyNews:false,
  sound:"Off",duration:"0",level:35,toasts:false,hide:true,sidebar:true,clock:true
};
const visibility=["Always visible","Visible on mouse over","Hidden"];
const modes=["Hidden","Value","Line","Value and line"];
const visualChoices={titleFormat:["Symbol","Name","Symbol and exchange"],currency:visibility,scaleMode:visibility,placement:["Auto","Left","Right"],
  symbolMode:modes,prevClose:modes,indicatorMode:modes,highLow:modes,bidAsk:modes,priceText:["Price","Price and percentage","Percentage"],
  dateFormat:["DD MMM YY","YYYY-MM-DD","MM/DD/YYYY","DD/MM/YYYY"],hours:["24-hours","12-hours"],backgroundMode:["Solid","Gradient"],
  gridStyle:["Solid","Dashed","Dotted"],cursorStyle:["Solid","Dashed","Dotted"],watermark:["Hidden","Symbol","Symbol and interval","Exchange"],
  navigation:visibility,paneButtons:visibility,tradeControls:visibility,positionUnit:["Money","Percent","Ticks"],bracketUnit:["Money","Percent","Ticks"],
  orderAlign:["Left","Right"],ideaScope:["All ideas","This workspace"]};

const visualKeys=new Set(("type up down wick border volume volumeOpacity plotOpacity volumeUp volumeDown background grid vertical horizontal text "+
  "priceLine lastValue crosshair countdown precision readout top bottom font zone quotes status venue previousColor body "+
  "borderUp borderDown wickUp wickDown bollingerWick bollingerWidth boxSize logo titleVisible titleFormat marketStatus barChange barVolume dayVisible "+
  "indicatorTitles indicatorInputs indicatorValues statusBackground statusOpacity currency scaleMode lockRatio ratio placement "+
  "alignLabels symbolMode priceText prevClose prevColor indicatorMode highLow highColor lowColor bidAsk bidColor askColor "+
  "weekday dateFormat hours keepLeft backgroundMode gradientEnd horizontalColor gridStyle cursorColor cursorStyle watermark "+
  "snapshotXA watermarkColor scaleColor navigation paneButtons rightBars resetBars").split(" "));
function checkedVisual(field,value){
  const template=defaults[field];
  if(typeof value!==typeof template)return false;
  if(typeof template==="boolean")return true;
  if(typeof template==="number"){
    if(!Number.isFinite(value))return false;
    if(field==="ratio")return value>0;
    if(!Number.isSafeInteger(value))return false;
    if(field==="boxSize")return value>=1;
    if(field==="bollingerWidth")return value>=10&&value<=100;
    if(field==="font")return value>=9&&value<=20;
    if(field==="resetBars")return value>=0;
    return value>=0&&value<=(["statusOpacity","volumeOpacity","plotOpacity","rightBars"].includes(field)?100:40);
  }
  if(template.startsWith("#"))return /^#[0-9a-f]{6}$/i.test(value);
  if(field==="zone"){
    if(value.length>100)return false;
    try {new Intl.DateTimeFormat("en-GB",{timeZone:value});return true;}catch{return false;}
  }
  if(field==="type")return Array.from(document.getElementById("chartType").options,o=>o.value).includes(value);
  if(field==="precision")return /^(Auto|[0-9]|1[0-2])$/.test(value);
  return !!visualChoices[field]?.includes(value);
}
export function visualArchive(cells,prefs=read()) {
  return cells.map((cell,i)=>{
    if(!cell)return null;
    const current={...defaults,...prefs.common,...prefs.tiles[i]};
    return Object.fromEntries([...visualKeys].map(k=>[k,current[k]]));
  });
}
export function checkedVisualArchive(rows,cells){
  if(!Array.isArray(rows)||rows.length!==cells.length)throw Error("Missing chart appearance");
  return rows.map((row,i)=>{
    if(!cells[i]&&row===null)return null;
    if(!cells[i]||!row||typeof row!=="object"||Array.isArray(row)||
       Object.entries(row).some(([key,value])=>!visualKeys.has(key)||!checkedVisual(key,value)))
      throw Error("Invalid visual setting for chart "+(i+1));
    return row;
  });
}
export function restoreVisualArchive(changes,rows,cells){
  if(rows===undefined)return;
  const prefs=read();
  checkedVisualArchive(rows,cells).forEach((row,i)=>{
    if(row)prefs.tiles[i]={...prefs.tiles[i],...row};
  });
  changes.set(appearanceKey,JSON.stringify(prefs));
}
const tabKey=typeof location==="object"?new URLSearchParams(location.search).get("detached"):null;
export const appearanceKey=tabKey&&/^[a-f0-9-]{36}$/.test(tabKey)?"xa.next.window."+tabKey+".appearance":"xiew.chartPreferences";
const key=appearanceKey;
const read = () => JSON.parse(localStorage.getItem(key) || '{"tiles":{},"common":{}}');
export function setSidebarVisible(visible){
  document.querySelector("main aside").hidden=!visible;
  const prefs=read();
  if(prefs.common.sidebar===visible)return;
  prefs.common.sidebar=visible;
  localStorage.setItem(key,JSON.stringify(prefs));
}
export function setTreeStatus(t,status){
  const prefs=read();
  prefs.tiles[t.i]={...prefs.tiles[t.i],status,indicatorTitles:status};
  localStorage.setItem(key,JSON.stringify(prefs));
  Object.assign(t.appearance,{status,indicatorTitles:status});
  t.status.hidden=!status;
}
export function appearance(index) {
  const prefs = read();
  return {...defaults,...prefs.common,...prefs.tiles[index]};
}
export function applyAppearance(t, market) {
  const a=t.appearance=appearance(t.i);
  const root=document.documentElement;
  if(root.dataset?.xaTheme){
    const token=k=>root.style.getPropertyValue("--nx-"+k);
    Object.assign(a,{backgroundMode:"Solid",background:token("chart"),text:token("ink"),grid:token("grid"),horizontalColor:token("grid"),scaleColor:token("line"),cursorColor:token("muted")});
  }
  const locale=document.documentElement.lang==="en"?"en-GB":document.documentElement.lang||"en-GB";
  const date=new Intl.DateTimeFormat(locale,{timeZone:a.zone,day:"2-digit",month:"short",year:"2-digit"});
  const numeric=new Intl.DateTimeFormat("en-CA",{timeZone:a.zone,day:"2-digit",month:"2-digit",year:"numeric"});
  const day=new Intl.DateTimeFormat(locale,{timeZone:a.zone,weekday:"short"});
  const time=new Intl.DateTimeFormat(locale,{timeZone:a.zone,hour:"2-digit",minute:"2-digit",hourCycle:a.hours==="12-hours"?"h12":"h23"});
  const formatDate=d=>{
    const parts=Object.fromEntries(numeric.formatToParts(d).map(p=>[p.type,p.value]));
    const {year:y,month:m,day:k}=parts;
    return (a.weekday?day.format(d)+" ":"")+(a.dateFormat==="YYYY-MM-DD"?[y,m,k].join("-"):a.dateFormat==="DD/MM/YYYY"?[k,m,y].join("/"):a.dateFormat==="MM/DD/YYYY"?[m,k,y].join("/"):date.format(d));
  };
  const style=key=>({Solid:0,Dashed:2,Dotted:1})[key]??0;
  const cursor={visible:a.crosshair,labelVisible:a.crosshair,color:a.cursorColor,style:style(a.cursorStyle)};
  const left=a.placement==="Left",visible=t.priceAxis!==false;
  const scale={borderVisible:true,borderColor:a.scaleColor,alignLabels:a.alignLabels};
  t.chart.applyOptions({
    layout:{background:a.backgroundMode==="Gradient"?{type:"gradient",topColor:a.background,bottomColor:a.gradientEnd}:{type:"solid",color:a.background},textColor:a.text,fontSize:a.font},
    leftPriceScale:{...scale,visible:visible&&(left||t.extraPriceSide==="left")},rightPriceScale:{...scale,visible:visible&&(!left||t.extraPriceSide==="right")},
    grid:{vertLines:{visible:a.vertical,color:a.grid,style:style(a.gridStyle)},horzLines:{visible:a.horizontal,color:a.horizontalColor,style:style(a.gridStyle)}},
    crosshair:{vertLine:{...cursor},horzLine:{...cursor}},
    localization:{locale,timeFormatter:seconds=>formatDate(seconds*1000)+" "+time.format(seconds*1000)},
    timeScale:{rightOffset:Math.max(a.rightBars,t.spanMargin??0),borderColor:a.scaleColor,tickMarkFormatter:(seconds,type)=>type>=3?time.format(seconds*1000):formatDate(seconds*1000)}
  });
  const dir=left?"left":"right";
  t.series.applyOptions({priceScaleId:dir,upColor:!a.body||a.type==="Hollow candles"?"transparent":a.up,downColor:a.body?a.down:"transparent",
    wickUpColor:a.wickUp,wickDownColor:a.wickDown,borderUpColor:a.borderUp,borderDownColor:a.borderDown,
    borderVisible:a.border||a.type==="Hollow candles",wickVisible:a.wick,
    color:a.up,lineColor:a.up,topColor:a.up+"77",bottomColor:a.up+"08",lineWidth:2,
    lineType:a.type==="Step line"?1:0,pointMarkersVisible:a.type==="Line with markers",
    priceLineVisible:a.priceLine,lastValueVisible:a.lastValue});
  t.volume.applyOptions({visible:a.volume});
  t.series.priceScale().applyOptions({scaleMargins:{top:a.top/100,bottom:a.bottom/100}});
  t.price.hidden=!a.quotes;t.day.hidden=!a.dayVisible;
  t.status.hidden=!a.status;
  t.info.style.background=a.statusBackground?a.background+Math.round(a.statusOpacity*2.55).toString(16).padStart(2,"0"):"";
  t.values.hidden=!a.readout&&!a.barChange&&!a.barVolume;
  t.countdown.hidden=!a.countdown;
  if(!a.countdown)t.countdown.textContent="";
  const name=a.titleFormat==="Name"?market.pair.replace("-"," / "):market.pair;
  t.market.textContent=a.titleVisible?(a.venue||a.titleFormat==="Symbol and exchange"?market.venue+" · ":"")+name:"⌕";
  if(a.logo){
    const logo=document.createElement("img");logo.src="/xa.png";logo.width=15;logo.height=15;logo.alt="";t.market.prepend(logo);
  }
  t.host.style.setProperty("--cursor",a.cursorColor);
  t.host.style.setProperty("--cursorDash",a.cursorStyle==="Solid"?"100%":a.cursorStyle==="Dotted"?"2px":"6px");
  t.decorate?.(a,market);
}


let audio;
function unlock() {
  if (!window.AudioContext) return;
  if(audio?.state==="closed"){
    // A closed context cannot resume. Drop its priority and preview state
    // before the next user gesture creates a replacement.
    alertBuses.clear();
    playing=null;
    audio=null;
  }
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume().catch(()=>{});
}
let playing;
const alertBuses=new Map();
function silenceAlert(){
  if(!mutedUntil())return;
  for(const bus of alertBuses.values())bus.output.disconnect();
  alertBuses.clear();
}
let audioIssue="",refreshAudioStatus;
function reportAudioIssue(message){
  if(message===audioIssue)return;
  audioIssue=message;
  refreshAudioStatus?.();
}
export function bindAlertMute(select){
  const state=new Option("Mute sounds…","",true,true);
  state.disabled=true;
  select.add(state);
  const resume=new Option("Unmute now","resume");
  select.add(resume);
  for(const h of [1,2,4,6,12])select.add(new Option("Mute for "+h+(h===1?" hour":" hours"),String(h)));
  select.add(new Option("Mute until resumed","always"));
  let timer;
  function sync(){
    clearTimeout(timer);
    const until=mutedUntil(),minutes=Math.ceil((until-Date.now())/60000);
    resume.hidden=!until;
    state.text=until===Infinity?"Muted":until?"Muted · "+(minutes>=60?Math.floor(minutes/60)+"h ":"")+(minutes%60)+"m":"Mute sounds…";
    if(audioIssue&&!until)state.text="Sound unavailable";
    select.value="";
    select.classList.toggle("muted",!!until);
    select.title=(until&&until!==Infinity?"Muted until "+new Date(until).toLocaleString():until?"Muted until resumed":"Mute alert sounds")+" · Alerts and delivery stay active";
    if(audioIssue)select.title=audioIssue+" · "+select.title;
    silenceAlert();
    if(until&&until!==Infinity)timer=setTimeout(sync,Math.max(1,Math.min(60000,until-Date.now())));
  }
  select.onchange=()=>{
    if(select.value==="resume")localStorage.removeItem(muteKey);
    else localStorage.setItem(muteKey,select.value==="always"?"Infinity":String(Date.now()+Number(select.value)*3600000));
    sync();
  };
  window.addEventListener("storage",e=>{if(!e.key||e.key===muteKey)sync();});
  document.addEventListener("visibilitychange",sync);
  refreshAudioStatus=sync;
  sync();
}
export function alertLevel(master,rule) {
  const percent=n=>Math.max(0,Math.min(100,Number(n)||0));
  return percent(master)*percent(rule==null||rule===""?100:rule)/100;
}
export async function customSound(file){
  if(file===null){setDefaultClip("");return}
  const id=await saveClip(file);
  setDefaultClip(id);return id;
}
export function play(a,alert=false,onStart){
  const pattern=Object.hasOwn(patterns,a.soundPattern)?patterns[a.soundPattern]:null;
  const priority=pattern?.count||1;
  if(alert&&mutedUntil())return;
  if(!alert&&playing){playing.disconnect();playing=null}
  if (!Object.hasOwn(tones,a.sound) || !a.level) return;
  unlock();
  if (!audio) return;
  for(const [key,bus] of alertBuses)if(bus.until<=audio.currentTime){bus.output.disconnect();alertBuses.delete(key)}
  const group=a.owner??"legacy",prior=alertBuses.get(group);
  const tier=tierIndex(a.soundThreshold);
  if(alert&&prior){
    if(tier<prior.tier||tier===prior.tier&&priority<prior.priority)return;
    prior.output.disconnect();
  }
  const pitch=Math.max(.5,Math.min(2,Number(a.soundPitch)||1));
  const output=audio.createGain();
  const bus={output,level:a.soundLevel,priority,tier};
  if(alert)alertBuses.set(group,bus);else playing=output;
  output.gain.value=Math.min(100,Math.max(0,a.level))/100;
  output.connect(audio.destination);
  const clip=alert||a.soundClip!=null?clipFor(a.soundClip):null;
  if(clip){
    const period=pattern?.period??Math.max(.36,clip.duration/pitch);
    const count=pattern?.count??(Number(a.duration)>0?Math.ceil(Number(a.duration)/period):1);
    const base=audio.currentTime;
    bus.until=base+period*(count-1)+clip.duration/pitch;
    for(let i=0;i<count;i++){
      const source=audio.createBufferSource();source.buffer=clip;source.playbackRate.value=pitch;
      source.connect(output);source.start(base+i*period);
      if(i===0)onStart?.();
      if(i<count-1&&clip.duration/pitch>period)source.stop(base+(i+1)*period);
    }
    return;
  }
  const notes=tones[a.sound],duration=pattern?0:+a.duration||0;
  const period=pattern?.period??Math.max(.9,notes.length*.15+.36);
  const count=pattern?.count??(duration?Math.ceil(duration/period):1);
  const spacing=pattern?Math.min(.15,period/notes.length):.15;
  const base=audio.currentTime;
  bus.until=base+count*period;
  for(let repeat=0;repeat<count;repeat++)notes.forEach((hz,i)=>{
    const at=repeat*period+i*spacing;
    if(duration&&at>=duration)return;
    const start=base+at,end=start+Math.min(.46,pattern?period-i*spacing:duration?duration-at:.46);
    const tone=audio.createOscillator(),gain=audio.createGain();
    tone.type=["Banjo","Trumpets","Knock-knock","Arcade"].includes(a.sound)?"triangle":"sine";
    tone.frequency.value=hz*pitch;
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(1/3,Math.min(start+.015,end));
    gain.gain.exponentialRampToValueAtTime(.0001,end);
    tone.connect(gain).connect(output);
    tone.start(start);
    if(repeat===0&&i===0)onStart?.();
    tone.stop(end);
  });
}
export function toast(message,auto = true) {
  const button = document.createElement("button");
  button.textContent = message + "   ×";
  button.className = "chartToast";
  button.onclick = () => button.remove();
  document.querySelector(".chartToast")?.remove();
  document.body.append(button);
  if (auto) setTimeout(()=>button.remove(),5000);
}
let newest;
// A queued lock belongs to this visit. Never play its stale batch after
// browser history restoration, even if the audio context is running again.
let audioVisit=new AbortController();
let audioOwner=()=>!tabKey;
export function bindAudioOwner(check){
  audioOwner=check;
}
window.addEventListener("pagehide",()=>audioVisit.abort());
window.addEventListener("xa-editor-displaced",()=>audioVisit.abort());
window.addEventListener("pageshow",event=>{
  // Restored detached editors reload through claimWindow first.
  if(audioVisit.signal.aborted&&!(event.persisted&&tabKey))audioVisit=new AbortController();
});
// Only failed, unstarted sources may cross the shared high-water mark.
// Keep event IDs briefly for peers already processing overlapping batches.
const retryKey="xiew.lastSound.retries",retryWindow=5000;
function pendingSounds(last,now){
  const raw=localStorage.getItem(retryKey);
  const pending=new Map();
  if(raw){
    let rows;
    try{rows=JSON.parse(raw);}catch{ /* Ignore damaged optional state. */ }
    if(Array.isArray(rows))for(const row of rows.slice(-128)){
      if(!Array.isArray(row))continue;
      const [id,until]=row;
      if(Number.isSafeInteger(id)&&id>0&&id<=last&&Number.isSafeInteger(until)&&
        until>now&&until<=now+retryWindow)pending.set(id,until);
    }
  }
  if(raw&&!pending.size)localStorage.removeItem(retryKey);
  return pending;
}
function savePendingSounds(pending){
  if(pending.size)localStorage.setItem(retryKey,JSON.stringify([...pending].slice(-128)));
  else localStorage.removeItem(retryKey);
}
export function observeAlerts(events) {
  const fresh = events.filter(e=>e.id > newest);
  newest = Math.max(newest || 0,...events.map(e=>e.id));
  if (!fresh.length) return;
  const a = appearance(0);
  const e = fresh.find(event=>event.toast ? event.toast === "Show" : a.toasts);
  if (e) toast([e.venue,e.pair,e.title || e.kind,e.message,fresh.length>1 ? "+"+(fresh.length-1)+" more" : ""].filter(Boolean).join(" · "),a.hide);
  // One price jump can cross several thresholds in the same scan.
  const batches=new Map();
  for(const event of fresh){
    if(event.sound==="Off"||alertLevel(100,event.soundLevel)<=0)continue;
    const owner=event.soundGroup?JSON.stringify([event.soundGroup,event.venue,event.pair]):"legacy";
    if(!batches.has(owner))batches.set(owner,[]);
    batches.get(owner).push(event);
  }
  if(batches.size&&audio?.state==="running"){
    const cursor="xiew.lastSound",id=Math.max(...fresh.map(e=>e.id));
    const {signal}=audioVisit;
    if(signal.aborted)return;
    const schedule=async()=>navigator.locks.request(cursor,{signal},()=>{
      // A background editor can lose audio while waiting for another window.
      // Leave the shared cursor untouched for the next running contender.
      // Ownership can change while queued even when no storage event arrives.
      if(signal.aborted||audio?.state!=="running"||!audioOwner())return;
      // Only accept IDs in the decimal format written by this lock holder.
      // A damaged cursor must not silence every subsequent delivery.
      const raw=localStorage.getItem(cursor),value=Number(raw);
      const previous=Number.isSafeInteger(value)&&value>=0&&String(value)===raw?raw:null;
      const last=Number(previous);
      const now=Date.now(),pending=pendingSounds(last,now),claimed=new Map();
      if(mutedUntil()){
        savePendingSounds(new Map());
        if(id>last)localStorage.setItem(cursor,id);
        reportAudioIssue("");
        return;
      }
      // Volume belongs to a chart profile. A silent profile must not consume
      // another window's event or its right to retry a failed sound.
      const profile=appearance(0),master=profile.level;
      if(!alertLevel(master,100))return;
      // Explicit tones can play in a profile whose default tone is Off.
      // Leave one dominant event per otherwise silent group for another profile.
      const deferred=[];
      if(profile.sound==="Off"){
        for(const [owner,events] of batches){
          const eligible=events.filter(e=>e.id>last||pending.has(e.id));
          const explicit=eligible.filter(e=>e.sound);
          if(explicit.length)batches.set(owner,explicit);
          else{
            batches.delete(owner);
            const candidate=dominant(eligible);
            if(candidate?.id>last)deferred.push(candidate.id);
          }
        }
        if(!batches.size)return;
      }
      for(const events of batches.values())for(const event of events){
        if(pending.has(event.id)){
          claimed.set(event.id,pending.get(event.id));
          pending.delete(event.id);
        }
      }
      // Consume retry rights before scheduling any sound, under the same lock.
      if(claimed.size)savePendingSounds(pending);
      if(last>=id&&!claimed.size){reportAudioIssue("");return;}
      if(id>last)localStorage.setItem(cursor,id);
      for(const key of deferred)pending.set(key,now+retryWindow);
      reportAudioIssue("");
      let started=false,failure;
      try{
        for(const [owner,events] of batches){
          const audible=dominant(events.filter(e=>e.id>last||claimed.has(e.id)));
          if(!audible)continue;
          const level=alertLevel(master,audible.soundLevel);
          if(!level)continue;
          const prior=alertBuses.get(owner);
          let active=false;
          try{
            play({...audible,owner,sound:audible.sound||profile.sound,level,duration:audible.soundDuration??profile.duration},
              true,()=>{started=active=true;});
          }catch(error){
            if(!active)pending.set(audible.id,claimed.get(audible.id)??now+retryWindow);
            const failed=alertBuses.get(owner);
            if(!active&&failed&&failed!==prior){
              alertBuses.delete(owner);
              failed.output.disconnect();
            }
            // A bad clip or device failure in one group must not suppress
            // subsequent independent markets in this delivery.
            failure??=error??Error("Audio start failed");
          }
        }
        if(failure)throw failure;
        if(deferred.length)savePendingSounds(pending);
      }catch(error){
        // With no playback at all, keep the original full-batch fallback.
        // Otherwise release only the dominant IDs that failed before start.
        if(!started&&id>last&&localStorage.getItem(cursor)===String(id)){
          for(const key of pending.keys())if(key>last)pending.delete(key);
          if(previous===null)localStorage.removeItem(cursor);
          else localStorage.setItem(cursor,previous);
        }
        savePendingSounds(pending);
        throw error;
      }
    });
    // Restricted profiles can deny Web Locks or shared storage. Do not
    // claim an event independently in each tab or interrupt visual delivery.
    schedule().catch(()=>{
      if(!signal.aborted)reportAudioIssue("Could not schedule alert audio. Check browser permissions for shared locks, storage and audio.");
    });
  }
}

export function capture(tiles,cell,requestedScale=devicePixelRatio) {
  if(!tiles.length)throw Error("Wait for the chart");
  const boxes=tiles.map(t=>t.node.getBoundingClientRect());
  const left=Math.min(...boxes.map(b=>b.left)),top=Math.min(...boxes.map(b=>b.top));
  const width=Math.max(...boxes.map(b=>b.right))-left;
  const height=Math.max(...boxes.map(b=>b.bottom))-top;
  const single=tiles.length===1;
  const W=Math.max(single?900:980,Math.ceil(width))+8;
  const H=Math.ceil(height*(W-8)/width)+48;
  const scale=Math.min(requestedScale,8192/Math.max(W,H),Math.sqrt(47000000/(W*H)));
  const canvas=document.createElement("canvas");
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
  const g=canvas.getContext("2d");

  const {strip,frame,ink,muted,up,down}=exportPalette();
  g.fillStyle=frame;g.fillRect(0,0,canvas.width,canvas.height);
  g.translate(3,3);
  g.scale((canvas.width-6)/(W-8),(canvas.height-6)/(H-8));
  g.translate(-4,-4);
  g.beginPath();g.rect(4,4,W-8,H-8);g.clip();
  const num=v=>Number.isFinite(v)?v.toLocaleString(document.documentElement.lang||"en-US",{maximumSignificantDigits:9}):"—";
  g.textBaseline="middle";
  g.textAlign="left";
  tiles.forEach((t,i)=>{
    const m=cell(t.i),b=boxes[i],k=(W-8)/width;
    const x=4+Math.round((b.left-left)*k),y=4+Math.round((b.top-top)*k);
    const w=Math.round((b.right-left)*k)+4-x,h=Math.round((b.bottom-top)*k)+4-y;
    const source=t.chart.takeScreenshot(true,false);
    if(!source?.width||!source.height)throw Error("Chart is still loading");
    const stats=t.snapshotDay?.venue===m.venue&&t.snapshotDay.pair===m.pair?t.snapshotDay:{};
    const price=t.price.dataset.state==="fresh"?t.lastQuote?.price:null;
    const last=price??stats.last??t.bars.at(-1)?.close;
    const change=stats.open>0&&last>0?(last/stats.open-1)*100:null;
    const volume=Number.isFinite(stats.volume)?(stats.estimated?"~":"")+num(stats.volume)+" "+m.pair.split("-").at(-1):"—";
    const fields=[["Exchange",m.venue],["Pair",m.pair],["Price",num(last)],["Timeframe",t.intervalText],
      ["24h volume",volume],["24h low",num(stats.low)],["24h high",num(stats.high)],
      ["24h change",change==null?"—":(stats.sampled?"~":"")+(change>0?"+":"")+change.toFixed(2)+"%",change>0?up:change<0?down:ink]];
    const gap=0,header=Math.min(32,h*.32);
    g.fillStyle=strip;g.fillRect(x,y,w,h);
    g.save();
    const parts=fields.flatMap(([label,value,color])=>[
      [snapshotText(label)+": ",muted,"500 12px Segoe UI",0],
      [String(value),color||ink,"bold 13px Segoe UI",16]
    ]);
    const widths=parts.map(([text,,font,pad])=>{
      g.font=font;
      return g.measureText(text).width+pad;
    });
    g.translate(x+8,y+header/2);
    g.scale(Math.min(1,(w-16)/(widths.reduce((a,b)=>a+b,0)-16)),1);
    let offset=0;
    parts.forEach(([text,color,font],index)=>{
      g.font=font;g.fillStyle=color;
      g.fillText(text,offset,0);
      offset+=widths[index];
    });
    g.restore();
    const cy=y+header,cw=w-2*gap,ch=h-header-gap;
    g.drawImage(source,x+gap,cy,cw,ch);
    if(t.appearance.snapshotXA!==false){
      g.save();
      g.textAlign="center";
      g.fillStyle=t.appearance.background?.match(/^#[d-f][0-9a-f][d-f]/i)?"#0000000e":"#ffffff0e";
      g.font="400 "+Math.min(cw*.26,ch*.32)+"px Segoe UI";
      g.fillText("XA",x+w/2,cy+ch*.47);
      g.restore();
    }
    if(t.appearance.tradeSnapshots)t.paper?.snapshot(g,x+gap,cy,cw,ch);
  });
  g.fillStyle=strip;g.fillRect(4,H-44,W-8,40);
  g.font="600 14px Segoe UI";g.fillStyle=ink;
  const pair=single?cell(tiles[0].i).pair:snapshotText("Layout")+" ("+tiles.length+")";
  g.fillText("XA Charts - "+pair+" - "+new Date().toISOString().slice(0,19).replace("T"," ")+" UTC",18,H-24,W-310);
  g.textAlign="right";g.fillStyle=muted;
  g.fillText("TradingView Lightweight Charts™",W-18,H-24,265);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("Cannot create PNG"))));
}

export function defaultCandleRange(t){
    const axis=t.chart.timeScale(),limit=t.appearance.resetBars;
    const latest=t.bars.at(-1);
    if(!latest||!limit&&!t.spanMargin)return axis.fitContent();
    // Other series may add timestamps between candles. Resolve the actual bar indices.
    const preview=t.tradeBar?.time>latest.time?t.tradeBar:null;
    const offset=limit?Math.max(0,t.bars.length+Number(!!preview)-limit):0;
    const first=t.bars[offset]??preview;
    const from=axis.timeToIndex(first.time,true),last=axis.timeToIndex((preview||latest).time,true);
    if(from==null||last==null)return axis.fitContent();
    axis.setVisibleLogicalRange({from,to:last+Math.max(t.appearance.rightBars,t.spanMargin??0)});
}

export function chartTools({uiText=s=>s,syncType,syncPrefs,tiles,selected,cell,modal,el,saveMargins,refresh}) {
  const current = () => tiles()[selected()];
  const $ = id=>document.getElementById(id);
  function applyCommon(a) {
    for(const bus of alertBuses.values())bus.output.gain.value=alertLevel(a.level,bus.level)/100;
    document.querySelector("main aside").hidden = !a.sidebar;
    $("clock").hidden = !a.clock;
  }
  applyCommon(appearance(0));
  function syncAppearance(name) {
    const tile=current(), prefs=read();
    if (!tile) return;
    const targets=tiles().filter(other=>other!==tile && syncPrefs(name,tile.i,other.i));
    for (const other of targets) {
      const a=appearance(tile.i);
      if (name==="Chart settings") prefs.tiles[other.i]={...prefs.tiles[tile.i]};
      else {
        prefs.tiles[other.i] ||= {};
        for (const field of ["venue","quotes","status","readout","logo","titleVisible","titleFormat","marketStatus","barChange","barVolume","dayVisible","tradeButtons","indicatorTitles","indicatorInputs","indicatorValues","statusBackground","statusOpacity"]) prefs.tiles[other.i][field]=a[field];
      }
    }
    localStorage.setItem(key,JSON.stringify(prefs));
    if(name==="Chart settings"&&targets.length)saveMargins(targets.map(t=>t.i),appearance(tile.i).rightBars);
    targets.forEach(refresh);
  }
  window.addEventListener("storage",e=>{
    if (e.key === key) applyCommon(appearance(0));
  });
  function reset() {
    const t = current();
    if (!t) return;
    t.interruptRestore?.();
    t.series.priceScale().applyOptions({autoScale:true});
    if(t.saveRange)requestAnimationFrame(t.saveRange);
    defaultCandleRange(t);
  }
  async function snapshot(action) {
    $("snapshot").open = false;
    try {
      const t = current(), market = cell(t.i);
      if (action === "quote") {
        if (t.price.dataset.state !== "fresh" || !Number.isFinite(t.lastQuote?.price))
          throw Error("No fresh quote for this market");
        await navigator.clipboard.writeText(String(t.lastQuote.price));
      } else if (action === "pair" || action === "price" || action === "details") {
        const close = t.bars.at(-1)?.close;
        if (action !== "pair" && close == null) throw Error("No candle available");
        await navigator.clipboard.writeText(action === "pair" ? market.pair : action === "price" ? String(close) :
          [market.venue,market.pair,t.intervalText,"Close "+close].join(" · "));
      } else {
        const grid = action.endsWith("Grid");
        const blob = capture(grid ? tiles().filter(tile=>tile.node.getBoundingClientRect().width) : [t],cell);
        if (action.startsWith("save")) {
          const link = el("a");
          link.href = URL.createObjectURL(await blob);
          link.download = "XA-"+(grid?"layout":market.pair)+"-"+Date.now()+".png";
          link.click();
          setTimeout(()=>URL.revokeObjectURL(link.href),30000);
          return;
        }
        await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);
      }
      toast("Copied to clipboard");
    } catch (error) { toast("Snapshot · "+error.message); }
  }
  $("snapshot").querySelectorAll("button").forEach(b=>b.onclick=()=>snapshot(b.value));
  $("resetChart").onclick = reset;
  $("chartType").onchange = event => {
    const t = current(), prefs = read();
    const targets = tiles().filter(other=>other === t || syncType(t.i,other.i) || syncPrefs("Chart settings",t.i,other.i));
    for (const other of targets) prefs.tiles[other.i] = {...prefs.tiles[other.i],type:event.target.value};
    localStorage.setItem(key,JSON.stringify(prefs));
    targets.forEach(refresh);
  };
  document.addEventListener("pointerdown",event=>{
    if (!$("snapshot").contains(event.target)) $("snapshot").open = false;
    if (audio?.state !== "running") unlock();
  });
  window.addEventListener("keydown",e=>{
    if (e.key === "Escape") $("snapshot").open = false;
    if (e.repeat || e.defaultPrevented || $("modal").open || e.target.closest("input,select,textarea,[contenteditable]")) return;
    if (e.altKey && !e.ctrlKey && !e.shiftKey && e.code === "KeyR") {
      e.preventDefault();
      reset();
    } else if (e.ctrlKey && e.shiftKey && !e.altKey && e.code === "KeyS") {
      e.preventDefault();
      snapshot("copy");
    }
  });
  $("toggleStatus").onclick = () => {
    const tile = current();
    if (!tile) return;
    const prefs = read(), status = !appearance(tile.i).status;
    const targets = tiles().filter(t=>t===tile || syncPrefs("Status line",tile.i,t.i) || syncPrefs("Chart settings",tile.i,t.i));
    for (const t of targets) prefs.tiles[t.i] = {...prefs.tiles[t.i],status};
    localStorage.setItem(key,JSON.stringify(prefs));
    targets.forEach(refresh);
  };
  $("chartSettings").onclick = () => {
    const tile = current();
    if (!tile) return;
    const draft = appearance(tile.i), box = modal("Settings · Chart "+(tile.i+1));
    const tabs = el("div","","prefTabs"), body = el("div","","prefBody"), actions = el("div","","prefActions");
    box.append(tabs,body,actions);
    const sections = {
      "Symbol":{type:"Chart type",previousColor:"Color bars based on previous close",body:"Body",up:"Up body",down:"Down body",border:"Borders",borderUp:"Up border",borderDown:"Down border",wick:"Wicks",wickUp:"Up wick",wickDown:"Down wick",bollingerWick:"Bollinger wick color",bollingerWidth:"Bollinger bar width (%)",volume:"Volume",volumeUp:"Up volume",volumeDown:"Down volume",volumeOpacity:"Volume opacity (%)",plotOpacity:"Indicator plot opacity (%)",precision:"Precision",zone:"Time zone",boxSize:"Price step for synthetic bars (ticks)"},
      "Status line":{venue:"Exchange in title",quotes:"Price alert button",status:"Feed and indicator status",readout:"OHLC",barChange:"Percent Change",logo:"Logo",titleVisible:"Title",titleFormat:"Title format",marketStatus:"Open market status",barVolume:"Volume",dayVisible:"24-hour price change",tradeButtons:"Buy/sell buttons",indicatorTitles:"Indicator titles",indicatorInputs:"Indicator inputs",indicatorValues:"Indicator values",statusBackground:"Background",statusOpacity:"Background opacity (%)"},
      "Scales and lines":{currency:"Currency and unit",scaleMode:"Scale buttons (A and L)",lockRatio:"Lock price to bar ratio",ratio:"Price units per bar",placement:"Price scale position",alignLabels:"Prevent labels from overlapping",quotes:"Plus button",countdown:"Countdown to bar close",symbolMode:"Symbol",priceText:"Price label format",lastValue:"Last value label",priceLine:"Last price line",prevClose:"Previous day close",prevColor:"Previous close color",indicatorMode:"Indicators and financials",highLow:"High and low",highColor:"High color",lowColor:"Low color",bidAsk:"Bid and ask",bidColor:"Bid color",askColor:"Ask color",weekday:"Day of week on labels",dateFormat:"Date format",hours:"Time format",keepLeft:"Keep the leftmost bar in view when changing intervals"},
      "Canvas":{background:"Background",backgroundMode:"Background style",gradientEnd:"Gradient bottom",grid:"Grid color",vertical:"Vertical grid lines",horizontal:"Horizontal grid lines",horizontalColor:"Horizontal grid color",gridStyle:"Grid style",crosshair:"Cursor lines",cursorColor:"Cursor color",cursorStyle:"Cursor style",snapshotXA:"XA watermark on shared images",watermark:"Watermark",watermarkColor:"Watermark color",text:"Scales text",font:"Font size",scaleColor:"Scale lines",navigation:"Navigation",paneButtons:"Pane",top:"Top margin (%)",bottom:"Bottom margin (%)",rightBars:"Right margin (bars)",resetBars:"Default candle count on reload or Alt+R (0 shows all)"},
      "Trading":{tradeButtons:"Buy/sell buttons",instant:"One-click trading",switchOrder:"Switch between limit and stop orders on drag",executionSound:"Execution sound",executionLevel:"Execution sound volume (%)",executionTone:"Execution tone",rejectOnly:"Show only rejection notifications",positions:"Positions and orders",reverseButton:"Reverse position button",tradeControls:"Trading controls",projectOrder:"Project order for market orders",profit:"Profit and loss value",positionProfit:"Positions",positionUnit:"Position units",bracketProfit:"Brackets",bracketUnit:"Bracket units",executionMarks:"Execution marks",executionLabels:"Execution labels",extendOrders:"Extend price lines across the entire chart width",orderAlign:"Order and position alignment",tradeSnapshots:"Orders, executions and positions in snapshots"},
      "Alerts":{alertLines:"Alert lines",alertColor:"Alert line color",activeOnly:"Only active alerts",sound:"Alert sound",duration:"Sound duration",level:"Master alert volume (%)",toasts:"Show pop-up alerts",hide:"Hide pop-up alerts automatically"},
      "Events":{listingEvents:"New listing alerts",liquidationEvents:"Liquidation alerts",priceEvents:"Price and indicator alerts",ideas:"Ideas",ideaScope:"Idea source",sessionBreaks:"Session breaks",sessionColor:"Session color",economic:"Economic events",futureOnly:"Only future events",eventBreaks:"Event breaks",eventColor:"Event color",latestNews:"Latest news",notifyNews:"News notification"},
      "Common":{sidebar:"Show sidebar",clock:"Show clock",toasts:"Show pop-up alerts",hide:"Hide pop-up alerts automatically",sound:"Alert sound",duration:"Sound duration",level:"Master alert volume (%)"}
    };
    const options=visualChoices;
    function show(name) {
      for (const tab of tabs.children) tab.setAttribute("aria-pressed",tab.dataset.section===name);
      body.replaceChildren(el("h3",name));
      body.scrollTop=0;
      if(name==="Trading")body.append(el("small","Paper trading only. Orders and fills are simulated in this browser. No broker connection."));
      if(name==="Events")body.append(el("small","Local ideas, exchange news and calendar entries for this chart."));
      if (name === "Common") body.append(el("small","Applies across this browser. Interact with the workspace after opening it to enable sound."));
      for (const [field,title] of Object.entries(sections[name])) {
        const row = el("label",title), value = draft[field];
        const choices = field === "type" ? Array.from($("chartType").options,o=>o.value)
          : field === "precision" ? ["Auto",...Array.from({length:13},(_,i)=>String(i))]
          : field === "zone" ? ["UTC",...Intl.supportedValuesOf("timeZone")]
          : field === "sound" ? ["Off"] : ["executionTone","duration"].includes(field)?[]:options[field];
        const input = el(choices ? "select" : "input");
        input.dataset.setting=field;
        if (choices) {
          for (const item of choices) input.add(new Option(item,item));
          if(field==="sound"||field==="executionTone")toneOptions(input);
          if(field==="duration")durationOptions(input);
          input.value = value;
        } else if (typeof value === "boolean") {
          input.type = "checkbox";
          input.checked = value;
        } else {
          input.type = typeof value === "number" ? "range" : "color";
          input.min = field === "font" ? 9 : 0;
          input.max = field === "font" ? 20 : ["level","executionLevel","statusOpacity","volumeOpacity","plotOpacity","rightBars"].includes(field)?100:40;
          if(field==="bollingerWidth"){input.min="10";input.max="100";}
          if(field==="resetBars"){
            input.type="number";input.removeAttribute("max");input.step="1";input.min="0";
          }else if(["ratio","boxSize"].includes(field)){
            input.type="number";input.removeAttribute("max");input.step=field==="ratio"?"any":"1";input.min=field==="ratio"?"0.00000001":"1";
          }
          input.value = value;
        }
        const output = el("output",input.type==="range" ? String(value) : "");
        input.oninput = ()=>{
          draft[field] = input.type==="checkbox" ? input.checked : ["range","number"].includes(input.type) ? input.valueAsNumber : input.value;
          if (input.type==="range") output.textContent = input.value+(["level","executionLevel","statusOpacity","volumeOpacity","plotOpacity"].includes(field)?"%":"");
          if(field==="symbolMode"){draft.lastValue=input.value.includes("Value");draft.priceLine=input.value.toLowerCase().includes("line");show(name);}
          if(field==="lastValue"||field==="priceLine"){
            draft.symbolMode=draft.lastValue?(draft.priceLine?"Value and line":"Value"):(draft.priceLine?"Line":"Hidden");
            body.querySelector('[data-setting="symbolMode"]').value=draft.symbolMode;
          }
        };
        row.append(output,input);
        body.append(row);
      }
      if(name==="Symbol"){
        const control=key=>body.querySelector('[data-setting="'+key+'"]');
        const updateBarFields=()=>{
          const block=control("type").value==="Bollinger Bars";
          for(const key of ["wickUp","wickDown"])control(key).hidden=block;
          for(const key of ["bollingerWick","bollingerWidth"])control(key).parentElement.hidden=!block;
        };
        for(const [key,up,down] of [["body","up","down"],["border","borderUp","borderDown"],["wick","wickUp","wickDown"],["volume","volumeUp","volumeDown"]]){
          const label=control(key).parentElement, group=el("div","","candleColors");
          label.before(group);
          group.append(label);
          for(const color of [up,down]){
            const picker=control(color);
            picker.setAttribute("aria-label",sections.Symbol[color]);
            picker.title=sections.Symbol[color];
            picker.parentElement.remove();
            group.append(picker);
          }
        }
        control("type").addEventListener("input",updateBarFields);
        updateBarFields();
      }
      if(name==="Events"){
        body.append(el("h3","Economic calendar · local entries"));
        const date=el("input"),title=el("input"),add=el("button","Add event");
        date.type="datetime-local";date.setAttribute("aria-label","Local event time");title.placeholder="Event name";
        add.onclick=()=>{
          const time=new Date(date.value).getTime();
          if(Number.isFinite(time)&&title.value.trim()){draft.calendar=[...draft.calendar,{time,title:title.value.trim()}];show(name);}
        };
        body.append(date,title,add);
        draft.calendar.forEach((event,i)=>{
          const remove=el("button","× "+new Date(event.time).toLocaleString()+" · "+event.title);
          remove.onclick=()=>{draft.calendar=draft.calendar.filter((_,j)=>i!==j);show(name);};
          body.append(remove);
        });
      }
      if(name==="Trading"||name==="Alerts"){
        const button=el("button","Preview sound");
        button.onclick=()=>play(name==="Trading"?{sound:draft.executionTone,level:draft.executionLevel}:draft);
        body.append(button);
      }
      if (name === "Common") {
        const test = el("button","Preview sound");
        test.onclick = ()=>play(draft);
        body.append(test,el("p","Shift + click   Measure a range · Click to clear · Shift + drag to pin"),el("p","Alt + click   Maximize or restore chart"),el("p","Alt + Shift + click   Create price alert"),el("p","Wheel   Zoom at the right edge · Ctrl + wheel   Zoom at pointer"),el("p","Alt + R   Reset chart view"),el("p","Ctrl + Shift + S   Copy chart image"));
      }
    }
    for (const name of Object.keys(sections)) {
      const button = el("button",name);
      button.dataset.section=name;
      button.onclick = ()=>show(name);
      tabs.append(button);
    }
    function commit(all) {
      if(!Number.isSafeInteger(draft.resetBars)||draft.resetBars<0){
        show("Canvas");toast("Enter a whole number of candles or 0 to show all history.");return;
      }
      if(!(draft.ratio>0)||!Number.isInteger(draft.boxSize)||draft.boxSize<1){show("Symbol");toast("Enter a positive price ratio and a positive whole number of ticks.");return;}
      const prefs = read(), local = {...draft};
      for (const key of Object.keys(sections.Common)) {
        prefs.common[key] = local[key];
        delete local[key];
      }
      // Apply to all also covers slots hidden by a smaller layout and slots
      // created later. A subsequent single-chart Apply stays a local override.
      if(all){
        for(const field of ["rightBars","resetBars"]){
          prefs.common[field]=local[field];
          for(const saved of Object.values(prefs.tiles))if(saved)delete saved[field];
        }
      }
      const targets = [], margins = [];
      for (const t of tiles()) {
        const changes = {};
        if (all || t===tile || syncPrefs("Chart settings",tile.i,t.i)) Object.assign(changes,local);
        else {
          if (local.type !== tile.appearance.type && syncType(tile.i,t.i)) changes.type=local.type;
          if (syncPrefs("Status line",tile.i,t.i))
            for (const field of Object.keys(sections["Status line"])) changes[field]=local[field];
        }
        if (!Object.keys(changes).length) continue;
        if(changes.rightBars!==undefined&&changes.rightBars!==t.appearance.rightBars)margins.push(t.i);
        prefs.tiles[t.i]={...prefs.tiles[t.i],...changes};
        targets.push(t);
      }
      localStorage.setItem(key,JSON.stringify(prefs));
      if(all||margins.length)saveMargins(all?null:margins,local.rightBars);
      applyCommon(draft);
      if (draft.sound !== "Off") unlock();
      targets.forEach(refresh);
      $("modal").close();
    }
    const storeTemplate = el("button","Save template"), useTemplate = el("button","Load template");
    const templateKey = "xiew.chartTemplate";
    useTemplate.disabled = !localStorage.getItem(templateKey);
    storeTemplate.onclick = () => {
      const template = {...draft};
      for (const key of Object.keys(sections.Common)) delete template[key];
      localStorage.setItem(templateKey,JSON.stringify(template));
      storeTemplate.textContent = "Saved";
      useTemplate.disabled = false;
    };
    useTemplate.onclick = () => {
      Object.assign(draft,JSON.parse(localStorage.getItem(templateKey)));
      show("Symbol");
    };
    const restore = el("button","Defaults"), all = el("button","Apply to all"), cancel = el("button","Cancel"), save = el("button","Apply","accent");
    restore.onclick = ()=>{Object.assign(draft,defaults);show("Symbol");};
    all.onclick = ()=>commit(true);
    save.onclick = ()=>commit(false);
    cancel.onclick = ()=>$("modal").close();
    actions.append(restore,storeTemplate,useTemplate,all,cancel,save);
    show("Symbol");
  };
  return syncAppearance;
}
