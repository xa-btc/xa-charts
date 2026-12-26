export function eventTime(e){
  return e.candleTime??(e.kind?.startsWith("candle close ")||["Future study","Next study","Next conditions"].includes(e.kind)?e.time-1:e.time);
}
export function distinctEvents(...pages){
  const events=new Map();
  for(const page of pages)for(const e of page){
    if(Number.isSafeInteger(e.id)&&e.id>0&&!events.has(e.id))events.set(e.id,e);
  }
  return [...events.values()].sort((a,b)=>b.id-a.id);
}
export function clusters(events,mode,unread,rank,seconds=30){
  const grouped=new Map();
  for(const e of distinctEvents(events)){
    const key=mode==="Market"?e.venue+"/"+e.pair:mode==="Kind"?e.kind:
      mode==="Rule"?e.ruleKey||e.kind:mode==="Burst"?Math.floor(e.time/(seconds*1000))*seconds*1000:e.id;
    if(!grouped.has(key))grouped.set(key,{key,items:[],unread:0,rank:-1,delivery:new Set()});
    const g=grouped.get(key);
    g.items.push(e);
    if(unread(e.id))g.unread++;
    g.rank=Math.max(g.rank,rank(e));
    if(!e.notifications?.length)g.delivery.add("Local");
    for(const n of e.notifications??[])g.delivery.add(n.channel+" · "+n.status);
  }
  return [...grouped.values()];
}
export function markerGroups(markers){
  const grouped=new Map();
  for(const m of markers){
    const prior=grouped.get(m.time);
    if(!prior)grouped.set(m.time,{...m,count:1});
    else prior.count++;
  }
  return [...grouped.values()].sort((a,b)=>a.time-b.time).map(({count,...m})=>count===1?m:{...m,text:count+" alerts"});
}
