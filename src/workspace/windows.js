import { displayBounds, independentLayout, savedDisplay } from "./layout-copies.mjs";
import { recoveryStore, validateSnapshot } from "./recovery.mjs";
import { uiText, uiMessage } from "./workspace-controls.js";

const valid = (id) => typeof id === "string" && /^[a-f0-9-]{36}$/.test(id);
// A malformed shortcut must never select the main workspace.
export function detachedId(search) {
  const ids=new URLSearchParams(search).getAll("detached");
  if(!ids.length)return null;
  return ids.length===1&&valid(ids[0])?ids[0]:false;
}
const root = (id) => "xa.next.window." + id;
const get = (key, fallback = null) => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
};
// A second parent can miss the ready message, or lose its handles on reload.
// Acquire before reading workspace settings or starting any alert callbacks.
export async function claimWindow(id) {
  if (!valid(id)) return false;
  let release,channel;
  try {
    if(navigator.locks){
      const acquired=await new Promise((resolve,reject)=>{
        navigator.locks.request(root(id),{ifAvailable:true},lock=>{
          resolve(Boolean(lock));
          if(lock)return new Promise(done=>{release=done;});
        }).catch(reject);
      });
      if(!acquired)return false;
    }
  }catch{ /* A restricted editor can still ask reachable peers. */ }

  // Even an editor with a lock must check for owners opened without one.
  // Established owners take priority. Simultaneous candidates use one order.
  // Cached pages can outlive navigation. A restored editor claims again on reload.
  const retire=()=>{
    channel?.close();
    release?.();
    removeEventListener("pagehide",retire);
    removeEventListener("xa-editor-displaced",retire);
  };
  addEventListener("xa-editor-displaced",retire);
  addEventListener("pagehide",retire);
  try{
    const token=crypto.randomUUID();
    channel=new BroadcastChannel("xa.future.claim."+id);
    let active=false;
    const won=await new Promise(resolve=>{
      const timer=setTimeout(()=>{
        active=true;
        resolve(true);
      },180);
      channel.onmessage=({data})=>{
        if(!valid(data?.token)||data.token===token)return;
        if(data.kind==="claim"&&(active||token<data.token))
          channel.postMessage({kind:"occupied",token,target:data.token});
        else if(!active&&((data.kind==="occupied"&&data.target===token)||
                          (data.kind==="claim"&&data.token<token))){
          clearTimeout(timer);
          resolve(false);
        }
      };
      channel.postMessage({kind:"claim",token});
    });
    if(!won){
      retire();
      return false;
    }
  }catch{
    channel?.close();
    // Keep the lock or the parent popup handle when messaging is unavailable.
  }
  return true;
}

function viewport() {
  return {
    left: window.screenX,
    top: window.screenY,
    width: window.outerWidth,
    height: window.outerHeight,
    scale: window.devicePixelRatio,
    frameWidth: Math.max(0, window.outerWidth - window.innerWidth),
    frameHeight: Math.max(0, window.outerHeight - window.innerHeight),
  };
}
function displayAccess() {
  let details, permission;
  async function request() {
    try {
      details = await window.getScreenDetails();
    } catch {
      details = null;
    }
  }
  // Preload only previously authorized displays. Resume must open synchronously
  // within its own user gesture, including when permission was revoked.
  async function preload() {
    const status = await navigator.permissions.query({ name: "window-management" });
    permission = status;
    status.onchange = () => {
      if (status.state !== "granted") details = null;
    };
    if (status.state === "granted") return request();
  }
  preload().catch(() => {});
  return {
    request,
    screens() {
      try {
        if (permission && permission.state !== "granted") return [];
        return details?.screens ?? [];
      } catch {
        return [];
      }
    },
  };
}
// Keep synchronous ownership across panel rebuilds and delayed peer replies.
const opened = new Map();
// A WindowProxy survives navigation. Consult the current document at action time.
const editorCheck=Symbol.for("xa.future.detached.canControl");
const replacedMessage="That chart no longer owns this shortcut. Check its status before trying again.";
export function trackWindow(id, popup, detachedPopup=false) {
  const entry={popup,detachedPopup,initial:null};
  opened.set(id,entry);
  try {
    if(popup.location.href==="about:blank"){
      const doc=popup.document;
      entry.initial=typeof WeakRef==="function"?new WeakRef(doc):{deref:()=>doc};
    }
  } catch {
    // Some browser hosts restrict document access even during launch.
  }
}

