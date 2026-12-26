import {groups,names,title,count,shortcuts} from "./drawing-shapes.js";
import {inspector,drawingDefault} from "/workspace/drawing-properties.mjs";
import {chartTick} from "./market-price.js";
import {clearMeasurement} from "./chart-tools.js";
import {uiText} from "../workspace/workspace-controls.js";

const store="xa.drawing.";
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem(store+key))??fallback;}catch{return fallback;}
}
function remember(key,value){localStorage.setItem(store+key,JSON.stringify(value));}
function element(parent,tag,text,cls){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!=null)node.textContent=text;
  parent.append(node);return node;
}
function button(parent,text,tip,fn){
  const b=element(parent,"button",text);b.type="button";b.title=tip;
  b.setAttribute("aria-label",tip);b.onclick=fn;return b;
}
const editable=n=>groups[13][2].includes(n)&&!["Price label","Image"].includes(n);
const free=n=>["Brush","Highlighter"].includes(n);
const multi=n=>["Path","Polyline","Ghost feed"].includes(n);
const icon=n=>({"Trend line":"╱","Horizontal line":"─","Vertical line":"│","Cross line":"┼","Horizontal ray":"╶","Rectangle":"□","Circle":"○","Arrow":"➜","Fib retracement":"≡","Long position":"L","Short position":"S","Price range":"↕","Date range":"↔","Anchored VWAP":"V"}[n]||n.split(" ").map(w=>w[0]).join("").slice(0,3));

