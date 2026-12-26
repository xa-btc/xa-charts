const empty=()=>({version:1,drawings:[]});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const check=(ok,message)=>{if(!ok)throw Error(message)};
export const scopeKey=c=>c.venue+"/"+c.pair;
export const activeScope=c=>c.drawingScopes?.[scopeKey(c)]??(c.nextShare?"global":"local");
export function validScopes(scopes){
  const values=Object.entries(scopes);
  check(values.length<=4096&&values.every(([market,scope])=>market.length<=300&&market.includes("/")&&/^(local|global|group:[A-F])$/.test(scope)),"Invalid drawing scope");
  return Object.fromEntries(values);
}
export function scopePreview(from,to,unlink){
  const src=from.read()??empty(),dst=to.read()??empty();
  check(from.key!==to.key,"Choose a different scope");
  const target=new Map(dst.drawings.map(d=>[d.id,d]));
  const deleted=new Set(dst.sharing?.deleted??[]);
  const changes=[],conflicts=[];
  for(const row of src.drawings){
    const existing=target.get(row.id);
    if(existing&&same(existing,row))continue;
    const conflict=!!existing||deleted.has(row.id);
    if(conflict)conflicts.push({id:row.id,label:row.type,reason:existing?"different settings":"previously removed"});
    changes.push({row,conflict});
  }
  return {from,to,src,dst,unlink,changes,conflicts};
}
export async function commitScope(plan,member,write,resolve="both"){
  const {from,to,src,dst,unlink,changes}=plan;
  check(["both","target"].includes(resolve),"Choose how to handle conflicts");
  const [a,b]=[from.key,to.key].sort();
  return navigator.locks.request(a,()=>navigator.locks.request(b,()=>{
    check(same(from.read()??empty(),src)&&same(to.read()??empty(),dst),"Drawings changed. Preview again.");
    const merged=structuredClone(dst);
    for(const {row,conflict} of changes){
      if(conflict&&resolve==="target")continue;
      merged.drawings.push({...row,id:conflict||unlink?crypto.randomUUID():row.id});
    }
    function membership(doc,join){
      const sharing=doc.sharing??{members:[],revision:0,deleted:[]};
      const members=new Set(sharing.members);
      if(join)members.add(member);else members.delete(member);
      return {...doc,sharing:{...sharing,revision:sharing.revision+1,members:[...members].sort()}};
    }
    const batch=new Map();
    if(src.sharing)batch.set(from.key,JSON.stringify(membership(src,false)));
    batch.set(to.key,JSON.stringify(unlink?merged:membership(merged,true)));
    write(batch);
    from.notify?.();to.notify?.();
    return merged.drawings.length;
  }));
}
export function scopeControls(x){
  const {el,bar,field,select,btn,c,t,live,show}=x;
  const active=activeScope(c),choose=select([["local","This layout"],...Array.from("ABCDEF",id=>["group:"+id,"Group "+id]),["global","All layouts"]],active);
  const feedback=el("div"),wrap=el("div");
  choose.onchange=()=>feedback.replaceChildren();
  const preview=btn("Preview sharing",()=>{
    feedback.replaceChildren();
    try{
      const op=x.previewDrawingScope(t,choose.value),p=op.plan;
      feedback.append(el("p",p.src.drawings.length+" in this scope · "+p.dst.drawings.length+" at destination · "+p.changes.length+" additions · "+p.conflicts.length+" conflicts"));
      for(const d of p.conflicts.slice(0,8))feedback.append(el("p",d.label+" · "+d.reason+" · "+d.id.slice(0,8)));
      const how=select([["both","Keep both as separate drawings"],["target","Keep destination version"]],"both");
      if(p.conflicts.length)feedback.append(field("Conflicts",how));
      const apply=btn(p.unlink?"Unlink and copy":"Link drawings",async()=>{
        if(!live())return;
        apply.disabled=true;
        try{await op.apply(how.value);show()}
        catch(error){feedback.replaceChildren(el("p",error.message))}
      });
      feedback.append(bar(apply,btn("Cancel",()=>feedback.replaceChildren())));
    }catch(error){feedback.append(el("p",error.message))}
  });
  wrap.append(bar(field("Share this market’s drawings",choose),preview),feedback);
  return wrap;
}
