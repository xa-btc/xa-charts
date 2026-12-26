import {pineLinks,pineOrder} from "../pine-data.js";
import {kinds,sourceBinding,studyOrder,validateStudySource} from "./studies.js";
import {bookerOptions,isBooker,signedBooker} from "./booker.mjs";
import {nativeInventory,primaryPeriod,parameterFields,parameterLabel,parameters} from "./native-studies.mjs";
import {isDelta,deltaLabel} from "./volume-delta.mjs";
import {isContract,contractLabel,contractOptions} from "./contract-studies.mjs";
import {fundOption} from "./financials.mjs";
import {TRADING_SESSIONS,sessionOptions} from "./events.js";
import {lockedItem} from "./object-tree.mjs";
import {requireThat as check} from "./core.mjs";

const rangeItem=o=>o.profile||o.average||o.id===TRADING_SESSIONS;

export function oscillatorDefaults(kind){
  const color="#8396aa";
  if(kind==="CCI")return {lower:-100,middle:0,upper:100,color};
  if(["RCI","RCI ribbon mean"].includes(kind))return {lower:-80,middle:0,upper:80,min:-100,max:100,color};
  if(["Stochastic momentum index","Stochastic momentum index signal"].includes(kind))
    return {lower:-40,middle:0,upper:40,min:-100,max:100,color};
  if(["True strength index","True strength index signal"].includes(kind))
    return {lower:-25,middle:0,upper:25,min:-100,max:100,color};
  if(["Ultimate oscillator","Relative volatility index"].includes(kind))
    return {lower:30,middle:50,upper:70,min:0,max:100,color};
  if(kind==="Connors RSI")return {lower:10,middle:50,upper:90,min:0,max:100,color};
  if(kind==="CMO")return {lower:-50,middle:0,upper:50,min:-100,max:100,color};
  if(kind==="Williams %R")return {lower:-80,middle:-50,upper:-20,min:-100,max:0,color};
  if(!["RSI","Money flow index","Stochastic %K","Stochastic %D","Stochastic RSI %K","Stochastic RSI %D"].includes(kind))return;
  const lower=kind==="RSI"?30:20;
  return {lower,middle:50,upper:100-lower,min:0,max:100,color};
}
export function oscillatorLevels(kind,levels){
  if(levels===undefined)return;
  const {lower,middle,upper,color}=levels??{};
  const range=oscillatorDefaults(kind);
  check(range&&[lower,middle,upper].every(Number.isFinite)&&lower<middle&&middle<upper&&
    (range.min==null||lower>=range.min&&upper<=range.max),
    "Choose ascending oscillator levels"+(range?.min==null?"":" from "+range.min+" to "+range.max));
  check(typeof color==="string"&&/^#[a-f0-9]{6}$/i.test(color),"Invalid oscillator level color");
  const {fillColor,fillOpacity}=levels;
  if(fillOpacity===undefined&&fillColor===undefined)return {lower,middle,upper,color};
  check(Number.isInteger(fillOpacity)&&fillOpacity>=0&&fillOpacity<=100,"Use a whole fill opacity from 0 to 100");
  check(typeof fillColor==="string"&&/^#[a-f0-9]{6}$/i.test(fillColor),"Invalid oscillator fill color");
  return {lower,middle,upper,color,...(fillOpacity&&{fillColor,fillOpacity})};
}
export const priceAverages=["SMA","EMA","RMA","WMA","VWMA"];
export function supportsOffset(kind){
  return priceAverages.includes(kind)||channelPairs.some(pair=>pair.includes(kind))||
    ["Donchian basis","Linear regression","VWAP","VWAP weekly UTC"].includes(kind);
}
export function averageOffset(s){
  if(s.plotOffset===undefined)return 0;
  check(supportsOffset(s.kind)&&Number.isInteger(s.plotOffset)&&Math.abs(s.plotOffset)<=500,"Invalid study style · Offset must be a whole number from -500 to 500");
  return s.plotOffset;
}
const channelPairs=["Bollinger","Envelope","Keltner","Linear regression","VWAP"]
  .map(name=>[name+" upper",name+" lower"]).concat([["Donchian high","Donchian low"]]);
export const channelTop=kind=>channelPairs.some(([upper])=>upper===kind);
export function channelStyle(kind,fill){
  if(fill===undefined)return;
  const {color,opacity}=fill??{};
  check(channelTop(kind)&&typeof color==="string"&&/^#[a-f0-9]{6}$/i.test(color)&&
    Number.isInteger(opacity)&&opacity>=1&&opacity<=100,"Invalid channel fill");
  return {color,opacity};
}
export function channelPlot(s){
  const pair=channelPairs.find(names=>names.includes(s.kind));
  if(!pair)return;
  const key=[pair[0],s.source,s.n,parameters(s.kind,s.n,s.params),averageOffset(s)];
  return {key,side:s.kind===pair[0]?"A":"B",fill:channelStyle(s.kind,s.channelFill)};
}
export function importedStudyStyle(s){
  validateStudySource(s);
  const out={},error="Invalid study style";
  if(s.plotOffset!==undefined)out.plotOffset=averageOffset(s);
  const exact=(value,keys)=>value&&typeof value==="object"&&!Array.isArray(value)&&
    Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
  if(s.channelFill!==undefined)out.channelFill=channelStyle(s.kind,s.channelFill);
  if(s.levels!==undefined)out.levels=oscillatorLevels(s.kind,s.levels);
  if(s.stroke!==undefined){
    const stroke=studyStroke(s);
    check(exact(s.stroke,["width","pattern"])&&s.stroke.width===stroke.width&&
      s.stroke.pattern===stroke.pattern&&!isBooker(s.kind)&&
      !["Volume","Up volume","Down volume","MACD histogram","PPO histogram","PVO histogram"].includes(s.kind),error);
    out.stroke=stroke;
  }
  if(s.volumePreviousClose!==undefined){
    check(s.kind==="Volume"&&typeof s.volumePreviousClose==="boolean",error);
    out.volumePreviousClose=s.volumePreviousClose;
  }
  if(s.histogramColors!==undefined){
    const keys=s.kind==="Volume"?["down"]:["MACD histogram","PPO histogram","PVO histogram"].includes(s.kind)?
      ["positiveFalling","negativeRising","negativeFalling"]:null;
    const colors=s.histogramColors;
    check(keys&&exact(colors,keys)&&keys.every(k=>typeof colors[k]==="string"&&/^#[a-f0-9]{6}$/i.test(colors[k])),error);
    out.histogramColors=Object.fromEntries(keys.map(k=>[k,colors[k]]));
  }
  return out;
}

// The two spans own their forward lines. Span A owns the shared fill and
// lagging close. Visual choices never become historical series inputs.
export function studyStroke(s){
  const width=s.stroke?.width, pattern=s.stroke?.pattern;
  return {
    width:Number.isInteger(width)&&width>=1&&width<=4?width:2,
    pattern:["Solid","Dashed","Dotted"].includes(pattern)?pattern:"Solid",
  };
}
export function spanDisplay(s) {
  if(s.shiftStyle===undefined)return;
  const a=s.kind==="Ichimoku span A",style=s.shiftStyle;
  if(/^Alligator (jaw|teeth|lips)$/.test(s.kind)){
    check(s.source==="close"&&typeof style?.project==="boolean","Invalid Alligator display");
    return {project:style.project};
  }
  check((a||s.kind==="Ichimoku span B")&&s.source==="close"&&typeof style?.project==="boolean",
    "Invalid Ichimoku display");
  if(!a)return {project:style.project};
  const {project,lagging,lagColor,opacity}=style;
  check(typeof lagging==="boolean"&&typeof lagColor==="string"&&/^#[a-fA-F0-9]{6}$/.test(lagColor)&&
    Number.isInteger(opacity)&&opacity>=0&&opacity<=100,"Invalid Ichimoku color or opacity");
  return {project,lagging,lagColor,opacity};
}

// A Woodies pair reuses two standard CCI outputs. Only the slow line owns
// the histogram and guides, so copying a fast line never creates another pane.
export const woodiesDefaults=Object.freeze({role:"slow",histogram:true,transitionBar:5,guides:true,level:100,
  neutral:"#8995a4",transition:"#ffca4d",positive:"#25b888",negative:"#e45c73",guide:"#96a6b9"});
export function woodiesOptions(s){
  if(s.woodies===undefined)return;
  const w=s.woodies;
  check(s.kind==="CCI"&&s.source==="close"&&(s.params?.price??"HLC3")==="HLC3"&&["slow","fast"].includes(w?.role),"Invalid Woodies CCI input");
  if(w.role==="fast")return {role:"fast"};
  check(typeof w.histogram==="boolean"&&typeof w.guides==="boolean"&&Number.isInteger(w.level)&&w.level>0&&w.level<=10000,
    "Woodies levels must be whole numbers from 1 to 10,000");
  const transitionBar=w.transitionBar===undefined?woodiesDefaults.transitionBar:w.transitionBar;
  check(Number.isInteger(transitionBar)&&transitionBar>=2&&transitionBar<=10000,
    "Woodies transition bar must be a whole number from 2 to 10,000");
  const output={role:"slow",histogram:w.histogram,transitionBar,guides:w.guides,level:w.level};
  for(const key of ["neutral","transition","positive","negative","guide"]){
    check(typeof w[key]==="string"&&/^#[a-fA-F0-9]{6}$/.test(w[key]),"Invalid Woodies color");
    output[key]=w[key];
  }
  return output;
}
export function cciLabel(s){
  if(["VWAP","VWAP upper","VWAP lower"].includes(s.kind))return parameterLabel(s);
  if(s.kind==="VWAP weekly UTC")return "VWAP · UTC week";
  if(isContract(s.kind))return contractLabel(s);
  if(isDelta(s.kind))return deltaLabel(s);
  if(!s.woodies&&s.params!==undefined)return parameterLabel(s);
  return (s.kind==="CCI"&&s.woodies?.role==="slow"?"Woodies CCI":
    s.kind==="CCI"&&s.woodies?.role==="fast"?"Woodies TCCI":s.kind)+" "+s.n;
}

// A set edits the union of its active plots' inputs. Each saved plot only
// receives its own fields, so removing the signal line cannot alter MACD.
export function donchianHistory(n,mode,crossing=true){
  if(!Number.isInteger(n)||n<1||n>500)return "Choose a whole length from 1 to 500.";
  const previous=mode==="Previous bars";
  const bars=n+Number(previous);
  const note=previous?"XA variant · Previous bars excludes the current candle.":"The current candle contributes to both boundaries.";
  return note+" First channel value after "+bars+(bars===1?" complete candle.":" consecutive complete candles.")+
    (crossing?" A crossing needs at least "+(bars+1)+" candles.":"");
}
export function studyControls(x,host,studies,{prefix="",saved,linked={},changed=()=>{}}={}){
  const keys=new Map(),nodes={};
  for(const s of studies){
    const fields=parameterFields(s.kind,s.n);
    if(!fields)continue;
    keys.set(s.kind,Object.keys(fields));
    for(const [key,rule] of Object.entries(fields)){
      if(nodes[key])continue;
      // Span A reuses the two period inputs even when their own lines are hidden.
      if(linked[key]){nodes[key]=linked[key];continue;}
      const value=saved?.[key]??rule.value;
      const node=nodes[key]=rule.choices?x.select(rule.choices,value):x.input(value,"number");
      if(!rule.choices){
        node.required=true;node.min=rule.min;node.max=rule.max;
        node.step=rule.whole?"1":"any";
        node.title=rule.label+" ("+rule.min+"–"+rule.max+")";
      }
      node.oninput=changed;
      host.append(x.field(prefix+rule.label,node));
    }
  }
  function updateRange(){
    if(!nodes.rangeStyle)return;
    const inactive=nodes.rangeStyle.disabled || nodes.rangeStyle.value!=="ATR";
    nodes.atr.disabled=nodes.smoothing.disabled=inactive;
  }
  if(nodes.rangeStyle){
    nodes.rangeStyle.oninput=event=>{updateRange();changed(event);};
    updateRange();
  }
  const raw=kind=>Object.fromEntries((keys.get(kind)??[]).map(key=>{
    const node=nodes[key];
    if(key==="atr" && nodes.rangeStyle && nodes.rangeStyle.value!=="ATR"){
      const rule=parameterFields(kind,1).atr;
      const length=node.valueAsNumber;
      if(!Number.isInteger(length)||length<rule.min||length>rule.max)return [key,rule.value];
    }
    return [key,node.type==="number"?node.valueAsNumber:node.value];
  }));
  return {
    count:Object.keys(nodes).length,raw,
    read:(kind,n)=>keys.has(kind)?parameters(kind,n,raw(kind)):undefined,
    reset(values){for(const key of Object.keys(nodes))nodes[key].value=values[key];updateRange();},
    enable(kinds,extraKeys=[]){
      const used=new Set([...extraKeys,...kinds.flatMap(kind=>keys.get(kind)??[])]);
      for(const [key,node] of Object.entries(nodes)){
        if(linked[key]){if(used.has(key))node.disabled=false;}
        else node.disabled=!used.has(key);
      }
      updateRange();
    },
    valid:()=>Object.values(nodes).every(node=>node.disabled||node.validity.valid)
  };
}
export function woodiesHistogram(points,w,step){
  const transitionBar=w.transitionBar??woodiesDefaults.transitionBar;
  let side=0,count=0,previous;
  return points.map(({time,value})=>{
    if(!Number.isFinite(value)||previous!==undefined&&step>0&&time-previous!==step){side=0;count=0;}
    previous=time;
    if(!Number.isFinite(value))return {time};
    const sign=Math.sign(value);
    count=!sign?0:sign===side?count+1:1;
    side=sign;
    const color=count<transitionBar?w.neutral:count===transitionBar?w.transition:side>0?w.positive:w.negative;
    return {time,value,color};
  });
}

export function studyItems(items){
  const seen=new Map();
  for(const item of items.filter(o=>o.kind==="study")){
    for(const parent of [...(item.parents??[]),item]){
      const id=parent.style.id;
      if(!seen.has(id)||parent.kind==="study")seen.set(id,parent);
    }
  }
  return [...seen.values()];
}
export function nativeDefaults(kind,index=0){
  const n=primaryPeriod(kind);
  const params=parameters(kind,n);
  const average=["EMA","SMA","WMA","VWAP","VWAP weekly UTC"].includes(kind);
  const color=["#58d8b2","#f9be5e","#889bfd","#fa7f92","#c08bff"][signedBooker(kind)?0:index%5];
  const style={kind,n,source:"close",overlay:average||!!nativeInventory[kind]?.overlay,color};
  if(params)style.params=params;
  if(isBooker(kind))style.booker=bookerOptions(kind,n);
  if(kind==="Ichimoku span A")style.shiftStyle={project:true,lagging:true,lagColor:"#54cc89",opacity:18};
  else if(kind==="Ichimoku span B"||kind.startsWith("Alligator "))style.shiftStyle={project:true};
  return style;
}

// Group equivalent calculations across a layout, independent of chart-local
// IDs, presentation and creation order. Exact duplicates keep separate slots.
export function layoutStudies(charts,catalog=[],onInvalid){
  const groups=new Map();
  function sortKeys(_,value){
    return value && typeof value==="object" && !Array.isArray(value)
      ? Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])) : value;
  }
  for(const [index,c] of [...charts,[null,null]]){
    const keys=new Map(),counts=new Map();
    let ordered=catalog;
    if(c){
      try{ordered=studyOrder(c.nextStudies??[]);}
      catch(error){
        if(!onInvalid)throw error;
        onInvalid(index,error.message);
        continue;
      }
    }
    for(const study of ordered){
      const {id,source,binding,color,hidden,overlay,shiftStyle,stroke,plotOffset,channelFill,histogramColors,volumePreviousClose,levels,...settings}=study;
      if(kinds.includes(study.kind)){
        const values=parameters(study.kind,study.n,study.params);
        if(values)settings.params=values;
        if(isBooker(study.kind))settings.booker=bookerOptions(study.kind,study.n,study.booker);
      }
      const parent=keys.get(source);
      const signature=JSON.stringify([settings,parent?.key??source],sortKeys);
      const slot=(counts.get(signature)??0)+1;
      counts.set(signature,slot);
      const identity=signature+"/"+slot;
      if(!groups.has(identity))groups.set(identity,{
        key:"study/"+groups.size,slot,parent,owner:index,style:study,
        pane:c?.nextPanes?.[id],members:new Map()
      });
      const group=groups.get(identity);
      if(c)group.members.set(index,study);
      else group.catalog=true;
      keys.set(id,group);
    }
  }
  return [...groups.values()];
}

// Do not change the computed input of a locked child through one of its parents.
export function checkLockedInputs(c,index,before,updates,read){
  if(!updates.size)return;
  const protectedScripts=new Set(before.filter(id=>lockedItem(c,"i/"+id)));
  const studies=new Map((c.nextStudies??[]).map(study=>[study.id,study]));
  const visited=new Set();
  for(const study of studies.values()){
    if(!lockedItem(c,"n/"+study.id))continue;
    for(let s=study;s&&!visited.has(s.id);){
      visited.add(s.id);
      const ref=sourceBinding(s.source);
      if(ref.kind==="pine")protectedScripts.add(ref.id);
      s=ref.kind==="study"?studies.get(ref.id):null;
    }
  }
  for(const id of protectedScripts){
    const current=read(id,index);
    if(updates.has(id))check(sameInputs(current,updates.get(id)),"Locked indicator depends on "+id+" · keep its inputs or unlock it first");
    for(const link of pineLinks(current))protectedScripts.add(link.id);
  }
}
function sameInputs(a,b){
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length&&keys.every(key=>Object.hasOwn(b,key)&&JSON.stringify(a[key])===JSON.stringify(b[key]));
}

// Follow the source chart for each branch. An existing destination script
// keeps its own inputs unless the user explicitly checked that script too.
export function planIndicatorLayers(c,index,before,selected,native,{owners,read,copy=true,remove=false,updates=new Map(),needs=new Map()}){
  const locked=id=>lockedItem(c,"i/"+id);
  const present=new Set(before), sources=new Map(),required=new Set();
  const values=new Map(),changes=new Map();
  function inputs(id,origin){
    if(!values.has(origin))values.set(origin,new Map());
    const cache=values.get(origin);
    if(!cache.has(id))cache.set(id,read(id,origin));
    return cache.get(id);
  }
  function include(id,origin,dependency=false){
    const explicit=selected.has(id);
    const active=present.has(id);
    if(!active&&locked(id))throw Error("Unlock the indicator · "+id);
    if(explicit)origin=owners.get(id)?.[0]??index;
    else if(active)origin=index;
    else if(dependency){
      const charts=owners.get(id);
      check(charts?.length,"Missing source indicator · "+id);
      if(!charts.includes(origin))origin=charts[0];
      required.add(id);
    }
    if(!copy||locked(id))origin=index;
    if(sources.has(id)){
      const prior=sources.get(id);
      if(prior!==origin)check(sameInputs(inputs(id,prior),inputs(id,origin)),
        "Different inputs for "+id+" · select this source to choose the focused or first active copy");
      return;
    }
    sources.set(id,origin);
    if(origin!==index)changes.set(id,origin);
    if(!updates.has(id))for(const link of pineLinks(inputs(id,origin)))include(link.id,origin,true);
  }
  if(!remove){
    for(const id of selected)include(id,index);
    for(const [id,origin] of needs)include(id,origin,true);
    for(const group of native){
      let root=group;
      while(root.parent)root=root.parent;
      const ref=sourceBinding(root.style.source);
      if(ref.kind==="pine")include(ref.id,group.members.has(index)?index:group.owner,true);
    }
  }
  const layers=remove?before.filter(id=>!selected.has(id)||locked(id)):[...new Set([...before,...sources.keys()])];
  if(!remove){
    const proposed=new Map([...changes].map(([id,origin])=>[id,inputs(id,origin)]));
    for(const [id,values] of updates)proposed.set(id,values);
    checkLockedInputs(c,index,before,proposed,inputs);
    pineOrder(layers.map(id=>({id,inputs:proposed.get(id)??inputs(id,index)})));
  }
  return {layers,changes,required};
}

// Settings edits may introduce a plot that the other charts have never used.
// Fetch the missing parents from the edited chart, preserving local instances.
export function planPineSync(x,origin,tile,edits=[],required=[]){
  const dest=x.cell(tile.i),before=x.chartScripts(dest);
  const owners=new Map(x.chartScripts(x.cell(origin.i)).map(id=>[id,[origin.i]]));
  const needs=new Map(required.map(id=>[id,origin.i])),updates=new Map();
  for(const item of edits){
    check(before.includes(item.id),"Missing indicator · "+item.id);
    check(!lockedItem(dest,"i/"+item.id),"Locked indicator · "+item.id);
    updates.set(item.id,item.inputs);
    for(const link of pineLinks(item.inputs))needs.set(link.id,origin.i);
  }
  const {layers,changes}=planIndicatorLayers(dest,tile.i,before,new Set(),[],{
    owners,read:x.storedInputs,updates,needs
  });
  const items=[...edits];
  for(const [id,from] of changes)items.push({id,inputs:x.storedInputs(id,from),style:x.plotStyle(id,from)});
  const patch={};
  if(layers.length!==before.length||edits.some(item=>!sameInputs(item.inputs,x.storedInputs(item.id,tile.i))))
    [patch.script,...patch.extraScripts]=layers;
  return {tile,items,patch,layers};
}

// Deleting from the object tree and deleting from the picker must leave
// surviving plots connected, including items inside a locked folder.
export function checkSourceRemoval(c,index,before,removed,studies,read){
  for(const id of before){
    if(!removed.size||removed.has(id))continue;
    const link=pineLinks(read(id,index)).find(link=>removed.has(link.id));
    check(!link,"Select the dependent indicator too · "+id);
  }
  for(const study of c.nextStudies??[]){
    if(studies.has(study.id))continue;
    const ref=sourceBinding(study.source);
    if(ref.kind==="study")check(!studies.has(ref.id),"Select the dependent study too · "+cciLabel(study));
    if(ref.kind==="pine")check(!removed.has(ref.id),"Select the dependent study too · "+cciLabel(study));
  }
}

export function planStudySelection(c,index,selected,{remove=false,copy=true,scripts=[],byId=new Map()}={}){
  const added=[],removed=new Set(),updates=new Map();
  const nextPanes={...c.nextPanes},treeMeta={...c.treeMeta};
  const include=group=>{
    if(byId.has(group.key))return;
    const existing=group.members.get(index);
    if(existing){
      byId.set(group.key,existing.id);
      if(!lockedItem(c,"n/"+existing.id)&&selected.has(group)){
        if(remove)removed.add(existing.id);
        else if(copy&&group.owner!==index){
          const style=structuredClone(group.style);
          updates.set(existing.id,{...style,id:existing.id,source:existing.source,binding:sourceBinding(existing.source)});
        }
      }
      return;
    }
    if(remove)return;
    if(group.parent)include(group.parent);
    const style={...group.style,id:group.key,source:group.parent?.key??group.style.source};
    // Pane names are local to a chart. Only lines from the same chart share a pane.
    const pane=group.pane?.pane&&group.pane.pane!=="price"
      ? {...group.pane,pane:group.owner+"/"+group.pane.pane} : group.pane;
    added.push({kind:"study",style,pane});
    byId.set(group.key,crypto.randomUUID());
  };
  for(const group of selected)include(group);
  const nextStudies=[];
  for(const s of c.nextStudies??[]){
    if(removed.has(s.id)){
      delete nextPanes[s.id];
      delete treeMeta["n/"+s.id];
    }else{
      check(!removed.has(s.source),"Select the dependent study too · "+cciLabel(s));
      nextStudies.push(updates.get(s.id)??s);
    }
  }
  const target={...c,nextStudies,nextPanes,treeMeta};
  const {changes}=planStudies(target,added,{scripts,existing:byId});
  if(removed.size&&c.nextMaxPane&&!scripts.includes(c.nextMaxPane)&&!nextStudies.some(s=>s.id===c.nextMaxPane)&&!Object.values(nextPanes).some(p=>p?.pane===c.nextMaxPane))
    changes.nextMaxPane=undefined;
  return changes;
}
export function planStudies(cell,items,{replace=false,scripts=[],include=[],existing,makeId=()=>crypto.randomUUID()}={}){
  const base=replace?[]:structuredClone(cell.nextStudies??[]);
  const settings=structuredClone(cell.nextPanes??{}),meta=structuredClone(cell.treeMeta??{});
  const source=studyItems(items);
  if(replace)for(const old of cell.nextStudies??[]){
    check(!lockedItem(cell,"n/"+old.id),"Locked study · "+old.kind);
    delete settings[old.id];delete meta["n/"+old.id];
  }
  check(base.length+source.length<=32,"Use up to 32 studies on this chart");
  const byId=new Map(existing);
  for(const {style} of source)if(!byId.has(style.id))byId.set(style.id,makeId());
  const panes=new Map(),occupied=new Set(Object.values(settings).map(p=>p?.pane).filter(Boolean));
  function mapPane(old){
    if(!old)return;
    const result=structuredClone(old),key=old.pane;
    check(old.digits==null||Number.isInteger(old.digits)&&old.digits>=0&&old.digits<=12,"Invalid pane precision");
    check(old.weight==null||Number.isFinite(old.weight)&&old.weight>0&&old.weight<=20,"Invalid pane height");
    if(!key||key==="price")return result;
    if(!panes.has(key)){
      let target=key;
      if(occupied.has(key)||!/^p(?:\d|1[01])$/.test(key))
        target=Array.from({length:12},(_,i)=>"p"+i).find(p=>!occupied.has(p));
      check(target,"No free pane for copied study");
      occupied.add(target);panes.set(key,target);
    }
    result.pane=panes.get(key);
    return result;
  }
  for(const item of source){
    const s=structuredClone(item.style),id=byId.get(s.id),ref=sourceBinding(s.source);
    if(s.woodies!==undefined)s.woodies=woodiesOptions(s);
    Object.assign(s,importedStudyStyle(s));
    if(s.shiftStyle!==undefined)s.shiftStyle=spanDisplay(s);
    if(s.fund!==undefined)s.fund=fundOption(s);
    if(isContract(s.kind))s.contract=contractOptions(s);
    if(ref.kind==="study"){
      check(byId.has(ref.id),"Missing source study · "+ref.id);
      s.source=byId.get(ref.id);
    }
    s.id=id;s.binding=sourceBinding(s.source);
    base.push(s);
    if(item.pane)settings[id]=mapPane(item.pane);
    meta["n/"+id]={locked:!!item.locked,folder:item.folder??""};
  }
  for(const item of include){
    check(!lockedItem(cell,"i/"+item.id),"Locked indicator · "+item.id);
    if(item.pane)settings[item.id]=mapPane(item.pane);
    meta["i/"+item.id]={locked:!!item.locked,folder:item.folder??""};
  }
  const active=new Set([...scripts,...include.filter(o=>!rangeItem(o)).map(o=>o.id)]);
  studyOrder(base,(_,ref)=>active.has(ref.id));
  const axes=new Map();
  for(const id of [...base.map(s=>s.id),...active]){
    const cfg=settings[id];
    if(!cfg?.pane||cfg.pane==="price")continue;
    const key=cfg.pane+"/"+(cfg.side??"right"),signature=[cfg.mode??"linear",!!cfg.inverted,!!cfg.hideAxis].join("/");
    check(!axes.has(key)||axes.get(key)===signature,"Conflicting scales · "+key);
    axes.set(key,signature);
  }
  return {ids:byId,changes:{nextStudies:base,nextPanes:settings,treeMeta:meta,...(replace?{nextMaxPane:undefined}:{})}};
}
export async function dependencies(api,items){
  const issues=[],versions={};
  for(const item of items){
    if(rangeItem(item))continue;
    try{
      const file=await api("/api/script?imports=1&dependencies=1&id="+encodeURIComponent(item.id));
      if(file.missing?.length)issues.push(item.id+" needs "+file.missing.join(", "));
      if(file.publicationCheck?.shown<file.publicationCheck?.total)issues.push("Incomplete publisher source · "+item.id);
      const data=JSON.stringify([file.source,Object.entries(file.libraries??{}).sort(([a],[b])=>a.localeCompare(b))]);
      const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(data));
      versions[item.id]=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");
    }catch{issues.push("Missing source · "+item.id);}
  }
  return {issues,versions};
}
export function templateReview(cell,preset,mode,existing,catalog){
  const replace=mode==="Replace";
  const issues=[...catalog.issues];
  const items=preset.items??[];
  const scripts=existing.filter(o=>!rangeItem(o)).map(o=>o.id);
  try{pineOrder([...(replace?[]:existing),...items].filter(o=>!rangeItem(o)));}
  catch(e){issues.push(e.message);}
  for(const item of items){
    if(rangeItem(item))continue;
    if(!preset.versions?.[item.id])issues.push("Unversioned source · save a new template for "+item.id);
    else if(catalog.versions[item.id]&&catalog.versions[item.id]!==preset.versions[item.id])issues.push("Source version changed · "+item.id);
  }
  for(const item of existing){
    if(!replace&&!items.some(o=>o.id===item.id))continue;
    if(item.locked)issues.push("Locked indicator · "+item.name);
    else if(!replace)issues.push("Already present · "+item.name+" · choose Replace to overwrite");
  }
  const studies=(preset.list??[]).map(style=>({kind:"study",style,pane:preset.settings?.[style.id],...preset.meta?.["n/"+style.id]}));
  const target=structuredClone(cell);
  if(replace)for(const item of existing){
    delete target.nextPanes?.[item.id];
    delete target.treeMeta?.[item.key];
  }
  let plan;
  try{
    plan=planStudies(target,studies,{replace,scripts:replace?[]:scripts,include:items});
  }catch(e){issues.push(e.message);}
  if(issues.length)return {issues:[...new Set(issues)]};
  const next=plan.changes;
  const ids=[...(replace?[]:scripts),...items.filter(o=>!rangeItem(o)).map(o=>o.id)];
  [next.script,...next.extraScripts]=ids;
  const average=items.find(item=>item.average);
  if(average||replace)next.visibleAverage=structuredClone(average?.style);
  const sessions=items.find(item=>item.id===TRADING_SESSIONS);
  if(sessions||replace){
    try{next.tradingSessions=sessions?sessionOptions(sessions.style):undefined;}
    catch(error){return {issues:[error.message]};}
  }
  const profile=items.find(item=>item.profile);
  if(profile||replace){
    next.vrvp=structuredClone(profile?.style);next.hideProfile=!!next.vrvp?.hidden;
    if(next.vrvp)delete next.vrvp.hidden;
  }
  return {issues,changes:next};
}
export function applyPlans(x,targets){
  const changes=targets.map(({tile,patch,items=[]})=>{
    const c=x.cell(tile.i),values=new Map();
    for(const item of items){
      if(rangeItem(item))continue;
      values.set(x.styleKey(item.id,tile.i),JSON.stringify(item.style));
      values.set(x.inputKey(item.id,tile.i),JSON.stringify(item.inputs??{}));
    }
    const before=structuredClone(Object.fromEntries(Object.keys(patch).map(key=>[key,c[key]])));
    return {tile,c,patch,before,values};
  });
  const finish=x.beginEdit?.(changes.map(o=>o.tile),targets.flatMap(o=>(o.items??[]).map(item=>item.id)));
  const prior=new Map();
  try{
    for(const {c,patch,values} of changes){
      for(const [key,value] of values){
        prior.set(key,localStorage.getItem(key));localStorage.setItem(key,value);
      }
      Object.assign(c,patch);
    }
    if(x.save()===false)throw Error("Unable to save indicator changes · check workspace storage");
  }catch(e){
    for(const {c,before} of changes)Object.assign(c,before);
    for(const [key,value] of [...prior].reverse())if(value==null)localStorage.removeItem(key);else localStorage.setItem(key,value);
    throw e;
  }
  finish?.();
  for(const {tile,before,patch} of changes){
    if(!finish)x.recordChartEdit(tile,before);
    if("script" in patch)x.reset(tile);else x.renderStyledPlots(tile);
  }
}
