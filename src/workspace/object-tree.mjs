const check=(ok,message)=>{if(!ok)throw Error(message)};
const namePart=s=>typeof s==="string"&&s.trim()===s&&s.length>0&&s.length<=64&&!s.includes("/");
const order=(a,b)=>a.rank-b.rank||a.key.localeCompare(b.key);

export function groupIndex(groups=[]){
  check(Array.isArray(groups)&&groups.length<=1024,"Invalid folder collection");
  const byId=new Map(),byPath=new Map();
  for(const g of groups){
    check(g&&typeof g.id==="string"&&g.id.length>0&&g.id.length<=600&&!byId.has(g.id)&&namePart(g.name)
      &&(g.parentId===null||typeof g.parentId==="string")&&Number.isFinite(g.rank)
      &&(g.intervals==null||Array.isArray(g.intervals)&&g.intervals.every(n=>Number.isFinite(n)&&n>0))
      &&[g.locked,g.hidden].every(v=>v==null||typeof v==="boolean"),"Invalid folder");
    byId.set(g.id,g);
  }
  const paths=new Map();
  for(const group of groups){
    const seen=new Set(),names=[];
    let id=group.id;
    while(id!=null){
      check(!seen.has(id),"Folder cycle");
      seen.add(id);
      const g=byId.get(id);
      check(g&&names.length<16,"Missing parent or too many folder levels");
      names.unshift(g.name);id=g.parentId;
    }
    const path=names.join("/");
    check(path.length<=512&&!byPath.has(path),"Duplicate or oversized folder path");
    byPath.set(path,group);paths.set(group.id,path);
  }
  return {byId,byPath,paths};
}
const indices=new WeakMap();
function indexOf(c){
  if(!c.objectGroups?.length)return null;
  if(!indices.has(c.objectGroups))indices.set(c.objectGroups,groupIndex(c.objectGroups));
  return indices.get(c.objectGroups);
}
export function inherited(c,key,drawing){
  const meta=drawing??c.treeMeta?.[key],idx=indexOf(c);
  let g=idx?.byPath.get(meta?.folder);
  let locked=false,hidden=false,limited=false;
  while(g){
    locked||=!!g.locked;hidden||=!!g.hidden;
    limited||=!!g.intervals&&!g.intervals.includes(Number(c.interval));
    g=idx.byId.get(g.parentId);
  }
  return {locked,hidden,limited,shown:!hidden&&!limited};
}
export const lockedItem=(c,key)=>!!c.treeMeta?.[key]?.locked||inherited(c,key).locked;

