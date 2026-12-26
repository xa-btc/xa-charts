const changes = new EventTarget();
const writer = crypto.randomUUID();
let order = 0;
const empty = () => ({version:1, drawings:[]});

function drawingEdits(before, after) {
  const previous = new Map(before.drawings.map(row => [row.id,row]));
  const edits = new Map();
  for (const row of after.drawings) {
    const original = previous.get(row.id);
    if (JSON.stringify(original) !== JSON.stringify(row)) edits.set(row.id,{original,row});
    previous.delete(row.id);
  }
  for (const [id,original] of previous) edits.set(id,{original,row:null});
  return edits;
}
function conflicts(original,edited,current){
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(same(original,current)||same(original,edited)||same(current,edited))return false;
  if([original,edited,current].every(v=>v&&typeof v==="object"&&!Array.isArray(v)))
    return [...new Set([...Object.keys(original),...Object.keys(edited)])].some(k=>conflicts(original[k],edited[k],current[k]));
  return true;
}
function mergeFields(original, edited, current) {
  if (JSON.stringify(original) === JSON.stringify(edited)) return current;
  if (![original,edited,current].every(value => value && typeof value === "object" && !Array.isArray(value)))
    return edited;
  const merged = {...current};
  for (const field of new Set([...Object.keys(original),...Object.keys(edited)])) {
    const value = mergeFields(original[field],edited[field],current[field]);
    if (value === undefined) delete merged[field]; else merged[field] = value;
  }
  return merged;
}
function applyEdits(document, edits) {
  const rows = new Map(document?.drawings.map(row => [row.id,row]));
  for (const [id,{original,row}] of edits) {
    if (row === null) rows.delete(id);
    else if (!original) rows.set(id,row);
    // A delayed style/geometry edit cannot recreate a drawing removed in another tab.
    else if (rows.has(id)) rows.set(id,mergeFields(original,row,rows.get(id)));
  }
  const result={version:1,drawings:[...rows.values()].sort((a,b) => a.zIndex - b.zIndex)};
  if(document?.sharing){
    const deleted=new Set(document.sharing.deleted);
    for(const [id,{row}] of edits){
      if(row===null)deleted.add(id);
      else if(rows.has(id))deleted.delete(id);
    }
    result.sharing={...document.sharing,revision:document.sharing.revision+1,deleted:[...deleted]};
  }
  return result;
}
export function drawingStore(venue, pair, name = localStorage.getItem("xiew.activeName"),scope="local",canWrite=()=>true) {
  const legacy = "xiew.drawings/" + venue + "/" + pair;
  const key = scope!=="local" ? "xa.linkedDrawings/"+JSON.stringify([scope,venue,pair]) : name ? "xiew.profileDrawings/" + JSON.stringify([name, venue, pair]) : legacy;
  const journal = "xiew.drawingEdits/" + JSON.stringify(key) + "/";
  function stored() {
    const current = localStorage.getItem(key);
    if (current !== null) return JSON.parse(current);
    if(scope==="global")return JSON.parse(localStorage.getItem("xiew.profileDrawings/"+JSON.stringify(["Next shared",venue,pair]))||"null");
    if(scope!=="local"||!name)return null;
    const profile = JSON.parse(localStorage.getItem("xiew.profiles") || "{}")[name];
    if (profile?.drawings) return profile.drawings.find(d => d.venue === venue && d.pair === pair)?.document ?? null;
    // Old profiles shared the unnamed market's drawings until first edited.
    return profile?.cells?.some(c => c?.venue === venue && c.pair === pair) ? JSON.parse(localStorage.getItem(legacy) || "null") : null;
  }
  function notify() { changes.dispatchEvent(new CustomEvent("change",{detail:key})); }
  function outstanding() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const item = localStorage.key(i);
      if (item?.startsWith(journal)) keys.push(item);
    }
    return keys.sort();
  }
  function read(keys = outstanding()) {
    let document = stored();
    for (const item of keys) {
      const edits = localStorage.getItem(item);
      if (edits !== null) document = applyEdits(document,JSON.parse(edits));
    }
    return document;
  }
  const pendingKey="xiew.pendingDrawingAlerts/"+JSON.stringify(key);
  function pending(){
    return JSON.parse(localStorage.getItem(pendingKey)??"null");
  }
  // Journal entries are durable before the lock request. Preserve changed
  // anchor IDs before compacting, even when the originating tab has closed.
  function changedAnchors(keys){
    const ids=new Set();
    for(const item of keys){
      for(const [id,{original,row}] of JSON.parse(localStorage.getItem(item)??"[]")){
        if(JSON.stringify(original?.anchors)!==JSON.stringify(row?.anchors))ids.add(id);
      }
    }
    return ids;
  }
  async function compact(){
    let acquired=false;
    try{
      if(!navigator.locks)return false;
      await navigator.locks.request(key,()=>{
        acquired=true;
        if(!canWrite())return;
        const keys=outstanding();
        if(!keys.length)return;
        const ids=changedAnchors(keys);
        const document=read(keys);
        if(ids.size){
          for(const id of pending()?.ids??[])ids.add(id);
          localStorage.setItem(pendingKey,JSON.stringify({version:crypto.randomUUID(),ids:[...ids]}));
        }
        localStorage.setItem(key,JSON.stringify(document));
        for(const saved of keys)localStorage.removeItem(saved);
      });
    }catch(error){
      if(acquired||!["SecurityError","NotAllowedError"].includes(error.name))throw error;
      return false;
    }
  }
  async function syncAlerts(send){
    if(!canWrite()||!localStorage.getItem(pendingKey))return;
    await navigator.locks.request("next-alerts/"+key,async()=>{
      const batch=pending();
      if(!batch||!canWrite())return;
      const saved=new Map((read()?.drawings??[]).map(d=>[d.id,d.anchors]));
      const changes=batch.ids.map(id=>({id,anchors:saved.get(id)??null}))
        .filter(row=>!row.anchors||row.anchors.length<=2);
      for(let i=0;i<changes.length;i+=10000){
        if(!canWrite())return;
        await send(key,changes.slice(i,i+10000));
      }
      // A concurrent edit replaces the version. Only acknowledge this batch.
      await navigator.locks.request(key,()=>{
        if(canWrite()&&pending()?.version===batch.version)localStorage.removeItem(pendingKey);
      });
    });
  }
  return {
    key,canWrite,syncAlerts,
    pendingAlerts(){
      const ids=changedAnchors(outstanding());
      for(const id of pending()?.ids??[])ids.add(id);
      return ids;
    },
    async resumeAlerts(send){
      if(!canWrite())return;
      if(outstanding().length&&await compact()===false)return false;
      if(localStorage.getItem(pendingKey)&&!navigator.locks)return false;
      await syncAlerts(send);
    },
    read,notify,
    update(before, after) {
      if(!canWrite())return Promise.reject(Error("This window no longer owns the detached chart."));
      const edits = drawingEdits(before,after);
      if (!edits.size) return Promise.resolve();
      const live=new Map((read()?.drawings??[]).map(row=>[row.id,row]));
      for(const [id,{original,row}] of edits){
        const now=live.get(id);
        if(now&&conflicts(original,row,now))throw Error("Drawing changed in another view. Reopen it before editing.");
      }
      // Synchronous, unique records survive closing a tab before its Web Lock is granted.
      const time = Math.floor((performance.timeOrigin + performance.now()) * 1000);
      const item = journal + time + "/" + writer + "/" + String(++order).padStart(12,"0");
      localStorage.setItem(item,JSON.stringify([...edits]));
      notify();
      return compact();
    },
    subscribe(listener) {
      const local = event => { if (event.detail === key) listener(); };
      const other = event => {
        if (event.storageArea === localStorage && (event.key === key || event.key === null || event.key.startsWith(journal) ||
            (name && (event.key === "xiew.profiles" || event.key === legacy)))) listener();
      };
      changes.addEventListener("change",local);
      window.addEventListener("storage",other);
      return () => { changes.removeEventListener("change",local); window.removeEventListener("storage",other); };
    },
  };
}

