// A checkpoint is visible only after its small commit record is durable.
// Isolate each main or detached workspace and leave interrupted staging slots unreferenced.
import { requireThat as check } from "./core.mjs";
function validCell(c) {
  return (
    c == null ||
    (typeof c.venue === "string" &&
      typeof c.pair === "string" &&
      Number.isFinite(+c.interval) &&
      +c.interval > 0 &&
      (!c.nextStudies || Array.isArray(c.nextStudies)) &&
      (!c.extraScripts || Array.isArray(c.extraScripts)))
  );
}
export function validateSnapshot(body, layouts) {
  check(
    body &&
      typeof body === "object" &&
      layouts.has(body.layout) &&
      Array.isArray(body.cells) &&
      body.cells.length <= 64 &&
      body.cells.every(validCell),
    "Invalid saved chart layout",
  );
  check(
    !body.drawings ||
      (Array.isArray(body.drawings) &&
        body.drawings.every(
          (d) =>
            typeof d?.venue === "string" &&
            typeof d.pair === "string" &&
            d.document?.version === 1 &&
            Array.isArray(d.document.drawings),
        )),
    "Invalid drawing collection",
  );
  return body;
}
export function recoveryStore(storage, workspaceKey, layouts) {
  const prefix = "xa.recovery.v2/" + workspaceKey + "/",
    pointer = prefix + "committed";
  function read(key, otherwise) {
    try {
      return JSON.parse(storage.getItem(key) ?? "null") ?? otherwise;
    } catch {
      return otherwise;
    }
  }
  function recent() {
    const head = read(pointer, []),
      warnings = [],
      entries = [];
    if (!Array.isArray(head)) warnings.push("Invalid checkpoint index");
    for (const item of Array.isArray(head) ? head.slice(0, 3) : []) {
      try {
        check(
          item &&
            Number.isSafeInteger(item.sequence) &&
            Number.isInteger(item.slot) &&
            item.slot >= 0 &&
            item.slot < 4,
          "Unknown checkpoint",
        );
        const row = read(prefix + item.slot, null);
        check(
          row?.version === 2 &&
            row.sequence === item.sequence &&
            row.time === item.time,
          "Unreadable checkpoint",
        );
        validateSnapshot(row.body, layouts);
        entries.push({ ...row, slot: item.slot });
      } catch (e) {
        warnings.push(
          "Skipped checkpoint " + (item?.sequence ?? "?") + " · " + e.message,
        );
      }
    }
    if (!entries.length && workspaceKey === "xiew.workspace") {
      const old = read("xa.next.recovery", []);
      if (Array.isArray(old))
        for (const row of old.slice(0, 3)) {
          try {
            validateSnapshot(row.body, layouts);
            entries.push({ ...row, legacy: true });
          } catch {}
        }
    }
    return { entries, warnings };
  }
  function checkpoint(body, time = Date.now()) {
    validateSnapshot(body, layouts);
    const { entries } = recent();
    if (
      !entries[0]?.legacy &&
      JSON.stringify(entries[0]?.body) === JSON.stringify(body)
    )
      return entries[0];
    const valid = entries.filter((e) => !e.legacy);
    const slot = [0, 1, 2, 3].find((i) => !valid.some((e) => e.slot === i));
    const sequence = Math.max(0, ...valid.map((e) => e.sequence)) + 1;
    const row = { version: 2, sequence, time, body };
    const payload = JSON.stringify(row);
    storage.setItem(prefix + slot, payload);
    check(
      storage.getItem(prefix + slot) === payload,
      "Checkpoint verification failed",
    );
    validateSnapshot(JSON.parse(payload).body, layouts);
    storage.setItem(
      pointer,
      JSON.stringify([
        { slot, sequence, time },
        ...valid
          .slice(0, 2)
          .map(({ slot, sequence, time }) => ({ slot, sequence, time })),
      ]),
    );
    return row;
  }
  return { recent, checkpoint };
}