export function drawingTools({current,tiles,focus,indicators,clearIndicators,rewindMarket,recordDrawing,timeChoices,intervalLabel}){
  const root=element(document.body,"div",null,"drawDock"),rail=element(root,"div",null,"drawRail");
  const tab=document.getElementById("toggleDrawings");
  rail.id="drawingRail";
  tab.onclick=()=>{remember("open",rail.hidden);layout();close();};
  const menu=element(document.body,"div",null,"drawMenu"),hint=element(document.body,"div",null,"drawHint");
  const pinned=read("favorites",null);
  const commands=new Map();
  const command=(glyph,name,run,pressed)=>commands.set(name,{glyph,run,pressed});
  command("↖","Select or move",cancel);
  command("⌖","Measure · Shift + click",()=>start("Measure"));
  command("⊙","Magnet to OHLC",()=>{magnet=magnet===false?"weak":magnet==="weak"?"strong":false;remember("magnet",magnet);render();current().status.textContent="Magnet · "+(magnet||"off");},()=>magnet);
  command("∞","Stay in drawing mode",()=>{remember("stay",stay=!stay);render();},()=>stay);
  command("◉","Hide all drawings · Ctrl+Alt+H",toggleHide,()=>hidden);
  command("🔒","Lock or unlock all drawings",()=>{
    cancel();
    const lock=doc(current()).drawings.some(d=>!d.locked);
    change(rows=>rows.map(d=>inheritedLock(d)?d:{...d,locked:lock}));
  });
  command("☷","Drawing objects",objects);
  command("↶","Undo drawing",()=>rewind(0));
  command("↷","Redo drawing",()=>rewind(1));
  command("⌫","Delete selected drawing",()=>remove(row()));
  command("🗑","Remove drawings or indicators",trash);
  const defaults=["Undo drawing","Redo drawing","Delete selected drawing"];
  const saved=Array.isArray(pinned)?pinned.filter(n=>names.includes(n)||commands.has(n)||groups.some(g=>g[1]===n)):["Trend line","Horizontal line","Rectangle","Fib retracement"];
  const fav=new Set(read("customBar",false)?saved:[...saved,...defaults]);
  let compact=read("compact",false),horizontal=read("horizontal",false),position=read("position",null);
  function place(){
    if(!compact||rail.hidden)return;
    const {width,height}=rail.getBoundingClientRect();
    const x=Math.max(0,Math.min(position?.x??4,innerWidth-width));
    const y=Math.max(0,Math.min(position?.y??(innerHeight-height)/2,innerHeight-height));
    root.style.left=x+"px";
    root.style.top=y+"px";
  }
  window.addEventListener("resize",place);
  new ResizeObserver(()=>{place();positionMenu();}).observe(rail);
  function grip(parent){
    const handle=button(parent,"⠿","Move favorites bar",()=>{});
    handle.className="drawGrip";
    let offset;
    handle.onpointerdown=e=>{
      if(e.button!==0)return;
      close();
      const box=rail.getBoundingClientRect();
      offset={x:e.clientX-box.left,y:e.clientY-box.top};
      handle.setPointerCapture(e.pointerId);
    };
    handle.onpointermove=e=>{
      if(!offset||!handle.hasPointerCapture(e.pointerId))return;
      position={x:e.clientX-offset.x,y:e.clientY-offset.y};
      place();
    };
    handle.onlostpointercapture=()=>{
      if(!offset)return;
      offset=null;
      const {left:x,top:y}=rail.getBoundingClientRect();
      remember("position",position={x,y});
    };
  }
  let active,selected,draft,drag,hidden=false,magnet=read("magnet",false),stay=read("stay",false);
  const doc=t=>t.drawingStorage.read()||{version:1,drawings:[]};
  const inheritedLock=(d,t=current())=>!!t?.groupState?.(d).locked;
  const row=()=>current()&&doc(current()).drawings.find(d=>d.id===selected);
  const close=()=>{menu.hidden=true;menu.replaceChildren();};
  function layout(){
    rail.hidden=!read("open",false);
    tab.setAttribute("aria-expanded",String(!rail.hidden));
    place();
  }
  let trigger, pointer;
  // Keep the originating button through nested menus and favorite edits.
  rail.addEventListener("click",event=>{
    trigger=event.target.closest("button")?.title;
  },true);
  function positionMenu(){
    if(menu.hidden)return;
    const dock=rail.getBoundingClientRect();
    const anchor=pointer?null:Array.from(rail.querySelectorAll("button")).find(b=>b.title===trigger&&b.getClientRects().length);
    const rect=anchor?.getBoundingClientRect();
    const across=compact&&horizontal&&rect;
    const side=dock.right+4+menu.offsetWidth<=innerWidth?dock.right+4:dock.left-menu.offsetWidth-4;
    const below=dock.bottom+4+menu.offsetHeight<=innerHeight||dock.bottom+4<=innerHeight-dock.top;
    const x=pointer?.x??(across?rect.left:side);
    const y=pointer?.y??(across?(below?dock.bottom+4:dock.top-menu.offsetHeight-4):rect?rect.top+(rect.height-menu.firstElementChild.offsetHeight)/2-6:dock.top);
    menu.style.left=Math.max(4,Math.min(x,innerWidth-menu.offsetWidth-4))+"px";
    menu.style.top=Math.max(4,Math.min(y,innerHeight-menu.offsetHeight-4))+"px";
  }
  new ResizeObserver(positionMenu).observe(menu);
  window.addEventListener("resize",positionMenu);
  rail.addEventListener("scroll",positionMenu,true);
  function popup(label,left,top){
    close();menu.hidden=false;menu.scrollTop=0;
    pointer=left==null?null:{x:left,y:top};
    element(menu,"strong",label);
    queueMicrotask(positionMenu);
  }
  function action(text,fn){return button(menu,text,text,()=>{close();fn();});}
  function show(preview){
    if(preview&&drag){current().lines.show(selected,preview,hidden);return;}
    for(const t of tiles())t.lines?.show(t===current()?selected:null,t===current()?preview:null,hidden);
    hint.hidden=!active;
    if(active){
      const n=active.name;
      const help=n==="Measure"?"Click or drag · Click again to clear":free(n)?"Drag to draw":multi(n)?"Click points · Enter or double-click to finish":
        /^(Long|Short) position/.test(n)?["Entry","Target","Stop"][draft?.anchors.length||0]:
        n==="Bars pattern"?["Start","End","Destination"][draft?.anchors.length||0]:
        "Point "+((draft?.anchors.length||0)+1)+" of "+count(n);
      hint.textContent=n+" · "+help+" · Esc to cancel";
    }
  }
  function cancel(){dismiss();active=draft=drag=selected=null;close();show();}
  async function sendAnchors(key,changes){
    const res=await fetch("/api/next/drawings",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({key,changes}),keepalive:changes.length<25});
    if(!res.ok||(await res.json()).ok!==true)throw Error("Linked alert sync failed. Retry in Alerts or reopen this chart.");
    window.dispatchEvent(new Event("xa-drawing-rules"));
  }
  function drawingStatus(t,storage,work){
    work.then(result=>{
      if(result===false)throw Error("Drawing saved locally. Linked alert sync requires Web Locks.");
    }).catch(err=>{
      if(t.drawingStorage===storage)t.status.textContent="Drawing update · "+err.message;
    });
  }
  async function retryAlerts(storage){
    if(!storage.canWrite())throw Error("This window no longer owns the chart.");
    if(await storage.resumeAlerts(sendAnchors)===false)throw Error("Linked alert sync requires Web Locks.");
  }
  function resumeAlerts(t){
    const storage=t.drawingStorage;
    drawingStatus(t,storage,storage.resumeAlerts(sendAnchors));
  }
  function write(t,before,after){
    const storage=t.drawingStorage;
    drawingStatus(t,storage,storage.update(before,after).then(locked=>
      locked===false?false:storage.syncAlerts(sendAnchors)));
  }
  function change(transform,t=current(),remember=true){
    const before=doc(t),after={...before,drawings:transform(before.drawings)};
    write(t,before,after);
    if(remember)recordDrawing(t,before,after);
    show();
  }
  function rewind(i){
    const t=current();if(!t)return;
    cancel();rewindMarket(t,!!i);
  }
  function update(d,patch){
    const live=doc(current()).drawings.find(o=>o.id===d.id);
    if(!live||inheritedLock(live)||live.locked&&!Object.hasOwn(patch,"locked")||
       Object.keys(patch).some(k=>JSON.stringify(live[k])!==JSON.stringify(d[k]))){
      current().status.textContent="Drawing changed · reopen it before editing";show();return;
    }
    change(rows=>rows.map(o=>o.id===d.id?{...o,...patch}:o));
  }
  function remove(d){if(!d||d.locked||inheritedLock(d))return;selected=null;change(rows=>rows.filter(o=>o.id!==d.id));}
  let dispose, inspectorTile;
  function dismiss(){
    if(!dispose)return;
    const remove=dispose;dispose=null;inspectorTile=null;remove();show();
  }
  function properties(t,items){
    dismiss();
    if(t!==current()||!items.length||items.some(d=>d.locked||inheritedLock(d,t)))return;
    const before=structuredClone(items),key=t.drawingStorage.key;
    const valid=()=>{
      if(t!==current()||!tiles().includes(t)||key!==t.drawingStorage.key)return false;
      const live=new Map(doc(t).drawings.map(d=>[d.id,d]));
      return before.every(d=>!inheritedLock(d,t)&&JSON.stringify(live.get(d.id))===JSON.stringify(d));
    };
    if(!valid())return;
    const unsubscribe=t.drawingStorage.subscribe(()=>{
      if(!valid())t.lines.show(selected,null,hidden);
    });
    const destroy=inspector({t,items:before,element,button,read,remember,timeChoices,intervalLabel,valid,
      preview:rows=>t.lines.show(selected,rows,hidden),close:dismiss,
      commit:rows=>{
        const edited=new Map(rows.map(d=>[d.id,d]));
        change(all=>all.map(d=>edited.get(d.id)??d),t);
      }});
    inspectorTile=t;
    dispose=()=>{unsubscribe();destroy()};
  }
  function context(d,x,y){
    cancel();selected=d.id;show();popup(title(d),x,y);
    if(inheritedLock(d)){element(menu,"small","Unlock the parent folder first");return}
    if(!d.locked)action("Settings",()=>properties(current(),[d]));
    if(["Trend line","Ray","Extended line","Horizontal line"].includes(title(d)))action("Create alert",()=>window.dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Alerts",drawing:d}})));
    action(d.locked?"Unlock":"Lock",()=>update(d,{locked:!d.locked}));
    action(d.visible===false?"Show":"Hide",()=>{selected=null;hidden=false;update(d,{visible:d.visible===false});});
    action("Duplicate",()=>{selected=crypto.randomUUID();change(rows=>[...rows,{...d,id:selected,locked:false,anchors:d.anchors.map(a=>({...a,time:a.time+current().intervalMinutes()*60000})),createdAt:Date.now()}]);});
    action("Remove",()=>remove(d)).disabled=!!d.locked;
  }
  function objects(){
    popup("Drawings on this market");
    const rows=doc(current()).drawings;
    if(!rows.length)element(menu,"small","No drawings");
    for(const d of rows){
      const b=action((d.locked?"🔒 ":"")+(d.visible===false?"Hidden · ":"")+title(d),()=>context(d));
      if(d.text){
        // Only the tool and visibility state are UI. Preserve the annotation verbatim.
        b.removeAttribute("aria-label");
        element(b,"span"," · "+d.text).dataset.userText="";
      }
    }
  }
  function trash(){
    cancel();popup("Remove from focused chart");
    const t=current(),rows=doc(t).drawings,num=indicators(t);
    const label=element(menu,"label"),check=element(label,"input");check.type="checkbox";check.checked=read("locked",false);
    label.append(" Always remove locked drawings");
    check.onchange=()=>{remember("locked",check.checked);trash();};
    const total=rows.filter(d=>!inheritedLock(d)&&(!d.locked||check.checked)).length;
    const clear=()=>change(list=>list.filter(d=>inheritedLock(d)||d.locked&&!check.checked));
    action("Remove "+total+" drawings",clear).disabled=!total;
    action("Remove "+num+" indicators",()=>clearIndicators(t)).disabled=!num;
    action("Remove "+total+" drawings & "+num+" indicators",()=>{if(total)clear();if(num)clearIndicators(t);}).disabled=!total&&!num;
    element(menu,"small","Drawings are shared by charts of this market. Undo applies to drawings only.");
  }
  function start(name,data={}){
    cancel();clearMeasurement();hidden=false;active={name,...data};show();
  }
  function symbols(n){
    popup(n);
    const sets={"Recent":read("recent",[]),"Faces":"😀 😁 😂 🤔 😎 😱 🥳 😭 😡 🤯 👀 💀 🤡","Markets":"🐂 🐻 🐋 🚀 🔥 💎 💰 📈 📉 🎯 ⚠️ 🛑 ✅ ❌","Signs":"↑ ↓ ↗ ↘ ➜ ★ ● ◆ ▲ ▼ ⚑ ✓ ✕ ⚡ ♟ ♥"};
    for(const [label,list] of Object.entries(sets)){
      if(!list.length)continue;
      element(menu,"small",label);const grid=element(menu,"div",null,"drawSymbols");
      for(const text of Array.isArray(list)?list:list.split(" "))button(grid,text,text,()=>{
        remember("recent",[text,...sets.Recent.filter(s=>s!==text)].slice(0,12));start(n,{text});
      });
    }
  }
  function choose(name){
    close();
    if(groups[14][2].includes(name))return symbols(name);
    if(name==="Image"){
      const input=document.createElement("input");input.type="file";input.accept="image/png,image/jpeg,image/webp";
      input.onchange=async()=>{
        const file=input.files[0];if(!file)return;
        try{
          const img=await createImageBitmap(file),canvas=document.createElement("canvas"),scale=Math.min(1,384/Math.max(img.width,img.height));
          canvas.width=Math.max(1,img.width*scale);canvas.height=Math.max(1,img.height*scale);
          canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);img.close();
          const image=canvas.toDataURL("image/webp",.8);if(image.length>290000)throw Error("Image is too large");
          start(name,{image});
        }catch(err){
          alert(err.message==="Image is too large"?uiText(err.message):
            document.documentElement.lang==="en"?err.message:uiText("Image")+" · "+uiText("Error"));
        }
      };input.click();return;
    }
    if(editable(name)){
      const dialog=element(document.body,"dialog",null,"drawSettings");element(dialog,"h3",name+" · local annotation");
      const text=element(dialog,"textarea");text.maxLength=512;text.placeholder=name==="Table"?"Use | between cells and Enter between rows":"Enter text";
      button(dialog,"Place","Place",()=>{dialog.close();start(name,{text:text.value.trim()||uiText(name==="Pin"?"Drawing pin":name)});});
      button(dialog,"Cancel","Cancel",()=>dialog.close());dialog.onclose=()=>dialog.remove();dialog.showModal();text.focus();return;
    }
    start(name);
  }
  function group(g){
    popup(g[1]);
    for(const n of g[2]){
      const line=element(menu,"div",null,"drawChoice"),key=Object.keys(shortcuts).find(k=>shortcuts[k]===n);
      const b=button(line,n,n,()=>choose(n));if(key)element(b,"small",key==="R"?"Alt+Shift+R":"Alt+"+key.toUpperCase());
      pin(line,n);
    }
  }
  function pin(line,n){
    const star=button(line,fav.has(n)?"★":"☆","Favorite "+n,()=>{
      if(fav.has(n))fav.delete(n);else fav.add(n);
      remember("favorites",[...fav]);remember("customBar",true);
      star.textContent=fav.has(n)?"★":"☆";
      star.setAttribute("aria-pressed",String(fav.has(n)));
      render();
    });
    star.setAttribute("aria-pressed",String(fav.has(n)));
  }
  function tool(parent,n,label=false){
    const cmd=commands.get(n), category=groups.find(g=>g[1]===n);
    const glyph=cmd?.glyph??category?.[0]??icon(n);
    const b=button(parent,label?n:glyph,n,()=>{
      close();
      if(cmd)cmd.run();
      else if(category)group(category);
      else choose(n);
    });
    if(cmd?.pressed){const state=cmd.pressed();b.setAttribute("aria-pressed",String(!!state));if(typeof state==="string"){b.dataset.mode=state;b.setAttribute("aria-description",state+" magnet");b.textContent=state==="weak"?"⊙¹":"⊙²"}}
  }
  function customize(){
    popup("Favorites");
    element(menu,"small","Select the star beside a tool or command to pin it to the favorites bar.");
    for(const [name,items] of [["Commands",[...commands.keys()]],["Tool groups",groups.map(g=>g[1])],...groups.map(g=>g.slice(1))]){
      const section=element(menu,"details");
      section.open=name==="Commands";
      element(section,"summary",name);
      for(const n of items){
        const line=element(section,"div",null,"drawChoice");
        tool(line,n,true);
        pin(line,n);
      }
    }
  }
  function toggleHide(){cancel();hidden=!hidden;show();render();}
  function render(){
    const scroll=Array.from(rail.children,node=>[node.scrollTop,node.scrollLeft]);
    rail.replaceChildren();
    root.classList.toggle("floating",compact);
    rail.classList.toggle("across",compact&&horizontal);
    if(!compact){root.style.left="";root.style.top="";}
    const tools=element(rail,"div"),favorites=element(rail,"div");
    if(compact)grip(tools);
    const controls=compact?tools:favorites;
    button(controls,compact?"☰":"‹",compact?"Show all tools":"Favorites only",()=>{
      compact=!compact;remember("compact",compact);close();render();
    });
    if(compact){
      button(tools,horizontal?"↕":"↔",horizontal?"Make vertical":"Make horizontal",()=>{
        horizontal=!horizontal;remember("horizontal",horizontal);close();render();
      });
    }else{
      tool(tools,"Select or move");
      for(const g of groups)tool(tools,g[1]);
      for(const n of commands.keys())if(n!=="Select or move")tool(tools,n);
    }
    button(controls,"★","Favorites",customize);
    for(const n of fav)if(compact||names.includes(n))tool(favorites,n);
    layout();
    scroll.forEach(([top,left],i)=>{rail.children[i].scrollTop=top;rail.children[i].scrollLeft=left;});
    positionMenu();
  }
  render();close();hint.hidden=true;
  function finish(){
    if(!draft||draft.anchors.length<2)return;
    commit(draft);
  }
  function commit(d){
    selected=d.id;draft=drag=null;
    if(!stay)active=null;
    change(rows=>[...rows,{...d,zIndex:rows.reduce((z,o)=>Math.max(z,+o.zIndex||0),0)+1}]);
  }
  document.addEventListener("pointerdown",ev=>{if(!menu.contains(ev.target)&&!root.contains(ev.target)){trigger=null;close();}},true);
  document.addEventListener("keydown",ev=>{
    if(ev.target.closest("input,textarea,select,[contenteditable]")||document.querySelector("dialog[open]"))return;
    const k=ev.key.toLowerCase(),mod=ev.ctrlKey||ev.metaKey;
    if(k==="escape"&&(active||selected||!menu.hidden))cancel();
    else if(k==="enter"&&multi(active?.name))finish();
    else if((k==="delete"||k==="backspace")&&selected)remove(row());
    else if(mod&&ev.altKey&&k==="h")toggleHide();
    else if(mod&&!ev.altKey&&["z","y"].includes(k)){
      rewind(k==="y"||ev.shiftKey?1:0);
    }
    else if(ev.altKey&&!mod&&Object.hasOwn(shortcuts,ev.shiftKey?k.toUpperCase():k))choose(shortcuts[ev.shiftKey?k.toUpperCase():k]);
    else return;
    ev.preventDefault();
  },true);
  function bind(t){
    const host=t.host;
    function point(ev){
      const rect=host.getBoundingClientRect(),{width,height}=t.chart.paneSize(0);
      const x=ev.clientX-rect.left-t.chart.priceScale('left').width(),y=ev.clientY-rect.top;
      if(t.bars.length&&x>=0&&x<width&&y>=0&&y<height)return [x,y];
    }
    function take(ev){ev.preventDefault();ev.stopImmediatePropagation();}
    host.addEventListener("contextmenu",ev=>{
      if(dispose){dismiss();take(ev);return;}
      const p=point(ev),hit=p&&t.lines.hit(p);
      if(!hit&&!active)return;
      take(ev);focus(t.i);cancel();if(hit)context(hit.d,ev.clientX,ev.clientY);
    },true);
    host.addEventListener("pointerdown",ev=>{
      if(ev.target.closest("button,a,.paperLayer"))return;
      if(ev.shiftKey&&!ev.altKey)cancel();
      if(ev.button||ev.shiftKey||ev.altKey||ev.ctrlKey||ev.metaKey)return;
      const p=point(ev);if(!p)return;
      if(dispose&&inspectorTile===t&&current()===t){dismiss();return;}
      focus(t.i);
      if(t.measure?.active())return;
      const m=t.lines.map(),anchor=m.anchor(p,magnet,active?.name);if(!anchor)return;
      if(active?.name==="Measure"){
        cancel();t.measure.arm();return;
      }
      if(active){
        take(ev);const {name,...extra}=active;
        if(!draft)draft={id:crypto.randomUUID(),type:name==="Trend line"?"trendline":name,paneId:"price",anchors:[],
          style:drawingDefault(read,name),...(/^Gann/.test(name)?{priceUnit:chartTick(t),barSeconds:t.intervalMinutes()*60}:{}),visible:true,locked:false,createdAt:Date.now(),...extra};
        if(multi(name)&&draft.anchors.length>=2&&Math.hypot(...p.map((v,i)=>v-m.point(draft.anchors.at(-1))[i]))<4)return finish();
        draft.anchors.push(anchor);
        if(free(name)){drag={free:true};host.setPointerCapture(ev.pointerId);}
        else if((!multi(name)&&draft.anchors.length===count(name))||draft.anchors.length>=4096)return commit(draft);
        show(draft);return;
      }
      const hit=t.lines.hit(p);
      if(!hit){if(selected)cancel();return;}
      take(ev);selected=hit.d.id;show();
      if(!hit.d.locked&&!inheritedLock(hit.d,t)){
        drag={...hit,start:p,points:hit.d.anchors.map(m.point)};
        host.setPointerCapture(ev.pointerId);
      }
    },true);
    host.addEventListener("pointermove",ev=>{
      if(current()!==t||(!drag&&!draft))return;
      const p=point(ev);if(!p)return;
      const m=t.lines.map(),anchor=m.anchor(p,magnet,drag?.d?title(drag.d):active?.name);if(!anchor)return;
      if(drag?.free){
        if(draft.anchors.length<4096)draft.anchors.push(anchor);show(draft);
      }else if(drag){
        const offset=p.map((z,i)=>z-drag.start[i]);
        if(Math.hypot(...offset)<2&&!drag.next)return;
        const anchors=drag.points.map(([x,y],i)=>drag.handle<0?m.anchor([x+offset[0],y+offset[1]],false,title(drag.d)):i===drag.handle?anchor:drag.d.anchors[i]);
        if(anchors.every(Boolean)){drag.next={...drag.d,anchors};show(drag.next);}
      }else show({...draft,anchors:[...draft.anchors,anchor]});
    },true);
    host.addEventListener("pointerup",ev=>{
      if(current()!==t||!drag)return;
      take(ev);const prev=drag;drag=null;
      if(prev.free){if(draft.anchors.length===1)draft.anchors.push(draft.anchors[0]);finish();}
      else if(prev.next)update(prev.d,{anchors:prev.next.anchors});
    },true);
    host.addEventListener("pointercancel",()=>{if(current()===t)cancel();},true);
  }
  return {bind,cancel,context,properties,update,remove,change,write,resumeAlerts,retryAlerts,choose,rewind,toggleHide,refresh:t=>t.lines.show(t===current()?selected:null,null,hidden),
    switchTile(){
      if(dispose&&tiles().includes(inspectorTile)){
        active=draft=drag=selected=null;
        close();show();
      }else if(dispose||draft||selected||drag)cancel();
    }};
}
