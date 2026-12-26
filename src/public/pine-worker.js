import { pineHistoryStart, pineProvider, pineSymbolInfo, pineTimeframe, pineVersion, runtimeSource,runMappedPine,pineLinks,pineOrder,pinePlotLocations } from "/pine-data.js";
import { resolvePineImport } from "/pine-imports.js";
import { PineTS, Indicator } from "/pine.js";
let requestId = 0;
const marketRequests = new Map();
async function evaluate(source, inputs, market, bars, script, libraries, bindings, layer, inspectPlots) {
  if (!pineVersion.test(source))
    throw Error("Missing Pine version directive");
  let usesSecondary = false;
  const pine = new PineTS(
    pineProvider(market, bars, async (symbol, tf) => {
      usesSecondary = true;
      const id = ++requestId;
      const query = new URLSearchParams({venue:market.venue,symbol,tf,from:pineHistoryStart(tf,market.interval,bars[0]?.time,market.historyFrom)});
      try {
        return await new Promise((resolve,reject) => {
          marketRequests.set(id,{resolve,reject});
          postMessage({marketRequest:"started",id,layer,query:query.toString()});
        });
      } finally {
        marketRequests.delete(id);
        postMessage({marketRequest:"finished"});
      }
    }),
    pineSymbolInfo(market).tickerid,
    pineTimeframe(market.interval),
  );
  pine.setImportResolver(path => resolvePineImport(path, script, libraries));
  const { plots, indicator, strategy } = await runMappedPine(pine,source,()=>pine.run(new Indicator(runtimeSource(source),inputs)),bindings);
  // Hidden plots still run in Pine and can supply values to alerts or fills.
  const chartPlots = Object.entries(plots).filter(([, plot]) => plot.options?.display !== "none");
  const locations=pinePlotLocations(source);
  const series = [], dataWindow = [], emptyPlots = [], markers = [], drawings = [], warnings = new Set();
  if (strategy) warnings.add("Strategy orders are not displayed");
  for (const [name, p] of chartPlots) {
    const o = p.options || {};
    const shift = (time,offset) => {
      if (!offset) return Math.floor(time/1000);
      const index = bars.findIndex(bar=>bar.time === time/1000);
      return bars[index+offset]?.time ?? Math.floor(time/1000)+offset*market.interval*60;
    };
    // Pine data-window plots are inspectable but must never create chart lines.
    if(inspectPlots && o.display==="data_window" && !name.startsWith("__") && Array.isArray(p.data)){
      const points=[];
      const shown=o.show_last>0?p.data.slice(-o.show_last):p.data;
      for(const {time,value} of shown){
        if(!Number.isFinite(time))continue;
        const stamp=shift(time,o.offset);
        if(Number.isFinite(value))points.push({time:stamp,value});
        else if(o.style==="candle"&&Array.isArray(value)&&value.length>=4&&value.slice(0,4).every(Number.isFinite)){
          const [open,high,low,close]=value;
          points.push({time:stamp,open,high,low,close});
        }
      }
      dataWindow.push({name,points,plotId:p._xiewOrder??name,sourceLine:locations.get(p.title??name)??null,dataOnly:true});
      continue;
    }
    if (o.display && !["all","pane"].includes(o.display) && !String(o.display).includes("pane")) continue;
    if (name.startsWith("__")) {
      const objects=p.data?.at(-1)?.value;
      if (!Array.isArray(objects)) continue;
      for (const obj of objects) {
        if (!obj || obj._deleted) continue;
        const identity={id:name+"/"+obj.id,forceOverlay:!!obj.force_overlay};
        if(name==="__tables__"&&Array.isArray(obj.cells)){
          const cells=obj.cells.slice(0,100).map(row=>row.slice(0,50).map(c=>({
            text:String(c?.text??"").slice(0,512),ink:c?.text_color,bg:c?.bgcolor,size:c?.text_size,align:c?.text_halign,valign:c?.text_valign,width:c?.width,height:c?.height
          })));
          if(script==="XA/Multi Timeframe Price Change.pine")
            while(cells.length&&!cells.at(-1).some(c=>c.text.trim()))cells.pop();
          if(cells.length)drawings.push({...identity,kind:"table",position:obj.position,bg:obj.bgcolor,cells,
            frame:obj.frame_color,frameWidth:obj.frame_width,border:obj.border_color,borderWidth:obj.border_width,
            merges:(obj.merges??[]).filter(m=>m.endRow<cells.length&&m.endCol<cells[0]?.length).slice(0,5000)});
          continue;
        }
        if (!["__labels__","__lines__","__boxes__","__linefills__","__polylines__"].includes(name)) {
          warnings.add("Unsupported drawing · "+name.replaceAll("_",""));
          continue;
        }
        const anchor=(x,xloc=obj.xloc)=>{
          if (!Number.isFinite(x)) return null;
          if (["bt","bar_time","xloc.bar_time"].includes(xloc)) return {time:x/1000};
          if (bars[x]) return {time:bars[x].time};
          if(bars[Math.floor(x)])return {time:bars[Math.floor(x)].time,offset:x-Math.floor(x)};
          const edge=x<0?0:bars.length-1;
          return bars[edge]?{time:bars[edge].time,offset:x-edge}:null;
        };
        if(name==="__polylines__"){
          if(!Array.isArray(obj.points)||obj.points.length<2)continue;
          const byTime=["bt","bar_time","xloc.bar_time"].includes(obj.xloc);
          const points=obj.points.slice(0,10000).map(p=>({a:anchor(byTime?p.time:p.index),price:p.price}));
          if(points.every(p=>p.a&&Number.isFinite(p.price)))
            drawings.push({...identity,kind:"path",points,closed:obj.closed,curved:obj.curved,
              color:obj.line_color,bg:obj.fill_color,width:obj.line_width,style:obj.line_style});
          continue;
        }
        if(name==="__linefills__"){
          const lines=[obj.line1,obj.line2];
          if(lines.some(l=>!l||l._deleted))continue;
          const points=lines.flatMap((line,i)=>{
            const ends=[{a:anchor(line.x1,line.xloc),price:line.y1},{a:anchor(line.x2,line.xloc),price:line.y2}];
            return i?ends.reverse():ends;
          });
          if(points.every(p=>p.a&&Number.isFinite(p.price)))drawings.push({...identity,kind:"region",points,color:obj.color});
          continue;
        }
        if(name==="__boxes__"){
          const a=anchor(obj.left),b=anchor(obj.right);
          if(a&&b&&Number.isFinite(obj.top)&&Number.isFinite(obj.bottom))
            drawings.push({...identity,kind:"box",a,b,price:obj.top,end:obj.bottom,extend:obj.extend,
              width:obj.border_width,color:obj.border_color,style:obj.border_style,bg:obj.bgcolor,
              text:String(obj.text??"").slice(0,1024),ink:obj.text_color,align:obj.text_halign,valign:obj.text_valign,size:obj.text_size});
          continue;
        }
        if (name==="__labels__") {
          const a=anchor(obj.x);
          const above=["ab","abovebar","yloc.abovebar"].includes(obj.yloc);
          const below=["bl","belowbar","yloc.belowbar"].includes(obj.yloc);
          const bar=bars[obj.x] || (a && (above||below) && bars.find(b=>b.time===a.time));
          const price=above?bar?.high:below?bar?.low:obj.y;
          if (!a || !Number.isFinite(price) || !obj.text) continue;
          drawings.push({...identity,kind:"label",align:obj.textalign,a,price,text:String(obj.text).slice(0,1024),size:obj.size,
            color:obj.color,ink:obj.textcolor,style:obj.style,above,below});
        } else {
          const full=["b","both","extend.both"].includes(obj.extend);
          const horizontal=full&&obj.y1===obj.y2&&bars.length>1;
          const a=horizontal?{time:bars[0].time}:anchor(obj.x1),b=horizontal?{time:bars.at(-1).time}:anchor(obj.x2);
          if (!a || !b || !Number.isFinite(obj.y1) || !Number.isFinite(obj.y2)) continue;
          drawings.push({...identity,kind:"line",a,b,price:obj.y1,end:obj.y2,style:obj.style,
            color:obj.color,width:obj.width,extend:full?"both":obj.extend});
        }
      }
      continue;
    }
    const pointsToShow = o.show_last > 0 ? p.data?.slice(-o.show_last) : p.data;
    if(o.style==="candle"){
      const points=[];
      for(const {time,value,options} of pointsToShow||[]){
        if(!Number.isFinite(time)||!Array.isArray(value)||value.length<4||!value.slice(0,4).every(Number.isFinite))continue;
        const [open,high,low,close]=value, color=options?.color??o.color??"#a0b8cf";
        points.push({time:shift(time,o.offset),open,high,low,close,color,
          wickColor:options?.wickcolor??o.wickcolor??color,borderColor:options?.bordercolor??o.bordercolor??color});
      }
      if(!points.length)emptyPlots.push(name);
      else series.push({name,points,style:"candle",lineWidth:1,color:o.color,overlay:o.force_overlay||indicator?.overlay||false});
      continue;
    }
    if (["shape","char","arrow"].includes(o.style)) {
      for (const point of pointsToShow || []) {
        if (!point.value || !Number.isFinite(point.time)) continue;
        const opts = point.options || {};
        const down = /down/i.test(opts.shape || o.shape) || (o.style === "arrow" && point.value < 0);
        const below = /below|bottom/i.test(opts.location || o.location);
        markers.push({time:shift(point.time,opts.offset ?? o.offset),position:below ? "belowBar":"aboveBar",
          shape:down ? "arrowDown" : /up/i.test(opts.shape || o.shape) || o.style === "arrow" ? "arrowUp" : "circle",
          color:opts.color || o.color || "#63c3ee",text:String(opts.text || o.text || o.char || "")});
      }
      continue;
    }
    if(o.style==="fill"){
      const first=plots[p.plot1??o.plot1],second=plots[p.plot2??o.plot2];
      if(!first||!second){warnings.add("Fill is missing a plot");continue;}
      const values=plot=>new Map(plot.data.map(v=>[v.time,v.value]));
      const high=values(first),low=values(second);
      const samples=[];
      let gap=true;
      for(const point of pointsToShow??[]){
        const top=high.get(point.time),bottom=low.get(point.time),color=point.options?.color??o.color;
        if(!Number.isFinite(top)||!Number.isFinite(bottom)||!color){
          if(o.fillgaps===false||!color)gap=true;
          continue;
        }
        samples.push({time:shift(point.time,first.options?.offset),endTime:shift(point.time,second.options?.offset),top,bottom,color,gap});
        gap=false;
      }
      if(samples.length>1)drawings.push({kind:"fill",id:"fill/"+name,samples,forceOverlay:!!o.force_overlay});
      continue;
    }
    if (/^(bgcolor|barcolor|plotcandle|plotbar)/.test(o.style || name)) {
      warnings.add("Custom bar colors are not displayed");
      continue;
    }
    if (!Array.isArray(p.data) || !p.data.some(point => typeof point.options?.color === "string")) continue;
    const points = pointsToShow.flatMap(({ time, value, options }) =>
      Number.isFinite(time)
        ? [
            {
              time: shift(time,o.offset),
              ...(Number.isFinite(value) ? { value } : {}),
              color: options?.color ?? "transparent",
            },
          ]
        : [],
    );
    if(script?.startsWith("XA/ECI Vol - ")){
      const color=script.includes("Bitfinex")?"#18c57a":script.includes("Bitget")?"#a572f2":o.color?.slice(0,7)||"#79bbff";
      o.color=color;
      for(const point of points)point.color=color+"55";
    }
    if (!points.some((x) => Number.isFinite(x.value)))emptyPlots.push(name);
    else
      series.push({
        name,plotId:p._xiewOrder??name,sourceLine:locations.get(p.title??name)??null,
        points,
        style: p.options?.style,
        lineWidth: p.options?.linewidth ?? 1,
        lineStyle: p.options?.linestyle,
        track: o.trackprice,
        base: p.options?.histbase ?? 0,
        volumeOverlay:script?.startsWith("XA/ECI Vol - "),
        independent:indicator?.scale==="none"||indicator?.scale==="scale.none",
        color: p.options?.color,
        overlay: p.options?.force_overlay || indicator?.overlay || false,
      });
  }
  // Alert-only studies and studies waiting for their first signal can have no visible series.
  return {series, dataWindow, emptyPlots, usesSecondary, markers, drawings, warnings:[...warnings]};
}
self.onmessage = async ({data}) => {
  if (data.marketResponse !== undefined) {
    const request = marketRequests.get(data.marketResponse);
    if (data.error !== undefined) request?.reject(Error(data.error));
    else request?.resolve(data.series);
    return;
  }
  if (data.inspectInputs) {
    try {
      const response = await fetch("/api/script?" + new URLSearchParams({id:data.inspectInputs}));
      const script = await response.json();
      if (!response.ok) throw Error(script.error);
      postMessage({inputs:new Indicator(runtimeSource(script.source)).getInputsMeta()});
    } catch (error) { postMessage({error:error.message}); }
    return;
  }
  const {layers,bars,market} = data;
  let usesSecondary = false;
  const series = [], dataWindow = [], emptyPlots = [], markers = [], drawings = [], warnings = [];
  let order;
  try{order=pineOrder(layers,{allowMissing:true});}
  catch(e){return postMessage({error:e.message});}
  const computed=new Map();
  for(const index of order){
    const layer=layers[index];
    if(layer.chartTable)continue;
    try {
      const bindings=new Map(),inputs={...layer.inputs};
      for(const {input,id,plot,title} of pineLinks(inputs)){
        const parent=computed.get(id)?.find(p=>p.name===title&&p.plotId===plot);
        if(!parent)throw Error("Missing source plot · "+id+" · "+title);
        bindings.set(input,new Map(parent.points.map(p=>[p.time,p.value??p.close])));
        delete inputs[input];
      }
      const result = await evaluate(layer.source,inputs,market,bars,layer.id,layer.libraries,bindings,index,data.inspectPlots);
      computed.set(layer.id,result.series);
      dataWindow.push(...result.dataWindow.map(plot=>({...plot,layer:index})));
      if(data.inspectPlots)for(const name of result.emptyPlots)emptyPlots.push({name,layer:index});
      usesSecondary ||= result.usesSecondary;
      series.push(...result.series.map(plot=>({...plot,layer:index})));
      drawings.push(...result.drawings.map(d=>({...d,layer:index})));
      markers.push(...result.markers.map(marker=>({...marker,layer:index})));
      warnings.push(...result.warnings);
    } catch (error) {
      if (layers.length === 1) return postMessage({error:error.message});
      warnings.push(layer.id+" · "+error.message);
    }
  }
  series.sort((a,b)=>a.layer-b.layer);
  postMessage({series,usesSecondary,...(dataWindow.length && {dataWindow}),...(emptyPlots.length && {emptyPlots}),...(drawings.length && {drawings}),...(markers.length && {markers:markers.sort((a,b)=>a.time-b.time)}),
    ...(warnings.length && {warnings})});
};