export function dockSizes({ settings, save }, sidebar, desk, grip) {
  const preferred = () => settings.panelSizes?.[settings.layout] ?? {};
  const view = () => ({
    width: Math.max(220, Math.min(innerWidth * 0.52, innerWidth - 300)),
    height: Math.max(125, Math.min(innerHeight * 0.75, innerHeight - 240)),
  });
  const clamp = (key, n) =>
    Math.max(key === "width" ? 220 : 125, Math.min(view()[key], n));
  function apply(key, n, commit = false) {
    const px = clamp(key, n);
    if (key === "width") {
      if (innerWidth > 650) sidebar.style.width = px + "px";
      else sidebar.style.removeProperty("width");
    } else desk.style.height = px + "px";
    if (commit) {
      settings.panelSizes = {
        ...settings.panelSizes,
        [settings.layout]: { ...preferred(), [key]: Math.round(px) },
      };
      save();
    }
  }
  function restore() {
    const saved = preferred(),
      legacy = Number(localStorage.getItem("xa.next.height"));
    if (saved.width > 0) apply("width", saved.width);
    else sidebar.style.removeProperty("width");
    apply(
      "height",
      saved.height || legacy || Math.min(355, innerHeight * 0.43),
    );
  }
  const rail = document.createElement("div");
  rail.className = "xaSideGrip";
  sidebar.before(rail);
  function bind(handle, element, key, axis, dec, inc) {
    const start = () =>
      key === "height"
        ? element.getBoundingClientRect().bottom
        : element.getBoundingClientRect().right;
    handle.tabIndex = 0;
    handle.setAttribute("role", "separator");
    handle.setAttribute(
      "aria-label",
      key === "height" ? "Resize workspace panel" : "Resize sidebar",
    );
    handle.setAttribute(
      "aria-orientation",
      key === "height" ? "horizontal" : "vertical",
    );
    handle.onpointerdown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      const origin = start();
      handle.onpointermove = (event) => apply(key, origin - event[axis]);
      handle.onpointerup = (event) => {
        apply(key, origin - event[axis], true);
        handle.onpointermove = null;
      };
      handle.onpointercancel = () => {
        handle.onpointermove = null;
        restore();
      };
      handle.onlostpointercapture = () => {
        handle.onpointermove = null;
      };
    };
    handle.onkeydown = (e) => {
      if (![inc, dec].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      apply(
        key,
        element.getBoundingClientRect()[key] + (e.key === inc ? 16 : -16),
        true,
      );
    };
  }
  bind(rail, sidebar, "width", "clientX", "ArrowRight", "ArrowLeft");
  bind(grip, desk, "height", "clientY", "ArrowDown", "ArrowUp");
  const update = () => {
    rail.hidden = sidebar.hidden || innerWidth <= 650;
    restore();
  };
  new MutationObserver(update).observe(sidebar, {
    attributes: true,
    attributeFilter: ["hidden"],
  });
  addEventListener("resize", update);
  addEventListener("xa-layout-size", update);
  update();
  return (n) => apply("height", n, true);
}