export function bindDrawings(chart, store, onError) {
  // Vela uses chart-local IDs (dw-1, dw-2...). Give creations a shared ID
  // without replacing the drawing that the user is editing or its undo history.
  const ids = new Map();
  let before = empty(), lastStored;
  function capture() {
    const document = chart.drawings.toJSON();
    for (const row of document.drawings) {
      if (!ids.has(row.id)) ids.set(row.id,crypto.randomUUID());
      row.id = ids.get(row.id);
    }
    return document;
  }
  function restore() {
    const document = store.read() ?? empty();
    const signature = JSON.stringify(document);
    if (lastStored === signature) return;
    const uninitialized = lastStored === undefined;
    lastStored = signature;
    if (!uninitialized && !drawingEdits(before,document).size) return;
    chart.drawings.fromJSON(document);
    ids.clear();
    for (const row of document.drawings) ids.set(row.id,row.id);
    before = capture();
  }
  function save() {
    const previous = before;
    before = capture();
    store.update(previous,before).catch(onError);
  }
  restore();
  const unsubscribe = store.subscribe(restore);
  const events = ["drawing:created","drawing:edited","drawing:removed","drawing:history"];
  const off = events.map(event => chart.on(event,save));
  return () => { unsubscribe(); off.forEach(remove => remove()); };
}