export function objectModel(c,items){
  const groups=structuredClone(c.objectGroups??[]),nodes=[];
  let idx=groupIndex(groups);
  const ensure=(path,metadata=[],legacy=false)=>{
    let parentId=null,full="";
    for(const part of path.split("/").map(p=>p.trim()).filter(Boolean)){
      check(namePart(part),"Use a short name for each folder");
      full=full?full+"/"+part:part;
      let g=idx.byPath.get(full);
      if(!g){
        const source=metadata.find(s=>s.path===full);
        g={id:legacy?"migrated/"+full:crypto.randomUUID(),name:part,parentId,rank:(groups.length+1)*1024,
          locked:!!source?.locked,hidden:!!source?.hidden,intervals:source?.intervals};
        groups.push(g);idx=groupIndex(groups);
      }
      parentId=g.id;
    }
    return parentId;
  };
  for(const [i,o] of items.entries()){
    const meta=o.kind==="drawing"?o.style:c.treeMeta?.[o.key];
    const parentId=ensure(meta?.folder??"",o.ancestors,true);
    nodes.push({key:o.key,parentId,rank:Number.isFinite(meta?.rank)?meta.rank:(i+1)*1024,locked:!!meta?.locked});
  }
  function ancestors(id){
    const out=[];
    while(id!=null){
      const g=idx.byId.get(id);check(g,"No such group");out.unshift({...g,path:idx.paths.get(id)});id=g.parentId;
    }
    return out;
  }
  const blocked=id=>ancestors(id).some(g=>g.locked);
  const all=()=>[...groups.map(g=>({...g,key:"g/"+g.id})),...nodes];
  const siblings=parentId=>all().filter(o=>o.parentId===parentId).sort(order);
  const find=key=>key.startsWith("g/")?idx.byId.get(key.slice(2)):nodes.find(n=>n.key===key);
  function finish(){
    idx=groupIndex(groups);
    return {groups,nodes:nodes.map(n=>({...n,folder:idx.paths.get(n.parentId)??"",ancestors:ancestors(n.parentId)}))};
  }
  function move(keys,parentId,before=null){
    const moving=new Set(keys);
    check(moving.size&&!moving.has(before),"Choose another destination");
    check(!blocked(parentId),"Unlock the destination folder first");
    const others=siblings(parentId).filter(o=>!moving.has(o.key));
    const pos=before==null?others.length:others.findIndex(o=>o.key===before);
    check(pos>=0,"The destination changed");
    for(const key of moving){
      const node=find(key);
      check(node&&!node.locked&&!blocked(node.parentId),"Unlock selected objects first");
      if(key.startsWith("g/"))check(!ancestors(parentId).some(g=>g.id===node.id),"Folder cycle");
    }
    const left=others[pos-1]?.rank??((others[pos]?.rank??1024)-1024);
    const right=others[pos]?.rank??(left+1024*(moving.size+1));
    const step=(right-left)/(moving.size+1);
    let i=0;
    for(const key of moving){
      const n=find(key);n.parentId=parentId;n.rank=left+step*++i;
    }
    if(step<1e-7){
      const reordered=others.map(o=>o.key);
      reordered.splice(pos,0,...moving);
      reordered.forEach((key,i)=>find(key).rank=(i+1)*1024);
    }
    return finish();
  }
  function setFolder(id,field,value){
    const g=idx.byId.get(id);
    check(g&&!blocked(g.parentId)&&(!g.locked||field==="locked"),"Unlock the folder first");
    check(["locked","hidden","intervals","name"].includes(field),"Unknown folder property");
    g[field]=value;
    return finish();
  }
  function ungroup(id){
    const group=idx.byId.get(id);
    check(group&&!blocked(id),"Unlock the folder first");
    const children=siblings(id);
    const order=siblings(group.parentId).flatMap(g=>g.id===id?children:[g]);
    groups.splice(groups.indexOf(group),1);
    order.forEach((o,i)=>{const n=find(o.key);n.parentId=group.parentId;n.rank=(i+1)*1024});
    return finish();
  }
  function sequence(){
    const out=[];
    function walk(id){
      for(const row of siblings(id)){
        if(row.key.startsWith("g/")){
          out.push({...row,path:idx.paths.get(row.id),ancestors:ancestors(row.parentId)});
          walk(row.id);
        }else out.push({...row,folder:idx.paths.get(id)??"",ancestors:ancestors(id)});
      }
    }
    walk(null);
    return out;
  }
  return {ensure,move,setFolder,ungroup,finish,sequence,siblings,find,blocked};
}
export function readGroupSettings(c){
  const out={};
  if(c.objectGroups!=null){
    groupIndex(c.objectGroups);out.objectGroups=structuredClone(c.objectGroups);
  }
  if(c.treeMeta!=null){
    check(typeof c.treeMeta==="object"&&!Array.isArray(c.treeMeta),"Invalid object settings");
    const entries=Object.entries(c.treeMeta);
    check(entries.length<=4096,"Too many object settings");
    out.treeMeta=Object.fromEntries(entries.map(([key,m])=>{
      check(/^[cin]\//.test(key)&&m&&(m.folder==null||typeof m.folder==="string"&&m.folder.length<=512)
        &&(m.rank==null||Number.isFinite(m.rank))&&(m.locked==null||typeof m.locked==="boolean"),"Invalid object settings");
      return [key,{folder:m.folder??"",locked:!!m.locked,rank:m.rank,parentId:m.parentId}];
    }));
  }
  return out;
}
