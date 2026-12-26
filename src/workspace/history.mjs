// Sparse, reversible editor commands. The chart supplies only fields owned by this edit.
export function editDiff(before,after){
  const prior={},next={};
  for(const name of new Set([...Object.keys(before),...Object.keys(after)])){
    if(JSON.stringify(before[name])===JSON.stringify(after[name]))continue;
    prior[name]=structuredClone(before[name]);
    next[name]=structuredClone(after[name]);
  }
  return Object.keys(prior).length?{prior,next}:null;
}
export function matchesState(current,expected){
  return Object.keys(expected).every(k=>JSON.stringify(current[k])===JSON.stringify(expected[k]));
}
export function editorHistory(limit=100){
  const undo=[],redo=[];
  const touches=(entry,ids)=>entry.global||entry.ids.some(id=>ids.includes(id));
  const push=(list,entry)=>{list.push(entry);if(list.length>limit)list.shift();};
  function remember(entry){
    if(!entry?.ids?.length)return;
    for(let i=redo.length-1;i>=0;i--)
      if(entry.global||touches(redo[i],entry.ids))redo.splice(i,1);
    push(undo,structuredClone(entry));
  }
  function move(ids,forward,apply){
    const source=forward?redo:undo,target=forward?undo:redo;
    const index=source.findLastIndex(entry=>touches(entry,ids));
    if(index<0)return false;
    const entry=source[index];
    // A later edit on a different member of this atomic edit must be undone first.
    if(source.slice(index+1).some(other=>entry.global||touches(other,entry.ids)))
      throw Error("Undo the later change on the linked chart first.");
    apply(entry,forward?"prior":"next",forward?"next":"prior");
    source.splice(index,1);
    push(target,entry);
    return true;
  }
  return {remember,move,clear(){undo.length=redo.length=0;}};
}

export function documentDiff(before,after){
  const index=doc=>Object.fromEntries((doc?.drawings??[]).map(row=>[row.id,row]));
  return editDiff(index(before),index(after));
}
export function editDocument(doc,change,from,to){
  const rows=doc?.drawings??[];
  const current=Object.fromEntries(rows.map(row=>[row.id,row]));
  if(!matchesState(current,change[from]))throw Error("A drawing changed in another view. The current drawing was preserved.");
  const updated=new Map(rows.map(row=>[row.id,row]));
  for(const [id,item] of Object.entries(change[to])){
    if(item)updated.set(id,structuredClone(item));
    else updated.delete(id);
  }
  return {version:1,drawings:[...updated.values()].sort((a,b)=>(a.zIndex??0)-(b.zIndex??0))};
}