// A handle survives navigation. Only the initial blank document and the
// detached workspace itself belong to this launch.
function ownsWorkspace(id, entry) {
  const {popup,initial}=entry;
  if(popup.closed)return false;
  try {
    if(popup.location.href==="about:blank")return popup.document===initial?.deref();
    entry.initial=null;
    const url=new URL(popup.location.href);
    return url.origin===location.origin&&url.pathname==="/"&&detachedId(url.search)===id;
  } catch(error) {
    if(error.name==="SecurityError")return false;
    throw error;
  }
}

function openTab(id, displays) {
  const meta = get(root(id) + ".placement", {});
  const bounds = displayBounds(screen, meta, displays);
  // Browsers interpret popup dimensions as the content area. Subtract the
  // recorded frame once, after fitting the whole window to the work area.
  for (const [axis, frame] of [["width", meta.frameWidth], ["height", meta.frameHeight]]) {
    if (Number.isInteger(frame) && frame > 0 && frame < bounds[axis] / 2)
      bounds[axis] -= frame;
  }
  let child;
  try {
    child = window.open(
      "about:blank",
      "_blank",
      meta.popup
        ? "popup," + new URLSearchParams(bounds).toString().replaceAll("&", ",")
        : "",
    );
    if (!child || child.closed) return false;
    child.opener = null;
    child.location.replace("/?detached=" + id);
    if(child.closed)return false;
    trackWindow(id, child, meta.popup===true);
    return true;
  } catch (error) {
    try {
      child?.close();
    } catch {
      // A restricted popup may also deny cleanup. Still offer local recovery.
    }
    if (!["SecurityError", "NotAllowedError"].includes(error.name)) throw error;
    return false;
  }
}
function movePopup(popup,area){
  const {outerWidth:width,outerHeight:height}=popup;
  const fit=displayBounds(area,{width,height});
  const left=fit.left+Math.floor(((area.availWidth||fit.width)-fit.width)/2);
  const top=fit.top+Math.floor(((area.availHeight||fit.height)-fit.height)/2);
  try{
    if(width>fit.width||height>fit.height)popup.resizeTo(fit.width,fit.height);
  }catch{ /* A host may still permit moving the title bar into reach. */ }
  try{
    popup.moveTo(left,top);
  }catch{
    throw Error("Browser blocked moving this chart. Use Recover here to open a copy.");
  }
  // Moving between equal-sized screens need not trigger resize. Let the
  // owning document sample actual geometry even when its heartbeat is idle.
  popup.dispatchEvent?.(new Event("xa-chart-moved"));
}

