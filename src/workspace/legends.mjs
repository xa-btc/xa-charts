// Reuse nodes while the cursor moves. Each action resolves its target again on activation.
const paths={
  alert:"M5 16h14l-2-3V9a5 5 0 0 0-10 0v4zM10 19q2 3 4 0",
  settings:"M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10M10 4v4m4 2v4m-8 2v4",
  visible:"M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  hidden:"M3 3l18 18M9 6Q16 4 22 12l-3 3M5 8l-3 4q6 9 14 5",
  lock:"M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4m-4 4v3",
  unlock:"M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0m-4 8v3",
  remove:"M5 5l14 14M19 5L5 19",
  expanded:"M6 9l6 6 6-6",collapsed:"M9 6l6 6-6 6"
};
const node=(name,cls)=>{const n=document.createElement(name);n.className=cls;return n;};
function icon(button,key,title){
  if(button.dataset.icon!==key){
    button.dataset.icon=key;
    const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");
    svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");
    path.setAttribute("d",paths[key]);svg.append(path);button.replaceChildren(svg);
  }
  if(button.title!==title){button.title=title;button.setAttribute("aria-label",title);}
}
function control(action){
  const b=node("button","legendButton");b.type="button";
  b.onpointerdown=e=>e.stopPropagation();
  b.ondblclick=e=>{e.stopPropagation();e.preventDefault();};
  b.onclick=e=>{e.stopPropagation();action();};
  return b;
}
function reconcile(container,nodes){
  for(const [i,n] of nodes.entries())if(container.children[i]!==n)container.insertBefore(n,container.children[i]??null);
  while(container.children.length>nodes.length)container.lastChild.remove();
}
function rowItem(){
  const root=node("span","legendRow"),caption=node("span","legendCaption"),tools=node("span","legendTools");
  const act=what=>control(()=>entry.handle(what,entry.key));
  const eye=act("hidden"),gear=act("settings"),lock=act("locked"),remove=act("delete");
  const alert=act("alert");
  const entry={root,caption,eye,gear,lock,remove,alert};
  root.append(caption,tools);tools.append(eye,gear,alert,lock,remove);
  return entry;
}
function updateRow(item,row,handle){
  const {root,caption,gear,eye,lock,remove}=item;
  item.handle=handle;item.key=row.key;
  if(caption.textContent!==row.text)caption.textContent=row.text;
  // The numeric label changes with each tick and hover. Keep the same controls
  // and live event handler unless one of their presentation fields changes.
  const old=item.appearance;
  if(old&&old.name===row.name&&old.hidden===row.hidden&&old.locked===row.locked&&
      old.alertable===row.alertable&&old.color===row.color)return root;
  item.appearance={name:row.name,hidden:row.hidden,locked:row.locked,alertable:row.alertable,color:row.color};
  root.dataset.indicator=row.key;
  root.classList.toggle("isDim",row.hidden);
  caption.style.setProperty("--study-color",row.color||"var(--green)");
  icon(eye,row.hidden?"hidden":"visible",(row.hidden?"Show ":"Hide ")+row.name);
  icon(gear,"settings","Edit "+row.name);
  item.alert.hidden=!row.alertable;
  if(row.alertable)icon(item.alert,"alert","Create alert on "+row.name);
  icon(lock,row.locked?"lock":"unlock",(row.locked?"Unlock ":"Lock ")+row.name);
  icon(remove,"remove","Remove "+row.name);
  eye.disabled=gear.disabled=remove.disabled=!!row.locked;
  return root;
}
function compactLegend(t,rows,notice,handle){
  const host=t.status;
  t.legendUI=null;
  if(!rows.length){
    if(host.children.length||host.textContent!==notice)host.replaceChildren(notice);
    return;
  }
  const button=t.legendSummary??=node("button","legendSummary");
  if(button.parentNode!==host){
    button.type="button";
    button.onpointerdown=e=>e.stopPropagation();
    button.onclick=e=>{e.stopPropagation();handle("expandChart");};
    host.replaceChildren(button);
  }
  const hidden=rows.reduce((n,r)=>n+Number(!!r.hidden),0);
  const label=rows.length+" indicator"+(rows.length===1?"":"s")+(hidden?", "+hidden+" hidden":"");
  const text=(notice?"! ":"")+"ƒ "+rows.length;
  const title="Maximize chart · "+label+(t.plotStatus?"\n"+t.plotStatus:"");
  if(button.textContent!==text)button.textContent=text;
  if(button.title!==title){
    button.title=title;
    button.setAttribute("aria-label","Maximize chart · "+label+(notice?" · "+notice:""));
  }
  button.classList.toggle("hasNotice",!!notice);
}
export function renderLegends(t,c,rows,notice,handle){
  if(t.compactLegend)return compactLegend(t,rows,notice,handle);
  const host=t.status,groups=new Map();
  for(const row of rows){
    const key=row.pane??"price";
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(row);
  }
  if(!groups.size){
    t.legendUI=null;
    if(host.textContent!==notice||host.children.length)host.replaceChildren(notice);
    return;
  }
  if(!t.legendHover){
    // Keep the chart underneath the text interactive. Only actual buttons capture clicks.
    t.legendHover=true;
    let frame=0,x=0,y=0,hovered;
    const mark=row=>{
      if(row===hovered)return;
      hovered?.classList.remove("pointed");hovered=row;hovered?.classList.add("pointed");
    };
    t.node.addEventListener("pointermove",event=>{
      if(!t.legendUI||t.status.hidden||event.buttons)return;
      x=event.clientX;y=event.clientY;
      if(frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        if(!t.alive||!t.legendUI)return;
        if(x-t.node.getBoundingClientRect().left>t.info.offsetWidth+110){mark();return;}
        for(const {root} of t.legendUI.rows.values()){
          const b=root.getBoundingClientRect();
          if(b.width&&x>=b.left-2&&x<=b.right+2&&y>=b.top&&y<b.bottom){mark(root);return;}
        }
        mark();
      });
    },{passive:true});
    t.node.addEventListener("pointerleave",()=>{cancelAnimationFrame(frame);frame=0;mark();});
  }
  const ui=t.legendUI??={groups:new Map(),rows:new Map(),notice:node("span","legendNotice")};
  const visible=[],used=new Set(),positions=new Map();
  for(const [key,items] of groups){
    let g=ui.groups.get(key);
    if(!g){
      const root=node("span","legendGroup"),list=node("span","legendList"),count=node("span","legendCount");
      const toggle=control(()=>g.handle("collapse",key));
      root.dataset.pane=key;
      root.append(toggle,count,list);
      ui.groups.set(key,g={root,list,count,toggle});
    }
    g.handle=handle;
    const collapsed=!!(c.nextLegendState?.[key]??c.nextCollapsed);
    const hidden=items.filter(r=>r.hidden).length;
    const state=(items.length-hidden)+" shown, "+hidden+" hidden";
    if(g.state!==state||g.collapsed!==collapsed){
      g.state=state;g.collapsed=collapsed;
      icon(g.toggle,collapsed?"collapsed":"expanded",(collapsed?"Expand":"Collapse")+" indicators · "+state);
      g.toggle.setAttribute("aria-expanded",String(!collapsed));
      g.count.textContent=collapsed?state:"";
      g.count.hidden=!collapsed;g.list.hidden=collapsed;
    }
    const entries=items.map(row=>{
      if(!ui.rows.has(row.key))ui.rows.set(row.key,rowItem());
      used.add(row.key);
      return updateRow(ui.rows.get(row.key),row,handle);
    });
    reconcile(g.list,entries);
    const slot=items.find(r=>r.slot>0)?.slot;
    g.root.classList.toggle("inPane",!!slot);
    if(slot)positions.set(g.root,slot);
    else g.root.style.removeProperty("top");
    visible.push(g.root);
  }
  for(const key of ui.groups.keys())if(!groups.has(key))ui.groups.delete(key);
  for(const key of ui.rows.keys())if(!used.has(key))ui.rows.delete(key);
  if(notice){if(ui.notice.textContent!==notice)ui.notice.textContent=notice;visible.push(ui.notice);}
  reconcile(host,visible);
  ui.positions=positions;
  scheduleLegends(t);
}
export function scheduleLegends(t){
  const ui=t.legendUI;
  if(!ui?.positions?.size||ui.pending)return;
  ui.pending=requestAnimationFrame(()=>{
    ui.pending=0;
    if(t.legendUI!==ui||!t.alive||t.status.hidden)return;
    const panes=t.chart.panes();
    const limit=Math.max(120,t.chart.paneSize(0).width-16)+"px";
    const tops=new Map();
    let y=t.host.getBoundingClientRect().top-t.info.getBoundingClientRect().top;
    for(let i=0;i<panes.length;i++){
      tops.set(i,y);
      y+=panes[i].getHeight()+1;
    }
    for(const [node,slot] of ui.positions){
      const dest=tops.get(slot);
      node.style.setProperty("--legend-limit",limit);
      if(Number.isFinite(dest))node.style.top=Math.round(dest+3)+"px";
    }
  });
}
