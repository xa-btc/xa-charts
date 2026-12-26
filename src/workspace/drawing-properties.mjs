import {chartTick,priceAtTick} from "../market-price.js";
import {title,count} from "../drawing-shapes.js";
import {uiText} from "./workspace-controls.js";

const base={lineColor:"#36baff",lineWidth:2,lineStyle:"solid",opacity:1};
const styles={...base,fillColor:base.lineColor,fillOpacity:.12,textColor:base.lineColor,fontSize:12,
  ratios:[0,.236,.382,.5,.618,.786,1,1.618],logLevels:false};
const subset=style=>Object.fromEntries(Object.entries(style??{}).filter(([k])=>Object.hasOwn(styles,k)));
function library(read,name){
  const saved=read("templates",{})[name];
  if(saved)return saved;
  const entries=Object.entries(read("styles",{})).filter(([key])=>key.startsWith(name+"/"));
  return {items:entries.map(([key,style])=>({id:key,name:key.slice(name.length+1),style:subset(style)}))};
}
export function drawingDefault(read,name){
  const lib=library(read,name);
  const preset=lib.defaultId===undefined?read("defaults",{})[name]:lib.items.find(v=>v.id===lib.defaultId)?.style;
  return {...base,...subset(preset)};
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function inspector({t,items,element,button,read,remember,timeChoices,intervalLabel,preview,commit,close,valid}){
  const focus=document.activeElement,one=items.length===1?items[0]:null,name=title(items[0]);
  const dialog=element(document.body,"dialog",null,"drawSettings");
  const heading=element(dialog,"div",null,"drawHeading"),head=element(heading,"strong",one?name:items.length+" drawings");
  dialog.setAttribute("aria-label","Drawing properties");
  const place=read("properties",{}),position=()=>{
    const {width,height}=dialog.getBoundingClientRect();
    dialog.style.left=Math.max(4,Math.min(place.x??innerWidth-width-60,innerWidth-width-4))+"px";
    dialog.style.top=Math.max(4,Math.min(place.y??80,innerHeight-height-4))+"px";
  };
  const orient=()=>dialog.classList.toggle("across",!!place.across);
  orient();
  button(heading,"⇄","Flip properties",()=>{place.across=!place.across;orient();remember("properties",place);position()});
  button(heading,"×","Close properties",()=>close());
  head.onpointerdown=e=>{
    if(e.button!==0)return;
    head.setPointerCapture(e.pointerId);
    const box=dialog.getBoundingClientRect();
    head.onpointermove=ev=>{place.x=box.left+ev.clientX-e.clientX;place.y=box.top+ev.clientY-e.clientY;position()};
    head.onlostpointercapture=()=>{
      head.onpointermove=null;place.x=dialog.offsetLeft;place.y=dialog.offsetTop;remember("properties",place);
    };
  };
  function section(label){
    const details=element(dialog,"details");element(details,"summary",label);
    return element(details,"div",null,"drawFields");
  }
  function field(host,key,type,value,attrs={}){
    const l=element(host,"label",key);
    const input=element(l,["textarea","select"].includes(type)?type:"input");
    if(input.tagName==="INPUT")input.type=type;
    if(type==="select")for(const text of ["solid","dashed","dotted"])input.add(new Option(text,text));
    Object.assign(input,attrs);
    input.setAttribute("aria-label",key);
    if(type==="checkbox")input.checked=!!value;else input.value=value;
    return input;
  }
  const basic=element(dialog,"div",null,"drawFields"),extra=section("Appearance");
  const fields=new Map(),changes=new Set();
  function style(parent,key,label,type,attrs={},scale=1){
    const values=items.map(d=>d.style?.[key]??styles[key]);
    const mixed=values.some(v=>!same(v,values[0]));
    const format=x=>Array.isArray(x)?x.join(", "):typeof x==="number"?Number((x*scale).toFixed(8)):x;
    const input=field(parent,label,type,format(values[0]),attrs);
    if(mixed){
      input.parentElement.dataset.mixed="true";input.title="Mixed values · leave untouched to preserve";
      if(type==="color")element(input.parentElement,"span","Mixed values","mixedCaption");
      if(type==="checkbox")input.indeterminate=true;
      if(["number","text","select"].includes(type)){input.value="";input.placeholder="Mixed"}
    }
    function changed(){
      changes.add(key);delete input.parentElement.dataset.mixed;
      input.parentElement.querySelector(".mixedCaption")?.remove();
      input.removeAttribute("title");
      input.indeterminate=false;
    }
    input.oninput=changed;
    fields.set(key,{input,get(){
      if(type==="checkbox")return input.checked;
      if(type==="number")return input.valueAsNumber/scale;
      if(key==="ratios"){
        const v=input.value.split(",").map(z=>z.trim()?Number(z):NaN);
        if(v.length>24||v.some(x=>!Number.isFinite(x)||Math.abs(x)>100))throw Error("Enter up to 24 ratios between −100 and 100");
        return v;
      }
      return input.value;
    },set(x){if(type==="checkbox")input.checked=x;else input.value=format(x);changed()}});
  }
  style(basic,"lineColor","Color","color");
  style(basic,"lineWidth","Width","number",{min:1,max:12});
  style(basic,"lineStyle","Stroke","select");
  style(basic,"opacity","Opacity %","number",{min:5,max:100,step:"any"},100);
  if(items.every(o=>/Rectangle|Square|circle|ellipse|triangle|channel|box|pattern|sector|note|flag|table|position|projection|callout|label|signpost|comment|pin|idea|post/i.test(title(o)))){
    style(extra,"fillColor","Fill","color");
    style(extra,"fillOpacity","Fill %","number",{min:0,max:100,step:"any"},100);
  }
  style(extra,"textColor","Text color","color");
  style(extra,"fontSize","Font size","number",{min:8,max:48});
  const text=one?.text!=null?field(extra,"Text","textarea",one.text,{maxLength:512}):null;
  if(items.every(o=>/fib/i.test(title(o)))){
    style(extra,"ratios","Ratios","text");
    if(items.every(o=>/retracement|extension/.test(title(o))))style(extra,"logLevels","Logarithmic levels","checkbox");
  }
  let units,seconds,numbering,targets,tolerance;
  if(one&&/^Gann/.test(name)){
    const params=section("Calibration · 1×1");
    units=field(params,"Price per unit","number",one.priceUnit??"",{step:"any",placeholder:"Set"});
    seconds=field(params,"Seconds per bar","number",one.barSeconds??"",{step:"any",placeholder:"Set"});
  }
  if(one&&/^Elliott/.test(name)){
    const params=section("Wave labels");
    numbering=field(params,"Labels","text",one.waveLabels?.join(" ")??"",{maxLength:140,placeholder:"Space separated"});
    element(params,"small",name==="Elliott correction"?"Zigzag · B within A, C beyond A":name==="Elliott impulse wave"?"Impulse · no overlap, wave 3 cannot be shortest":"Labels only");
  }
  if(one&&/XABCD|Cypher|ABCD|Three drives/.test(name)){
    const params=section("Harmonic legs");
    targets=field(params,"Ratio targets","text",one.legTargets?.join(", ")??"",{placeholder:"Measured only"});
    tolerance=field(params,"Tolerance ±","number",one.legTolerance??.05,{step:"any",min:0,max:10});
  }
  const points=one&&one.anchors.length<=12?section("Coordinates · UTC"):null;
  const coordinates=points?one.anchors.map((a,i)=>[
    field(points,"Point "+(i+1)+" UTC","datetime-local",new Date(a.time).toISOString().slice(0,23),{step:".001",required:true}),
    field(points,"Price "+(i+1),"number",a.price,{step:"any",required:true})
  ]):[];
  const visible=section("Visible timeframes");
  const choices=[...new Set([...timeChoices(),...items.flatMap(d=>d.intervals??[])])].sort((a,b)=>a-b);
  const altered=new Map(),checks=choices.map(n=>{
    const count=items.filter(d=>!Array.isArray(d.intervals)||d.intervals.includes(n)).length;
    const box=field(visible,intervalLabel(n),"checkbox",count===items.length,{indeterminate:count>0&&count<items.length});
    box.oninput=()=>altered.set(n,box.checked);
    return [box,n];
  });
  button(visible,"All","Show all timeframes",()=>{for(const [box,n] of checks){box.indeterminate=false;box.checked=true;altered.set(n,true)}refresh()});
  function capture(){
    const result={};
    for(const key of changes){
      const {input,get}=fields.get(key);
      if(!input.checkValidity()||input.type!=="checkbox"&&!input.value)throw Error("Check "+input.getAttribute("aria-label"));
      result[key]=get();
    }
    return result;
  }
  function build(){
    const fields=capture();
    return items.map(d=>{
      const row={...d};
      if(changes.size)row.style={...d.style,...fields};
      if(text)row.text=text.value;
      if(coordinates.length)row.anchors=coordinates.map(([when,price],i)=>{
        const time=Date.parse(when.value+"Z"),a=d.anchors[i];
        if(!when.checkValidity()||!price.checkValidity()||!Number.isFinite(time)||!Number.isFinite(price.valueAsNumber))throw Error("Check point "+(i+1));
        return {...a,time,price:a.price===price.valueAsNumber?a.price:priceAtTick(price.valueAsNumber,chartTick(t))};
      });
      if(units&&(units.value||seconds.value||d.priceUnit!=null||d.barSeconds!=null)){
        if(!(units.valueAsNumber>0&&seconds.valueAsNumber>0))throw Error("Set positive price units and seconds per bar");
        row.priceUnit=units.valueAsNumber;row.barSeconds=seconds.valueAsNumber;
      }
      if(numbering){
        if(numbering.value.trim()){
          const values=numbering.value.trim().split(/\s+/);
          if(values.length!==count(name)||values.some(v=>v.length>16))throw Error("Enter "+count(name)+" short labels separated by spaces");
          row.waveLabels=values;
        }else delete row.waveLabels;
      }
      if(targets){
        if(targets.value.trim()){
          const values=targets.value.split(",").map(Number);
          if(values.length!==count(name)-2||values.some(n=>!(Number.isFinite(n)&&n>0))||!tolerance.value||!tolerance.checkValidity())
            throw Error("Enter "+(count(name)-2)+" positive ratios and a tolerance of 0–10");
          row.legTargets=values;row.legTolerance=tolerance.valueAsNumber;
        }else{delete row.legTargets;delete row.legTolerance}
      }
      if(altered.size){
        const active=choices.filter(n=>altered.get(n)??(!d.intervals||d.intervals.includes(n)));
        if(active.length===choices.length)delete row.intervals;else row.intervals=active;
      }
      return row;
    });
  }
  let saveDefault,saveTemplate;
  if(items.every(o=>title(o)===name)){
    const templates=section("Styles · "+name);
    const template=field(templates,"Style name","text",library(read,name).items.some(v=>v.name==="Default")?"Default":uiText("Default"),{maxLength:60});
    const list=element(templates,"datalist");list.id="drawingStyles";template.setAttribute("list",list.id);
    const current=()=>library(read,name),match=lib=>lib.items.find(v=>v.name===template.value.trim());
    const update=lib=>{
      remember("templates",{...read("templates",{}),[name]:lib});
      list.replaceChildren(...lib.items.map(v=>new Option(v.id===lib.defaultId?"Default":"",v.name)));
    };
    list.replaceChildren(...current().items.map(v=>new Option(v.id===current().defaultId?"Default":"",v.name)));
    saveDefault=field(templates,"Save style as default","checkbox",false);
    saveTemplate=()=>{
      const lib=current(),v=match(lib),label=template.value.trim();
      if(!label)throw Error("Enter a style name");
      const style=subset({...items[0].style,...capture()});
      for(const [key,{input}] of fields)if(input.parentElement.dataset.mixed)delete style[key];
      const id=v?.id??crypto.randomUUID();
      lib.items=[...lib.items.filter(item=>item.id!==id),{name:label,id,style}];
      if(saveDefault.checked)lib.defaultId=id;
      update(lib);styleStatus("Saved",label);
    };
    button(templates,"Save","Save style",()=>{try{saveTemplate()}catch(e){status.textContent=e.message}});
    button(templates,"Load","Load style",()=>{
      const v=match(current());
      if(!v){status.textContent="Choose a saved style";return}
      for(const [k,x] of Object.entries(subset(v.style)))fields.get(k)?.set(x);
      refresh();
    });
    button(templates,"Export JSON","Export style",()=>{
      const v=match(current());
      if(!v){status.textContent="Choose a saved style";return}
      const data={version:1,tool:name,id:v.id,name:v.name,style:subset(v.style)};
      const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
      const link=document.createElement("a");
      link.href=url;
      link.download="xa-style-"+v.name.replace(/[^a-z0-9_-]+/gi,"-")+".json";
      try{link.click()}finally{setTimeout(()=>URL.revokeObjectURL(url),1000)}
    });
    button(templates,"Delete","Delete style",()=>{
      const lib=current(),v=match(lib);
      if(!v){status.textContent="Choose a saved style";return}
      lib.items=lib.items.filter(item=>item.id!==v.id);
      if(lib.defaultId===v.id)lib.defaultId=null;
      saveDefault.checked=false;update(lib);styleStatus("Delete",v.name);
    });
    const rename=field(templates,"New style name","text","",{maxLength:60});
    button(templates,"Rename","Rename style",()=>{
      const lib=current(),v=match(lib),label=rename.value.trim();
      if(!v){status.textContent="Choose a saved style";return}
      if(!label){status.textContent="Enter a new style name";return}
      if(lib.items.some(o=>o.id!==v.id&&o.name===label)){
        status.textContent="That style name is already in use";return;
      }
      lib.items=lib.items.map(o=>o.id===v.id?{...o,name:label}:o);
      try{update(lib)}catch(e){status.textContent=e.message;return}
      template.value=label;rename.value="";
      styleStatus("Rename",v.name+" → "+label);
    });
  }
  const status=element(dialog,"small","","drawMessage");status.setAttribute("role","status");
  function styleStatus(action,label){
    status.textContent=action;
    element(status,"span"," · "+label+" ✓").dataset.userText="";
  }
  const actions=element(dialog,"div",null,"drawActions");
  function refresh(){
    try{
      if(!valid())throw Error("Drawing changed · reopen properties");
      preview(build());status.textContent="";
    }catch(e){status.textContent=e.message}
  }
  dialog.oninput=refresh;
  button(actions,"Cancel","Cancel",()=>close());
  button(actions,"Apply","Apply drawing settings",()=>{
    try{
      if(!valid())throw Error("Drawing changed · reopen properties");
      const rows=build();
      if(saveDefault?.checked)saveTemplate();
      close();
      if(!same(rows,items))commit(rows);
    }catch(e){status.textContent=e.message}
  }).className="accent";
  const escape=e=>{if(e.key==="Escape"&&!document.querySelector("dialog:modal")){e.preventDefault();e.stopImmediatePropagation();close()}};
  window.addEventListener("keydown",escape,true);
  window.addEventListener("resize",position);
  const resize=new ResizeObserver(position);
  dialog.show();resize.observe(dialog);position();
  return ()=>{
    resize.disconnect();window.removeEventListener("resize",position);window.removeEventListener("keydown",escape,true);
    dialog.close();dialog.remove();if(focus?.isConnected)focus.focus({preventScroll:true});
  };
}