// Only chart-facing settings travel in a workspace file. Device permissions,
// sound, credentials, one-click actions and alert routing stay on their owner.
const record = x => !!x && typeof x==="object" && !Array.isArray(x);
const text = (s,n=256) => typeof s==="string" && s.length<=n && !/[\x00-\x1f]/.test(s);
export function portableView(profile) {
  const out={};
  for(const key of ["focused","colorMarkets","hideBase"])
    if(typeof profile[key]==="boolean")out[key]=profile[key];
  if(["log","rules","markets","scanner","liquidations","news","objects","values"].includes(profile.panelTab))
    out.panelTab=profile.panelTab;
  for(const key of ["catalogVenue","watchlistId"])if(text(profile[key],128))out[key]=profile[key];
  if(record(profile.watchView)){
    const view=profile.watchView, prefs={};
    for(const key of ["table","last","change","amount","volume","ppt","extended","logo"])
      if(typeof view[key]==="boolean")prefs[key]=view[key];
    if(["No group","Custom sections","Currency","Symbol type","Sector","Exchange"].includes(view.group))prefs.group=view.group;
    if(["Name","Symbol"].includes(view.display))prefs.display=view.display;
    out.watchView=prefs;
  }
  const order=profile.catalogOrder;
  if(["symbol","last","amount","change","volume","ppt","extended"].includes(order?.sort)&&[1,-1].includes(order.direction))
    out.catalogOrder={sort:order.sort,direction:order.direction};
  if(record(profile.quoteFilters)){
    const entries=Object.entries(profile.quoteFilters);
    check(entries.length<=512&&entries.every(([k,v])=>text(k,128)&&!Object.hasOwn(Object.prototype,k)&&
      Array.isArray(v)&&v.length<=4096&&v.every(q=>text(q,40))),"Invalid quote filters");
    out.quoteFilters=Object.fromEntries(entries);
  }
  if(record(profile.watchLabels)){
    const entries=Object.entries(profile.watchLabels);
    check(entries.length<=20000,"Too many watchlist labels");
    out.watchLabels=Object.fromEntries(entries.map(([market,row])=>{
      check(text(market)&&market.includes("/")&&record(row),"Invalid market label");
      return [market,Object.fromEntries(["name","section","sector"].filter(k=>text(row[k],48)).map(k=>[k,row[k]]))];
    }));
  }
  return out;
}
export function portableComparisons(c){
  if(c.compare==null&&c.compareStyle==null)return {};
  const list=c.compare??[], styles=c.compareStyle??{};
  const market=k=>text(k,300)&&/^[^/]+\/[^/]+$/.test(k);
  check(Array.isArray(list)&&list.length<=512&&list.every(market)&&new Set(list).size===list.length&&
    record(styles)&&Object.keys(styles).length<=512,"Invalid market comparison");
  const compareStyle=Object.fromEntries(Object.entries(styles).map(([key,row])=>{
    check(market(key)&&record(row)&&
      (row.type==null||["Line","Candles","Hollow candles"].includes(row.type))&&
      (row.color==null||/^#[0-9a-f]{6}$/i.test(row.color))&&
      (row.intervals==null||Array.isArray(row.intervals)&&row.intervals.length<=1024&&row.intervals.every(t=>Number.isFinite(t)&&t>0)),
      "Invalid comparison settings");
    return [key,{color:row.color,type:row.type,hidden:!!row.hidden,intervals:row.intervals}];
  }));
  return {compare:[...list],compareStyle};
}
export async function archiveDigest(payload) {
  const raw=new TextEncoder().encode(JSON.stringify(payload));
  const bytes=await crypto.subtle.digest("SHA-256",raw);
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
}
export function validatedDrawings(rows,cells,linked=false){
  if(rows==null&&!linked)return [];
  const seen=new Set();
  check(Array.isArray(rows)&&rows.length<=64,"Invalid workspace drawing collection");
  return rows.map(d=>{
    const scope=linked?d?.scope:"local";
    const key=JSON.stringify([scope,d?.venue,d?.pair]);
    const doc=d?.document;
    check(!seen.has(key)&&cells.some(c=>c&&c.venue===d?.venue&&c.pair===d?.pair&&
      (!linked||(c.drawingScopes?.[c.venue+"/"+c.pair]??(c.nextShare?"global":"local"))===scope))&&
      (!linked||/^(group:[A-F]|global)$/.test(scope))&&
      doc?.version===1&&Array.isArray(doc.drawings)&&doc.drawings.length<=20000,
      "Invalid workspace drawing collection");
    seen.add(key);
    const ids=new Set();
    for(const shape of doc.drawings){
      check(record(shape)&&text(shape.id,512)&&shape.id&&!ids.has(shape.id)&&text(shape.type,128)&&shape.type&&
        Array.isArray(shape.anchors)&&shape.anchors.length>0&&shape.anchors.length<=4096&&
        shape.anchors.every(p=>Number.isFinite(p?.price)&&Number.isFinite(p?.time)),"Invalid workspace drawing");
      ids.add(shape.id);
    }
    return {venue:d.venue,pair:d.pair,...(linked&&{scope}),document:{version:1,drawings:doc.drawings}};
  });
}
export function validateSharedDestination(target,entry){
  if(!target)return;
  const same=JSON.stringify(target.drawings)===JSON.stringify(entry.document.drawings);
  check(same,"Existing shared drawings differ for "+entry.venue+" "+entry.pair+". Restore into a separate browser profile to keep both copies.");
}