export function registerWindows(ctx) {
  const id = detachedId(location.search),
    child = valid(id),
    peers = new Map(),
    displays = typeof window.getScreenDetails === "function" ? displayAccess() : null;
  let held = new Set();
  async function queryOwners() {
    try {
      const snapshot = await navigator.locks?.query();
      held = new Set(snapshot?.held.map(lock => lock.name));
    } catch {
      held.clear();
    }
  }
  queryOwners();
  let channel;
  try {
    if (typeof BroadcastChannel === "function")
      channel = new BroadcastChannel("xa.future.windows.v1");
  } catch {
    // Storage-only recovery still works when cross-window messaging is denied.
  }
  const emit = (kind, detail = {}) =>
    channel?.postMessage({
      version: 1,
      id: child ? id : null,
      kind,
      ...detail,
    });
  // Address one specific editor incarnation. A delayed request must never
  // reposition a replacement document or a newly resumed shortcut.
  const owner=child&&channel?globalThis.crypto?.randomUUID?.():undefined;
  const instance=owner&&get(root(id)+".placement")?.popup===true?owner:undefined;
  const movable=k=>{
    const peer=peers.get(k);
    return valid(peer?.instance)&&Date.now()-peer.time<9000?peer.instance:null;
  };
  function requestAction(k,target,kind){
    const {availLeft,availTop,availWidth,availHeight}=window.screen;
    const area={availLeft:availLeft??0,availTop:availTop??0,availWidth,availHeight};
    const request=crypto.randomUUID();
    return new Promise((resolve,reject)=>{
      const done=error=>{
        clearTimeout(timer);
        channel.removeEventListener("message",reply);
        if(error)reject(error);else resolve();
      };
      const reply=({data})=>{
        if(data?.version!==1||data.kind!==kind+"-result"||data.id!==k||data.request!==request)return;
        if(data.replaced){
          if(peers.get(k)?.instance===target){
            peers.delete(k);
            held.delete(root(k));
          }
          done(Error(replacedMessage));
        }else if(data.accepted)done();
        else done(Error(kind==="focus"?"Browser blocked focus. Use the taskbar to select the chart.":"Browser blocked moving this chart. Use Recover here for a copy."));
      };
      const timer=setTimeout(()=>done(Error("No reply from this chart. Check its status or use Recover here.")),2000);
      channel.addEventListener("message",reply);
      try{emit(kind,{destination:k,target,request,area:kind==="move"?area:undefined,sent:Date.now()});}
      catch(error){done(error);}
    });
  }
  let retired=false;
  const canControl=()=>!retired&&ctx.ownsWorkspace();
  if(child){
    document[editorCheck]={owner,canControl,get retired(){return retired;}};
    addEventListener("xa-editor-displaced",()=>{retired=true;},{once:true});
  }
  const record = () => {
    if (!child||retired||!ctx.ownsWorkspace()) return;
    const key = root(id) + ".placement",
      old = get(key, {});
    // Resume in the last usable window, even when closed in fullscreen
    // or while Windows reports a minimized position on either axis.
    if (!old.popup || document.fullscreenElement) return;
    const values = viewport();
    const {left,top,width,height}=values;
    if (![left,top,width,height].every(Number.isFinite) || width<=0 || height<=0 ||
        left < -20000 || top < -20000) return;
    if (!Object.keys(values).some((k) => values[k] !== old[k])) return;
    try {
      localStorage.setItem(key, JSON.stringify({ ...old, ...values }));
    } catch (error) {
      // Placement is optional. A denied write must not suppress peer messages.
      if (!["QuotaExceededError", "SecurityError"].includes(error.name)) throw error;
    }
  };
  const signal = () => {
    if(retired||!ctx.ownsWorkspace())return;
    record();
    emit("ready", {owner,instance,canFocus:!!instance,
      market:
        ctx.cell(ctx.selected()).venue + "/" + ctx.cell(ctx.selected()).pair,
    });
  };
  if (channel)
    channel.onmessage = ({ data }) => {
      if (data?.version !== 1) return;
      if (data.kind === "query" && child) signal();
      if((data.kind==="move"||data.kind==="focus")&&instance&&data.destination===id&&data.target===instance&&valid(data.request)){
        const {area,sent,request}=data;
        const age=Date.now()-sent;
        if(!Number.isFinite(sent)||age<0||age>=2000||location.pathname!=="/"||
          detachedId(location.search)!==id)return;
        if(data.kind==="move"&&(!area||
          ![area.availLeft,area.availTop,area.availWidth,area.availHeight].every(Number.isFinite)||
          area.availWidth<=0||area.availHeight<=0))return;
        if(!canControl()){
          emit(data.kind+"-result",{request,accepted:false,replaced:true});
          return;
        }
        let accepted=false;
        try{
          if(data.kind==="focus")window.focus();
          else movePopup(window,area);
          accepted=true;
        }catch{ /* Report denial to the requester. */ }
        emit(data.kind+"-result",{request,accepted});
      }
      if (!retired && valid(data.id) && data.id !== id) {
        if (data.kind === "ready") {
          // Layouts may be closed when this popup registers and then retires.
          // Identify the tracked document directly, never from a peer claim.
          const entry=opened.get(data.id);
          if(entry && ownsWorkspace(data.id,entry)){
            const editor=entry.popup.document[editorCheck];
            if(editor?.owner)entry.owner=editor.owner;
          }
          peers.set(data.id, { time: Date.now(), market: data.market, owner:data.owner, instance:data.instance, canFocus:data.canFocus===true });
        }
        if (data.kind === "closed") {
          // A delayed pagehide from an older document no longer owns this shortcut.
          const peer=peers.get(data.id);
          if(peer&&peer.owner!==data.owner)return;
          peers.delete(data.id);
          held.delete(root(data.id));
        }
      }
    };
  if (child) {
    signal();
    addEventListener("resize", record);
    let settled;
    addEventListener("xa-chart-moved", () => {
      record();
      clearTimeout(settled);
      settled=setTimeout(record,250);
    });
    document.addEventListener("visibilitychange", record);
    setInterval(() => {
      if (!document.hidden) signal();
    }, 3000);
    addEventListener("pagehide", () => {
      if(retired)return;
      record();
      retired=true;
      emit("closed",{owner});
    });
  }
  ctx.windowPanel = (x) => {
    const { box, bar, el, read, store, btn } = x;
    const tabs = read("tabs", {}),
      ids = Object.keys(tabs).filter((k) => valid(k) && k !== id);
    if (!ids.length) return;
    emit("query");
    const statuses = new Map(), focusButtons = new Map(), moveButtons = new Map();
    queryOwners().then(refresh);
    x.every(3000, queryOwners);
    function livePeer(k) {
      const peer = peers.get(k), entry = opened.get(k);
      if (entry) {
        if (ownsWorkspace(k,entry)) {
          const editor=entry.popup.document[editorCheck];
          if(editor?.owner)entry.owner=editor.owner;
          if(!editor?.retired)return peer ?? {market:tabs[k]};
        }
        opened.delete(k);
        // The old popup may close before the panel observes its retirement.
        if(entry.owner && peer?.owner && peer.owner!==entry.owner &&
           (held.has(root(k)) || Date.now()-peer.time<9000))return peer;
        held.delete(root(k));
        peers.delete(k);
        return null;
      }
      if (held.has(root(k))) return peer ?? { market: tabs[k] };
      return peer && Date.now() - peer.time < 9000 ? peer : null;
    }
    function savedWindow(k) {
      const key = root(k),
        copy = get(key),
        name = localStorage.getItem(key + ".name") || localStorage.getItem(key + ".name.backup");
      if (name && Array.isArray(copy?.cells) && copy.cells.some(Boolean)) {
        try {
          validateSnapshot(copy,x.chartLayouts);
          return { copy, name };
        } catch { /* Fall back to this shortcut’s committed snapshots only. */ }
      }
      const checkpoint=recoveryStore(localStorage,key,x.chartLayouts).recent().entries
        .find(row=>row.body.cells.some(Boolean));
      if(!checkpoint)throw Error("Window copy unavailable. Your current layout was preserved.");
      return {copy:checkpoint.body,checkpoint};
    }
    function resume(k) {
      const saved = savedWindow(k);
      if (livePeer(k))
        throw Error("This window is already open. Use Recover here for an independent copy.");
      if(saved.checkpoint)return recover(k,"",saved);
      if (!openTab(k, displays?.screens())) {
        x.notice("Popup blocked. Use Recover here to open the saved chart in this window.");
        recover(k, uiText("The browser blocked the pop-up.")+" ", saved);
      }
    }
    function recover(k, reason = "", { copy, name, checkpoint } = savedWindow(k)) {
      const docs = new Map();
      // Detached charts share global Pine defaults. Never reinstall the
      // stale defaults captured when the independent window was created.
      delete copy.inputs;
      const archived=copy.chartVisuals;
      delete copy.chartVisuals;
      try{
        const prefs=checkpoint?null:get(root(k)+".appearance");
        const rows=checkpoint?archived:prefs?.tiles&&x.visualArchive(copy.cells,prefs);
        if(rows)copy.chartVisuals=x.checkedVisualArchive(rows,copy.cells);
      }catch{ /* Keep recovery available if an old appearance is invalid. */ }
      if(checkpoint){
        // The current profile may be missing or belong to a different layout.
        // Preserve the drawings and tile inputs stored alongside these cells.
        reason+=uiMessage("The saved layout is unavailable. Using recovery copy #{{number}}.",{number:checkpoint.sequence})+" ";
      }else for (const [i, c] of copy.cells.entries()) {
        if (!c) continue;
        const document = x.readDrawings(name, c.venue, c.pair);
        if (document)
          docs.set(c.venue + "/" + c.pair, {
            venue: c.venue,
            pair: c.pair,
            document,
          });
        // Rebuild overrides from the detached profile, including resets.
        delete c.indicatorInputs;
        delete c.nextPlotStyles;
        for (const script of x.chartScripts(c)) {
          const input = x.inputKey(script, i, name);
          const values = get(input),
            style = get("xiew.plotStyle/" + input);
          if (values) (c.indicatorInputs ??= {})[script] = values;
          if (style) (c.nextPlotStyles ??= {})[script] = style;
        }
      }
      if(!checkpoint)copy.drawings = [...docs.values()];
      if (
        !confirm(
          reason + uiMessage("Restore {{name}} in this window? A recovery copy of the current layout will be saved first.",{name:tabs[k]}),
        )
      )
        return;
      const previous=x.snapshotWorkspace();
      if(copy.chartVisuals)previous.chartVisuals=x.visualArchive(previous.cells);
      x.recovery.checkpoint(previous);
      x.openRecoveredWorkspace(Date.now(), independentLayout(copy));
    }
    function refresh() {
      const screens=displays?.screens()??[];
      for (const [k, node] of statuses) {
        const peer = livePeer(k),
          where = get(root(k) + ".placement");
        const parts = [peer ? "Open · " + peer.market : "Saved"];
        if (where?.popup) {
          if (Number.isInteger(where.tile) && where.tile >= 0 && where.tile < 64)
            parts.push("Source chart " + (where.tile + 1));
          if ([where.width, where.height].every((n) => Number.isFinite(n) && n > 0))
            parts.push(where.width + " × " + where.height);
          if (Number.isFinite(where.scale) && where.scale > 0)
            parts.push(Math.round(100 * where.scale) + "%");
          if (screens.length && [where.left,where.top,where.width,where.height].every(Number.isFinite)
              && where.width>0 && where.height>0 && !savedDisplay(where,screens))
            parts.push("Saved position off screen. Resume will use this display.");
        }
        node.textContent = parts.join(" · ");
        focusButtons.get(k).hidden=!opened.has(k)&&!(peer?.canFocus&&movable(k));
        moveButtons.get(k).hidden=opened.has(k)?!opened.get(k).detachedPopup:!movable(k);
      }
    }
    box.append(el("h4", "Independent windows"));
    if (displays)
      box.append(btn("Allow multi-display restore", async () => {
        await displays.request();
        refresh();
        x.notice(displays.screens().length
          ? "Resume window will use the saved display when available."
          : "Display access unavailable. Resume window will use this display.");
      }));
    for (const k of ids) {
      const status = el("small");
      function currentWindow(){
        const entry=opened.get(k);
        if(!entry||!ownsWorkspace(k,entry)){
          refresh();
          throw Error("That chart is no longer attached to this shortcut. Check its status before resuming.");
        }
        const editor=entry.popup.document[editorCheck];
        if(!editor)throw Error("Wait for the detached chart to finish opening.");
        if(!editor.canControl()){
          refresh();
          throw Error(replacedMessage);
        }
        return entry;
      }
      const focus=btn("Focus window",()=>{
        const target=!opened.has(k)&&peers.get(k)?.canFocus&&movable(k);
        if(target)return requestAction(k,target,"focus").then(()=>x.notice(
          "Focus requested. If the browser keeps this window in front, select the chart on the taskbar."));
        currentWindow().popup.focus();
      });
      const move=btn("Move here",()=>{
        const target=!opened.has(k)&&movable(k);
        if(target)return requestAction(k,target,"move").then(()=>x.notice(
          "The chart requested a move. If the browser ignores it, use Recover here for a copy."));
        const {popup,detachedPopup}=currentWindow();
        if(!detachedPopup||popup.location.href==="about:blank")
          throw Error("Wait for the detached chart to open.");
        movePopup(popup,window.screen);
        x.notice("Requested a move to this display. If the browser ignores it, use Recover here for a copy.");
      });
      move.title="Center the existing chart on this display and shrink it only if necessary";
      moveButtons.set(k,move);
      focus.title="Ask the browser to bring this chart forward";
      focusButtons.set(k,focus);
      statuses.set(k, status);
      box.append(
        bar(
          el("b", tabs[k]),
          status,
          focus,move,
          btn("Resume window", () => resume(k)),
          btn("Recover here", () => recover(k)),
          btn("Forget shortcut", () => {
            const current = read("tabs", {});
            delete current[k];
            store("tabs", current);
            x.show();
          }),
        ),
      );
    }
    refresh();
    x.every(1000, refresh);
    // Hidden tabs suspend their periodic announcements but still answer queries.
    if (channel) x.every(3000, () => emit("query"));
  };
}
