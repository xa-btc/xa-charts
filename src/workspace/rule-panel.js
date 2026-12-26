import {tones,patterns} from "../tones.js";
import {clipOptions,clipsReady} from "../alert-clips.js";

export function ruleManager(x,selected,revision){
  const {el,input,btn,field,bar,select,post,store,read,notice,table}=x;
  const host=el("div"),summary=el("small"),actions=el("details"),preview=el("div"),templates=el("details");
  actions.append(el("summary","Bulk parameters"));
  templates.append(el("summary","Rule templates"));
  const controls=new Map();
  const scopes=[["chart","Chart · "+x.market],...(x.app().watchlists??[]).map(o=>[o.id,"Watchlist · "+o.name])];
  const resolve=v=>v==="chart"?{venue:x.c.venue,pair:x.c.pair}:{watchlistId:v};
  const clips=select([]);clipOptions(clips);clipsReady.then(()=>clipOptions(clips,clips.value));
  const options=[
    ["sound","Tone",select(["","Off",...Object.keys(tones)])],
    ["soundClip","Clip",clips],
    ["soundPitch","Pitch",input(1,"number")],
    ["soundLevel","Volume %",input(50,"number")],
    ["soundPattern","Repeat",select([["","Once"],...Object.entries(patterns).map(([key,v])=>[key,v.label])])],
    ["soundGroup","Escalation group",input("")],
    ["cooldown","Cooldown seconds",input(60,"number")],
    ["threshold","Volatility %",input(5,"number")],
    ["scope","Market or list",select(scopes)],
    ["enabled","State",select([["on","Enabled"],["off","Disabled"]])]
  ];
  const grid=el("div","","nxRuleGrid");
  for(const [key,label,node] of options){
    const mask=input(false,"checkbox");
    mask.setAttribute("aria-label","Change "+label);
    node.disabled=true;mask.onchange=()=>{node.disabled=!mask.checked};
    grid.append(bar(mask,field(label,node)));controls.set(key,{node,mask});
  }
  function values(){
    const patch={};
    for(const [key,{node,mask}] of controls){
      if(!mask.checked)continue;
      if(node.type==="number"&&!Number.isFinite(node.valueAsNumber))throw Error("Complete the numeric value for "+key);
      patch[key]=key==="scope"?resolve(node.value):key==="enabled"?node.value==="on":node.type==="number"?node.valueAsNumber:node.value;
    }
    return patch;
  }
  const send=async(route,data)=>{
    try{return await post("/api/next/"+route,data)}
    catch(error){preview.replaceChildren();await x.fetchRules();throw error}
  };
  const fmt=v=>v==null?"default":String(v).slice(0,80);
  async function review(){
    if(!selected.size)throw Error("Choose the rules to edit");
    const draft={ids:[...selected],revision:revision(),patch:values()};
    const result=await send("batch",{...draft,action:"preview"});
    preview.replaceChildren(table(["Rule","Changes"],result.rows.map(r=>["#"+r.id,r.skip||r.diff.map(d=>d.key+" · "+fmt(d.before)+" → "+fmt(d.after)).join(", ")||"Unchanged"])),
      btn("Apply reviewed changes",async()=>{
        if(JSON.stringify([draft.ids,draft.patch])!==JSON.stringify([[...selected],values()]))throw Error("Selection changed. Preview again.");
        const res=await send("batch",{...draft,action:"patch",token:result.token});
        preview.replaceChildren();await x.fetchRules();notice("Updated "+res.changed+" rules");
      },true));
  }
  actions.append(grid,bar(btn("Preview changes",review)));
  const list=select([]),name=input(""),dest=select(scopes),zone=input(Intl.DateTimeFormat().resolvedOptions().timeZone),
    channels=select([["local","Local log only"],["default","Configured destinations"]]);
  function reload(chosen){
    const saved=read("scannerTemplates",[]);
    list.replaceChildren(...saved.map(v=>{
      const item=new Option(v.name,v.name);
      item.dataset.userText="";
      return item;
    }));
    if(chosen)list.value=chosen;
    return saved;
  }
  reload();
  templates.append(bar(field("Template name",name),btn("Save selected rule",async()=>{
    const label=name.value.trim();
    if(!label||label.length>64||selected.size!==1)throw Error("Select one rule and enter a name up to 64 characters");
    const saved=read("scannerTemplates",[]);
    if(saved.some(t=>t.name===label))throw Error("Choose a different name");
    const template=await send("templates",{action:"save",revision:revision(),id:[...selected][0]});
    store("scannerTemplates",[...saved,{name:label,template}]);reload(label);notice("Saved "+label);
  })),bar(field("Saved rule",list),field("Apply to",dest),field("Timezone",zone),field("Delivery",channels),
    btn("Preview rule",async()=>{
      const template=read("scannerTemplates",[]).find(t=>t.name===list.value)?.template;
      if(!template)throw Error("Choose a saved template");
      const draft={revision:revision(),template,scope:resolve(dest.value),timezone:zone.value,notifications:channels.value==="local"?[]:null};
      const {rule}=await send("templates",{...draft,action:"preview"});
      const ends=rule.expiresAt?new Intl.DateTimeFormat("en",{dateStyle:"short",timeStyle:"short",timeZone:draft.timezone}).format(rule.expiresAt):"No expiry";
      preview.replaceChildren(el("p",[rule.title||rule.kind,dest.selectedOptions[0].textContent,ends,draft.timezone,channels.selectedOptions[0].textContent].join(" · ")),
        btn("Create from template",async()=>{
          await send("templates",{...draft,action:"create"});preview.replaceChildren();await x.fetchRules();notice("Created one independent rule");
        },true));
    }),btn("Delete template",()=>{
      store("scannerTemplates",read("scannerTemplates",[]).filter(v=>v.name!==list.value));reload();preview.replaceChildren();
    })));
  host.oninput=()=>preview.replaceChildren();
  host.append(summary,actions,templates,preview);
  return {host,refresh(rules){
    summary.textContent=selected.size?selected.size+" selected · "+rules.filter(r=>selected.has(r.id)).map(r=>"#"+r.id+" "+(r.title||r.pair)).join(", "):"";
    preview.replaceChildren();
  }};
}