// Render in the candle pane so zooming and scale changes reproject both anchors.
export function trendLines(chart, series) {
  let lines = [], first, cursor, redraw;
  const style = {lineColor:"#36baff",lineWidth:2,lineStyle:"solid"};
  function anchor(event) {
    if (!event.point || event.paneIndex !== 0 || !Number.isFinite(event.time)) return;
    const price = series.coordinateToPrice(event.point.y);
    if (Number.isFinite(price)) return {time:event.time * 1000,price};
  }
  function paint(ctx, [a,b], pen = style) {
    const scale = chart.timeScale();
    const x = scale.timeToCoordinate(a.time / 1000);
    const y = series.priceToCoordinate(a.price);
    const endX = scale.timeToCoordinate(b.time / 1000);
    const endY = series.priceToCoordinate(b.price);
    if (![x,y,endX,endY].every(Number.isFinite)) return;
    ctx.strokeStyle = pen.lineColor;
    ctx.lineWidth = pen.lineWidth;
    ctx.setLineDash(pen.lineStyle === "dashed" ? [6,4] : pen.lineStyle === "dotted" ? [2,3] : []);
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(endX,endY);
    ctx.stroke();
  }
  const view = {
    renderer: () => ({
      draw(target) {
        target.useMediaCoordinateSpace(({context}) => {
          for (const line of lines) paint(context,line.anchors,line.style);
          if (first && cursor) paint(context,[first,cursor]);
        });
      }
    })
  };
  series.attachPrimitive({
    attached({requestUpdate}) { redraw = requestUpdate; },
    paneViews: () => lines.length || first ? [view] : []
  });
  return {
    load(doc) {
      lines = doc?.drawings.filter(row => row.type === "trendline" && row.visible !== false && row.anchors?.length === 2) ?? [];
      redraw();
    },
    preview(event) {
      if (!first) return;
      cursor = anchor(event);
      redraw();
    },
    cancel() {
      first = cursor = undefined;
      redraw();
    },
    click(event) {
      const point = anchor(event);
      if (!point) return;
      if (!first) {
        first = point;
        return;
      }
      return {id:crypto.randomUUID(),type:"trendline",paneId:"price",anchors:[first,point],
        style,visible:true,locked:false,zIndex:lines.length + 1,createdAt:Date.now()};
    }
  };
}
