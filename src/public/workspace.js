import {claimWindow,detachedId,trackWindow} from "/workspace/windows.js";
import {independentLayout,displayBounds,syncTargets} from "/workspace/layout-copies.mjs";
import { recoveryStore,validateSnapshot,portableView,archiveDigest,validatedDrawings,validateSharedDestination } from "/workspace/recovery.mjs";
import {calendarMarkers,TRADING_SESSIONS as SESSIONS,sessionEditor,sessionOptions,attachTradingSessions} from "/workspace/events.js";
import {ppt as nextTickPercent} from "/workspace/xa.mjs";
import {eventTime,distinctEvents,markerGroups} from "/workspace/inbox.mjs";
import {clipsReady,clipOptions} from "./alert-clips.js";
import {scopeKey,activeScope,scopePreview,commitScope,validScopes} from "/workspace/drawing-scope.mjs";
import {inherited,lockedItem,objectModel} from "/workspace/object-tree.mjs";
import {renderLegends,scheduleLegends} from "/workspace/legends.mjs";
import {editorHistory,editDiff,matchesState,documentDiff,editDocument} from "/workspace/history.mjs";
import {dataWindow,cursorTime} from "/workspace/data-window.mjs";
import {prepareNetwork,clearProvider} from "/workspace/network-panel.js";
import {contractChoices,isContract} from "/workspace/contract-studies.mjs";
import {forgetContracts,contractDue,prepareContracts} from "/workspace/contract-panel.js";
import {applyDeltaFeed,clearDelta,deltaSubscriptions,prepareDelta} from "/workspace/delta-panel.js";
import {isBooker,bookerLabel} from "/workspace/booker.mjs";
import {isNetwork,networkAsset} from "/workspace/network-metrics.mjs";
import {dailyLabel,fundChoices} from "/workspace/financials.mjs";
import {pineOrder,pineLinks,pineLink} from "/pine-data.js";
import {cciLabel,planStudies,layoutStudies,planStudySelection,planIndicatorLayers,planPineSync,checkSourceRemoval,checkLockedInputs,applyPlans,nativeDefaults} from "/workspace/study-plans.mjs";
import {kinds as nativeKinds,sourceBinding,historicalStudies} from "/workspace/studies.js";
import {sessionView,sessionAggregate,tradingCalendar,canonicalRows,repairPage,expectsBuckets,intervalBase} from "/workspace/session-bars.mjs";
import {presetBases,periodBars,intervalLabel} from "/workspace/chart.mjs";
import {earlierPage,applyView,readView,rememberView,savedView} from "/chart-history.js";
import {dataSourcePanel} from "/data-sources.js";
import {chartTiming} from "/chart-timing.js";
import {uiText,uiMessage,localizedLabel} from "/workspace/workspace-controls.js";
import {mount,seriesFor,importedChart,remapChart} from "/workspace/desk.js";
import {chartTables,isChartTable,xaControls} from "/xa-indicators.js";
import {attachStyleLayer,synthetic} from "./chart-styles.js";
import {paperPanel} from "./paper.js";
import {toneOptions,durationOptions,patterns,severity,bands,tierNames,tierPreset} from "./tones.js";
import {play,alertLevel,setSidebarVisible} from "./chart-tools.js";
import {tradePreview} from "/market-price.js";
import {VRVP,profileOptions,attachProfile,profileEditor,VAP,averageOptions,attachAverage} from "/volume-profile.js";
import {defaultCandleRange,fadePlotColor,capture,visualArchive,checkedVisualArchive,restoreVisualArchive,appearanceKey,bindAudioOwner,bindAlertMute,toast,setTreeStatus,clearMeasurement,bindMeasurement,bindChartZoom,renderPlots,chartTools,applyAppearance,observeAlerts,appearance} from "/chart-tools.js";
import { calculateLayers, createPlotQueue } from "/pine-calculation.js";
import {appendLibraryChoices,favoriteScripts,libraryPage,sourceFilter,librarySources,sourceLabel} from "/library-filter.js";
import { pineInputControl, inputKey, storedInputs, isDivergence } from "/pine-input.js";
import { candleIndexAt, chartAlertLevel, chartRuleLevels, supportsWatchlist, ruleIdsAtChartY, priceAtTick, chartTick, marketPriceFormat, mergeCandlePage, recoverCandleGap, withoutExpiredForming } from "/market-price.js";
import { orderedRows, writeLayout, withListLock } from "/workspace/list-files.mjs";
import { watchlistEditor, watchlistLabel } from "/watchlists.js";
import { displayPremium, formatQuoteAmount } from "/premium.js";
import {drawingLayer} from "/drawing-shapes.js";
import {drawingTools} from "/drawing-tools.js";
import { drawingStore } from "/workspace-drawings.js";
import { chartLayouts, chartLinkGroup, trackSizes, workspaceFileVersion } from "/chart-layouts.js";
import { candleChartKey, chartCandleStream, candlePages, olderQuote, watchQuotes } from "/chart-stream.js";
import { desktopAlerts, sharedAlertStream } from "/desktop-alerts.js";
import { bitgetContractVenue, bybitContractVenue } from "/pine-data.js";
import {
  CrosshairMode,createChart,
  createSeriesMarkers,
  CandlestickSeries, BarSeries, AreaSeries, BaselineSeries,
  LineSeries,
  LineStyle,
  HistogramSeries,
  ColorType,
  PriceScaleMode,
} from "/charts.js";
const $ = (id) => document.getElementById(id);
const el = (tag, text = "", cls = "") => {
  const n = document.createElement(tag);
  n.textContent = text;
  n.className = cls;
  return n;
};
const opt = (select, value, label = value) =>
  select.add(new Option(label, value));
async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw Object.assign(Error(data.error || res.statusText), {status:res.status});
  return data;
}
const detached=detachedId(location.search);
if(detached===false){
  document.body.replaceChildren(el("p","Invalid detached chart link. Open Layouts in the original window and choose Resume window."));
  await new Promise(()=>{});
}
if(detached && !await claimWindow(detached)){
  const message=el("p","This chart is already open. Use Recover here in Layouts for an independent copy.");
  document.body.replaceChildren(message);
  window.close();
  // A directly navigated tab may refuse close. Never initialize another editor.
  await new Promise(()=>{});
}
const activeNameKey=detached?"xa.next.window."+detached+".name":"xiew.activeName";
const workspaceKey=detached?"xa.next.window."+detached:"xiew.workspace";
const recovery=recoveryStore(localStorage,workspaceKey,chartLayouts);
let settings,restoreCheckpoint=null,recoveryWarning="";
try {
  const raw=localStorage.getItem(workspaceKey);
  settings = JSON.parse(raw) || {};
  if(detached&&!settings.cells?.some(Boolean)){
    // A fresh independent tab has no prior state. A missing shortcut copy
    // must not be replaced with the default grid during initialization.
    const known=raw!==null||localStorage.getItem(activeNameKey)!==null||
      localStorage.getItem(activeNameKey+".backup")!==null||
      localStorage.getItem(workspaceKey+".placement")!==null||
      Object.hasOwn(JSON.parse(localStorage.getItem("xa.next.tabs")||"{}")??{},detached)||
      recovery.recent().entries.length>0;
    if(known)throw Error("Missing detached chart");
  }
  if(typeof settings!=="object"||Array.isArray(settings)||settings.cells!=null&&!Array.isArray(settings.cells))throw Error("Unreadable workspace");
  if(settings.cells?.length)validateSnapshot({...settings,layout:settings.layout??"2×2"},chartLayouts);
} catch {
  const {entries,warnings}=recovery.recent();
  restoreCheckpoint=(detached?entries.find(row=>row.body.cells.some(Boolean)):entries[0])??null;
  if(detached&&!restoreCheckpoint){
    document.body.replaceChildren(el("p","No usable detached checkpoint. The saved copy was left unchanged. Close this tab and open Layouts in the original window."));
    await new Promise(()=>{});
  }
  settings = {};
  recoveryWarning=["Saved workspace is damaged",...warnings,restoreCheckpoint?"Restoring the last valid checkpoint":"No valid checkpoint found"].join(" · ");
}
// A suspended owner may miss the broadcast claim. Check the current
// incarnation synchronously before saving, including from pagehide.
const ownerKey=workspaceKey+".editor",editorId=detached?crypto.randomUUID():null;
let displaced=false;
function ownsWorkspace(){
  if(!detached)return true;
  if(displaced)return false;
  try{if(localStorage.getItem(ownerKey)===editorId)return true;}
  catch{ /* Never write if the owner cannot be verified. */ }
  displaced=true;
  window.dispatchEvent(new Event("xa-editor-displaced"));
  const message=el("dialog","This shortcut opened in another window or storage became unavailable. Saving stopped. Close this tab and use the current chart.");
  message.oncancel=event=>event.preventDefault();
  document.body.append(message);
  message.showModal();
  return false;
}
if(detached){
  try{localStorage.setItem(ownerKey,editorId);}
  catch{
    document.body.replaceChildren(el("p","Could not reserve storage for this detached chart. Free browser storage and reload."));
    await new Promise(()=>{});
  }
  addEventListener("storage",event=>{
    if(event.key===ownerKey||event.key===null)ownsWorkspace();
  });
  bindAudioOwner(ownsWorkspace);
  addEventListener("focus",ownsWorkspace);
  addEventListener("pageshow",event=>{if(!event.persisted)ownsWorkspace();});
}
if(detached&&!restoreCheckpoint){
  // Keep tile inputs and local drawings in the same profile after a lost name.
  const current=localStorage.getItem(activeNameKey);
  const backup=localStorage.getItem(activeNameKey+".backup");
  if(!current){
    try{
      writeWorkspaceChanges(new Map([[activeNameKey,backup||"Window "+detached]]));
    }catch{
      document.body.replaceChildren(el("p","Could not restore the detached profile name. Free browser storage and reload."));
      await new Promise(()=>{});
    }
  }else if(backup!==current){
    try{localStorage.setItem(activeNameKey+".backup",current);}
    catch{ /* Existing profiles remain usable when the optional backup cannot be written. */ }
  }
}
settings.cells ||= [];
settings.sync ||= {};
if (!chartLayouts.has(settings.layout)) settings.layout = "2×2";
let recoveryTimer, switchingWorkspace=false,lastRecoveryWarning="";
function warnRecovery(message){
  if(lastRecoveryWarning!==message){
    lastRecoveryWarning=message;
    console.warn(message);
    queueMicrotask(()=>toast(message));
  }
}
function checkpointWorkspace(){
  clearTimeout(recoveryTimer);recoveryTimer=null;
  if(switchingWorkspace||!settings.cells.length||restoreCheckpoint||!ownsWorkspace())return;
  try{
    const body=snapshotWorkspace();
    if(detached){
      try{body.chartVisuals=checkedVisualArchive(visualArchive(body.cells),body.cells);}
      catch{ /* Preserve chart data even if appearance settings are unreadable. */ }
    }
    recovery.checkpoint(body);
    lastRecoveryWarning="";
  }catch{warnRecovery("Checkpoint could not be saved. Open Layouts for recovery or export a workspace copy.")}
}
function queueRecovery(){
  if(!recoveryTimer)recoveryTimer=setTimeout(checkpointWorkspace,2000);
}
const save = () =>{
  if(switchingWorkspace||restoreCheckpoint||!ownsWorkspace())return false;
  try{localStorage.setItem(workspaceKey, JSON.stringify(settings))}
  catch{warnRecovery("Workspace storage is full. Keep this tab open and export the current workspace. Earlier checkpoints are in Layouts.");return false}
  queueRecovery();
};
window.addEventListener("pagehide",()=>{if(recoveryTimer)checkpointWorkspace()});
let state = {
    venues: [],
    intervals: [1, 3, 5, 15, 30, 60, 240, 1440],
    catalogs: {},
    health: {},
    rules: [],
  },
  tiles = [],
  selected = savedTileIndex(settings),
  tab = [...document.querySelectorAll("[data-tab]")].find(b=>b.dataset.tab===settings.panelTab)?.dataset.tab
    ?? (settings.scanner?.open === true ? "scanner" : "log"),
  latest = { events: [], nextBefore: null },
  news = [],
  syncLock = false;
const defaults = [
  "BTC-USD",
  "ETH-USD",
  "SOL-USD",
  "XRP-USD",
  "ADA-USD",
  "DOGE-USD",
  "LTC-USD",
  "AVAX-USD",
  "LINK-USD",
  "BCH-USD",
  "DOT-USD",
  "UNI-USD",
];
function chartScripts(market) {
  return [...new Set([market.script, ...(market.extraScripts || [])].filter(Boolean))];
}
function cell(i) {
  if (settings.cells[i]) return settings.cells[i];
  const venue = state.catalogs.Coinbase
    ? "Coinbase"
    : Object.keys(state.catalogs)[0] || "Coinbase";
  const available = (state.catalogs[venue] || []).map((x) => x.pair);
  const preferred = [
    ...defaults,
    ...[
      "SUI",
      "AAVE",
      "NEAR",
      "ATOM",
      "SHIB",
      "PEPE",
      "ARB",
      "OP",
      "FIL",
      "ETC",
      "XLM",
      "ICP",
      "RENDER",
      "HBAR",
      "AERO",
      "INJ",
      "BONK",
      "FET",
      "STX",
      "IMX",
      "APT",
    ].map((s) => s + "-USD"),
  ];
  const markets = available.length
    ? [
        ...new Set([
          ...preferred.filter((p) => available.includes(p)),
          ...available.filter((p) => p.endsWith("-USD")).sort(),
          ...available,
        ]),
      ]
    : preferred;
  return (settings.cells[i] = {
    venue,
    pair: markets[i % markets.length],
    interval: 5,
  });
}
const priceScaleModes = new Map([
  ["price",PriceScaleMode.Normal], ["log",PriceScaleMode.Logarithmic],
  ["percent",PriceScaleMode.Percentage], ["indexed",PriceScaleMode.IndexedTo100],
]);
$("priceScale").onchange = () => {
  const tile = tiles[selected], mode = $("priceScale").value;
  if (!tile || !priceScaleModes.has(mode)) return;
  for (const t of tiles) {
    if (t !== tile && !(settings.sync["Price scale"] && sameChartGroup(tile.i,t.i))) continue;
    cell(t.i).priceScale = t.priceScale = mode;
    t.series.priceScale().applyOptions({mode:priceScaleModes.get(mode),autoScale:true});
  }
  save();
};
function savedTileIndex(profile) {
  return Number.isInteger(profile.selectedTile) && profile.selectedTile >= 0 && profile.selectedTile < 64
    ? profile.selectedTile : 0;
}
const timeframes = $("timeframes"), chartGroup = $("chart-link-group");
for (const group of "123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ") opt(chartGroup,group);
const intervalMenu=$("intervalMenu"),intervalSearch=$("intervalSearch");
const favoriteKey="xiew.intervalFavorites";
let pinnedIntervals;
try { pinnedIntervals=JSON.parse(localStorage.getItem(favoriteKey)); } catch {}
const favoritesByTime=new Set(Array.isArray(pinnedIntervals)?pinnedIntervals:[1,5,15,30,60,240,1440]);
const nativeMinutes=[1,3,5,15,30,60,240,1440];
const customTimes=new Set();
try{
  for(const n of JSON.parse(localStorage.getItem("xa.future.customIntervals")||"[]"))
    if(Number.isSafeInteger(n)&&n>1&&n<=240&&!nativeMinutes.includes(n))customTimes.add(n);
}catch{}
for(const c of settings.cells)if(c && intervalBase(c.venue,c.interval) && !nativeMinutes.includes(c.interval))customTimes.add(c.interval);
const timeChoices=()=>[...new Set([...state.intervals,...presetBases.keys(),...customTimes])].sort((a,b)=>a-b);
let intervalRequest=0;
async function chooseInterval(n){
  const request=++intervalRequest, tile=tiles[selected];
  if(!tile)return;
  if(!nativeMinutes.includes(n)&&!presetBases.has(n)){
    const targets=tiles.filter(t=>t===tile||settings.sync.Interval&&sameChartGroup(tile.i,t.i,"Interval"));
    const saved=targets.map(t=>[t,t.revision]);
    try{
      const urls=new Set();
      for(const t of targets){
        const c=cell(t.i),base=intervalBase(c.venue,n);
        if(!base)throw Error("No supported base interval for "+c.venue+" · choose a native interval");
        const interval=policyFor(c)?base:n;
        urls.add("/api/candles?"+new URLSearchParams({venue:c.venue,pair:c.pair,interval}));
      }
      for(const url of urls){
        const response=await api(url,{signal:AbortSignal.timeout(20000)});
        if(!(response.bars??response).length)throw Error("No history available · choose a native interval");
        if(request!==intervalRequest)return;
      }
      if(tile!==tiles[selected]||saved.some(([t,rev])=>!t.alive||t.revision!==rev))return;
      customTimes.add(n);
      localStorage.setItem("xa.future.customIntervals",JSON.stringify([...customTimes]));
    }catch(error){if(request===intervalRequest)toast(error.message);return;}
  }
  intervalMenu.open=false;
  applyInterval(tile.i,n);
}
function intervalButton(n,current) {
  const button=el("button",intervalLabel(n));
  button.value=n;
  button.setAttribute("aria-pressed",String(n===current));
  button.onclick=()=>chooseInterval(n);
  if(!presetBases.has(n)&&!intervalBase(cell(selected).venue,n)){
    button.disabled=true;
    button.title="Unsupported source granularity · choose a native interval";
  }
  return button;
}
function showIntervals() {
  const current=cell(selected).interval, groups=$("intervalGroups");
  const rawQuery=intervalSearch.value.trim().replaceAll(" ","");
  const q=rawQuery.toLowerCase();
  groups.replaceChildren();
  const match=rawQuery.match(/^(\d{1,3})m?$/);
  if(match && !timeChoices().includes(+match[1])){
    const n=+match[1],base=intervalBase(cell(selected).venue,n);
    const entry=el("span"),button=intervalButton(n,current);
    button.textContent=base?intervalLabel(n)+" ← "+intervalLabel(base):"Unsupported interval · choose native minutes";
    entry.append(button);
    groups.append(entry);
  }
  for(const [title,filter] of [["Minutes",n=>n<60],["Hours",n=>n>=60 && n<1440],["Days · Weeks",n=>n>=1440&&n<43200],["Months",n=>n>=43200]]) {
    const list=el("div");
    for(const n of timeChoices().filter(filter)){
      const label=intervalLabel(n);
      if(q){
        const exact=timeChoices().find(value=>intervalLabel(value)===rawQuery||String(value)===rawQuery);
        if(exact!==undefined ? n!==exact : !(label.toLowerCase().includes(q)||title.split(" · ").some(key=>uiText(key).toLowerCase().startsWith(q)||key.toLowerCase().startsWith(q))))continue;
      }
      const pair=el("span"), star=el("button",favoritesByTime.has(n)?"★":"☆");
      star.dataset.favorite=label;star.setAttribute("aria-label","Favorite "+label);
      star.setAttribute("aria-pressed",String(favoritesByTime.has(n)));
      star.onclick=()=>{
        if(!favoritesByTime.delete(n)) favoritesByTime.add(n);
        localStorage.setItem(favoriteKey,JSON.stringify([...favoritesByTime]));
        updateIntervals();
        groups.querySelector('[data-favorite="'+label+'"]')?.focus();
      };
      pair.append(intervalButton(n,current),star);
      list.append(pair);
    }
    if(list.childElementCount) groups.append(el("h4",title),list);
  }
  if(!groups.childElementCount) groups.append(el("p","No supported intervals match."));
}
function updateIntervals(){
  const current=cell(selected).interval;
  timeframes.replaceChildren(...timeChoices().filter(n=>favoritesByTime.has(n)||n===current)
    .map(n=>intervalButton(n,current)));
  const active=timeframes.querySelector('[aria-pressed=true]');
  if(active) timeframes.scrollLeft=active.offsetLeft-(timeframes.clientWidth-active.offsetWidth)/2;
  if(intervalMenu.open) showIntervals();
}
intervalMenu.ontoggle=()=>{
  if(intervalMenu.open){
    const panel=$("intervalPanel");
    panel.style.left=Math.max(4,Math.min(intervalMenu.getBoundingClientRect().left,innerWidth-panel.offsetWidth-6))+"px";
    intervalSearch.value="";showIntervals();intervalSearch.focus();
  }
};
intervalSearch.oninput=showIntervals;
intervalSearch.onkeydown=e=>{
  if(e.key==="Enter") $("intervalGroups").querySelector("span button")?.click();
};
document.addEventListener("pointerdown",e=>{
  if(!intervalMenu.contains(e.target)) intervalMenu.open=false;
});
intervalMenu.onkeydown=e=>{
  if(e.key==="Escape"){intervalMenu.open=false;intervalMenu.firstElementChild.focus();e.preventDefault();}
};
function describeChart(tile) {
  const {venue,pair,linkGroup,interval}=cell(tile.i);
  tile.node.setAttribute("aria-label",venue+" "+pair+" · "+intervalLabel(interval)+(linkGroup?" · Group "+linkGroup:""));
  if (tile.i===selected) updateIntervals();
}
chartGroup.onchange = () => {
  const tile = tiles[selected];
  if (!tile) return;
  clearLinkedCrosshairs();
  const group = chartLinkGroup(chartGroup.value || undefined);
  if (group) cell(selected).linkGroup = group;
  else delete cell(selected).linkGroup;
  describeChart(tile);
  save();
};
function selectTile(i) {
  if (i !== selected) {drawings.switchTile();treeSelection=null;activeAlert=null;}
  if (i !== selected) clearLinkedCrosshairs();
  selected = i;
  if(tiles[i])flushGridPaint(tiles[i]);
  if (settings.selectedTile !== i) {
    settings.selectedTile = i;
    save();
  }
  $("toggleStatus").setAttribute("aria-pressed",String(appearance(i).status));
  $("chartType").value = tiles[i]?.appearance?.type || "Candles";
  $("priceScale").disabled = !tiles[i];
  $("priceScale").value = tiles[i]?.priceScale ?? "price";
  chartGroup.disabled = !tiles[i];
  chartGroup.value = cell(i).linkGroup || "";
  $("chart-group-label").textContent = "Chart " + (i + 1) + " group";
  for (const t of tiles) {
    const active = t.i === i;
    t.node.classList.toggle("active",active);
    if(t.dense)syncGridLegend(t,active&&$("grid").classList.contains("focused"));
  }
  updateIntervals();
  highlightMarket();
  readings.schedule();
  refreshObjectTree();
}
const focusChart = $("focusChart");
// Browser fullscreen needs a user gesture after navigation.
const fullscreenKey="xa.restoreFullscreen";
document.addEventListener("fullscreenchange",()=>{
  if(document.fullscreenElement)sessionStorage.setItem(fullscreenKey,"1");
  else sessionStorage.removeItem(fullscreenKey);
  $("resumeFullscreen")?.remove();
});
if(sessionStorage.getItem(fullscreenKey)&&!document.fullscreenElement){
  const prompt=el("div","","resumeFullscreen"),resume=el("button","Restore fullscreen"),dismiss=el("button","×");
  prompt.id="resumeFullscreen";
  dismiss.setAttribute("aria-label","Stay windowed");
  dismiss.onclick=()=>{sessionStorage.removeItem(fullscreenKey);prompt.remove();};
  resume.onclick=()=>document.documentElement.requestFullscreen().catch(()=>toast("Fullscreen unavailable"));
  prompt.append(resume,dismiss);document.body.append(prompt);
}
function focusSelectedChart(on) {
  const focused = on && tiles.length > 1;
  $("grid").classList.toggle("focused",focused);
  for(const t of tiles)if(t.dense)syncGridLegend(t,focused&&t.i===selected);
  if(settings.focused!==focused){settings.focused=focused;save();}
  focusChart.title = focusChart.textContent = focused ? "Restore grid" : "Maximize chart";
  focusChart.setAttribute("aria-pressed",String(focused));
}
function syncGridLegend(t,expanded){
  if(t.compactLegend===!expanded)return;
  t.compactLegend=!expanded;
  if(t.bars.length)updateIndicatorStatus(t);
}
focusChart.onclick = () => focusSelectedChart(!$("grid").classList.contains("focused"));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !event.defaultPrevented && $("grid").classList.contains("focused") &&
      !$("modal").open && !$("layoutPicker").open && !$("sync").open) {
    focusSelectedChart(false);
    focusChart.focus();
  }
});
function modal(title) {
  $("title").textContent = title;
  $("content").replaceChildren();
  if (!$("modal").open) $("modal").showModal();
  return $("content");
}
$("close").onclick = () => $("modal").close();
const studio = el("a", "Pine studio");
let drawingWorkspace = localStorage.getItem(activeNameKey) || "";
studio.href = "/studio";
studio.target = "_blank";
studio.rel = "noopener";
studio.onclick = () => {
  const market = cell(selected);
  const { venue, pair, interval } = market;
  const params = new URLSearchParams({ venue, pair, interval, tile:selected, workspace:drawingWorkspace });
  if (market.priceScale) params.set("priceScale",market.priceScale);
  for (const id of chartScripts(market)) params.append("script", id);
  studio.href = "/studio?" + params;
};
$("indicators").after(studio);
const historyButton = el("button", "Earlier bars");
historyButton.title = "Load the preceding candles on the selected chart";
historyButton.id="earlierBars";
studio.id="pineStudio";
$("feeds").before(studio,historyButton,$("snapshot"),$("create"));
function finishViewRestore(t) {
  if(t.restoreFrame!=null)cancelAnimationFrame(t.restoreFrame);
  t.restoreFrame=null;
}
function restoreSavedView(t,view) {
  finishViewRestore(t);
  if(!applyView(t,view))return false;
  // The scale can resize after the first label or font is measured. Only
  // restore on a width change during startup, never over a user gesture.
  const axis=t.chart.timeScale(), revision=t.revision;
  let width=axis.width(), frames=5;
  function settle(){
    t.restoreFrame=null;
    if(!t.alive || t.revision!==revision || t.key!==view.key)return;
    const next=axis.width();
    if(next>0 && width!==next){
      width=next;
      applyView(t,view);
    }
    if(--frames)t.restoreFrame=requestAnimationFrame(settle);
  }
  t.restoreFrame=requestAnimationFrame(settle);
  return true;
}
function stopHistory(t) {
  finishViewRestore(t);
  t.historyOwner?.abort();
  t.historyOwner=null;
  t.historyBusy=false;
  cancelAnimationFrame(t.rangeFrame);
  t.rangeFrame=null;
  clearTimeout(t.rangeTimer);
}
function saveRange(t,flush=true){
  const c=cell(t.i);
  if(!t.alive || !t.rangeReady || !c.rememberRange || !t.bars.length || !t.host.clientWidth)return;
  rememberView(c,readView(t,t.viewLayout));
  if(flush)save();
  return true;
}
async function loadChartHistory(t,preserve=false,restore=null) {
  if(!t?.bars.length || t.historyBusy || !t.key)return;
  const {key,revision}=t, c=cell(t.i);
  const owner=t.historyOwner=new AbortController();
  const current=()=>t.alive && t.historyOwner===owner && t.key===key && t.revision===revision;
  t.historyBusy=true;
  let changed=false,oldest,previous;
  try {
    for(let pageIndex=0;pageIndex<(restore?16:1);pageIndex++){
      const before=(t.sourceBars??t.bars)[0].time;
      if(restore && before<=restore.from)break;
      const cursor=Math.min(before,t.earlierBefore??before);
      const url="/api/candles?"+new URLSearchParams({
        venue:c.venue,pair:c.pair,interval:sourceInterval(c),before:cursor,earlier:1,
      });
      const page=await earlierPage(url,owner.signal,api);
      if(!current()||!page)return;
      const older=(page.bars??page).filter(bar=>bar.time<before);
      if(!older.length){
        t.earlierBefore=page.nextBefore>0 && page.nextBefore<cursor?page.nextBefore:null;
        t.historyEnd=!t.earlierBefore;
        if(restore && t.earlierBefore)continue;
        t.status.textContent=t.historyEnd?"Earliest available candle":"No trades in this range · Select Earlier bars to continue";
        break;
      }
      // Capture as late as possible. A pan in the opposite direction while fetching must win.
      const anchor=preserve && !restore?readView(t,t.viewLayout):null;
      setChartData(t,mergeCandlePage(t.sourceBars??t.bars,canonicalRows(older).bars));
      t.earlierBefore=null;
      t.historyEnd=false;
      t.historyFrom=oldest=t.bars[0].time;
      previous=before;
      changed=true;
      if(!restore){
        paintBars(t);
        if(anchor)applyView(t,anchor,true);
      }
    }
    if(!current())return;
    if(restore && changed)paintBars(t);
    if(changed && !restore){
      if(!preserve)t.chart.timeScale().setVisibleRange({from:oldest,to:previous});
      if(c.script||c.nextStudies?.length)await plotQueue.schedule(t,new Map());
    }
  } catch(err) {
    if(current()){
      if(restore && changed)paintBars(t);
      t.status.textContent=err.message;
    }
  } finally {
    if(current()){
      t.historyBusy=false;
      t.historyOwner=null;
    }
  }
}
historyButton.onclick=event=>loadChartHistory(tiles[selected],!!event?.preserveRange);
const workspaces = el(
  "button",
  drawingWorkspace || "Workspaces",
  "workspaceButton",
);
if(drawingWorkspace)workspaces.dataset.userText="";
document.querySelector("header .workspace").replaceWith(workspaces);
// Move controls instead of cloning them so shortcuts, state and listeners survive resizing.
const bar=$("chartBar"), more=$("moreTools"), overflow=$("toolOverflow");
const movable=[historyButton,studio,$("feeds"),$("uiLanguage"),$("resetChart"),$("focusChart"),
  $("compareMarkets"),$("toggleStatus"),$("priceScale").parentElement,$("snapshot"),workspaces,$("clock"),$("quickTheme"),
  $("chartSettings"),$("sync"),$("chartType"),$("create"),$("indicators")];
const slots=movable.map(item=>{
  const slot=document.createComment("tool");
  item.before(slot);
  return slot;
});
function fitToolbar(){
  more.open=false;
  movable.forEach((item,i)=>slots[i].after(item));
  more.hidden=true;
  timeframes.style.flex="0 0 "+Math.min(260,Math.max(50,bar.clientWidth*.14))+"px";
  for(const item of movable){
    if(bar.scrollWidth<=bar.clientWidth && !(item.id==="quickTheme" && overflow.contains($("clock")))) break;
    more.hidden=false;
    if(item.tagName==="DETAILS") item.open=false;
    overflow.prepend(item);
  }
  timeframes.style.flex="";
  if(tiles[selected]) updateIntervals();
}
let barWidth;
new ResizeObserver(()=>{
  if(bar.clientWidth!==barWidth){barWidth=bar.clientWidth;fitToolbar();}
}).observe(bar);
document.fonts.ready.then(fitToolbar);
document.addEventListener("pointerdown",e=>{if(!more.contains(e.target)) more.open=false;});
document.addEventListener("keydown",e=>{if(e.key==="Escape" && more.open){more.open=false;more.firstElementChild.focus();}});
overflow.addEventListener("click",e=>{
  if(e.target.closest("button,a") && !e.target.closest("#syncOptions,#layoutPicker")) more.open=false;
});
for(const [id,selector] of [["intervalMenu","#intervalPanel"],["layoutPicker",".layoutMenu"],["sync","#syncOptions"],["snapshot","#snapshot > div"]]){
  const menu=$(id),popup=menu.querySelector(selector);
  menu.addEventListener("toggle",()=>{
    if(!menu.open) return;
    const rect=menu.firstElementChild.getBoundingClientRect();
    const scale=popup.currentCSSZoom||1;
    const width=innerWidth/scale,height=innerHeight/scale;
    popup.style.maxWidth=scale===1?"":Math.max(1,width-10)+"px";
    popup.style.maxHeight=scale===1?"":Math.max(1,height-46)+"px";
    popup.style.left=Math.max(4,Math.min(rect.left/scale,width-popup.offsetWidth-6))+"px";
    popup.style.top=Math.max(4,Math.min(rect.bottom/scale+4,height-popup.offsetHeight-4))+"px";
  });
}
const drawings=drawingTools({
  rewindMarket,recordDrawing,timeChoices,intervalLabel,
  current:()=>tiles[selected],tiles:()=>tiles,
  focus:i=>{if(selected!==i)selectTile(i);},
  indicators:t=>activeIndicators(cell(t.i)).filter(id=>!lockedItem(cell(t.i),"i/"+id)).length+(cell(t.i).nextStudies??[]).filter(s=>!lockedItem(cell(t.i),"n/"+s.id)).length,
  clearIndicators:t=>{
    const finish=beginEdit([t]),c=cell(t.i);
    [c.script,...c.extraScripts]=chartScripts(c).filter(id=>lockedItem(c,"i/"+id));
    for(const id of [VRVP,VAP,SESSIONS])if(!lockedItem(c,"i/"+id))removeRangeIndicator(c,id);
    const keep=new Set();
    for(const s of [...(c.nextStudies??[])].reverse())if(lockedItem(c,"n/"+s.id)||keep.has(s.id)){keep.add(s.id);keep.add(s.source)}
    c.nextStudies=c.nextStudies?.filter(s=>keep.has(s.id));
    reset(t);save();finish();
  }
});
function snapshotWorkspace() {
  const inputs = Object.fromEntries(settings.cells.filter(Boolean).flatMap(chartScripts)
    .map(id => [id, storedInputs(id)]));
  const drawings = [], visited = new Set();
  for (const {venue,pair} of settings.cells.filter(Boolean)) {
    const key = JSON.stringify([venue,pair]);
    if (visited.has(key)) continue;
    visited.add(key);
    const document = drawingStore(venue,pair,drawingWorkspace).read();
    if (document?.drawings.length) drawings.push({venue,pair,document});
  }
  const profile = structuredClone(settings);
  profile.cells.forEach((c,i) => {
    if (!c) return;
    chartLinkGroup(c.linkGroup);
    c.nextPlotStyles=Object.fromEntries(chartScripts(c).filter(id=>localStorage.getItem(styleKey(id,i))!==null).map(id=>[id,plotStyle(id,i)]));
    const overrides = chartScripts(c).filter(id => localStorage.getItem(inputKey(id,i)) !== null);
    if (overrides.length) c.indicatorInputs = Object.fromEntries(overrides.map(id => [id,storedInputs(id,i)]));
    else delete c.indicatorInputs;
  });
  return { ...profile, inputs, drawings };
}
function sharedDocuments(cells){
  const unique=new Map();
  for(const cell of cells.filter(Boolean)){
    const {venue,pair}=cell,scope=activeScope(cell);
    if(scope==="local")continue;
    const store=drawingStore(venue,pair,drawingWorkspace,scope);
    if(unique.has(store.key))continue;
    const drawings=store.read()?.drawings??[];
    unique.set(store.key,{venue,pair,scope,document:{version:1,drawings}});
  }
  return [...unique.values()];
}
async function readWorkspaceFile(text) {
  const file = JSON.parse(text);
  if (!["XA Charts workspace", "Trading Xiew workspace"].includes(file?.format) || ![1,2,3,4,5].includes(file.version))
    throw Error("Choose an XA Charts workspace file.");
  if(file.version===5){
    const {digest,...payload}=file;
    if(typeof digest!=="string"||digest!==await archiveDigest(payload))throw Error("Workspace backup is damaged. Choose an intact copy.");
  }
  const profile = file.workspace;
  if (![...$("layout").options].some(option => option.value === profile?.layout) ||
      !Array.isArray(profile.cells) || profile.cells.length > 64)
    throw Error("Unsupported chart layout.");
  const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const validInputs = values => object(values) && Object.entries(values).every(([key,value]) =>
    !["__proto__", "prototype", "constructor"].includes(key) && ["string","number","boolean"].includes(typeof value));
  const cells = profile.cells.map(c => {
    if (c === null) return null;
    const validText = value => typeof value === "string" && value.trim().length > 0;
    if (!object(c) || !validText(c.venue) || !validText(c.pair) || (!presetBases.has(c.interval)&&!intervalBase(c.venue,c.interval)) ||
        (c.priceScale != null && !priceScaleModes.has(c.priceScale)) ||
        (c.script != null && !validText(c.script)) ||
        (c.extraScripts != null && (!Array.isArray(c.extraScripts) || !c.extraScripts.every(validText))))
      throw Error("Invalid chart in workspace file.");
    const scripts = chartScripts(c);
    if (c.indicatorInputs !== undefined && (!object(c.indicatorInputs) ||
        Object.entries(c.indicatorInputs).some(([id,values]) => !scripts.includes(id) || !validInputs(values))))
      throw Error("Invalid chart indicator inputs.");
    const linkGroup = chartLinkGroup(c.linkGroup);
    if(c.visibleAverage!=null&&!object(c.visibleAverage))throw Error("Invalid visible average settings.");
    return {...importedChart(c,scripts),venue:c.venue,pair:c.pair,interval:c.interval,...(c.vrvp && {vrvp:profileOptions(c.vrvp)}),...(linkGroup && {linkGroup}),
      ...(c.visibleAverage && {visibleAverage:averageOptions(c.visibleAverage)}),
      ...(c.tradingSessions!=null&&{tradingSessions:sessionOptions(c.tradingSessions)}),
      ...(c.priceScale && {priceScale:c.priceScale}),script:scripts[0],extraScripts:scripts.slice(1),indicatorInputs:c.indicatorInputs};
  });
  const sync = {};
  for (const key of ["Symbol", "Interval", "Crosshair", "Time", "Date range", "Candle type", "Price scale", "Status line", "Chart settings", "Indicator settings"])
    sync[key] = profile.sync?.[key] === true;
  const inputs = Object.create(null);
  for (const id of new Set(cells.filter(Boolean).flatMap(chartScripts))) {
    const values = Object.hasOwn(profile.inputs || {}, id) ? profile.inputs[id] : {};
    if (!validInputs(values))
      throw Error("Invalid inputs for " + id);
    inputs[id] = values;
  }
  let localInputs = inputs, installSources;
  const view=portableView(profile);
  if(file.version===5&&!Array.isArray(profile.drawings))throw Error("Missing local drawing collection");
  const localDrawings=validatedDrawings(profile.drawings,cells);
  const shared=[];
  if(file.version===5){
    view.chartVisuals=checkedVisualArchive(profile.chartVisuals,cells);
    const docs=validatedDrawings(profile.sharedDrawings,cells,true);
    const stores=new Set();
    for(const entry of docs){
      const store=drawingStore(entry.venue,entry.pair,"",entry.scope);
      validateSharedDestination(store.read(),entry);
      shared.push({store,entry});
      stores.add(store.key);
    }
    for(const c of cells.filter(Boolean)){
      const scope=activeScope(c);
      if(scope!=="local"&&!stores.has(drawingStore(c.venue,c.pair,"",scope).key))throw Error("Missing shared drawing scope");
    }
    if(shared.length&&!confirm(uiMessage("Shared drawing collections in this backup: {{count}}. Restore missing collections and reconnect matching ones across layouts? Existing drawings will be kept.",{count:shared.length})))throw Error(uiText("Import canceled"));
  }
  if (file.version >= 2) {
    if ((file.version === 3 || file.version >= 4 && file.mappings !== undefined) && !object(file.mappings))
      throw Error("Missing Pine market mappings.");
    const ids = Object.keys(inputs);
    const body=JSON.stringify({ids,scripts:file.scripts,mappings:file.version >= 3 ? file.mappings : undefined});
    const headers={"Content-Type":"application/json"};
    const {mapping,revision}=await api("/api/workspace-scripts/plan",{method:"POST",headers,body});
    if(!mapping||!revision)throw Error("Unable to verify the workspace sources.");
    if(ids.length || file.version>=3 && Object.keys(file.mappings||{}).length){
      installSources=async()=>{
        const commit=()=>api("/api/workspace-scripts/import",{method:"POST",body,
          headers:{...headers,"X-Workspace-Revision":revision},signal:AbortSignal.timeout(30000)});
        try{await commit();}
        catch(error){
          if(error.status)throw error;
          // A lost reply may follow a successful commit. Identical copies and mappings are idempotent.
          try{await commit();}
          catch(retry){throw Error("Could not confirm the saved sources. Retry this backup. "+retry.message);}
        }
        if(file.mappings)void poll().catch(()=>{});
      };
    }
    localInputs = Object.create(null);
    for (const id of ids) {
      const local = mapping[id];
      if (Object.hasOwn(localInputs, local) && JSON.stringify(localInputs[local]) !== JSON.stringify(inputs[id]))
        throw Error("Conflicting inputs for " + local);
      localInputs[local] = inputs[id];
    }
    for (const c of cells.filter(Boolean)) {
      if (c.indicatorInputs) {
        const remapped = Object.create(null);
        for (const [id,values] of Object.entries(c.indicatorInputs)) {
          const local = mapping[id];
          if (Object.hasOwn(remapped,local) && JSON.stringify(remapped[local]) !== JSON.stringify(values))
            throw Error("Conflicting chart inputs for " + local);
          remapped[local] = values;
        }
        c.indicatorInputs = remapped;
      }
      remapChart(c,mapping);
      if (c.script) c.script = mapping[c.script];
      c.extraScripts = c.extraScripts.map(id => mapping[id]);
    }
  }
  return { label: String(file.name || "Imported workspace").slice(0, 60), shared, installSources,
    profile: { ...view,layout: profile.layout, selectedTile:savedTileIndex(profile), cells, sync, inputs: localInputs, drawings: localDrawings, compactLog:profile.compactLog !== false, scanner:scannerPreferences(profile.scanner) } };
}
function newWorkspaceWindow(label,profile,one=false){
  const id=crypto.randomUUID(),name="Window "+id,root="xa.next.window."+id;
  const copy=independentLayout(profile);
  const prefs=JSON.parse(localStorage.getItem(appearanceKey)||'{"tiles":{},"common":{}}');
  if(one){
    copy.cells=[copy.cells[selected]];copy.selectedTile=0;copy.layout="1×1";
    const c=copy.cells[0];copy.drawings=copy.drawings?.filter(d=>d.venue===c.venue&&d.pair===c.pair);
    prefs.tiles={0:prefs.tiles[selected]??{}};
  }
  const changes=new Map([[root,JSON.stringify(copy)],[root+".name",name]]);
  changes.set(root+".appearance",JSON.stringify(prefs));
  changes.set(root+".placement",JSON.stringify({...displayBounds(screen),version:1,popup:one,scale:devicePixelRatio,tile:one?selected:null,origin:workspaceKey}));
  restoreTileInputs(changes,copy,name);
  for(const {venue,pair,document} of copy.drawings??[])changes.set(drawingStore(venue,pair,name).key,JSON.stringify(document));
  const bounds=displayBounds(screen);
  const features=one?"popup,"+new URLSearchParams(bounds).toString().replaceAll("&",","):"";
  const tabs="xa.next.tabs";
  let child,undo,opening=true;
  try{
    child=window.open("about:blank","_blank",features);
    if(!child||child.closed)throw Error("Window blocked");
    child.opener=null;
    opening=false;
    // Publish the shortcut last, after the window and all its inputs exist.
    const profiles=JSON.parse(localStorage.getItem(tabs)||"{}");
    changes.set(tabs,JSON.stringify({...profiles,[id]:label}));
    undo=writeWorkspaceChanges(changes);
    opening=true;
    child.location.replace("/?detached="+id);
    if(child.closed)throw Error("Window closed");
  }catch(error){
    try{child?.close();}catch{ /* A restricted window can deny close too. */ }
    if(undo){
      undo();
      // The guarded undo skips a registry changed by another window.
      const current=JSON.parse(localStorage.getItem(tabs)||"{}");
      if(current?.[id]===label){
        delete current[id];
        localStorage.setItem(tabs,JSON.stringify(current));
      }
    }
    if(!opening)throw error;
    throw Error("Window blocked. Your current layout was preserved.");
  }
  trackWindow(id,child,one);
}
function openRecoveredWorkspace(time,profile) {
  // A checkpoint can be restored more than once, even in different windows.
  // The profile label also namespaces local drawings, plot styles and tile inputs.
  openWorkspace("Recovered "+time+" "+crypto.randomUUID(),profile,true);
}
function openWorkspace(label, profile,restore=false) {
  validateSnapshot(profile,chartLayouts);
  const { inputs, drawings, chartVisuals, ...workspace } = profile;
  const changes = new Map(Object.entries(workspaceKey==="xiew.workspace"?inputs || {}:{}).map(([id, values]) =>
    ["xiew.inputs/" + id, JSON.stringify(values)]));
  restoreTileInputs(changes, profile, label);
  restoreVisualArchive(changes,chartVisuals,profile.cells);
  if(restore){
    for(const {venue,pair,document} of drawings??[])changes.set(drawingStore(venue,pair,label).key,JSON.stringify(document));
  }
  changes.set(workspaceKey, JSON.stringify(workspace));
  changes.set(activeNameKey, label);
  writeWorkspaceChanges(changes);
  switchingWorkspace=true;
  location.reload();
}
function restoreTileInputs(changes, profile, label) {
  profile.cells.forEach((c,i) => {
    if (c) for (const id of chartScripts(c)){
      changes.set(inputKey(id,i,label), Object.hasOwn(c.indicatorInputs || {},id) ? JSON.stringify(c.indicatorInputs[id]) : null);
      if(c.nextPlotStyles)changes.set("xiew.plotStyle/"+inputKey(id,i,label),Object.hasOwn(c.nextPlotStyles,id)?JSON.stringify(c.nextPlotStyles[id]):null);
    }
  });
}
function writeWorkspaceChanges(changes) {
  if(!ownsWorkspace())throw Error("This window no longer owns the detached chart.");
  // Include the backup in the same rollback and keep shortcut publication last.
  const writes=new Map();
  for(const [key,value] of changes){
    writes.set(key,value);
    if(/^xa[.]next[.]window[.][a-f0-9-]{36}[.]name$/.test(key))writes.set(key+".backup",value);
  }
  const previous = new Map();
  function undo(){
    for(const [key,value] of [...previous].reverse()){
      // Another tab may have edited a collection while the server was responding.
      if(localStorage.getItem(key)!==writes.get(key))continue;
      if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);
    }
  }
  try {
    for (const [key, value] of writes) {
      const old = localStorage.getItem(key);
      if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value);
      previous.set(key, old);
    }
  } catch (error) {
    undo();
    throw error;
  }
  return undo;
}
async function installWorkspaceCopy({label:requested,shared,profile,installSources}){
  const locks=["xiew.profiles",...shared.map(item=>item.store.key)].sort();
  async function commit(index){
    if(index<locks.length)return navigator.locks.request(locks[index],()=>commit(index+1));
    const saved=JSON.parse(localStorage.getItem("xiew.profiles")||"{}");
    const archived=JSON.parse(localStorage.getItem("xa.next.archived")||"{}");
    const slots=JSON.parse(localStorage.getItem("xa.next.layouts")||"{}");
    const used=name=>Object.hasOwn(saved,name)||Object.hasOwn(slots,name)||Object.hasOwn(archived,name)||Object.hasOwn(Object.prototype,name)||
      name===drawingWorkspace||profile.cells.some(c=>c&&localStorage.getItem(drawingStore(c.venue,c.pair,name).key)!==null);
    const base=requested.trim()||"Imported workspace";
    let label=base;
    for(let n=2;used(label);n++){
      const suffix=" ("+n+")";
      label=base.slice(0,60-suffix.length)+suffix;
    }
    const changes=new Map();
    for(const {entry,store} of shared){
      const current=store.read();
      validateSharedDestination(current,entry);
      if(!current)changes.set(store.key,JSON.stringify(entry.document));
    }
    changes.set("xiew.profiles",JSON.stringify({...saved,[label]:profile}));
    const undo=writeWorkspaceChanges(changes);
    try{await installSources?.();}
    catch(error){undo();throw error;}
    for(const {store} of shared)if(changes.has(store.key))store.notify();
    return label;
  }
  return commit(0);
}
workspaces.onclick = () => {
  const box = modal("Saved workspaces"),
    list = el("div", "", "results"),
    name = el("input"),
    storeButton = el("button", "Save current layout");
  const saved = JSON.parse(localStorage.getItem("xiew.profiles") || "{}");
  name.placeholder = "Workspace name";
  name.maxLength = 60;
  const download = el("button", "Export current workspace"),
    backup = el("button","Back up workspace"),
    upload = el("button", "Import workspace file"),
    file = el("input"), feedback = el("p", "", "empty");
  file.type = "file";
  file.accept = ".json,application/json";
  file.hidden = true;
  feedback.setAttribute("role", "status");
  box.append(name, storeButton, download, backup, upload, file, feedback,
    el("small","A workspace backup includes chart appearance and shared drawings. Exporting the current workspace uses the older file format. Keep both files private. They may contain indicator code, drawings and watchlist labels."),list);
  download.onclick=()=>exportWorkspace(false);
  backup.onclick=()=>exportWorkspace(true);
  async function exportWorkspace(full) {
    download.disabled = backup.disabled = true;
    try {
      const label = name.value.trim() || drawingWorkspace || "Market workspace";
      const workspace = JSON.parse(JSON.stringify(snapshotWorkspace()));
      if(full){
        workspace.chartVisuals=checkedVisualArchive(visualArchive(workspace.cells),workspace.cells);
        workspace.sharedDrawings=validatedDrawings(sharedDocuments(workspace.cells),workspace.cells,true);
        workspace.drawings=validatedDrawings(workspace.drawings,workspace.cells);
      }
      const {scripts,mappings} = await api("/api/workspace-scripts/export", {method: "POST",
        headers: {"Content-Type": "application/json"}, body: JSON.stringify({ids:Object.keys(workspace.inputs),cells:workspace.cells,inputs:workspace.inputs})});
      const portable = Object.keys(mappings).length > 0;
      const bundle = { format: "XA Charts workspace", version:workspaceFileVersion(workspace.cells,mappings), name:label, workspace, scripts, ...(portable && {mappings}) };
      if(full){
        bundle.version=5;
        bundle.digest=await archiveDigest(bundle);
      }
      const link = el("a");
      link.href = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" }));
      link.download = label.replace(/[<>:"/\\|?*]/g, "_") + (full?".xa-charts-backup.json":".xa-charts.json");
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch (error) {
      feedback.textContent = error.message;
    } finally {
      download.disabled = backup.disabled = false;
    }
  }
  upload.onclick = () => file.click();
  file.onchange = async () => {
    try {
      const chosen = file.files[0];
      if (!chosen) return;
      const imported = await readWorkspaceFile(await chosen.text());
      const label=await installWorkspaceCopy(imported);
      workspaces.onclick();
      $("content").querySelector('[role="status"]').textContent = 'Imported “' + label + '”. Select it to open.';
    } catch (error) {
      feedback.textContent = error.message;
    } finally { file.value = ""; }
  };
  for (const [label, profile] of Object.entries(saved)) {
    const button = el("button", label + " · " + profile.layout);
    button.dataset.userText="";
    button.onclick = () => {
      try { openWorkspace(label, profile); }
      catch (error) { feedback.textContent = error.message; }
    };
    list.append(button);
  }
  storeButton.onclick = async () => {
    const label = name.value.trim();
    if (!label||storeButton.disabled) return;
    storeButton.disabled=true;
    try {
      const profile = snapshotWorkspace();
      await navigator.locks.request("xiew.profiles",()=>{
        const current=JSON.parse(localStorage.getItem("xiew.profiles")||"{}");
        if(Object.hasOwn(current,label)!==Object.hasOwn(saved,label)||JSON.stringify(current[label])!==JSON.stringify(saved[label]))
          throw Error("This workspace changed. Reopen Saved workspaces or use a different name.");
        const changes = new Map([["xiew.profiles", JSON.stringify({...current, [label]:profile})], [activeNameKey,label]]);
        restoreTileInputs(changes, profile, label);
        for (const {venue,pair} of profile.cells.filter(Boolean))
          changes.set(drawingStore(venue,pair,label).key, null);
        writeWorkspaceChanges(changes);
      });
      drawingWorkspace = label;
      for (const tile of tiles) watchTileDrawings(tile);
      workspaces.dataset.userText="";workspaces.textContent = label;
      if(storeButton.isConnected)$("modal").close();
    } catch (error) { feedback.textContent = error.message; }
    finally{storeButton.disabled=false;}
  };
};
function choose(title, placeholder, search, action, extra, scope, favorites, pick) {
  const content = modal(title),
    input = el("input"),
    list = el("div", "", "results");
  input.id = "search";
  input.placeholder = placeholder;
  content.append(input, list);
  if (scope) {
    list.before(scope);
    scope.onchange = () => show();
  }
  if (extra) content.append(extra);
  const more = el("button", "Show more results");
  more.hidden = true;
  list.after(more);
  let generation = 0, next = null, resultCount = 0;
  const entries = new Map();
  function resultButton(item) {
    const button = el("button",item);
    button.onclick = () => {
      $("modal").close();
      action(item);
    };
    return button;
  }
  async function show(after = null) {
    const seq = ++generation;
    more.disabled = true;
    if (after === null) {
      more.hidden = true;
      list.replaceChildren();
      entries.clear();
      resultCount = 0;
    }
    try {
      const page = await search(input.value, after);
      if (seq !== generation) return;
      if (page.nativeRows?.length) list.append(...page.nativeRows);
      if (!page.items.length && after === null&&!page.studyLinks?.length&&!page.nativeRows?.length) list.append(el("p", "No matches", "empty"));
      for(const link of page.studyLinks??[]){
        const button=el("button",link.label);
        const contract=isContract(link.kind);
        button.append(el("small",contract?" · XA · Perpetuals":" · XA · Local reports"));
        button.onclick=()=>{
          $("modal").close();
          dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Studies",...(contract?{openContract:link.kind}:{openNetwork:link})}}));
        };
        list.append(button);
      }
      if (page.checks) {
        appendLibraryChoices(list,entries,page,resultButton);
        if (favorites) for (const [id,button] of entries) {
          if (button.parentElement !== list) continue;
          const row = el("div","","scriptChoice"), star = el("button");
          function paint() {
            star.textContent = favorites.has(id) ? "★" : "☆";
            star.setAttribute("aria-label","Favorite " + id);
            star.setAttribute("aria-pressed",favorites.has(id));
          }
          star.onclick = () => {
            if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
            localStorage.setItem("xiew.favoriteScripts",JSON.stringify([...favorites].filter(n=>!isRangeIndicator(n))));
            localStorage.setItem("xa.favoriteVRVP",String(favorites.has(VRVP)));
            localStorage.setItem("xa.favoriteVAP",String(favorites.has(VAP)));
            localStorage.setItem("xa.favoriteSessions",String(favorites.has(SESSIONS)));
            paint();
            if (scope.querySelector('button[aria-pressed="true"]')?.textContent === uiText("★ Favorites")) show();
          };
          paint();
          const info = page.labels?.[id];
          const title = info?.title || id.split("/").at(-1).replace(/\.pine$/i,"");
          const credit = [...new Set([id===SESSIONS?"XA · Intraday":id===VAP?"XA · Visible range":id===VRVP?"TradingView":id.includes("/") ? id.split("/")[0] : "Local",info?.author].filter(Boolean))].join(" · ");
          button.title = id;
          button.replaceChildren(el("span",title),el("small",credit));
          button.replaceWith(row);
          row.append(star,button);
          if (pick) row.prepend(pick(id));
        }
      }
      else for (const item of page.items) list.append(resultButton(item));
      resultCount += page.items.length;
      next = page.next;
      more.hidden = next === null;
      more.textContent = "Show more results (" + resultCount + " of " + page.total + ")";
    } catch (e) {
      if (seq === generation) list.append(el("p", e.message, "error"));
    } finally {
      if (seq === generation) more.disabled = false;
    }
  }
  more.onclick = () => show(next);
  input.oninput = () => show();
  show();
  input.focus();
}
function sameChartGroup(i,j,channel="Settings") {
  const group=c=>c.nextGroups?.[channel]||c.linkGroup||"";
  return group(cell(i))===group(cell(j));
}
function applyLinkedCrosshair(tile,bar,price) {
  const y=Number.isFinite(price)?tile.series.priceToCoordinate(price):null;
  const visible=Number.isFinite(y)&&y>=0&&y<tile.chart.paneSize(0).height;
  if(bar&&tile.appearance.crosshair){
    tile.chart.setCrosshairPosition(visible?price:tile.series.coordinateToPrice(-100),bar.time,tile.series);
  }
  else tile.chart.clearCrosshairPosition();
  tile.linkedCrosshair = Boolean(bar);
}
function clearLinkedCrosshairs() {
  const previous = syncLock;
  syncLock = true;
  try {
    for (const tile of tiles) if (tile.linkedCrosshair) applyLinkedCrosshair(tile,null);
  } finally { syncLock = previous; }
}
let activeAlert=null;
const timeline=editorHistory();
const treeUndoKey="xa.treeUndo/"+workspaceKey+"/"+(localStorage.getItem(activeNameKey)??"");
let storingTree=false;
try{
  const prior=JSON.parse(sessionStorage.getItem(treeUndoKey)??"null");
  // Missing fields in a sparse pre-edit snapshot mean the field was absent.
  if(prior)for(const row of prior.changes){
    for(const k of Object.keys(row.next))if(!(k in row.prior))row.prior[k]=undefined;
    for(const k of Object.keys(row.prior))if(!(k in row.next))row.next[k]=undefined;
  }
  if(prior?.ids?.length&&prior.changes?.every(row=>matchesState(cell(row.index),row.next)))timeline.remember(prior);
}catch{}
function captureCommand(entry){
  timeline.remember(entry);
  try{
    if(storingTree&&entry.ids.length)sessionStorage.setItem(treeUndoKey,JSON.stringify(entry));
    else sessionStorage.removeItem(treeUndoKey);
  }catch{sessionStorage.removeItem(treeUndoKey)}
}
const objectFields=["objectGroups","treeMeta","nextStudies","nextPanes","nextMaxPane","compare","compareStyle","script","extraScripts","vrvp","hideProfile","visibleAverage","tradingSessions"];
function fieldsOf(c,names){return structuredClone(Object.fromEntries(names.map(k=>[k,c[k]])));}
function editorIds(t){return ["tile/"+t.i,...(t.drawingStorage?["doc/"+t.drawingStorage.key]:[])];}
function rememberChanges(rows,document,priorAlert=activeAlert,origin){
  const changes=[],ids=new Set();
  for(const {index,before,storage} of rows){
    const c=cell(index);
    const diff=editDiff(before,fieldsOf(c,Object.keys(before)));
    const saved=storage?editDiff(storage,Object.fromEntries(Object.keys(storage).map(k=>[k,localStorage.getItem(k)]))):null;
    if(!diff&&!saved)continue;
    const row=diff??{prior:{},next:{}};
    for(const key of ["venue","pair"])if(!(key in row.next))row.prior[key]=row.next[key]=c[key];
    changes.push({index,...row,saved});
    ids.add("tile/"+index);
  }
  if(document){
    ids.add("doc/"+document.key);
    ids.add("tile/"+document.index);
  }
  // "All other charts" leaves the initiating tile untouched. Let the user
  // undo from that tile too, without adding a fake change to its settings.
  if(ids.size&&origin!=null)ids.add("tile/"+origin);
  captureCommand({ids:[...ids],changes,document,priorAlert});
}
function recordChartEdit(tile,before){
  rememberChanges([{index:tile.i,before}]);
}
function recordDrawing(t,before,after){
  queueRecovery();
  const change=documentDiff(before,after);
  if(change)rememberChanges([],{index:t.i,key:t.drawingStorage.key,...change});
}
function beginEdit(targets,extras=[],drawingTile=null,fields=objectFields,extraStorage=[],origin){
  const rows=targets.map(t=>{
    const c=cell(t.i),storage=Object.fromEntries(extraStorage.map(k=>[k,localStorage.getItem(k)]));
    for(const id of new Set([...chartScripts(c),...extras])){
      for(const key of [inputKey(id,t.i),styleKey(id,t.i)])storage[key]=localStorage.getItem(key);
    }
    return {index:t.i,before:fieldsOf(c,fields),storage};
  });
  const store=drawingTile?.drawingStorage,doc=store?.read(),priorAlert=activeAlert;
  return ()=>{
    const diff=store&&documentDiff(doc,store.read());
    rememberChanges(rows,diff?{...diff,key:store.key,index:drawingTile.i}:null,priorAlert,origin);
  };
}
function changeMarkets(i,targets){
  const changes=[];
  for(const [tile,next] of targets){
    const c=cell(tile.i),before=fieldsOf(c,Object.keys(next));
    if(!editDiff(before,next))continue;
    changes.push({index:tile.i,before});
    Object.assign(c,next);
    reset(tile);
  }
  if(!changes.length)return;
  rememberChanges(changes);
  activeAlert=null;
  save();
  highlightMarket(true);
}
function applyMarket(i,venue,pair,sync=true){
  const tx=syncTargets(tiles.map(t=>cell(t.i)),i,"Symbol",sync&&!!settings.sync.Symbol);
  const targets=[i,...tx.receivers].map(j=>tiles[j]);
  for(const tile of targets)tile.lastSync=tx;
  changeMarkets(i,targets.map(t=>[t,{venue,pair}]));
}
function onlyNativeStudyEdit({prior,next,saved}){
  if(saved||prior.venue!==next.venue||prior.pair!==next.pair||
    !Object.keys(next).every(k=>["venue","pair","nextStudies","nextPanes","nextMaxPane","treeMeta"].includes(k)))return false;
  // A mixed edit can also change a Pine layer, profile, or drawing group.
  const changed=editDiff(prior.treeMeta??{},next.treeMeta??{});
  return !changed||Object.keys(changed.next).every(k=>k.startsWith("n/"));
}
function rewindMarket(tile,redo){
  if(!tile)return false;
  try{
    return timeline.move(editorIds(tile),redo,(entry,from,to)=>{
      if(entry.swap){
        if(settings.layout!==entry.layout)throw Error("Restore the chart layout before undoing the swap.");
        swapChartLocations(entry[from],entry[to],settings.focused,false);
        return;
      }
      if(entry.global){
        if(settings.layout!==entry[from])throw Error("Layout changed since this edit.");
        settings.layout=$("layout").value=entry[to];renderGrid();return;
      }
      const writes=new Map(),prior=new Map(),d=entry.document;
      let drawingTarget,before,after;
      if(d){
        drawingTarget=tiles[d.index]?.drawingStorage?.key===d.key?tiles[d.index]:tiles.find(t=>t.drawingStorage?.key===d.key);
        if(!drawingTarget)throw Error("Open the edited market before undoing its drawings.");
        before=drawingTarget.drawingStorage.read()??{version:1,drawings:[]};
        after=editDocument(before,d,from,to);
      }
      for(const row of entry.changes){
        const c=cell(row.index);
        if(!matchesState(c,row[from]))throw Error("Chart "+(row.index+1)+" changed since this edit. Current settings were preserved.");
        if(row.saved)for(const [key,value] of Object.entries(row.saved[to])){
          if(localStorage.getItem(key)!==row.saved[from][key])throw Error("Indicator settings changed in another view.");
          prior.set(key,row.saved[from][key]);writes.set(key,value);
        }
      }
      for(const row of entry.changes)Object.assign(cell(row.index),structuredClone(row[to]));
      try{
        if(entry.changes.length)writes.set(workspaceKey,JSON.stringify(settings));
        if(writes.size)writeWorkspaceChanges(writes);
        if(d)drawings.write(drawingTarget,before,after);
      }catch(error){
        for(const row of entry.changes)Object.assign(cell(row.index),structuredClone(row[from]));
        if(entry.changes.length)prior.set(workspaceKey,JSON.stringify(settings));
        writeWorkspaceChanges(prior);
        throw error;
      }
      sessionStorage.removeItem(treeUndoKey);
      treeSelection=null;
      for(const row of entry.changes)if(tiles[row.index]){
        if(row.saved&&Object.hasOwn(row.saved[to],appearanceKey))applyAppearance(tiles[row.index],cell(row.index));
        const target=tiles[row.index];
        if(!d&&target.rangeReady&&target.bars.length&&onlyNativeStudyEdit(row))renderStyledPlots(target);
        else reset(target);
      }
      if(entry.changes.length)window.dispatchEvent(new Event("xa-chart-history"));
      if(entry.changes.some(row=>row.prior.venue!==row.next.venue||row.prior.pair!==row.next.pair)){
        if(!redo)entry.nextAlert=activeAlert;
        activeAlert=redo?entry.nextAlert:entry.priorAlert;
      }
      highlightMarket(true);
      if(tab==="objects")panel();
    });
  }catch(error){toast(error.message);return false;}
}
let chartablePairs = new Map();
function applyInterval(i, interval,sync=true) {
  const targets=[],tx=syncTargets(tiles.map(t=>cell(t.i)),i,"Interval",sync&&!!settings.sync.Interval);
  for (const tile of tiles) {
    if(tile.i!==i&&!tx.receivers.includes(tile.i))continue;
    tile.lastSync=tx;
    if (cell(tile.i).interval === interval) continue;
    if(tile.appearance.keepLeft)tile.preservedRange=readView(tile,tile.viewLayout);
    targets.push([tile,{interval}]);
  }
  if(targets.length)changeMarkets(i,targets);
}
const liquidationContracts = {OKX: "OKX-SWAP", Binance: "Binance-Perp", DERIBIT: "Deribit-Perp", "Gate.io": "Gate.io-Perp"};
function liquidationVenue(event) {
  if (event.venue === "Bitget") return bitgetContractVenue(event.pair);
  if (event.venue === "DERIBIT" && event.pair?.endsWith("-USDC")) return "Deribit-USDC";
  if (event.venue === "Binance" && event.pair?.endsWith("-USD")) return "Binance-Inverse";
  if (event.venue !== "Bybit") return liquidationContracts[event.venue];
  const venue = bybitContractVenue(event.pair);
  if (!chartablePairs.get(venue)?.has(event.pair) && chartablePairs.get("Bybit-Perp")?.has(event.pair))
    return "Bybit-Perp";
  return venue;
}
function alertChart(row, venue, pair, label, interval) {
  if (!chartablePairs.get(venue)?.has(pair)) return;
  const button = el("button", label);
  button.title = "Open " + pair + " on " + venue;
  button.onclick = () => {
    const current = cell(selected);
    if (current.venue !== venue || current.pair !== pair || (interval && current.interval !== interval)) {
      const matching = tiles.filter(t => cell(t.i).venue === venue && cell(t.i).pair === pair);
      const existing = matching.find(t => cell(t.i).interval === interval) ||
        (matching.some(t => t.i === selected) ? tiles[selected] : matching[0]);
      if (existing) selectTile(existing.i);
      else applyMarket(selected, venue, pair);
      if (interval) applyInterval(selected, interval);
    }
    tiles[selected]?.node.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  row.append(button);
}
function marketCandle(row, event, venue, pair, label = "View alert candle", quoteTime) {
  if (!chartablePairs.get(venue)?.has(pair)) return;
  const button = el("button", label);
  row.append(button);
  button.onclick = async () => {
    const interval = event.interval || cell(selected).interval;
    const content = modal(venue + " · " + pair + " · " + interval + "m");
    const status = el("p", "Loading candle history…");
    status.setAttribute("role", "status");
    const time = quoteTime ?? event.time;
    const candleTime = event.candleTime ?? (event.kind?.startsWith("candle close ") ? time - 1 : time);
    const marker = () => event.side ? uiText(event.side)+" "+uiText("liquidation") : uiText(quoteTime == null ? "Alert" : "Quote");
    const summary=el("p");
    summary.dataset.userText="";
    status.dataset.userText="";
    content.append(summary,status);
    const controller = new AbortController();
    let chart,markers,priceLine,candle,format,missing=false;
    const dialog = $("modal");
    function renderCandleLabels(){
      const lang=document.documentElement.lang;
      const stamp=ms=>new Date(ms).toLocaleString(lang);
      const detail=event.side?" · "+localizedLabel("Report price")+" "+event.price+" · "+formatQuoteAmount(event.amount)+" "+pair.split("-").at(-1):"";
      summary.textContent=marker()+" · "+stamp(time)+detail;
      if(missing)status.textContent=lang==="en"?"No candle covers this "+marker().toLowerCase()+" time in the available exchange history.":uiText("No candles")+" · "+stamp(time);
      else if(!candle)status.textContent=uiText("Loading candle history…");
      else{
        const names=lang==="en"?["Open","High","Low","Close"]:["Opening price","High","Low","Closing price"].map(uiText);
        status.textContent=stamp(candle.time*1000)+" · "+["open","high","low","close"].map((key,i)=>names[i]+" "+format.quote.format(candle[key])).join(" · ");
        markers?.setMarkers([{time:candle.time,position:"aboveBar",shape:"arrowDown",color:"#ffc46c",text:marker()}]);
        priceLine?.applyOptions({title:localizedLabel("Report price")});
      }
    }
    renderCandleLabels();
    window.addEventListener("xa-language",renderCandleLabels,{signal:controller.signal});
    function closePreview() {
      if (dialog.open && status.isConnected) return;
      dialog.removeEventListener("close", closePreview);
      controller.abort();
      chart?.remove();
    }
    dialog.addEventListener("close", closePreview);
    try {
      const query = new URLSearchParams({venue, pair, interval});
      const end = Math.floor(candleTime / 1000) + 11 * interval * 60;
      if (end < Date.now() / 1000) query.set("before", end);
      const bars = await api("/api/candles?" + query, {signal:controller.signal});
      if (!status.isConnected || controller.signal.aborted) return;
      const i = candleIndexAt(bars,candleTime,interval);
      if (i < 0) {
        missing=true;
        renderCandleLabels();
        return;
      }
      candle = bars[i];
      const tick = state.catalogs[venue]?.find(product => product.pair === pair)?.tick;
      format = marketPriceFormat(tick);
      const host = el("div", "", "alertCandle");
      content.append(host);
      const plot = candleChart(host);
      chart = plot.chart;
      plot.series.applyOptions({priceFormat:format.series});
      plot.series.setData(bars);
      markers=createSeriesMarkers(plot.series,[]);
      if(event.side)priceLine=plot.series.createPriceLine({price:event.price,color:"#ffc46c",lineWidth:1,title:localizedLabel("Report price")});
      renderCandleLabels();
      chart.timeScale().setVisibleLogicalRange({from:i - 22, to:i + 10});
    } catch (error) {
      if (!controller.signal.aborted) {
        window.removeEventListener("xa-language",renderCandleLabels);
        delete status.dataset.userText;
        status.textContent = error.message;
      }
    }
  };
}
function compareCharts(row, first, second, conversion) {
  const markets = conversion ? [first, second, conversion] : [first, second];
  if (!markets.every(m => chartablePairs.get(m.venue)?.has(m.pair))) return;
  const button = el("button", conversion ? "Compare with conversion chart" : "Compare charts");
  button.title = markets.map(m => m.venue + " " + m.pair).join(" / ");
  button.onclick = () => {
    const interval = cell(selected).interval;
    if (tiles.length < markets.length) {
      settings.layout = $("layout").value = conversion ? "3 · focus left" : "1×2";
      renderGrid();
    }
    const ordered = [...tiles.slice(selected), ...tiles.slice(0, selected)];
    const matching = market => ordered.find(t =>
      cell(t.i).venue === market.venue && cell(t.i).pair === market.pair);
    const assigned = markets.map(matching),targets=[];
    for (const [index, market] of markets.entries()) {
      const tile = assigned[index] ??= ordered.find(t => !assigned.includes(t));
      const current = cell(tile.i);
      if (current.venue === market.venue && current.pair === market.pair && current.interval === interval) continue;
      targets.push([tile,{venue:market.venue,pair:market.pair,interval}]);
    }
    changeMarkets(assigned[0].i,targets);
    selectTile(assigned[0].i);
    save();
    assigned[0].node.scrollIntoView({block: "nearest", inline: "nearest"});
  };
  row.append(button);
}
function setMarket(i) {
  const venue = el("select");
  venue.setAttribute("aria-label","Exchange catalog");
  opt(venue,"","All exchanges");
  for (const [name,markets] of Object.entries(state.catalogs).sort(([a],[b])=>a.localeCompare(b)))
    opt(venue,name,name+" · "+markets.length);
  choose(
    "Select market",
    "Search exchange or pair",
    (q, offset = 0) => {
      const words = q.toLowerCase().replaceAll("-","").split(/\s+/);
      const results = Object.entries(state.catalogs)
        .filter(([v]) => !venue.value || venue.value === v)
        .flatMap(([v, arr]) => arr.map((p) => v + " · " + p.pair))
        .filter((s) => words.every((w) => s.toLowerCase().replaceAll("-","").includes(w))).sort();
      const start = offset ?? 0, items = results.slice(start, start + 160);
      return {items,total:results.length,next:start + items.length < results.length ? start + items.length : null};
    },
    (name) => {
      const [venue, pair] = name.split(" · ");
      applyMarket(i, venue, pair);
    },null,venue,
  );
}
function policyFor(c){
  return c.sessionPolicy?.market===c.venue+"/"+c.pair?c.sessionPolicy:null;
}
function sourceInterval(c){
  return presetBases.get(c.interval)??(policyFor(c)?intervalBase(c.venue,c.interval)??c.interval:c.interval);
}
function resolveCalendar(c){
  const policy=policyFor(c);
  if(!policy)return null;
  const feed=JSON.parse(localStorage.getItem("xa.next.events")||"null");
  if(!feed || feed.source!==policy.source)throw Error("Calendar unavailable · restore original candles or reapply the session file");
  return feed;
}
function setChartData(t,raw){
  const c=cell(t.i), policy=policyFor(c);
  let shown=raw;
  if(policy){
    const feed=resolveCalendar(c),base=sourceInterval(c);
    t.sessionAt=tradingCalendar(feed,policy.market,policy.extended);
    shown=sessionView(raw,base,feed,policy);
    if(c.interval!==base&&c.interval<1440)shown=sessionAggregate(shown,c.interval,base,t.sessionAt);
    if(!shown.length)throw Error("No bars inside the supplied sessions · choose Restore original candles");
  }else t.sessionAt=null;
  if(presetBases.has(c.interval)&&(!policy||c.interval>1440)){
    shown=periodBars(shown,c.interval,sourceInterval(c));
  }
  t.sourceBars=raw;
  t.bars=shown;
  t.barRevision++;
}
function applySessions(t,feed,policy){
  const c=cell(t.i);
  if(policy){
    if(t.sourceBars?.length && sourceInterval(c)===c.interval &&
      !sessionView(t.sourceBars,c.interval,feed,policy).length)throw Error("No matching candles in this range");
    localStorage.setItem("xa.next.events",JSON.stringify(feed));
    c.sessionPolicy=policy;
  }else delete c.sessionPolicy;
  save();
  reset(t);
}
function reset(t) {
  gridPaints.delete(t);
  if(t.rangeReady)saveRange(t);
  stopHistory(t);
  t.restoring=null;
  t.pageAfter=0;
  t.liveSpan=null;
  t.historyEnd=false;
  t.measure?.clear();
  clearComparisons(t);
  plotQueue.cancel(t);
  t.legendUI=null;t.status.replaceChildren();
  t.status.title = t.plotStatus = "";
  t.lastPlots = null;t.nextSeries=[];t.nextError="";t.rangeReady=false;clearTimeout(t.rangeTimer);
  t.xaTables?.clear();
  t.volumeLegend?.remove();t.volumeLegend=null;t.volumeEntries=[];
  t.pineDrawings?.update([]);
  for(const marker of t.paneMarkers??[])marker.detach();
  t.paneMarkers=[];t.paneDrawings=[];t.plotAxes=null;t.updatePlotModes=null;t.axisWarning="";
  if(t.extraPriceSide && t.extraPriceSide!==t.series.options().priceScaleId)
    t.chart.applyOptions({[t.extraPriceSide+"PriceScale"]:{visible:false}});
  t.extraPriceSide=null;
  t.pineMarkers?.setMarkers([]);
  t.revision++;
  t.cancelCandleWait?.();
  if (t.busy) t.rerun = true;
  t.key = "";
  t.eventMarkers?.setMarkers([]);
  t.nextEvent?.detach();t.nextEvent=null;
  t.markerKey = null;
  t.series.setData([]);
  t.volume.setData([]);
  t.bars = [];t.sourceBars=null;t.sessionAt=null;t.historyIssues=[];
  clearDelta(t);
  t.deltaNotes=[];t.deltaData=null;
  if (selected === t.i) drawings.cancel();
  t.gaps = [];
  t.historyFrom = 0;
  t.lastHistoryTime = undefined;
  t.earlierBefore = null;
  t.plotAttempt = null;
  t.cancelWorker?.();
  t.overlays.forEach((s) => t.chart.removeSeries(s));
  t.overlays = [];t.plotRows=null;t.plotSignature=null;t.spanMargin=0;
  label(t);
  watchTileDrawings(t);
  schedule(t);
  syncChartSubscriptions();
}
function previewDrawingScope(t,scope){
  const c=cell(t.i),key=scopeKey(c),prior=activeScope(c),origin=drawingWorkspace;
  const scopes=validScopes({...c.drawingScopes,[key]:scope});
  const store=t.drawingStorage,target=drawingStore(c.venue,c.pair,origin,scope);
  const plan=scopePreview(store,target,scope==="local");
  const member=JSON.stringify([workspaceKey,origin,t.i]);
  return {plan,async apply(choice){
    await commitScope(plan,member,batch=>{
      if(t!==tiles[t.i]||store!==t.drawingStorage||origin!==drawingWorkspace||scopeKey(c)!==key||prior!==activeScope(c))
        throw Error("The chart changed. Preview again.");
      const disk=JSON.parse(localStorage.getItem(workspaceKey)??"null")?.cells?.[t.i];
      if(disk&&JSON.stringify(disk.drawingScopes)!==JSON.stringify(c.drawingScopes))throw Error("Another view changed sharing. Reload first.");
      const before=c.drawingScopes;
      c.drawingScopes=scopes;
      try{
        batch.set(workspaceKey,JSON.stringify(settings));
        writeWorkspaceChanges(batch);
      }catch(error){c.drawingScopes=before;throw error}
    },choice);
    treeSelection=null;drawings.cancel();watchTileDrawings(t);refreshObjectTree();
  }};
}
function watchTileDrawings(t) {
  t.stopDrawingWatch?.();
  const {venue,pair} = cell(t.i);
  t.drawingStorage = drawingStore(venue,pair,drawingWorkspace,activeScope(cell(t.i)),ownsWorkspace);
  drawings.resumeAlerts(t);
  t.intervalMinutes=()=>Number(cell(t.i).interval);
  t.groupState=d=>inherited(cell(t.i),"d/"+d.id,d);
  t.lines ??= drawingLayer(t,t.intervalMinutes);
  drawings.refresh(t);
  const refresh = () => {queueRecovery();t.lines.load(t.drawingStorage.read());if(tab==="objects")queueMicrotask(panel);};
  let unsubscribe=[];
  t.refreshIdeaScope=()=>{
    unsubscribe.forEach(stop=>stop());
    unsubscribe=[];
    const all=t.appearance?.ideas && t.appearance.ideaScope==="All ideas";
    const names=all?[null,...Object.keys(JSON.parse(localStorage.getItem("xiew.profiles")||"{}"))]:[];
    const stores=names.map(name=>drawingStore(venue,pair,name)).filter(store=>store.key!==t.drawingStorage.key);
    const update=()=>{
      const seen=new Set((t.drawingStorage.read()?.drawings||[]).map(d=>JSON.stringify(d)));
      t.otherIdeas=stores.flatMap(store=>store.read()?.drawings||[]).filter(d=>{
        if(d.type!=="Idea")return false;
        const key=JSON.stringify(d);
        if(seen.has(key))return false;
        seen.add(key);
        return true;
      });
      refresh();
    };
    unsubscribe=[t.drawingStorage,...stores].map(store=>store.subscribe(update));
    update();
  };
  t.refreshIdeaScope();
  t.stopDrawingWatch=()=>unsubscribe.forEach(stop=>stop());
}
function applyPriceFormat(t) {
  const market = cell(t.i);
  const product = state.catalogs[market.venue]?.find(p => p.pair === market.pair);
  t.reference = product?.reference;
  t.exchangeZone=product?.pine?.timezone||"UTC";
  const tick = t.webhookTick ?? product?.tick;
  if (t.tick === tick && t.quoteFormat && t.displayPrecision===t.appearance.precision && t.lastPriceText===t.appearance.priceText && (t.appearance.priceText==="Price"||t.formatOrigin===t.bars[0]?.close)) return;
  t.formatOrigin=t.bars[0]?.close;
  t.tick = tick;
  t.displayPrecision=t.appearance.precision;
  t.lastPriceText=t.appearance.priceText;
  const precision = t.appearance?.precision ?? "Auto";
  const format = marketPriceFormat(precision === "Auto" ? tick : Number("1e-"+precision));
  if(precision!=="Auto" && Number.isFinite(tick) && tick>0){
    const native=marketPriceFormat(tick).series;
    format.series.minMove=native.minMove;
    format.series.base=Math.max(native.base,format.series.base);
  }
  t.quoteFormat = format.quote;
  const origin=t.bars[0]?.close;
  if(origin&&t.appearance.priceText!=="Price"){
    const prefix=t.appearance.priceText==="Percentage"?"":null;
    t.series.applyOptions({priceFormat:{...format.series,type:"custom",formatter:value=>(prefix??format.quote.format(value)+" ")+((value/origin-1)*100).toFixed(2)+"%"}});
  }else t.series.applyOptions({priceFormat:format.series});
}
function updateScaleLines(t){
  const a=t.appearance,lines=[];
  const line=(name,price,mode,color)=>{
    if(mode==="Hidden"||!Number.isFinite(price))return;
    lines.push({title:name,price,color,lineWidth:1,lineStyle:LineStyle.Dashed,
      axisLabelVisible:mode.includes("Value"),lineVisible:mode.toLowerCase().includes("line")});
  };
  if(a.prevClose!=="Hidden"){
    const start=new Date();start.setUTCHours(0,0,0,0);
    line("Prev",t.bars.findLast(b=>b.time*1000<+start)?.close,a.prevClose,a.prevColor);
  }
  if(a.highLow!=="Hidden"){
    const range=t.chart.timeScale().getVisibleRange();
    let low=Infinity,high=-Infinity;
    for(const bar of t.bars)if(!range||bar.time>=range.from&&bar.time<=range.to){
      low=Math.min(low,bar.low);high=Math.max(high,bar.high);
    }
    line("High",high,a.highLow,a.highColor);line("Low",low,a.highLow,a.lowColor);
  }
  line("Bid",t.book?.bid,a.bidAsk,a.bidColor);
  line("Ask",t.book?.ask,a.bidAsk,a.askColor);
  const key=JSON.stringify(lines);
  if(key===t.scaleKey)return;
  for(const l of t.scaleLines||[])t.series.removePriceLine(l);
  t.scaleKey=key;t.scaleLines=lines.map(options=>t.series.createPriceLine(options));
}
let headlines=[],newsBusy=false;
async function chartNews(){
  if(newsBusy||document.hidden||!tiles.some(t=>t.appearance?.latestNews||t.appearance?.notifyNews))return;
  newsBusy=true;
  try{
    const result=await api("/api/news/page?hours=24");
    const changed=headlines.length&&result.items[0]?.url!==headlines[0].url;
    headlines=result.items;
    for(const t of tiles){
      const item=headlines.find(n=>n.source===cell(t.i).venue)||headlines[0];
      if(item&&t.headline){
        t.headline.textContent=item.title;t.headline.title=item.source+" · "+new Date(item.time).toLocaleString();
        t.headline.href=item.url;t.headline.hidden=!t.appearance.latestNews;
        if(changed&&t.i===selected&&t.appearance.notifyNews){
          document.querySelector(".newsToast")?.remove();
          const toast=el("button",item.title,"newsToast");
          toast.setAttribute("role","status");
          toast.onclick=()=>{toast.remove();if(tab!=="news"||sidebar.hidden)document.querySelector('[data-tab="news"]').click();};
          document.body.append(toast);
          setTimeout(()=>toast.remove(),8000);
        }
      }
    }
  }catch{ /* The News panel exposes exchange feed errors. */ }
  finally{newsBusy=false;}
}
setInterval(chartNews,60000);
function decorateTile(t,bar){
  const nav=el("div","","chartNav"),modes=el("div","","chartModes"),currency=el("span","","chartCurrency");
  const panes=el("div","","chartPaneButtons"),headline=t.headline=el("a","","chartHeadline");
  headline.target="_blank";headline.rel="noopener";headline.hidden=true;
  t.host.append(nav,modes,panes,headline);bar.append(currency);
  function control(group,glyph,tip,action){
    const button=el("button",glyph);button.title=tip;button.setAttribute("aria-label",tip);
    button.onpointerdown=e=>{e.stopPropagation();selectTile(t.i);};
    button.onclick=e=>{e.stopPropagation();action();};group.append(button);
  }
  control(nav,"−","Zoom out",()=>zoomChart(t,1.25));
  control(nav,"+","Zoom in",()=>zoomChart(t,.8));
  control(nav,"‹","Earlier",()=>panChart(t,-10));control(nav,"›","Later",()=>panChart(t,10));
  control(nav,"↺","Reset view",()=>$("resetChart").click());
  control(modes,"A","Auto scale",()=>t.series.priceScale().applyOptions({autoScale:true}));
  control(modes,"L","Log scale",()=>{$("priceScale").value=t.priceScale==="log"?"price":"log";$("priceScale").onchange();});
  control(panes,"⛶","Maximize or restore",()=>focusChart.click());
  const visibility=(node,mode)=>{node.hidden=mode==="Hidden";node.classList.toggle("hoverOnly",mode==="Visible on mouse over");};
  t.decorate=(a,c)=>{
    const scope=a.ideas && a.ideaScope;
    if(t.ideaScope!==scope){t.ideaScope=scope;t.refreshIdeaScope?.();}
    if(!a.marketStatus)delete t.market.dataset.feed;
    currency.textContent=c.pair.split("-").at(-1);visibility(currency,a.currency);
    visibility(nav,a.navigation);visibility(panes,a.paneButtons);visibility(modes,a.scaleMode);
    headline.hidden=!a.latestNews;queueMicrotask(chartNews);
    if(t.decoratedSeries!==t.series){
      t.decoratedSeries=t.series;
      const view={zOrder:()=>"bottom",renderer:()=>({draw:target=>target.useMediaCoordinateSpace(({context:ctx,mediaSize})=>{
        const a=t.appearance,c=cell(t.i),{height,width}=mediaSize;
        ctx.save();
        if(a.watermark!=="Hidden"){
          const text=a.watermark==="Exchange"?c.venue:c.pair+(a.watermark==="Symbol and interval"?" · "+t.intervalText:"");
          ctx.textAlign="center";ctx.font="bold "+Math.min(width/10,height/5,64)+"px system-ui";ctx.fillStyle=a.watermarkColor;
          ctx.fillText(text,width/2,height/2,width*.85);
        }
        if(a.sessionBreaks||a.economic){
          const axis=t.chart.timeScale(),range=axis.getVisibleLogicalRange();
          const mark=(x,color,text)=>{
            if(!Number.isFinite(x)||x<0||x>width)return;
            ctx.strokeStyle=ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,height);ctx.stroke();
            if(text){ctx.textAlign="left";ctx.font="11px system-ui";ctx.fillText(text,x+3,height-8,150);}
          };
          ctx.setLineDash([4,5]);
          if(range&&a.sessionBreaks)for(let i=Math.max(1,Math.floor(range.from));i<Math.min(t.bars.length,range.to+1);i++){
            const b=t.bars[i];if(Math.floor(b.time/86400)!==Math.floor(t.bars[i-1].time/86400))mark(axis.timeToCoordinate(b.time),a.sessionColor);
          }
          if(a.economic&&t.bars.length)for(const event of a.calendar||[]){
            if(a.futureOnly&&event.time<Date.now())continue;
            const last=t.bars.at(-1),x=event.time>last.time*1000?axis.logicalToCoordinate(t.bars.length-1+(event.time/1000-last.time)/(60*c.interval)):
              axis.timeToCoordinate(t.bars[candleIndexAt(t.bars,event.time,c.interval)]?.time??0);
            if(a.eventBreaks)mark(x,a.eventColor,event.title);
            else if(Number.isFinite(x)){ctx.font="11px system-ui";ctx.fillStyle=a.eventColor;ctx.fillText("◆ "+event.title,x,height-8,150);}
          }
        }
        ctx.restore();
      })})};
      t.series.attachPrimitive({paneViews:()=>[view]});
    }
    updateScaleLines(t);
    t.paper?.refresh();
    if(a.lockRatio)requestAnimationFrame(()=>{if(t.alive)syncRatio(t.chart.timeScale().getVisibleLogicalRange());});
    else if(t.wasLocked)t.series.priceScale().setAutoScale(true);
    t.wasLocked=a.lockRatio;
  };
  t.chart.timeScale().subscribeVisibleLogicalRangeChange(syncRatio);
  function syncRatio(range){
    if(!t.alive||!range||!t.appearance)return;
    if(t.appearance.highLow!=="Hidden")updateScaleLines(t);
    if(t.appearance.lockRatio&&t.bars.length&&t.priceScale==="price"){
      const scale=t.series.priceScale(),visible=scale.getVisibleRange();
      const step=t.chart.timeScale().options().barSpacing;
      const size=t.appearance.ratio*t.chart.paneSize(0).height/step;
      if(visible&&size>0&&Number.isFinite(size)&&Math.abs(visible.to-visible.from-size)>1e-6){
        const mid=(visible.from+visible.to)/2;scale.setVisibleRange({from:mid-size/2,to:mid+size/2});
      }
    }
  }
}


function updateRuleLines(tile) {
  const rules=tile.appearance?.activeOnly===false?state.rules.map(r=>({...r,enabled:true,expiresAt:null})):state.rules;
  const {levels,expires} = chartRuleLevels(tile.appearance?.alertLines === false ? [] : rules,cell(tile.i),state.ruleVenues,Date.now(),state.watchlists);
  tile.nextRuleExpiry = expires;
  const key = JSON.stringify([levels,tile.appearance?.alertColor]);
  if (tile.ruleLineKey === key) return;
  tile.ruleLineKey = key;
  tile.ruleLevels = levels;
  for (const line of tile.ruleLines || []) tile.series.removePriceLine(line);
  tile.ruleLines = levels.map(level => tile.series.createPriceLine({
    price:level.price,title:level.label,color:tile.appearance?.alertColor || "#e4ad61",lineWidth:1,lineStyle:LineStyle.Dashed,axisLabelVisible:true,
  }));
}
function manageRuleLines(tile,ids) {
  const rules = state.rules.filter(rule => ids.includes(rule.id) && rule.enabled !== false &&
    (rule.expiresAt == null || rule.expiresAt > Date.now()));
  if (!rules.length) return;
  selectTile(tile.i);
  if (rules.length === 1) { ruleDialog(rules[0]); return; }
  const content = modal("Choose an alert to edit");
  for (const rule of rules) {
    const thresholds = rule.upperThreshold == null ? String(rule.threshold) : rule.threshold+" – "+rule.upperThreshold;
    const choice = el("button", [rule.title,rule.kind+" "+thresholds,rule.venue+" · "+rule.pair,
      rule.interval && rule.interval+"m","#"+rule.id].filter(Boolean).join(" · "));
    choice.onclick = () => {
      const current = state.rules.find(r => r.id === rule.id);
      if (current && current.enabled !== false && (current.expiresAt == null || Date.now() < current.expiresAt)) ruleDialog(current);
      else { choice.disabled = true; choice.title = "Alert is no longer armed"; }
    };
    content.append(choice);
  }
}
const chartSeries = {
  Bars:BarSeries, Area:AreaSeries, Columns:HistogramSeries, Baseline:BaselineSeries,"HLC area":LineSeries,
  Line:LineSeries, "Line with markers":LineSeries, "Step line":LineSeries
};
function displayBar(bar,a,previous) {
  if(!chartSeries[a.type]||a.type==="Bars"){
    if(synthetic.has(a.type)||["Volume candles","High-low","Bollinger Bars"].includes(a.type))
      return {...bar,color:"transparent",wickColor:"transparent",borderColor:"transparent"};
    if(a.previousColor&&previous!=null){
      const up=bar.close>=previous;
      return {...bar,color:a.body?up?a.up:a.down:"transparent",borderColor:up?a.borderUp:a.borderDown,wickColor:up?a.wickUp:a.wickDown};
    }
    return bar;
  }
  return {time:bar.time,value:bar.close,...(a.type === "Columns" && {color:bar.close >= bar.open ? a.up : a.down})};
}
function displayBars(t) {
  if (t.appearance.type !== "Heikin Ashi") return t.bars.map((bar,i)=>displayBar(bar,t.appearance,t.bars[i-1]?.close));
  let previous;
  return t.bars.map(bar=>{
    const open = previous ? (previous.open+previous.close)/2 : (bar.open+bar.close)/2;
    const close = (bar.open+bar.high+bar.low+bar.close)/4;
    previous = {time:bar.time,open,close,high:Math.max(bar.high,open,close),low:Math.min(bar.low,open,close)};
    return previous;
  });
}
function refreshEventMarkers(t) {
  const {listingEvents,liquidationEvents,priceEvents} = t.appearance;
  if (!listingEvents && !liquidationEvents && !priceEvents && !t.eventMarkers && !cell(t.i).releaseMarkers) return;
  const market = cell(t.i), markers = [];
  for (const event of latest.events) {
    if (event.venue !== market.venue || event.pair !== market.pair || event.kind === "news") continue;
    const listing = event.kind === "listing", liquidation = event.kind === "liquidation";
    if (!(listing ? listingEvents : liquidation ? liquidationEvents : priceEvents)) continue;
    const index = candleIndexAt(t.bars,eventTime(event),market.interval);
    if (index < 0) continue;
    markers.push({time:t.bars[index].time,position:"aboveBar",shape:listing ? "arrowUp" : "circle",
      color:listing ? "#62dfb7" : liquidation ? "#fc788a" : t.appearance.alertColor,
      text:listing ? "Listed" : liquidation ? "Liq" : "Alert"});
  }
  const grouped=markerGroups(markers);
  if(document.documentElement.lang!=="en")for(const marker of grouped){
    const count=marker.text.match(/^(\d+) alerts$/);
    marker.text=count?count[1]+" "+uiText("Alerts"):uiText(({Listed:"New listings",Liq:"Liquidations"})[marker.text]??marker.text);
  }
  if(market.releaseMarkers){
    const raw=localStorage.getItem("xa.next.events");
    if(t.releaseData!==raw){t.releaseData=raw;t.releaseFeed=JSON.parse(raw||"null");t.releaseKey=null;}
    const signature=JSON.stringify([t.barRevision,market.releaseMarkers,Math.floor(Date.now()/1000)]);
    if(t.releaseKey!==signature){
      t.releaseRows=calendarMarkers(t.releaseFeed,t.bars,market.interval,Date.now(),market.releaseMarkers);t.releaseKey=signature;
    }
    grouped.push(...t.releaseRows);grouped.sort((a,b)=>a.time-b.time);
  }
  const key = JSON.stringify(grouped);
  if (t.markerKey === key) return;
  t.markerKey = key;
  if (t.eventMarkers) t.eventMarkers.setMarkers(grouped);
  else if (grouped.length) t.eventMarkers = createSeriesMarkers(t.series,grouped);
}
window.addEventListener("xa-language",()=>{
  for(const tile of tiles)if(tile.alive&&tile.appearance){
    updateCandleValues(tile);
    if(tile.series&&tile.bars?.length)refreshEventMarkers(tile);
    tile.lines?.redraw?.();
  }
});
function updateCandleValues(t){
  if(t.i===selected)readings.schedule();
  const {readout,barChange,barVolume}=t.appearance;
  let text="";
  if((readout||barChange||barVolume)&&t.quoteFormat&&t.bars.length){
    const latest=t.bars.at(-1);
    const hovered=Number.isFinite(t.hoverTime)?t.bars[candleIndexAt(t.bars,t.hoverTime*1000,cell(t.i).interval)]:null;
    const bar=hovered||latest;
    // Trade previews carry OHLC only. Volume belongs to the matching exchange candle.
    const live=t.tradeBar;
    const candle=live&&(live.time===bar.time||(!hovered&&live.time>bar.time))?live:bar;
    const parts=[];
    if(readout){
      const fmt=t.quoteFormat.format;
      parts.push("O "+fmt(candle.open),"H "+fmt(candle.high),"L "+fmt(candle.low),"C "+fmt(candle.close));
    }
    if(barChange){
      const pct=100*(candle.close-candle.open)/Math.abs(candle.open);
      parts.push(Number.isFinite(pct)?(pct>0?"+":"")+pct.toFixed(2)+"%":"—");
    }
    if(barVolume)parts.push(uiText("Vol")+" "+(candle.time===bar.time&&bar.volume!=null?formatQuoteAmount(bar.volume):"—"));
    text=parts.join("  ");
  }
  if(t.values.textContent!==text)t.values.textContent=text;
}
function updateCountdown(t,now=Date.now()){
  const badge=t.countdown,last=t.bars.at(-1);
  if(!t.appearance.countdown||!last){
    badge.hidden=true;
    return;
  }
  const span=Number(cell(t.i).interval)*60000;
  let close=last.closeTime??last.time*1000+span;
  // Continuous markets can wait for a trade before publishing the next candle.
  // Respect explicit session closes and avoid inventing bars for reference feeds.
  if(close<=now&&last.closeTime==null&&!t.reference)
    close+=(Math.floor((now-close)/span)+1)*span;
  const remaining=Math.ceil((close-now)/1000);
  if(!(remaining>0)||!Number.isFinite(remaining)){
    badge.hidden=true;
    return;
  }
  const pad=n=>String(n).padStart(2,"0");
  const hours=Math.floor(remaining/3600);
  const text=(hours?pad(hours)+":":"")+pad(Math.floor(remaining/60)%60)+":"+pad(remaining%60);
  const side=t.appearance.placement==="Left"?"left":"right";
  const width=t.chart.priceScale(side).width(),height=t.chart.paneSize(0).height;
  const y=t.series.priceToCoordinate((t.tradeBar||last).close);
  const offset=Math.ceil(t.appearance.font/2)+5;
  const top=y==null||!width?3:y+offset+16>height?y-offset-16:y+offset;
  badge.style.top=(t.host.offsetTop+Math.round(Math.max(0,Math.min(height-16,top))))+"px";
  badge.style.left=side==="left"?"0":"auto";
  badge.style.right=side==="right"?"0":"auto";
  badge.style.minWidth=width+"px";
  if(badge.textContent!==text)badge.textContent=text;
  badge.hidden=false;
}
// A large grid can otherwise invalidate thousands of overlays in one frame.
// Keep all tick state synchronous. Coalesce only the next visual update of
// unfocused, heavy charts. Map insertion order prevents starvation on bursts.
const gridPaints=new Map();
let gridPaintFrame, gridInputUntil=-Infinity, gridInputBurst=false;
function noteGridInput(){
  const now=performance.now();
  gridInputBurst=now<gridInputUntil+40;
  gridInputUntil=now+24;
}
function batchGridPaint(t){
  return t.i!==selected&&tiles.length>=16&&t.overlays.length>=8;
}
function queueGridPaint(t,part){
  let pending=gridPaints.get(t);
  if(!pending){
    pending={revision:t.revision};
    gridPaints.set(t,pending);
  }
  pending[part]=true;
  gridPaintFrame??=requestAnimationFrame(paintGridBatch);
}
function flushGridPaint(t){
  const pending=gridPaints.get(t);
  if(!pending)return;
  gridPaints.delete(t);
  if(!t.alive||pending.revision!==t.revision||!t.bars.length)return;
  try{
    const last=t.bars.at(-1);
    if(pending.trade&&t.tradeBar&&!t.reference&&!t.sessionAt&&t.appearance.type!=="Heikin Ashi"){
      const b=t.tradeBar;
      if(b.time>=last.time){
        t.series.update(displayBar(b,t.appearance,b.time>last.time?last.close:t.bars.at(-2)?.close));
        t.average?.schedule();
      }
    }
    if(pending.volume)t.volume.update(volumePoint(last,t.appearance));
    if((pending.delta||pending.studies&&!cell(t.i).script)&&cell(t.i).nextStudies?.length)renderStyledPlots(t);
  }catch(error){t.status.textContent=error.message;}
}
function paintGridBatch(){
  gridPaintFrame=undefined;
  // Reserve extra time for the first zoom or selection. Keep the usual
  // 12-chart allowance during sustained input so corrections can catch up.
  const start=performance.now(), interacting=start<gridInputUntil;
  const initial=interacting&&!gridInputBurst;
  const until=start+(initial?4:7), limit=initial?8:interacting?12:18;
  let count=0;
  for(const [t] of gridPaints){
    flushGridPaint(t);
    if(++count>=limit||performance.now()>=until)break;
  }
  if(gridPaints.size)gridPaintFrame??=requestAnimationFrame(paintGridBatch);
}
function paintTrade(t,now,force=false) {
  updateTradePreview(t,now,force);
  if(force&&t.appearance.countdown)updateCountdown(t);
  if(sessionReadout(t))updateIndicatorStatus(t);
  updateCandleValues(t);
}
function updateTradePreview(t,now,force) {
  if (t.reference || t.sessionAt || t.appearance.type==="Heikin Ashi" || !t.bars.length) return;
  const last=t.bars.at(-1), prev=t.tradeBar;
  const next=tradePreview(last,t.lastQuote,cell(t.i).interval,prev,now);
  if (!next) {
    if (prev) {
      t.tradeBar=null;
      if (prev.time>last.time) t.series.setData(displayBars(t));
      else if (prev.time===last.time) t.series.update(displayBar(last,t.appearance,t.bars.at(-2)?.close));
      t.average?.schedule();
    }
    return;
  }
  t.tradeBar=next;
  if (force || !prev || next.time!==prev.time || next.close!==prev.close ||
      next.open!==prev.open || next.high!==prev.high || next.low!==prev.low){
    if(!force&&batchGridPaint(t))queueGridPaint(t,"trade");
    else {
      t.series.update(displayBar(next,t.appearance,next.time>last.time?last.close:t.bars.at(-2)?.close));
      t.average?.schedule();
    }
  }
}
// A merged REST page shares the unchanged prefix with the displayed history.
// Only replace a single, existing bar. New buckets, repairs, transformed bars
// and trade previews in the next bucket still need a full reconciliation.
function replaceableTail(t,current,merged) {
  const n=current.length, last=current[n-1], end=merged[n-1];
  if(n<2||n!==merged.length||current!==t.bars||last.time!==end.time||
      t.sessionAt||t.reference||t.appearance.type==="Heikin Ashi"||
      last.formingUntil!==undefined||end.formingUntil!==undefined||
      (t.tradeBar&&t.tradeBar.time!==last.time)||
      t.lastQuote?.time>=(end.closeTime??end.time*1000+cell(t.i).interval*60000))return;
  for(let i=0;i<n-1;i++)if(current[i]!==merged[i])return;
  return last;
}
function paintBars(t,previousTail) {
  applyPriceFormat(t);
  attachStyleLayer(t);
  if(t.appearance.type==="Baseline"&&t.bars.length)t.series.applyOptions({baseValue:{type:"price",price:t.bars[0].open},topLineColor:t.appearance.up,bottomLineColor:t.appearance.down});
  if(previousTail&&!t.sessionAt&&!t.reference){
    const last=t.bars.at(-1), preview=t.tradeBar;
    paintTrade(t,Date.now());
    // A preview that just expired already restored the authoritative candle.
    if(!preview&&!t.tradeBar)t.series.update(displayBar(last,t.appearance,t.bars.at(-2).close));
    if(last.volume!==previousTail.volume||(last.close>=last.open)!==(previousTail.close>=previousTail.open)){
      if(batchGridPaint(t))queueGridPaint(t,"volume");
      else t.volume.update(volumePoint(last,t.appearance));
    }
    updateScaleLines(t);
    if(t.appearance.countdown)updateCountdown(t);
  }else{
    t.series.setData(displayBars(t));
    updateScaleLines(t);
    paintTrade(t,Date.now(),true);
    t.volume.setData(t.bars.map(b=>volumePoint(b,t.appearance)));
  }
  t.paper?.refresh();
  t.profile?.schedule();
  t.average?.schedule();
  refreshEventMarkers(t);
  if(t.sessionAt)updateIndicatorStatus(t);
}
function volumePoint(b,a) {
  return {time:b.time, value:b.volume, color:fadePlotColor(b.close >= b.open ? a.volumeUp : a.volumeDown,a.volumeOpacity)};
}
function dataBadge(t,connection,reason){
  if(!t.connection){
    const badge=el("button","","chartConnection");
    badge.type="button";badge.hidden=true;badge.onclick=()=>showDataSources();
    t.market.after(badge);
    t.connection=badge;
  }
  const badge=t.connection;
  badge.hidden=!connection;
  if(!connection)return;
  badge.dataset.state=connection;badge.textContent=connection;
  badge.title=reason+" · Open Data sources";badge.setAttribute("aria-label",badge.title);
}
function clearFeedRetry(t) {
  clearTimeout(t.feedRetryTimer);
  t.feedRetryTimer=null;
  t.feedFailures=0;
  t.feedRetryAt=0;
}
function candleFailure(error) {
  const message=error.message;
  if(/is off in Data sources|data source disabled/i.test(message))
    return ["Off","Check provider settings in Data sources"];
  if(/^Unknown market$|^Reference feed does not list /.test(message))
    return ["Unknown market","Choose a listed pair or check the selected venue"];
  if(/^Market catalog unavailable/.test(message))
    return ["Catalog unavailable","Waiting for the market catalog"];
  if(/^Unsupported venue or interval|^Unsupported reference timeframe /.test(message))
    return ["Unsupported","Check the venue and choose a native interval"];
  if(/^No candles$|^No eligible base candles|^No history available/.test(message))
    return ["No history","Try a native interval or check the available dates"];
  if(/^Awaiting webhook /.test(message))
    return ["Waiting for webhook","Check the sender and the selected market mapping"];
  if([401,403].includes(error.status)||/Market data access required|requires? XIEW_/.test(message))
    return ["Access required","Check provider access in Data sources"];
  return ["Feed error",""];
}
function waitForFeed(t,venue,error) {
  clearTimeout(t.feedRetryTimer);
  if(state.disabledVenues?.includes(venue)){
    clearFeedRetry(t);
    dataBadge(t,"Off",venue+" is turned off");
    return;
  }
  const revision=t.revision;
  t.feedFailures=Math.min(6,(t.feedFailures||0)+1);
  const delay=Math.min(120000,5000*2**(t.feedFailures-1));
  t.feedRetryAt=Date.now()+delay;
  const last=t.lastQuote?.time;
  const [badge,hint]=candleFailure(error);
  const reason=[venue,error.message,hint].filter(Boolean).join(" · ");
  dataBadge(t,badge,reason+" · Retry "+new Date(t.feedRetryAt).toLocaleTimeString()+
    (last?" · Last quote "+new Date(last).toLocaleTimeString():""));
  t.feedRetryTimer=setTimeout(()=>{
    if(!t.alive||revision!==t.revision)return;
    t.feedRetryAt=0;
    if(workspacePageActive)schedule(t);
  },delay);
}
function label(t) {
  clearFeedRetry(t);
  const c = cell(t.i);
  applyAppearance(t,c);
  updateRuleLines(t);
  t.webhookTick = undefined;
  applyPriceFormat(t);
  t.market.title = c.venue + " · " + c.pair;
  dataBadge(t,"Loading","Waiting for "+c.venue+" candles");
  t.host.title = state.ruleVenues?.["candle close above"]?.includes(c.venue) ? "Shift-click to measure · Click to clear · Alt-click to maximize or restore · Alt+Shift-click a price to create an alert" : "";
  t.intervalText=intervalLabel(c.interval);
  describeChart(t);
  t.price.dataset.value = "";
  t.price.title = "Create price alert · waiting for price";
  t.price.disabled = true;
  t.price.removeAttribute("aria-label");
  delete t.price.dataset.state;
  t.tradeBar = null;t.book=null;
  t.hoverTime=undefined;
  updateCountdown(t);
  updateCandleValues(t);
  t.lastQuote = null;
  updateDay(t);
  t.quoteVersion = 0;
  t.lastCandleClose = null;
  t.webhookCandleRevision = undefined;
  t.observedCandleRevision = undefined;
  setupProfile(t);
}
const queue = new Set();
let running = 0;
const venueJobs = new Map(), pendingCandles = new Map();
const readCandlePage = candlePages(api);
const candleRequestRevisions = new WeakMap();
const candleStreamVersions = new WeakMap(), livePlots = new Set();
let plotTimer, chartSyncQueued = false;
function syncChartSubscriptions() {
  if (chartSyncQueued) return;
  chartSyncQueued = true;
  queueMicrotask(() => {
    chartSyncQueued = false;
    chartStream.setCharts(workspacePageActive && !document.hidden ? deltaSubscriptions(tiles,i=>{const c=cell(i);return presetBases.has(c.interval)?{...c,interval:sourceInterval(c)}:c}) : []);
  });
}
function scheduleLivePlot(tile) {
  if (!cell(tile.i).script&&!cell(tile.i).nextStudies?.length) return;
  livePlots.add(tile);
  plotTimer ??= setTimeout(() => {
    plotTimer = undefined;
    const batch = new Map();
    for (const t of livePlots) {
      if (t.alive) plotQueue.schedule(t,batch).catch(error => { if (t.alive) t.status.textContent = error.message; });
    }
    livePlots.clear();
  }, 1200);
}
const timing=chartTiming();
let nextClock=0;
const clock=()=>performance.timeOrigin+performance.now();
const pendingFrames=new Map();
let frameScheduled=false;
function recordTrace(key,trace,received){
  if(document.hidden)return;
  if(received>=nextClock){
    nextClock=received+60000;
    api("/api/clock").then(({time})=>timing.calibrate(received,time,clock())).catch(()=>timing.calibrate(0,0,1000));
  }
  pendingFrames.set(key,{trace,received});
  if(frameScheduled)return;
  frameScheduled=true;
  requestAnimationFrame(()=>{
    const batch=[...pendingFrames];
    pendingFrames.clear();
    frameScheduled=false;
    requestAnimationFrame(()=>{
      if(!document.hidden)for(const [market,{trace,received}] of batch)timing.frame(market,trace,received,clock());
    });
  });
}
const chartStream = chartCandleStream({delay:50,onQuotes(changes,time) {
  const received=clock();
  for (const tile of tiles) {
    const {venue,pair} = cell(tile.i);
    const quote = changes.get(venue + "/" + pair);
    if (!quote || tile.reference || !tile.quoteFormat || olderQuote(quote,tile.lastQuote)) continue;
    tile.quoteVersion = (tile.quoteVersion || 0) + 1;
    tile.lastQuote = quote;
    tile.lastCandleClose = null;
    displayQuote(tile,time);
    if(quote.trace)recordTrace(venue+"/"+pair,quote.trace,received);
  }
},onUpdate(updates, invalidated) {
  const batch = new Map();
  for (const t of tiles) {
    const market = cell(t.i), key = candleChartKey(market);
    const sourceKey=presetBases.has(market.interval)?candleChartKey({...market,interval:sourceInterval(market)}):key;
    const streamBars = updates.get(sourceKey);
    if(streamBars && sourceKey!==key && t.key===key && t.sourceBars?.length){
      const merged=mergeCandlePage(t.sourceBars,[...streamBars.values()].sort((a,b)=>a.time-b.time));
      if(merged!==t.sourceBars){
        try{setChartData(t,merged);paintBars(t);scheduleLivePlot(t);}
        catch(error){t.status.textContent=error.message;}
      }
    }
    if(t.deltaSources?.size&&applyDeltaFeed(t,updates))queueGridPaint(t,"delta");
    if (streamBars && t.key === key && t.bars.length && sourceInterval(market)===market.interval) {
      const bars = [...streamBars.values()].sort((a,b) => a.time-b.time);
      const previous = t.bars.at(-1);
      const raw=t.sourceBars??t.bars;
      const merged = mergeCandlePage(raw,bars);
      if (merged !== raw) {
        try{setChartData(t,merged);}catch(error){t.status.textContent=error.message;continue;}
        if (t.sessionAt || t.appearance.type === "Heikin Ashi" || bars[0].time < previous.time || previous.formingUntil !== undefined) paintBars(t);
        else {
          for (const bar of bars) {
            if (!t.tradeBar || bar.time>=t.tradeBar.time) t.series.update(displayBar(bar,t.appearance,t.bars.at(-2)?.close));
            t.volume.update(volumePoint(bar,t.appearance));
            if (bar.time !== previous.time) refreshEventMarkers(t);
          }
          paintTrade(t,Date.now(),true);
        }
        t.profile?.schedule();
        t.average?.schedule();
        scheduleLivePlot(t);
      }
    }
    if (invalidated.has(market.venue + "/" + market.pair)) {
      if (t.busy || queue.has(t) && t.candleBatch.has(t.candleUrl)) t.afterRefreshBatch = batch;
      else schedule(t,batch);
    }
  }
}});
let pumpQueued = false, candleBatch;
function wakeGrid() {
  if (pumpQueued) return;
  pumpQueued = true;
  queueMicrotask(() => {
    pumpQueued = false;
    pump();
  });
}
function schedule(t, pendingBatch) {
  if (t.busy && !t.rerun) return;
  // Tiles scheduled together share one fetch per venue, pair and interval,
  // including tiles that the concurrency limit starts later in the same wave.
  if (!candleBatch) {
    candleBatch = new Map();
    queueMicrotask(() => { candleBatch = undefined; });
  }
  const {venue,pair,interval} = cell(t.i);
  if (state.disabledVenues?.includes(venue)) {
    clearFeedRetry(t);
    queue.delete(t);
    t.cancelCandleWait?.();
    dataBadge(t,"Off",venue+" is turned off");
    t.status.textContent = venue+" · Off in Data sources";
    return;
  }
  if(t.feedRetryAt>Date.now())return;
  const url = "/api/candles?" + new URLSearchParams({venue,pair,interval:sourceInterval(cell(t.i)),...(t.reference && {facts:"1"})});
  if (queue.has(t) && t.candleUrl === url) return;
  t.candleUrl = url;
  t.candleBatch = pendingBatch || candleBatch;
  const pending = pendingCandles.get(url);
  if (pending) t.candleBatch.set(url, pending.promise);
  if (t.busy) return;
  queue.add(t);
  wakeGrid();
}
function pump() {
  if (pendingCandles.size) {
    const wanted = new Set(tiles.map(t => t.candleUrl));
    for (const [url, request] of pendingCandles) {
      if (wanted.has(url)) continue;
      pendingCandles.delete(url);
      request.controller.abort();
    }
  }
  const multipleVenues = tiles.some(t => cell(t.i).venue !== cell(tiles[0].i).venue);
  while (running < 8 && queue.size) {
    let next, fewest = Infinity;
    for (const tile of queue) {
      if (pendingCandles.has(tile.candleUrl)) continue;
      const venue = cell(tile.i).venue;
      if (!tile.candleBatch.has(tile.candleUrl)) {
        // Leave browser connections available for quotes and controls. In a
        // mixed grid one slow venue cannot occupy every candle request slot.
        const requestLimit = chartStream.connected ? 3 : 4;
        if (pendingCandles.size >= requestLimit) continue;
        if (multipleVenues && pendingCandles.size >= requestLimit - 1 &&
            [...pendingCandles.values()].every(active => active.venue === venue)) continue;
      }
      const jobs = venueJobs.get(venue) || 0;
      if (jobs < fewest) {
        next = tile;
        fewest = jobs;
        if (!jobs) break;
      }
    }
    if (!next) return;
    const t = next, venue = cell(t.i).venue;
    queue.delete(t);
    t.busy = true;
    venueJobs.set(venue, fewest + 1);
    running++;
    const batch = t.candleBatch;
    t.candleBatch = null;
    refresh(t, batch).finally(() => {
      t.busy = false;
      running--;
      const remaining = venueJobs.get(venue) - 1;
      if (remaining) venueJobs.set(venue, remaining); else venueJobs.delete(venue);
      if (t.alive && (t.rerun || t.afterRefreshBatch)) {
        t.rerun = false;
        schedule(t, t.afterRefreshBatch || t.candleBatch);
        t.afterRefreshBatch = null;
      }
      wakeGrid();
    });
  }
}
function batchRequest(batch, url) {
  if (!batch.has(url)) batch.set(url, api(url, {signal:AbortSignal.timeout(60000)}));
  return batch.get(url);
}
async function waitForTile(t, request) {
  try {
    return await Promise.race([request, new Promise(resolve => {
      t.cancelCandleWait = () => resolve(null);
    })]);
  } finally { t.cancelCandleWait = null; }
}
async function refresh(t, batch) {
  const c = cell(t.i),
    revision = t.revision,
    key = [c.venue, c.pair, c.interval].join("/");
  if(t.feedFailures)dataBadge(t,"Reconnecting","Retrying "+c.venue+" candles");
  try {
    const url = t.candleUrl;
    if (!batch.has(url)) {
      // Other tiles can wait in the queue for this request without using a slot.
      const controller = new AbortController();
      const request = {venue:c.venue, controller};
      request.promise = readCandlePage(url, {signal:AbortSignal.any([controller.signal, AbortSignal.timeout(60000)])}).finally(() => {
        if (pendingCandles.get(url) === request) pendingCandles.delete(url);
        wakeGrid();
      });
      pendingCandles.set(url, request);
      candleStreamVersions.set(request.promise,chartStream.version);
      candleRequestRevisions.set(request.promise, t.observedCandleRevision);
      batch.set(url, request.promise);
    }
    // Detach a tile immediately when it changes market. Other tiles may still
    // need the same slow request, and can continue waiting for its result.
    const candleRequest = batch.get(url);
    const page = await waitForTile(t, candleRequest);
    if (!t.alive || revision !== t.revision || !page) return;
    const input=withoutExpiredForming(page.bars??page);
    const step=sourceInterval(c);
    const policy=policyFor(c);
    const calendar=policy?tradingCalendar(resolveCalendar(c),policy.market,policy.extended):undefined;
    const checked=expectsBuckets(c.venue,step)
      ? await repairPage(input,step,calendar,before=>waitForTile(t,batchRequest(batch,url+"&before="+before)))
      : canonicalRows(input);
    if(!checked||!t.alive||revision!==t.revision)return;
    t.historyIssues=[];
    const alternative=checked.bars.find(b=>b.historyProvider);
    if(alternative)t.historyIssues.push("History · "+alternative.historyProvider);
    if(checked.conflicts.length)t.historyIssues.push("Conflicting final candles · "+checked.conflicts.length+" withheld");
    if(checked.unresolved?.length)t.historyIssues.push("Missing candles · "+checked.unresolved.reduce((n,g)=>n+g.missing,0));
    const current = t.key === key ? t.sourceBars??t.bars : [];
    const priorFinal=current.filter(b=>b.final && b.time>=checked.bars[0]?.time && b.time<=checked.bars.at(-1)?.time);
    if(priorFinal.length){
      const guarded=canonicalRows([...priorFinal,...checked.bars]);
      if(guarded.conflicts.length)t.historyIssues.push("Conflicting final revisions · "+guarded.conflicts.length+" withheld");
      checked.conflicts.push(...guarded.conflicts);
      checked.bars=guarded.bars.filter(b=>!checked.conflicts.includes(b.time));
    }
    const bars=checked.bars;
    if (page.pine) {
      const product = state.catalogs[c.venue]?.find(p => p.pair === c.pair);
      if (product?.reference) product.pine = page.pine;
    }
    if (!bars.length) throw Error("No candles");
    clearFeedRetry(t);
    if(!["Offline","Stale","Delayed"].includes(t.connection?.dataset.state))dataBadge(t,null);
    const retained=checked.conflicts.length?current.filter(b=>!checked.conflicts.includes(b.time)):current;
    const merged = chartStream.reconcile(presetBases.has(c.interval)?candleChartKey({...c,interval:step}):key,candleStreamVersions.get(candleRequest),retained,bars);
    if (t.lastHistoryTime !== undefined && bars[0].time > t.lastHistoryTime)
      (t.gaps ??= []).push({after:t.lastHistoryTime, before:bars[0].time});
    t.lastHistoryTime = bars.at(-1).time;
    if (merged !== current || t.sessionAt) {
      const anchor=checked.repaired&&t.rangeReady?readView(t,t.viewLayout):null;
      const tail=replaceableTail(t,current,merged);
      setChartData(t,merged);
      paintBars(t,tail);
      if(anchor)applyView(t,anchor);
    } else applyPriceFormat(t);
    if (t.key !== key) {
      const range=t.preservedRange;
      const axis=t.chart.timeScale();
      if(range&&range.from>=t.bars[0].time){
        const from=axis.timeToIndex(range.from,true);
        const last=axis.timeToIndex(Math.max(t.tradeBar?.time||0,t.bars.at(-1).time),true);
        const margin=Math.max(t.appearance.rightBars,t.spanMargin??0);
        if(range.live&&margin&&from!=null&&last!=null&&from<=last)
          axis.setVisibleLogicalRange({from,to:last+margin});
        else axis.setVisibleRange({from:range.from,to:range.to});
      }else defaultCandleRange(t);
      t.preservedRange=null;
      t.key = key;
      const view=savedView(c,key,t.viewLayout);
      if(view){
        if(!view.live && view.from<t.bars[0].time){
          t.status.textContent="Restoring chart history…";
          t.restoring=true;
          await loadChartHistory(t,true,view);
          if(!t.alive || revision!==t.revision)return;
        }
        if(t.restoring!==false && !restoreSavedView(t,view)){
          toast("Saved range unavailable · use Earlier bars to continue");
        }
        t.restoring=null;
      }
      t.rangeReady=true;
    }
    for (let pages = 0; t.gaps?.length && pages < 4; pages++) {
      const gap = t.gaps[0];
      t.status.textContent = c.venue + " · Recovering candle history";
      const recovered = await recoverCandleGap(gap, sourceInterval(c) * 60, before =>
        waitForTile(t, batchRequest(batch, url + "&before=" + before)));
      if (!t.alive || revision !== t.revision || !recovered) return;
      const raw=t.sourceBars??t.bars;
      const filled = mergeCandlePage(raw, recovered.bars);
      if (filled !== raw) {
        setChartData(t,filled);
        paintBars(t);
      }
      if (recovered.complete) t.gaps.shift();
      else gap.before = recovered.before;
    }
    if (t.gaps?.length) return;
    t.webhookCandleRevision = candleRequestRevisions.get(candleRequest);
    if (t.bars[0].time < bars[0].time) t.historyFrom = t.bars[0].time;
    if(!c.script&&c.nextStudies?.length&&batchGridPaint(t)){
      if(t.nativeRevision!==t.barRevision)queueGridPaint(t,"studies");
      else updateIndicatorStatus(t);
      return;
    }
    if(c.script||!c.nextStudies?.length)updateIndicatorStatus(t);
    if (c.script||c.nextStudies?.length) plotQueue.schedule(t,batch).catch(error => {
      if (t.alive && revision === t.revision) t.status.textContent = "Pine · " + error.message;
    });
  } catch (e) {
    if (t.alive && revision === t.revision) {
      t.status.textContent=c.venue+" · "+e.message;
      waitForFeed(t,c.venue,e);
    }
  }
}
addEventListener("storage", (e) => {
  if (e.key?.startsWith("xiew.inputs/") || e.key?.startsWith("xiew.tileInputs/"))
    for (const t of tiles)
      if (chartScripts(cell(t.i)).some(id => e.key === inputKey(id,t.i) ||
          (e.key === inputKey(id) && localStorage.getItem(inputKey(id,t.i)) === null))) reset(t);
});
const plotQueue = createPlotQueue((t,batch) => {
  if (!t.alive || !t.bars.length) return;
  const id = cell(t.i).script;
  if (id) return plot(t,id,t.bars,batch);
  if(cell(t.i).nextStudies?.length)renderStyledPlots(t);
});
async function plot(t, id, bars, batch) {
  const scripts = chartScripts(cell(t.i));
  const market = {...cell(t.i),tick:t.tick};
  const key =
    JSON.stringify(scripts.map(script => [script, storedInputs(script,t.i)])) +
    "|" +
    id +
    "|" +
    t.key +
    "|" +
    t.barRevision + "|" + market.tick + "|" + JSON.stringify(state.catalogs[market.venue]?.find(p => p.pair === market.pair)?.pine);
  const previous = t.plotAttempt;
  if (previous?.key === key && (previous.error ? Date.now() < previous.retryAt : !previous.usesSecondary)) return;
  const attempt = {key, failures: previous?.key === key ? previous.failures : 0};
  t.plotAttempt = attempt;
  t.cancelWorker?.();
  try {
    const layers = await Promise.all(scripts.map(async script => {
      const inputs = storedInputs(script,t.i);
      if(isChartTable(script))return {id:script,inputs,chartTable:true,source:""};
      const {source,libraries} = await batchRequest(batch, "/api/script?imports=1&id=" + encodeURIComponent(script));
      return {id:script, inputs, source, libraries};
    }));
    if (!t.alive || t.plotAttempt !== attempt) return;
    const data = await calculateLayers(t,batch,layers,bars,{
      ...market,...state.catalogs[market.venue]?.find(p => p.pair === market.pair),tick:market.tick,historyFrom:t.historyFrom,
    },state.pineEvaluationSeconds);
    if (!data || !t.alive || t.plotAttempt !== attempt) return;
    if (data.error) throw Error(data.error);
    attempt.usesSecondary = data.usesSecondary;
    t.lastPlots = data;
    renderStyledPlots(t);
  } catch (e) {
    if (!t.alive || t.plotAttempt !== attempt) return;
    attempt.error = "Pine · " + e.message;
    attempt.failures++;
    attempt.retryAt = Date.now() + Math.min(120000, 5000 * 2 ** (attempt.failures - 1));
    t.status.textContent = attempt.error;
  } finally {
    if(tab==="objects"&&t.alive&&t.plotAttempt===attempt)
      $("panel").querySelectorAll(".treeGroup")[t.i]?.querySelectorAll(".treeIndicator").forEach(row=>markIndicatorError(t,row));
  }
}
function candleChart(host, dense = false, mode = "price", type = "Candles") {
  const chart = createChart(host, {
    crosshair:{mode:CrosshairMode.Normal},
    autoSize: true,
    layout: {
      attributionLogo: false,
      background: { type: ColorType.Solid, color: "#10161e" },
      textColor: "#8192a6",
      fontSize: 10,
    },
    grid: {
      vertLines: { color: "#1a2530" },
      horzLines: { color: "#1a2530" },
    },
    rightPriceScale: { borderVisible: false, visible: !dense, mode:priceScaleModes.get(mode) },
    timeScale: {
      borderVisible: false,
      timeVisible: true,
      secondsVisible: false,
      visible: !dense,
    },
  });
  const series = chart.addSeries(chartSeries[type] || CandlestickSeries, {
    upColor: "#46cfaa",
    downColor: "#ed7788",
    wickUpColor: "#46cfaa",
    wickDownColor: "#ed7788",
    borderVisible: false,
    priceFormat: { type: "price", precision: 6, minMove: 0.000001 },
  });
  return {chart, series};
}
let gridResize;
let cancelChartSwap;
function chooseChartSwap(source) {
  if(tiles.length<2 || tiles[source.i]!==source || !ownsWorkspace())return;
  cancelChartSwap?.();
  const focused=settings.focused;
  if(focused)focusSelectedChart(false);
  const controller=new AbortController();
  const overlays=[];
  const finish=()=>{
    controller.abort();
    overlays.forEach(n=>n.remove());
    cancelChartSwap=null;
    if(focused)focusSelectedChart(true);
  };
  cancelChartSwap=finish;
  const opts={capture:true,signal:controller.signal};
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();finish();}
  },opts);
  document.addEventListener("pointerdown",e=>{
    if(!overlays.includes(e.target))finish();
  },opts);
  for(const t of tiles){
    const here=t===source;
    const pick=el("button",here?"Cancel swap":"Swap with chart "+(t.i+1),"swapTarget");
    pick.type="button";
    pick.setAttribute("aria-label",pick.textContent+" · "+cell(t.i).pair);
    pick.classList.toggle("swapSource",here);
    pick.onpointerdown=e=>e.stopPropagation();
    pick.onclick=e=>{
      e.stopPropagation();
      finish();
      if(here||tiles[t.i]!==t||tiles[source.i]!==source)return;
      try{swapChartLocations(source.i,t.i,focused);}
      catch(error){toast(error.message);}
    };
    t.node.append(pick);
    overlays.push(pick);
  }
  overlays[source.i].focus({preventScroll:true});
}
function swapChartLocations(a,b,focused,record=true){
  if(switchingWorkspace||restoreCheckpoint||!ownsWorkspace())throw Error("Workspace is changing. Try again.");
  const disk=JSON.parse(localStorage.getItem(workspaceKey)||"null");
  for(const i of [a,b]){
    if(disk && JSON.stringify(disk.cells?.[i])!==JSON.stringify(cell(i)))
      throw Error("Chart changed in another window. Reload before swapping.");
  }
  for(const i of [a,b])saveRange(tiles[i],false);
  const changes=new Map();
  // Overrides are keyed by slot, including when both charts use the same Pine script.
  for(const id of new Set([...chartScripts(cell(a)),...chartScripts(cell(b))])){
    for(const key of [inputKey,styleKey]){
      const left=key(id,a), right=key(id,b);
      changes.set(left,localStorage.getItem(right));
      changes.set(right,localStorage.getItem(left));
    }
  }
  const prefs=JSON.parse(localStorage.getItem(appearanceKey)||'{"tiles":{},"common":{}}');
  const styles=prefs.tiles??={};
  const left=styles[a],right=styles[b];
  if(left===undefined)delete styles[b];else styles[b]=left;
  if(right===undefined)delete styles[a];else styles[a]=right;
  changes.set(appearanceKey,JSON.stringify(prefs));
  const cells=settings.cells.slice();
  [cells[a],cells[b]]=[cells[b],cells[a]];
  changes.set(workspaceKey,JSON.stringify({...settings,cells,selectedTile:b}));
  writeWorkspaceChanges(changes);
  if(record)timeline.remember({ids:["layout"],global:true,swap:true,layout:settings.layout,prior:a,next:b});
  try{sessionStorage.removeItem(treeUndoKey);}catch{}
  settings.cells=cells;
  selected=settings.selectedTile=b;
  treeSelection=null;activeAlert=null;
  renderGrid(focused);
  window.dispatchEvent(new Event("xa-charts-swapped"));
}
function renderGrid(restoreFocus=false) {
  cancelChartSwap?.();
  window.dispatchEvent(new Event("xa-layout-size"));
  drawings.cancel();
  $("layoutName").textContent = settings.layout;
  for (const button of $("layoutChoices").querySelectorAll("button"))
    button.setAttribute("aria-pressed", String(button.value === settings.layout));
  gridResize?.disconnect();
  for (const t of tiles) {
    t.measure?.dispose();
    t.profile?.dispose();
    t.average?.dispose();
    t.tradingSessions?.dispose();
    stopHistory(t);
    t.alive = false;
    clearDelta(t);
    gridPaints.delete(t);
    clearFeedRetry(t);
    t.xaTables?.clear();
    t.stopDrawingWatch?.();
    plotQueue.cancel(t);
    t.cancelCandleWait?.();
    t.cancelWorker?.();
    t.chart.remove();
  }
  tiles = [];
  syncChartSubscriptions();
  queue.clear();
  const grid = $("grid");
  const {rows,cols,rowTracks,columnTracks,areas} = chartLayouts.get(settings.layout);
  grid.replaceChildren();
  timeframes.replaceChildren();
  grid.style.gridTemplateColumns = trackSizes(columnTracks,cols > 4 ? 110*cols : 0);
  grid.style.gridTemplateRows = trackSizes(rowTracks,rows > 4 ? 63*rows : 0);
  grid.classList.toggle("compact", cols >= 4);
  const dense = rows >= 4 && cols >= 6;
  grid.classList.toggle("dense", dense);
  const denseCharts = new WeakMap();
  if (dense) gridResize = new ResizeObserver(entries => {
    for (const {target,contentRect} of entries) {
      const tile = denseCharts.get(target);
      if (!tile?.alive || !contentRect.width || !contentRect.height) continue;
      const priceAxis = contentRect.width >= 190, timeAxis = contentRect.height >= 90;
      if (tile.priceAxis === priceAxis && tile.timeAxis === timeAxis) continue;
      tile.priceAxis = priceAxis;
      tile.timeAxis = timeAxis;
      tile.chart.applyOptions({leftPriceScale:{visible:priceAxis&&(tile.appearance.placement==="Left"||tile.extraPriceSide==="left")},rightPriceScale:{visible:priceAxis&&(tile.appearance.placement!=="Left"||tile.extraPriceSide==="right")},timeScale:{visible:timeAxis}});
    }
  });
  for (let i = 0; i < areas.length; i++) {
    const node = el("article", "", "tile"),
      bar = el("div", "", "toolbar"),
      market = el("button"),
      day = el("span","—","dayChange"),
      host = el("div", "", "chart"),
      info = el("div","","chartInfo"),
      values = el("span","","candleValues"),
      countdown = el("span","","candleCountdown"),
      status = el("span", "", "status"),
      price = el("button", "+", "quote");
    info.append(values,status);
    countdown.setAttribute("aria-label","Countdown to bar close");
    countdown.hidden=true;
    node.style.gridArea = areas[i];
    bar.append(market,day);
    if (dense) {
      const details = el("div", "", "tileDetails");
      details.append(info,price);
      node.append(bar,details,host);
    } else {
      bar.append(price);
      node.append(bar,info,host);
    }
    node.append(countdown);
    grid.append(node);
    const priceScale = priceScaleModes.has(cell(i).priceScale) ? cell(i).priceScale : "price";
    const {chart, series} = candleChart(host,dense,priceScale,appearance(i).type);
    const volume = chart.addSeries(HistogramSeries, {
      priceScaleId: "volume",
      priceFormat: { type: "volume" },
      priceLineVisible: false,
      lastValueVisible: false,
    });
    volume
      .priceScale()
      .applyOptions({ scaleMargins: { top: 0.83, bottom: 0 } });
    series
      .priceScale()
      .applyOptions({ scaleMargins: { top: 0.15, bottom: 0.21 } });
    const t = {
      host,
      priceScale,
      volume,
      i,
      node,
      market,
      day,
      chart,
      series,
      info,values,countdown,status,dense,compactLegend:dense,
      price,
      bars: [],
      barRevision: 0,
      revision: 0,
      alive: true,
      overlays: [],
    };
    tiles.push(t);
    t.paper=paperPanel(t,()=>cell(i),el,modal,uiText);
    decorateTile(t,bar);
    if (dense) {
      t.priceAxis = t.timeAxis = false;
      denseCharts.set(host,t);
      gridResize.observe(host);
    }
    label(t);
    watchTileDrawings(t);
    node.onpointerdown = () => {
      if (selected !== i) selectTile(i);
    };
    node.addEventListener("focusin", node.onpointerdown);
    market.onclick = () => setMarket(i);
    t.openPriceAlert = (threshold, interval = cell(i).interval) => {
      const {venue, pair} = cell(i);
      const kind = t.reference || price.dataset.state === "close" ? "candle close above" : "price crossing";
      if (!Number.isFinite(threshold) || !state.ruleVenues?.[kind]?.includes(venue)) return;
      selectTile(i);
      ruleDialog(null, {kind, venue, pair, threshold:kind === "candle close above" ? priceAtTick(threshold,t.tick) : threshold, interval});
    };
    price.onclick = () => {
      if (price.disabled) return;
      if (t.reference) t.openPriceAlert(t.bars.at(-1)?.close);
      else if (price.dataset.state === "close") t.openPriceAlert(t.lastCandleClose?.price,t.lastCandleClose?.interval);
      else t.openPriceAlert(t.lastQuote?.price);
    };
    t.alertAtLevel = value => t.openPriceAlert(t.reference ? priceAtTick(value,t.tick) : chartAlertLevel(value, t.tick));
    t.manageRuleLines = ids => manageRuleLines(t,ids);
    bindChartZoom(host,chart,()=>t.bars,t);
    host.addEventListener("pointerdown",()=>{if(treeSelection){treeSelection=null;refreshObjectTree();}},true);
    drawings.bind(t);
    t.measure=bindMeasurement(host,t,()=>cell(i).interval,()=>cell(i).pair.split("-").at(-1));
    host.addEventListener("click",event=>{
      if (!event.altKey || event.shiftKey) return;
      event.preventDefault();
      selectTile(i);
      focusSelectedChart(!$("grid").classList.contains("focused"));
    });
    chart.subscribeClick(event => {
      if (event.sourceEvent?.shiftKey && !event.sourceEvent?.altKey) return;
      if (event.sourceEvent?.altKey && !event.sourceEvent?.shiftKey) return;
      if (event.paneIndex !== 0 || !event.point || !t.bars.length) return;
      if (event.sourceEvent?.altKey) t.alertAtLevel(t.series.coordinateToPrice(event.point.y));
      else {
        const {height,width} = chart.paneSize(0);
        if (event.point.x >= 0 && event.point.x < width)
          t.manageRuleLines(ruleIdsAtChartY(t.ruleLevels,p => t.series.priceToCoordinate(p),event.point.y,0,height));
      }
    });

    // A wheel gesture belongs to the hovered chart, even if another chart is selected.
    // Interval links candle duration. Only Date range can share a change in zoom.
    let previousSpan;
    const logicalSpan = () => {
      const range = chart.timeScale().getVisibleLogicalRange();
      return range && range.to - range.from;
    };
    host.addEventListener("pointerdown", () => { previousSpan = logicalSpan(); }, true);
    t.syncRange = (range,view) => {
      const wheel = t.wheelSource;
      t.wheelSource = false;
      const span = logicalSpan();
      const zoom = wheel || (span != null && previousSpan != null && Math.abs(span - previousSpan) > 1e-6);
      previousSpan = span;
      if (
        !range ||
        syncLock ||
        (i !== selected && !wheel) ||
        !(settings.sync["Date range"] || (settings.sync.Time && !zoom))
      )
        return;
      syncLock = true;
      try {
        const tx=syncTargets(tiles.map(t=>cell(t.i)),i,"Range");
        const live=view?.live;
        for (const n of tiles) {
          if (!n.bars.length || !tx.receivers.includes(n.i)) continue;
          n.lastSync=tx;
          const axis = n.chart.timeScale(), old = axis.getVisibleRange();
          const next =
            settings.sync["Date range"] || !old
              ? range
              : { from: range.to - (old.to - old.from), to: range.to };
          // A timestamp range cannot represent blank bars beyond the latest candle.
          // Align linked live charts in logical coordinates, keeping each one's own
          // padding. Historical navigation still follows the exact time range.
          const margin=Math.max(n.appearance.rightBars,n.spanMargin??0);
          if(live&&margin>0){
            const edge=Math.max(n.tradeBar?.time||0,n.bars.at(-1).time);
            const last=axis.timeToIndex(edge,true);
            const prior=axis.getVisibleLogicalRange();
            const to=last+margin;
            const from=settings.sync["Date range"]||!prior
              ? axis.timeToIndex(next.from,true) : to-(prior.to-prior.from);
            if(last!=null&&from!=null&&next.from<=edge){
              axis.setVisibleLogicalRange({from:Math.min(from,last-1),to});
              continue;
            }
          }
          axis.setVisibleRange(next);
        }
      } finally {
        syncLock = false;
      }
    };
    t.syncCrosshair = (time,price) => {
      if (syncLock || i !== selected || !settings.sync.Crosshair) return;
      syncLock = true;
      try {
        const tx=syncTargets(tiles.map(t=>cell(t.i)),i,"Crosshair");
        for (const n of tiles) {
          if (n === t) continue;
          const linked = Number.isFinite(time) && tx.receivers.includes(n.i);
          if(linked)n.lastSync=tx;
          if (!linked && !n.linkedCrosshair) continue;
          const bar = linked ? n.bars[candleIndexAt(n.bars,time * 1000,cell(n.i).interval)] : null;
          applyLinkedCrosshair(n,bar,price);
        }
      } finally {
        syncLock = false;
      }
    };
    // Persist separator drags relative to the price pane, independently of window size.
    let paneRatios;
    const measurePanes=()=>chart.panes().map(p=>p.getStretchFactor()/chart.panes()[0].getStretchFactor());
    t.host.addEventListener("pointerdown",()=>{paneRatios=t.nextPaneSlots?.size?measurePanes():null},true);
    t.host.addEventListener("pointerup",()=>{
      if(!paneRatios||!t.alive||cell(i).nextMaxPane)return;
      const initial=paneRatios;paneRatios=null;
      requestAnimationFrame(()=>{
        if(!t.alive)return;
        const ratios=measurePanes(),c=cell(i);
        if(initial.length!==ratios.length||!ratios.some((r,j)=>Math.abs(r-initial[j])>.0001))return;
        const before={nextPanes:structuredClone(c.nextPanes)};
        for(const [id,j] of t.nextPaneSlots){
          if(ratios[j]>0)((c.nextPanes??={})[id]??={}).weight=Math.max(.01,Math.min(20,ratios[j]));
        }
        recordChartEdit(t,before);save();scheduleLegends(t)
      })
    },true);
    const alignReadout=()=>{
      scheduleLegends(t);
      if(!t.alive || dense)return;
      const left=t.chart.options().leftPriceScale.visible?t.chart.priceScale("left").width():0;
      info.style.marginLeft=left+"px";
      info.style.maxWidth=Math.max(0,t.chart.paneSize(0).width-12)+"px";
    };
    let priorWidth=chart.timeScale().width();
    chart.timeScale().subscribeSizeChange(width=>{
      alignReadout();
      if(width===priorWidth)return;
      priorWidth=width;
      // Unmaximizing a chart can shrink the scale below the configured
      // padding. Only correct a clamped live edge, never a historical pan.
      if(!width||!t.rangeReady||!(t.appearance.rightBars||t.spanMargin))return;
      const revision=t.revision;
      requestAnimationFrame(()=>{
        if(!t.alive||!t.rangeReady||revision!==t.revision||!t.host.clientWidth)return;
        const margin=Math.max(t.appearance.rightBars,t.spanMargin??0);
        const view=readView(t,t.viewLayout);
        if(!view?.live||view.span>1.001||view.margin>=margin-.001)return;
        view.width=margin+Math.max(1,t.liveSpan??view.span);
        view.margin=margin;
        applyView(t,view);
      });
    });
    t.viewLayout=settings.layout;
    t.saveRange=()=>saveRange(t);
    t.interruptRestore=()=>{
      noteGridInput();
      finishViewRestore(t);
      if(t.restoring){
        t.restoring=false;
        stopHistory(t);
        if(t.historyFrom)paintBars(t);
        t.rangeReady=true;
      }
    };
    t.host.addEventListener("pointerdown",t.interruptRestore,true);
    t.host.addEventListener("wheel",t.interruptRestore,{passive:true,capture:true});
    chart.timeScale().subscribeVisibleLogicalRangeChange(() => {
      if (!t.rangeReady || !t.alive || t.rangeFrame!=null)return;
      t.rangeFrame=requestAnimationFrame(()=>{
        t.rangeFrame=null;
        if(!t.rangeReady || !t.alive || !t.bars.length)return;
        const range=chart.timeScale().getVisibleRange();
        if(!range)return;
        const view=readView(t,t.viewLayout);
        if(view?.live&&view.span>1.001)t.liveSpan=view.span;
        if(t.updatePlotModes?.())updateIndicatorStatus(t);
        t.syncRange(range,view);
        if(i===selected&&cell(i).autoHistory&&!t.historyBusy&&!t.historyEnd&&
            range.from<=t.bars[Math.min(3,t.bars.length-1)].time&&Date.now()>(t.pageAfter||0)){
          t.pageAfter=Date.now()+1800;
          loadChartHistory(t,true);
        }
        if(cell(i).rememberRange){
          clearTimeout(t.rangeTimer);
          t.rangeTimer=setTimeout(t.saveRange,200);
        }
      });
    });
    chart.subscribeCrosshairMove((p) => {
      t.syncCrosshair(p.time,p.paneIndex===0 && p.point ? priceAtTick(t.series.coordinateToPrice(p.point.y),chartTick(t)) : undefined);
      t.hoverTime=p.time;
      if(sessionReadout(t)||(t.appearance.indicatorValues||t.hasEci)&&(t.lastPlots||cell(i).nextStudies?.length))updateIndicatorStatus(t);
      updateCandleValues(t);
    });
    schedule(t);
  }
  selectTile(Math.min(selected, tiles.length - 1));
  focusChart.disabled = tiles.length < 2;
  focusSelectedChart(restoreFocus);
  save();
}
for (const name of chartLayouts.keys()) opt($("layout"), name);
$("layout").value = settings.layout;
$("layout").onchange = (e) => {
  for(const t of tiles)saveRange(t,false);
  if(settings.layout!==e.target.value)timeline.remember({ids:["layout"],global:true,prior:settings.layout,next:e.target.value});
  settings.layout = e.target.value;
  renderGrid();
};
const groupsByCount = new Map();
for (const [value,{rows,cols,rowTracks,columnTracks,areas}] of chartLayouts) {
  const count = areas.length;
  if (!groupsByCount.has(count)) {
    const group = el("div", "", "layoutGroup");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", count + (count === 1 ? " chart" : " charts"));
    group.append(el("span", String(count)),el("div","","layoutButtons"));
    groupsByCount.set(count,group);
  }
  const button = el("button"), preview = el("span", "", "layoutPreview");
  button.value = value;
  button.title = value.includes(" · ") ? value : rows + (rows === 1 ? " row" : " rows") + " × " + cols + (cols === 1 ? " column" : " columns");
  button.setAttribute("aria-label",button.title);
  preview.setAttribute("aria-hidden","true");
  preview.style.gridTemplate = trackSizes(rowTracks) + " / " + trackSizes(columnTracks);
  for (let i = 0; i < count; i++) {
    const tile = el("i");
    tile.style.gridArea = areas[i];
    const [row,col] = areas[i].split("/");
    if (row !== "1") tile.style.borderTop = "1px solid currentColor";
    if (col !== "1") tile.style.borderLeft = "1px solid currentColor";
    preview.append(tile);
  }
  button.append(preview);
  button.onclick = () => {
    $("layoutPicker").open = false;
    $("layoutPicker").querySelector("summary").focus();
    if ($("layout").value === value) {
      focusSelectedChart(false);
      return;
    }
    $("layout").value = value;
    $("layout").dispatchEvent(new Event("change"));
  };
  groupsByCount.get(count).lastElementChild.append(button);
}
for (const [,group] of [...groupsByCount].sort(([a],[b])=>a-b)) $("layoutChoices").append(group);
for (const menu of [$("layoutPicker"), $("sync")]) {
  menu.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.open) {
      event.stopPropagation();
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  const closeOutside = event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  };
  // Capture before drawing tools consume the event. Click also covers keyboard activation.
  document.addEventListener("pointerdown", closeOutside, true);
  document.addEventListener("click", closeOutside, true);
}
const syncDescriptions = {
  "Chart settings":"Apply chart appearance changes to the selected group.",
  "Indicator settings":"Keep edits to the same active indicator in sync across this group.",
  "Status line":"Show or hide status together across the selected group.",
  "Candle type":"Change chart style together within the selected group.",
  "Price scale":"Change linear, logarithmic, percentage or indexed scales together within the selected group.",
  Symbol: "Applies the selected chart’s exchange and pair to charts in its group.",
  Interval: "Interval links candle durations. Date range links zoom.",
  Crosshair: "Follows the same time and price. Prices outside another chart’s scale only show the time guide.",
  Time: "Aligns the right edge of charts in the same group. Each keeps its time span unless Date range is on.",
  "Date range": "Copies both ends of the visible time range to charts in the same group.",
};
for (const [key,description] of Object.entries(syncDescriptions)) {
  const controls = [];
  for (const menu of [$("layoutSync"), $("syncOptions")]) {
    const row = el("div","","syncRow"), label = el("label",key), checkbox = el("input");
    const help = el("button","i","syncHelp"), text = el("p",description,"syncHint");
    checkbox.id = menu.id + "-" + key.replace(" ","-");
    label.htmlFor = checkbox.id;
    text.id = checkbox.id + "-help";
    checkbox.setAttribute("aria-describedby",text.id);
    help.type = "button";
    help.setAttribute("aria-label","About " + key + " sync");
    help.setAttribute("aria-controls",text.id);
    help.setAttribute("aria-expanded","false");
    text.hidden = true;
    help.onclick = () => {
      const show = text.hidden;
      const previous = menu.querySelector(".syncHelp[aria-expanded=true]");
      if (previous) {
        previous.setAttribute("aria-expanded","false");
        $(previous.getAttribute("aria-controls")).hidden = true;
      }
      text.hidden = !show;
      help.setAttribute("aria-expanded",String(show));
    };
    row.onkeydown = event => {
      if (event.key === "Escape" && !text.hidden) {
        event.stopPropagation();
        text.hidden = true;
        help.setAttribute("aria-expanded","false");
        help.focus();
      }
    };
    checkbox.type = "checkbox";
    const refresh = () => { checkbox.checked = !!settings.sync[key]; };
    refresh();
    menu.closest("details").addEventListener("toggle", refresh);
    controls.push(checkbox);
    checkbox.onchange = () => {
      settings.sync[key] = checkbox.checked;
      if (checkbox.checked && ["Status line","Chart settings"].includes(key)) syncAppearance(key);
      if (checkbox.checked && key==="Indicator settings") {
        try{syncIndicatorGroup(tiles[selected]);}
        catch(error){
          settings.sync[key]=checkbox.checked=false;
          toast(error.message);
        }
      }
      if (checkbox.checked && key === "Candle type") $("chartType").onchange({target:$("chartType")});
      if (checkbox.checked && key === "Price scale") $("priceScale").onchange();
      if (key === "Crosshair" && !checkbox.checked) clearLinkedCrosshairs();
      for (const control of controls) control.checked = checkbox.checked;
      save();
    };
    row.append(label,help,checkbox,text);
    menu.append(row);
  }
}
function studyContext(origin){
  return {cell,styleKey,inputKey,save,reset,renderStyledPlots,chartScripts,storedInputs,plotStyle,
    beginEdit:(targets,ids)=>beginEdit(targets,ids,null,objectFields,[],origin.i)};
}
function commitIndicatorPlans(origin,plans){
  if(!plans.length)return;
  applyPlans(studyContext(origin),plans);
  for(const {tile,patch} of plans){
    if(!("script" in patch)&&["vrvp","tradingSessions","visibleAverage"].some(key=>key in patch))setupProfile(tile);
  }
  refreshObjectTree();
}
function syncIndicatorGroup(origin){
  if(!origin)return;
  const src=cell(origin.i),active=chartScripts(src),x=studyContext(origin),plans=[];
  const targets=tiles.filter(tile=>tile!==origin&&sameChartGroup(origin.i,tile.i));
  const groups=layoutStudies([origin,...targets].map(tile=>[tile.i,cell(tile.i)]));
  for(const tile of targets){
    const c=cell(tile.i);
    try{
      const shared=chartScripts(c).filter(id=>active.includes(id)&&!lockedItem(c,"i/"+id));
      const edits=shared.map(id=>({id,inputs:storedInputs(id,origin.i),style:plotStyle(id,origin.i)}));
      const plan=planPineSync(x,origin,tile,edits);
      const patch=plan.patch;
      const matching=groups.filter(g=>g.owner===origin.i&&g.members.has(tile.i)&&!lockedItem(c,"n/"+g.members.get(tile.i).id));
      if(matching.length)Object.assign(patch,planStudySelection(c,tile.i,new Set(matching),{scripts:plan.layers}));
      if(src.visibleAverage&&c.visibleAverage&&!lockedItem(c,"i/"+VAP)){
        patch.visibleAverage=c.visibleAverage;
        copyAverageSettings(patch,src.visibleAverage);
      }
      if(src.vrvp&&c.vrvp&&!lockedItem(c,"i/"+VRVP))patch.vrvp=structuredClone(src.vrvp);
      if(src.tradingSessions&&c.tradingSessions&&!lockedItem(c,"i/"+SESSIONS)){
        patch.tradingSessions=c.tradingSessions;
        copySessionSettings(patch,src.tradingSessions);
      }
      if(plan.items.length||Object.keys(patch).length)plans.push(plan);
    }catch(error){throw Error("Chart "+(tile.i+1)+" · "+error.message);}
  }
  commitIndicatorPlans(origin,plans);
}
function setLiveMargin(view,margin){
  if(!view?.live)return;
  // The chart clamps rightOffset to the viewport width minus two candles.
  // Expand a tight view just enough to keep the candles already in it.
  if(view.width>0){
    if(view.width<margin+1)view.width=margin+Math.max(1,view.width-view.margin);
    view.span=view.width-margin;
  }
  view.margin=margin;
}
function saveMargins(indices,margin){
  // Remember view stores a separate live offset for each market and layout.
  // Leave historical anchors and the user's zoom untouched where possible.
  for(const [i,c] of settings.cells.entries()){
    if(!c||indices&&!indices.includes(i))continue;
    for(const view of [c.view,...(c.views??[])])setLiveMargin(view,margin);
    if(tiles[i])finishViewRestore(tiles[i]);
  }
  save();
}
const syncAppearance=chartTools({uiText,saveMargins,syncPrefs:(key,a,b)=>settings.sync[key] && sameChartGroup(a,b),syncType:(a,b)=>settings.sync["Candle type"] && sameChartGroup(a,b),tiles:()=>tiles,selected:()=>selected,cell,modal,el,refresh(t) {
  const type = appearance(t.i).type;
  const view=t.rangeReady&&t.bars.length?readView(t,t.viewLayout):null;
  t.quoteFormat = null;
  if (t.i === selected) {
    $("chartType").value = type;
    $("toggleStatus").setAttribute("aria-pressed",String(appearance(t.i).status));
  }
  if (t.appearance.type !== type) {
    t.tradeBar=null;
    if (selected === t.i) drawings.cancel();
    t.measure?.clear();
    t.profile?.dispose();
    t.profile=null;
    t.average?.dispose();
    t.average=null;
    t.tradingSessions?.dispose();
    t.tradingSessions=null;
    const old = t.series;
    t.series = t.chart.addSeries(chartSeries[type] || CandlestickSeries,{priceFormat:old.options().priceFormat});
    t.scaleLines=[];t.scaleKey=null;
    t.ruleLines = [];
    t.ruleLineKey = null;
    t.lines = null;
    t.pineMarkers?.detach();
    t.pineMarkers = null;
    t.eventMarkers?.detach();
    t.eventMarkers = t.markerKey = null;
    applyAppearance(t,cell(t.i));
    paintBars(t);
    if (t.lastPlots || cell(t.i).nextStudies?.length) renderStyledPlots(t);
    t.chart.removeSeries(old);
    setupProfile(t);
    watchTileDrawings(t);
  } else {
    applyAppearance(t,cell(t.i));
    paintBars(t);
    if(t.lastPlots || cell(t.i).nextStudies?.length)renderStyledPlots(t);
  }
  if(view){
    setLiveMargin(view,Math.max(t.appearance.rightBars,t.spanMargin??0));
    applyView(t,view);
  }
  applyPriceFormat(t);
  refreshEventMarkers(t);
  updateRuleLines(t);
  updateIndicatorStatus(t);
  refreshObjectTree();
}});
function checkbox(parent,text,checked=false) {
  const label = el("label"), input = el("input");
  input.type = "checkbox";
  input.checked = checked;
  label.append(input,document.createTextNode(text));
  parent.append(label);
  return input;
}
$("indicators").onclick = () => {
  const t = tiles[selected];
  if (!t) return;
  const market = cell(t.i);
  const active = chartScripts(market);
  const controls = el("section","","indicatorSync"), targets = new Map();
  const owners = new Map(), chosen = new Set(), rows = el("section","","layerRows");
  const orderedTiles=[t,...tiles.filter(other=>other!==t)];
  const selectedStudies=new Set();
  const invalid=new Map();
  const studies=layoutStudies(orderedTiles.map(tile=>[tile.i,cell(tile.i)]),nativeKinds.map(nativeDefaults),
    (index,reason)=>invalid.set(index,reason));
  const activeStudies=studies.filter(g=>g.members.size);
  for (const tile of orderedTiles) {
    for (const id of activeIndicators(cell(tile.i))) {
      if (!owners.has(id)) owners.set(id,[]);
      owners.get(id).push(tile);
    }
  }
  const all = el("button","Select all active"), none = el("button","Clear selection");
  const every = el("button","All charts"), others = el("button","All other charts"), clear = el("button","Clear charts");
  const add = el("button","Add selected","accent"), remove = el("button","Remove selected");
  const feedback = el("small"), chartList = el("section","","layerTargets");
  const copy = checkbox(controls,"Copy inputs from the focused chart or first active chart",true);
  controls.prepend(el("b","Active across layout · "+(owners.size+activeStudies.length)),all,none,rows,
    el("b","Destination charts"),every,others,clear,chartList);
  const network=el("button","Network data");
  network.onclick=()=>{
    $("modal").close();
    dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Studies",openNetwork:true}}));
  };
  for(const [index,reason] of invalid){
    const issue=el("small","Chart "+(index+1)+" · "+reason+" · Review its studies in the Object tree.");
    issue.setAttribute("role","alert");
    controls.append(issue);
  }
  controls.append(add,remove,feedback,network);
  const origins=new Map([...owners].filter(([id])=>!isRangeIndicator(id)).map(([id,list])=>[id,list.map(tile=>tile.i)]));
  function layerPlan(tile,scripts,native,removing){
    const c=cell(tile.i),selected=new Set([...scripts].filter(id=>!isRangeIndicator(id)));
    if(invalid.has(tile.i)&&native.size)throw Error(invalid.get(tile.i)+" · Review its studies in the Object tree.");
    return planIndicatorLayers(c,tile.i,chartScripts(c),selected,native,{
      owners:origins,read:storedInputs,copy:copy.checked,remove:removing
    });
  }
  copy.onchange=updateActions;
  function updateActions() {
    const dest = tiles.filter(tile=>targets.get(tile)?.checked);
    const count=chosen.size+selectedStudies.size;
    feedback.textContent = count+" selected · "+dest.length+" charts";
    add.disabled = !count || !dest.length;
    const required=new Set();
    if(!add.disabled)for(const tile of dest){
      try{
        for(const id of layerPlan(tile,chosen,selectedStudies,false).required)required.add(id);
      }catch(error){
        feedback.textContent="Chart "+(tile.i+1)+" · "+error.message;
        add.disabled=true;
        break;
      }
    }
    if(required.size&&!add.disabled)feedback.textContent+=" · Required sources · "+[...required].join(", ");
    remove.disabled = !dest.some(tile=>activeIndicators(cell(tile.i)).some(id=>chosen.has(id)&&!lockedItem(cell(tile.i),"i/"+id))||
      [...selectedStudies].some(g=>g.members.has(tile.i)&&!lockedItem(cell(tile.i),"n/"+g.members.get(tile.i).id)));
  }
  function pick(id) {
    const check = el("input");
    check.type = "checkbox";
    check.dataset.script = id;
    check.checked = chosen.has(id);
    check.setAttribute("aria-label","Select "+id);
    check.onchange = ()=>{
      if (check.checked) chosen.add(id); else chosen.delete(id);
      paintSelection();
    };
    return check;
  }
  function paintSelection() {
    for (const check of $("content").querySelectorAll(".scriptChoice input[data-script]"))
      check.checked = chosen.has(check.dataset.script);
    const checked=new Set([...selectedStudies].map(g=>g.key));
    for(const input of $("content").querySelectorAll(".scriptChoice input[data-native]"))
      input.checked=checked.has(input.dataset.native);
    rows.replaceChildren();
    for (const id of new Set([...owners.keys(),...chosen])) {
      const tilesUsing = owners.get(id) || [];
      const row = el("div"), label = el("label"), text = el("span",id);
      text.append(el("small",tilesUsing.length ? "Charts "+tilesUsing.map(tile=>tile.i+1).sort((a,b)=>a-b).join(", ") : "New from library"));
      label.append(pick(id),text);
      row.append(label);
      if (tilesUsing.includes(t)) {
        const edit = el("button","Settings");
        edit.setAttribute("aria-label","Settings for "+id);
        edit.onclick = ()=>editIndicator(t,id);
        row.append(edit);
        const quick = el("button","Remove from chart "+(t.i+1));
        quick.setAttribute("aria-label","Remove "+id+" from chart "+(t.i+1));
        quick.onclick=()=>apply(true,[t],new Set([id]),new Set());
        quick.disabled=edit.disabled=!!lockedItem(market,"i/"+id);
        row.append(quick);
      }
      rows.append(row);
    }
    for(const group of new Set([...activeStudies,...selectedStudies])){
      const s=group.style;
      const name=isNetwork(s.kind)?dailyLabel(s,networkAsset(cell(group.owner).pair)):isBooker(s.kind)?bookerLabel(s):cciLabel(s);
      const source=group.parent?cciLabel(group.parent.style):sourceBinding(s.source).kind==="pine"?sourceBinding(s.source).title:s.source;
      const title=name+(group.slot>1?" #"+group.slot:"")+" · "+source;
      const row=el("div"),label=el("label"),text=el("span",title),check=el("input");
      check.type="checkbox";
      check.checked=selectedStudies.has(group);
      check.setAttribute("aria-label","Select "+title);
      check.onchange=()=>{
        if(check.checked)selectedStudies.add(group);else selectedStudies.delete(group);
        paintSelection();
      };
      const charts=[...group.members.keys()].sort((a,b)=>a-b).map(i=>i+1);
      text.append(el("small",charts.length?"Charts "+charts.join(", ")+" · Native study":"New built-in"));
      label.append(check,text);
      row.append(label);
      const current=group.members.get(t.i);
      if(current){
        const edit=el("button","Settings"),quick=el("button","Remove from chart "+(t.i+1));
        edit.setAttribute("aria-label","Settings for "+title);
        edit.onclick=()=>{
          $("modal").close();
          window.dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Studies",editStudy:current.id}}));
        };
        quick.setAttribute("aria-label","Remove "+title+" from chart "+(t.i+1));
        quick.onclick=()=>apply(true,[t],new Set(),new Set([group]));
        quick.disabled=edit.disabled=lockedItem(market,"n/"+current.id);
        row.append(edit,quick);
      }
      rows.append(row);
    }
    if (!rows.childElementCount) rows.append(el("p","Check scripts in the library to add them to multiple charts."));
    updateActions();
  }
  for (const tile of tiles) {
    const c = cell(tile.i);
    const check = checkbox(chartList,"Chart "+(tile.i+1)+" · "+c.venue+" "+c.pair+" · "+c.interval+"m"+(tile===t?" · focused":""));
    check.onchange = updateActions;
    targets.set(tile,check);
  }
  all.onclick = ()=>{owners.forEach((_,id)=>chosen.add(id));activeStudies.forEach(group=>selectedStudies.add(group));paintSelection();};
  none.onclick = ()=>{chosen.clear();selectedStudies.clear();paintSelection();};
  function selectCharts(matches) {
    targets.forEach((check,tile)=>check.checked=matches(tile));
    updateActions();
  }
  every.onclick = ()=>selectCharts(()=>true);
  others.onclick = ()=>selectCharts(tile=>tile!==t);
  clear.onclick = ()=>selectCharts(()=>false);
  function apply(removing,dest=tiles.filter(tile=>targets.get(tile)?.checked),scripts=chosen,native=selectedStudies) {
    // Snapshot inputs before changing any destination. Even the focused
    // chart can be a destination and a source in the same operation.
    const plans=[];
    for(const tile of dest){
      const c=cell(tile.i),before=chartScripts(c);
      try{
        const {layers,changes}=layerPlan(tile,scripts,native,removing);
        const removed=new Set(before.filter(id=>!layers.includes(id)));
        if(removing){
          const studyIds=new Set([...native].map(g=>g.members.get(tile.i)?.id)
            .filter(id=>id&&!lockedItem(c,"n/"+id)));
          checkSourceRemoval(c,tile.i,before,removed,studyIds,storedInputs);
        }
        const patch=native.size||removed.size&&c.nextStudies?.length
          ? planStudySelection(c,tile.i,native,{remove:removing,copy:copy.checked,scripts:layers}) : {};
        for(const id of removed){
          patch.nextPanes??={...c.nextPanes};
          patch.treeMeta??={...c.treeMeta};
          delete patch.nextPanes[id];
          delete patch.treeMeta["i/"+id];
          if(c.nextMaxPane===id)patch.nextMaxPane=undefined;
        }
        for(const id of [VRVP,VAP,SESSIONS]){
          if(!scripts.has(id)||lockedItem(c,"i/"+id))continue;
          const first=owners.get(id)?.[0],src=first&&copy.checked?cell(first.i):c;
          if(removing){
            if(!activeIndicators(c).includes(id))continue;
            const key=id===VRVP?"vrvp":id===VAP?"visibleAverage":"tradingSessions";
            patch[key]=undefined;
            if(id===VRVP)patch.hideProfile=undefined;
            patch.treeMeta??={...c.treeMeta};
            delete patch.treeMeta["i/"+id];
          }else if(id===SESSIONS){
            if(!c.tradingSessions||copy.checked){
              patch.tradingSessions=c.tradingSessions;
              copySessionSettings(patch,src.tradingSessions);
            }
          }else if(id===VAP){
            if(!c.visibleAverage||copy.checked){
              patch.visibleAverage=c.visibleAverage;
              copyAverageSettings(patch,src.visibleAverage);
            }
          }else if(!c.vrvp||copy.checked)patch.vrvp=profileOptions(src.vrvp);
        }
        const items=[];
        for(const [id,origin] of changes){
          const style=plotStyle(id,origin),inputs=storedInputs(id,origin);
          if(!before.includes(id)||JSON.stringify(style)!==JSON.stringify(plotStyle(id,tile.i))||
            JSON.stringify(inputs)!==JSON.stringify(storedInputs(id,tile.i)))items.push({id,style,inputs});
        }
        if(items.length||before.length!==layers.length)[patch.script,...patch.extraScripts]=layers;
        if(Object.keys(patch).length)plans.push({tile,patch,items});
      }catch(error){
        const message="Chart "+(tile.i+1)+" · "+error.message;
        if($("modal").open)feedback.textContent=message;
        else toast(message);
        return;
      }
    }
    try{
      commitIndicatorPlans(t,plans);
    }catch(error){
      if($("modal").open)feedback.textContent=error.message;
      else toast(error.message);
      return;
    }
    $("modal").close();
  }
  add.onclick = ()=>apply(false);
  remove.onclick = ()=>apply(true);
  paintSelection();
  const scope = {value:"ready"}, filters = el("div","","pickerFilters");
  const favorites = favoriteScripts();
  if(localStorage.getItem("xa.favoriteVRVP")==="true")favorites.add(VRVP);
  if(localStorage.getItem("xa.favoriteVAP")==="true")favorites.add(VAP);
  if(localStorage.getItem("xa.favoriteSessions")==="true")favorites.add(SESSIONS);
  let folder = "";
  const builtins=studies.filter(group=>group.catalog);
  let favoriteStudies;
  try{favoriteStudies=new Set(JSON.parse(localStorage.getItem("xa.favoriteStudies")||"[]"));}
  catch{favoriteStudies=new Set();}
  function builtinRows(query,onlyFavorites){
    const terms=query.toLowerCase().trim().split(/\s+/);
    const matches=builtins.filter(({style})=>(!onlyFavorites||favoriteStudies.has(style.kind))&&
      terms.every(word=>style.kind.toLowerCase().includes(word)||uiText(style.kind).toLowerCase().includes(word)));
    matches.sort((a,b)=>a.style.kind.localeCompare(b.style.kind));
    return matches.map(group=>{
      const {style}=group,kind=style.kind;
      const row=el("div","","scriptChoice"),pick=el("input"),star=el("button"),button=el("button");
      pick.type="checkbox";
      pick.dataset.native=group.key;
      pick.setAttribute("aria-label","Select built-in "+kind);
      pick.checked=selectedStudies.has(group);
      pick.onchange=()=>{
        if(pick.checked)selectedStudies.add(group);else selectedStudies.delete(group);
        paintSelection();
      };
      const mark=()=>{
        star.textContent=favoriteStudies.has(kind)?"★":"☆";
        star.setAttribute("aria-label","Favorite built-in "+kind);
        star.setAttribute("aria-pressed",favoriteStudies.has(kind));
      };
      mark();
      star.onclick=()=>{
        if(favoriteStudies.has(kind))favoriteStudies.delete(kind);else favoriteStudies.add(kind);
        localStorage.setItem("xa.favoriteStudies",JSON.stringify([...favoriteStudies]));
        mark();
        if(onlyFavorites)filters.onchange();
      };
      const current=group.members.get(t.i);
      button.append(el("span",isBooker(kind)?bookerLabel(style):cciLabel(style)),
        el("small",current?"On chart · Settings":style.overlay?"Built-in · On price":"Built-in · Lower pane"));
      button.disabled=!!current&&lockedItem(market,"n/"+current.id);
      button.onclick=()=>{
        if(current){
          $("modal").close();
          dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Studies",editStudy:current.id}}));
        }else apply(false,[t],new Set(),new Set([group]));
      };
      row.append(pick,star,button);
      return row;
    });
  }
  const refresh = el("button",uiText("Refresh"));
  refresh.className = "libraryRefresh";
  const hint = el("small","","libraryHint");
  hint.setAttribute("role","status");
  const instructions = uiText("Copy")+" .pine → Indicators/";
  hint.textContent = instructions;
  function drawSources(data) {
    const names = librarySources(data,true);
    if (folder && !names.includes(folder)) folder = "";
    const buttons = names.map(name => {
      const button = el("button",sourceLabel(name));
      button.setAttribute("aria-pressed",name === (folder || "All"));
      button.onclick = () => {
        folder = name === "All" ? "" : name;
        for (const item of buttons) item.setAttribute("aria-pressed",item === button);
        filters.onchange();
      };
      return button;
    });
    filters.replaceChildren(...buttons,hint,refresh);
  }
  let request = 0;
  async function loadSources(rescan) {
    const current = ++request;
    refresh.disabled = true;
    try {
      const data = await api("/api/library/folders",rescan ?
        {method:"POST",headers:{"Content-Type":"application/json"},body:"{}"} : undefined);
      if (current !== request) return;
      drawSources(data);
      hint.textContent = instructions;
      if (rescan) filters.onchange();
    } catch (error) {
      if (current === request) hint.textContent = error.message;
    } finally {
      if (current === request) refresh.disabled = false;
    }
  }
  refresh.onclick = () => loadSources(true);
  drawSources({folders:[]});
  loadSources(false);

  choose(
    "Indicator library",
    "Search indicators",
    async (q,after)=>{
      const source=folder;
      if(source==="Built-ins")return {items:[],next:null,nativeRows:builtinRows(q,false)};
      const page=await libraryPage(api,source==="Volume"?"XA":source,scope,q,after);
      if(after===null&&(source==="★ Favorites"||q.trim()&&(!source||source==="TradingView")))
        page.nativeRows=builtinRows(q,source==="★ Favorites");
      if(after===null&&(!source||source==="TradingView"||source==="XA"))
        page.studyLinks=[...fundChoices(networkAsset(cell(t.i).pair),q),...contractChoices(q)];
      if(source==="Volume"){
        page.items=page.items.filter(id=>id==="XA/24hr volume.pine"||id.startsWith("XA/ECI Vol - "));
        page.total=page.items.length;
      }
      if(after===null)for(const id of [SESSIONS,VAP,VRVP]){
        const searchable=(id===SESSIONS?"TradingView XA Tokyo London New York intraday ":id===VAP?"TradingView XA VAP visible range ":"TradingView ")+id;
        if(!q.trim().toLowerCase().split(/\s+/).every(term=>searchable.toLowerCase().includes(term)))continue;
        if(!source||source==="TradingView"||source==="XA"&&(id===VAP||id===SESSIONS)||source==="★ Favorites"&&favorites.has(id)){
          page.items.unshift(id);page.total++;
        }
      }
      return page;
    },
    (id) => {
      if(isRangeIndicator(id)){editIndicator(t,id);return;}
      if (!active.includes(id)) apply(false,[t],new Set([id]),new Set());
    },
    controls,
    filters,
    favorites,
    pick,
  );
};
$("create").onclick = () => ruleDialog();
const pinePlotOperators = {above:"Is above",below:"Is below",crosses_above:"Crosses above",crosses_below:"Crosses below",crosses:"Crosses in either direction"};
function plotSeriesLabel(series) {
  const title = series.title && !/^#\d+$/.test(series.title) ? series.title : "";
  return [title,series.component,"Plot " + series.index].filter(Boolean).join(" · ");
}
function plotSeriesKey({index,title,component}) {
  return JSON.stringify(component ? {index,title,component} : {index,title});
}
function signalName(key,plot) {
  if (key === "plot") return plot ? plotSeriesLabel(plot.series) + " " + pinePlotOperators[plot.operator].toLowerCase() + " " +
    (plot.compare ? plotSeriesLabel(plot.compare) : String(plot.value)) : "Plotted value";
  if (key === "fill+alert") return "Strategy order fills and alert() calls";
  if (key === "fill") return "Strategy order fills";
  if (key === "alert") return "Any alert() call";
  const colon = key.indexOf(":");
  const ordinal = Number(key.slice("alertcondition_".length, colon)) + 1;
  return (key.slice(colon + 1) || "Untitled condition") + " (#" + ordinal + ")";
}
const pineConditionFrequencies = {once_per_bar:"Once per candle",all:"Every true update",once_per_bar_close:"At candle close"};
function pineInputUnavailable(venue,pair,source) {
  const capability = state.pineRealtime;
  if (!capability?.available) return capability?.reason || "Intrabar evaluation is unavailable on this installation.";
  const product = state.catalogs[venue]?.find(p => p.pair === pair);
  if (product?.reference || !/^[A-Z0-9.]{1,30}-[A-Z0-9.]{1,15}$/.test(pair))
    return "Choose a trade or webhook BASE-QUOTE market.";
  if (source === "trades" && capability.nativeVenues?.includes(venue)) return "";
  if (capability.webhookVenues?.includes(venue) || (capability.sharedWebhook &&
      (source === "candle-updates" || product?.source === "webhook"))) return "";
  return source === "trades" ? "Choose a venue with a native trade stream or a configured webhook trade market." :
    "Configure a webhook token for this venue to receive candle updates.";
}
function ruleDialog(existing, seed, duplicate = false) {
  const editing = Boolean(existing) && !duplicate;
  const c = existing
      ? { ...cell(selected), ...existing }
      : seed
        ? { ...cell(selected), ...seed }
        : cell(selected),
    content = modal(duplicate ? "Duplicate alert" : editing ? "Edit alert" : "Create alert");
  content.append($("ruleForm").content.cloneNode(true));
  const f = content.querySelector("form"),
    fields = f.elements;
  if (existing?.expiresAt != null) {
    const end = new Date(existing.expiresAt);
    fields.expiresAt.value = new Date(end.getTime() - end.getTimezoneOffset() * 60000).toISOString().slice(0,-1);
  }
  const originalExpiry = fields.expiresAt.value;
  fields.pair.value = c.pair;
  fields.alertTitle.value = existing?.title || "";
  toneOptions(fields.sound);durationOptions(fields.soundDuration);
  clipOptions(fields.soundClip,existing?.soundClip);
  clipsReady.then(()=>clipOptions(fields.soundClip,fields.soundClip.value));
  for(const name of ["notificationNote","sound","toast","soundDuration","soundLevel","soundPitch","soundGroup"])fields[name].value=existing?.[name]??"";
  for(const [key,preset] of Object.entries(patterns))fields.soundDuration.add(new Option(preset.label,key));
  if(existing?.soundPattern)fields.soundDuration.value=existing.soundPattern;
  function showRuleVolume(){
    const master=appearance(0).level;
    f.querySelector(".ruleVolume").textContent="Master "+master+"% · Output "+alertLevel(master,fields.soundLevel.value)+"%";
  }
  const soundPresets=el("select");
  soundPresets.setAttribute("aria-label","Apply sound preset");
  soundPresets.add(new Option("Apply sound preset…",""));
  for(const [i,level] of bands().entries())for(const up of [true,false]){
    soundPresets.add(new Option((up?"↑ ":"↓ ")+level+"% · "+tierNames[i],i+(up?"up":"down")));
  }
  soundPresets.onchange=()=>{
    if(!soundPresets.value)return;
    const p=tierPreset(+soundPresets.value[0],soundPresets.value.endsWith("up"));
    fields.sound.value=p.sound;fields.soundLevel.value=p.soundLevel;fields.soundPitch.value=p.soundPitch;
    fields.soundDuration.value=p.soundPattern||"0";soundPresets.value="";
    showRuleVolume();fields.sound.dispatchEvent(new Event("change"));
  };
  fields.sound.parentElement.before(soundPresets);
  fields.soundLevel.oninput=showRuleVolume;
  showRuleVolume();
  f.querySelector(".testTone").onclick=()=>{
    const a=appearance(0);
    play({sound:fields.sound.value||a.sound,soundClip:fields.soundClip.value,soundPitch:fields.soundPitch.value,soundPattern:fields.soundDuration.value,duration:fields.soundDuration.value||a.duration,
      level:alertLevel(a.level,fields.soundLevel.value)});
  };
  fields.cooldown.value = existing?.cooldown || 0;
  fields.routing.value = existing?.destinations?.length
    ? "choose"
    : existing?.destinations
      ? "log"
      : "all";
  const choices = f.querySelector(".channelChoices");
  const delivery = choices.closest("details");
  delivery.className = "deliveryOptions";
  const summary = delivery.querySelector("summary");
  const help = el("details"), guide = el("summary","How notifications work");
  help.append(guide,el("p","XA Charts saves alerts locally. This desktop version cannot send alerts to external services. Your delivery choices are saved when you transfer rules."),
    el("p","Use Settings → Common for browser sounds and toasts. Desktop notifications are available from the alert log."));
  delivery.append(help);
  const presets = el("div","","pickerFilters");
  const targeting = el("div","","pickerFilters");
  const pairs = el("datalist");
  pairs.id = "alertCatalog";
  fields.pair.setAttribute("list",pairs.id);
  function suggestPairs() {
    const term = fields.pair.value.toUpperCase().replaceAll("-","");
    const venue = fields.venue.value;
    const found = new Set();
    for (const [name,items] of Object.entries(state.catalogs)) {
      if (venue !== "Any" && name !== venue) continue;
      for (const item of items) {
        if (item.pair.replaceAll("-","").includes(term)) found.add(item.pair);
        if (found.size === 100) break;
      }
      if (found.size === 100) break;
    }
    pairs.replaceChildren(...[...found].map(pair=>new Option(pair,pair)));
  }
  fields.pair.addEventListener("input",suggestPairs);
  fields.venue.addEventListener("change",suggestPairs);
  f.prepend(presets,pairs);
  fields.pair.parentElement.before(targeting);
  for (const [label,kind] of [["Price","price crossing"],["% Move","volatility"],["Liquidations","liquidation"],["New listings","listing"],["Delisting news","news"]]) {
    const button = el("button",label);
    button.type = "button";
    button.onclick = () => {
      fields.kind.value = kind;
      applyTo.value = "single";
      const broad = ["listing","liquidation","news"].includes(kind);
      fields.pair.value = broad ? "*" : cell(selected).pair;
      fields.newsTopic.value = kind === "news" ? "delisting" : "all";
      fields.keyword.value = "";
      update();
      if (broad) fields.venue.value = "Any";
      else if ([...fields.venue.options].some(o=>o.value === cell(selected).venue)) fields.venue.value = cell(selected).venue;
      if (kind === "volatility") fields.threshold.value = "2";
      if (kind === "price crossing") fields.threshold.value = tiles[selected].bars.at(-1)?.close ?? "";
      suggestPairs();
    };
    presets.append(button);
  }
  for (const [label,allVenues,allPairs] of [["Chart market",false,false],["Exchange only",false,true],["Pair only",true,false],["All markets",true,true]]) {
    const button = el("button",label);
    button.type = "button";
    button.onclick = () => {
      const venue = [...fields.venue.options].find(o=>o.value === cell(selected).venue) ||
        [...fields.venue.options].find(o=>o.value !== "Any");
      fields.venue.value = allVenues ? "Any" : fields.venue.value !== "Any" ? fields.venue.value : venue.value;
      fields.pair.value = allPairs ? "*" : !allVenues || fields.pair.value === "*" ? cell(selected).pair : fields.pair.value;
      if (!allVenues && !allPairs) fields.venue.value = venue.value;
      suggestPairs();
    };
    targeting.append(button);
  }
  for (const channel of ["Discord", "Telegram", "TeamSpeak"]) {
    const label = el(
        "label",
        channel + (state.channels.includes(channel) ? "" : " (unconfigured)"),
      ),
      check = el("input");
    check.type = "checkbox";
    check.value = channel;
    check.checked = existing?.destinations?.includes(channel) || false;
    label.prepend(check);
    choices.append(label);
  }
  function displayChoices() {
    choices.hidden = fields.routing.value !== "choose";
    const selected = [...choices.querySelectorAll("input:checked")].map(input=>input.value);
    const channels = fields.routing.value === "all" ? state.channels : fields.routing.value === "log" ? [] : selected;
    summary.textContent = ["Notifications",channels.join(", ") || "Local log",fields.sound.value && "Sound "+fields.sound.value,
      fields.toast.value && "Toast "+fields.toast.value].filter(Boolean).join(" · ");
  }
  fields.toast.onchange = fields.sound.onchange = choices.onchange = fields.routing.onchange = displayChoices;
  displayChoices();
  const refLabel = el("label", "Reference pair (blank uses the same pair)"),
    refPair = el("input");
  refPair.name = "referencePair";
  refPair.placeholder = "BTC-USD or *-USD";
  refLabel.append(refPair);
  const basisLabel = el("label","Premium price basis"), basis = premiumBasisSelector();
  basis.name = "priceBasis";
  basisLabel.append(basis);
  const conversionLabel = el("label", "Currency conversion exchange");
  const conversionSide = conversionSelector();
  conversionSide.name = "conversionSide";
  conversionLabel.append(conversionSide);
  const ageLabel = el("label", "Maximum quote age (seconds)"), quoteAge = el("input");
  Object.assign(quoteAge,{type:"number",name:"maxQuoteAgeSeconds",min:"1",max:"60",step:"1",value:"15"});
  ageLabel.append(quoteAge);
  fields.reference.parentElement.after(refLabel, basisLabel, conversionLabel, ageLabel);
  const scriptLabel = el("div"),
    scriptChoice = el("select");
  scriptChoice.setAttribute("aria-label", "Indicator");
  for (const id of new Set([...chartScripts(cell(selected)), c.script].filter(Boolean)))
    opt(scriptChoice, id);
  scriptChoice.value = c.script || "";
  const scriptSearch = el("input"), scriptMore = el("button", "Show more indicators"), scriptSearchStatus = el("small");
  scriptSearch.placeholder = "Search by name or author";
  scriptSearch.setAttribute("aria-label", "Search Pine indicators");
  scriptMore.type = "button";
  scriptMore.hidden = true;
  const searchLabel = el("label", "Search indicator library"), selectLabel = el("label", "Indicator");
  searchLabel.append(scriptSearch);
  selectLabel.append(scriptChoice);
  const scope = {value:"ready"}, source = sourceFilter(api);
  scriptLabel.append(searchLabel, source, selectLabel, scriptMore, scriptSearchStatus);
  const intervalRow = el("label", "Candle interval"), ruleInterval = el("select");
  ruleInterval.id="alertCandleInterval";
  ruleInterval.setAttribute("aria-label", "Alert candle interval");
  const ruleTimes=new Set([...state.intervals,...[...customTimes].filter(n=>intervalBase(c.venue,n))]);
  if(!ruleTimes.has(c.interval))opt(ruleInterval,"","Choose interval");
  for(const minutes of ruleTimes)opt(ruleInterval,minutes,intervalLabel(minutes));
  ruleInterval.value=ruleTimes.has(c.interval)?String(c.interval):"";
  intervalRow.append(ruleInterval);
  const selectedGroup = cell(selected).linkGroup;
  const layoutCharts = tiles.map(tile => {
    const {venue,pair,interval,linkGroup} = cell(tile.i);
    return {venue,pair,interval,linkGroup};
  });
  const applyLabel = el("label","Apply to"), applyTo = el("select");
  opt(applyTo,"single","Exchange and pair filters");
  if (!editing && selectedGroup !== undefined) opt(applyTo,"group","Choose markets from group " + selectedGroup);
  if (!editing && layoutCharts.length > 1) opt(applyTo,"layout","Choose markets from this layout");
  for (const list of state.watchlists || []) opt(applyTo,"list/" + list.id,"Watchlist · " + watchlistLabel(list));
  if (existing?.watchlistId||seed?.watchlistId) applyTo.value = "list/" + (existing?.watchlistId??seed.watchlistId);
  const layoutMode = () => applyTo.value === "group" || applyTo.value === "layout";
  applyLabel.append(applyTo);
  const targetBox = el("fieldset"), targetLegend = el("legend","Layout markets"), targetList = el("div","","layoutAlertMarkets");
  const selectMarkets = el("button","Select all"), clearMarkets = el("button","Clear selection");
  selectMarkets.type = clearMarkets.type = "button";
  targetBox.append(targetLegend,selectMarkets,clearMarkets,targetList);
  const submit = f.querySelector("button.accent"), excludedTargets = new Set();
  let layoutTargets = [], submitting = false;
  function selectedTargets() {
    return layoutTargets.filter(target => target.check.checked).map(target => target.market);
  }
  function updateSelection() {
    const count = selectedTargets().length;
    submit.disabled = submitting || (layoutMode() && !count);
    submit.textContent = editing ? "Save changes" : !layoutMode() ? "Create alert" :
      "Create " + count + (count === 1 ? " alert" : " alerts");
    inspectConditions();
    updatePineTiming();
  }
  function setMarketChoices(checked) {
    for (const {key,check} of layoutTargets) {
      if (check.disabled) continue;
      check.checked = checked;
      if (checked) excludedTargets.delete(key); else excludedTargets.add(key);
    }
    updateSelection();
  }
  selectMarkets.onclick = () => setMarketChoices(true);
  clearMarkets.onclick = () => setMarketChoices(false);
  function showTargetMarkets(perInterval, venues) {
    const groupOnly = applyTo.value === "group";
    targetLegend.textContent = groupOnly ? "Group " + selectedGroup + " markets" : "Layout markets";
    targetList.replaceChildren();
    layoutTargets = [];
    const seen = new Set();
    for (const {venue,pair,interval,linkGroup} of layoutCharts) {
      if (groupOnly && linkGroup !== selectedGroup) continue;
      const key = JSON.stringify([venue,pair,perInterval ? interval : null]);
      if (seen.has(key)) continue;
      seen.add(key);
      const check = el("input");
      check.type = "checkbox";
      check.disabled = !venues.includes(venue)||(perInterval&&!intervalBase(venue,interval));
      check.checked = !check.disabled && !excludedTargets.has(key);
      const label = el("label",venue + " · " + pair + (perInterval ? " · " + intervalLabel(interval) : "") +
        (check.disabled ? " · Condition unavailable" : ""));
      label.prepend(check);
      targetList.append(label);
      layoutTargets.push({key,market:{venue,pair,interval},check});
      check.onchange = () => {
        if (check.checked) excludedTargets.delete(key); else excludedTargets.add(key);
        updateSelection();
      };
    }
  }
  let libraryRequest = 0, nextIndicator = null, libraryStarted = false;
  async function findIndicators(after = null) {
    libraryStarted = true;
    const request = ++libraryRequest;
    scriptMore.disabled = true;
    scriptSearchStatus.textContent = "";
    try {
      const page = await libraryPage(api,source.value,scope,scriptSearch.value,after);
      if (request !== libraryRequest) return;
      const selectedId = scriptChoice.value;
      if (after === null) {
        scriptChoice.replaceChildren();
        opt(scriptChoice, "", "Choose an indicator");
        if (selectedId) opt(scriptChoice, selectedId);
      }
      const listed = new Map([...scriptChoice.options].map(option => [option.value,option]));
      appendLibraryChoices(scriptChoice,listed,page,id => new Option(id,id));
      scriptChoice.value = selectedId;
      nextIndicator = page.next;
      scriptMore.hidden = nextIndicator === null;
      scriptSearchStatus.textContent = page.total ? "" : "No matching indicators.";
    } catch (error) {
      if (request === libraryRequest) scriptSearchStatus.textContent = error.message;
    } finally {
      if (request === libraryRequest) scriptMore.disabled = false;
    }
  }
  scriptSearch.oninput = () => findIndicators();
  source.onchange = () => findIndicators();
  scriptMore.onclick = () => findIndicators(nextIndicator);
  const drafts = new Map();
  function ruleInputs() {
    const id = scriptChoice.value;
    if (!drafts.has(id)) drafts.set(id, {...(existing?.script === id ? existing.inputs : storedInputs(id,selected))});
    return drafts.get(id);
  }
  const inputDetails = el("details"), inputSummary = el("summary", "Indicator inputs"), inputBody = el("fieldset");
  inputBody.setAttribute("aria-label", "Rule-specific indicator inputs");
  inputDetails.append(inputSummary, inputBody);
  let inputWorker, inputScript;
  function stopInputWorker() {
    inputWorker?.terminate();
    inputWorker = null;
  }
  $("modal").addEventListener("close", stopInputWorker, {once:true});
  function loadInputs() {
    const id = scriptChoice.value;
    if (!inputDetails.open || !id || id === inputScript || fields.kind.value !== "Pine signal") return;
    stopInputWorker();
    inputScript = id;
    inputBody.textContent = "Reading inputs…";
    const worker = inputWorker = new Worker("/pine-worker.js", {type:"module"});
    worker.onerror = event => {
      if (worker !== inputWorker) return;
      inputBody.textContent = event.message;
      stopInputWorker();
      inputScript = null;
    };
    worker.onmessage = ({data}) => {
      if (worker !== inputWorker || id !== scriptChoice.value) return;
      stopInputWorker();
      if (data.error) {
        inputBody.textContent = data.error;
        inputScript = null;
        return;
      }
      const values = ruleInputs();
      inputBody.replaceChildren();
      for (const field of data.inputs) {
        const value = values[field.id] ?? values[field.varId] ?? values[field.name] ?? field.defval;
        inputBody.append(pineInputControl(field, value, next => {
          values[field.id] = next;
          inspectConditions();
        }));
      }
      if (!data.inputs.length) inputBody.textContent = "This script declares no inputs.";
    };
    worker.postMessage({inspectInputs:id});
  }
  inputDetails.ontoggle = loadInputs;
  const signalLabel = el("label", "Indicator alert"),
    signal = el("select"),
    signalStatus = el("small");
  signal.name = "signal";
  opt(signal, "", "All script alerts");
  opt(signal, "alert", "Any alert() call");
  opt(signal, "plot", signalName("plot"));
  const defaultSignalChoices = signal.options.length;
  if (["fill", "fill+alert"].includes(existing?.signal)) opt(signal, existing.signal, signalName(existing.signal));
  if (existing?.signal?.startsWith("alertcondition_"))
    opt(signal, existing.signal, signalName(existing.signal));
  signal.value = existing?.signal || "";
  signalLabel.append(signal, signalStatus);
  const plotBox = el("fieldset"), plotLegend = el("legend","Plot condition");
  plotBox.append(plotLegend);
  function plotField(label,control) {
    const wrapper = el("label",label);
    control.setAttribute("aria-label",label);
    wrapper.append(control);
    plotBox.append(wrapper);
    return control;
  }
  const plotSeries = plotField("Indicator plot",el("select"));
  const plotOperator = plotField("Plot comparison",el("select"));
  const plotReference = plotField("Compare with",el("select"));
  const plotLevel = plotField("Comparison level",el("input"));
  const plotCompare = plotField("Comparison plot",el("select"));
  Object.assign(plotLevel,{type:"number",step:"any",required:true});
  plotSeries.required = plotCompare.required = true;
  for (const [key,text] of Object.entries(pinePlotOperators)) opt(plotOperator,key,text);
  opt(plotReference,"level","Numeric level");
  opt(plotReference,"plot","Another indicator plot");
  let availablePlots = [], plotPreviewReady = false;
  const savedPlot = existing?.pinePlot;
  plotOperator.value = savedPlot?.operator || "above";
  plotReference.value = savedPlot?.compare ? "plot" : "level";
  plotLevel.value = savedPlot?.value ?? "";
  function refreshPlotChoices(select,selected) {
    select.replaceChildren();
    opt(select,"","Choose a plot");
    for (const series of availablePlots) opt(select,plotSeriesKey(series),plotSeriesLabel(series));
    if (selected && ![...select.options].some(option=>option.value === selected))
      opt(select,selected,plotSeriesLabel(JSON.parse(selected)) + " (absent from preview)");
    select.value = selected;
  }
  function showPlotFields() {
    const active = fields.kind.value === "Pine signal" && signal.value === "plot";
    const compare = plotReference.value === "plot";
    plotBox.hidden = plotBox.disabled = !active;
    plotCompare.parentElement.hidden = plotCompare.disabled = !compare;
    plotLevel.parentElement.hidden = plotLevel.disabled = compare;
  }
  function plotFeedback() {
    return signal.value === "plot" && plotPreviewReady && !availablePlots.length ? "No numeric plots were found in this preview." : "";
  }
  function selectedPlotRule() {
    return {series:JSON.parse(plotSeries.value),operator:plotOperator.value,...(plotReference.value === "plot" ?
      {compare:JSON.parse(plotCompare.value)} : {value:plotLevel.valueAsNumber})};
  }
  refreshPlotChoices(plotSeries,savedPlot ? plotSeriesKey(savedPlot.series) : "");
  refreshPlotChoices(plotCompare,savedPlot?.compare ? plotSeriesKey(savedPlot.compare) : "");
  plotReference.onchange = plotSeries.onchange = plotCompare.onchange = showPlotFields;
  const timingLabel = el("label","Evaluate indicator"), timing = el("select"), timingStatus = el("small");
  timing.setAttribute("aria-label","Pine evaluation timing");
  opt(timing,"close","Closed candles");
  opt(timing,"ticks","Intrabar updates");
  timing.value = existing?.pineTiming || "close";
  timingLabel.append(timing,timingStatus);
  const tickSourceLabel = el("label","Intrabar data"), tickSource = el("select");
  tickSource.setAttribute("aria-label","Intrabar data source");
  opt(tickSource,"trades","Trades");
  opt(tickSource,"candle-updates","Webhook candle updates");
  tickSource.value = existing?.pineTickSource || "trades";
  tickSourceLabel.append(tickSource);
  const conditionLabel = el("label","When the condition is true"), conditionFrequency = el("select");
  conditionFrequency.setAttribute("aria-label","Intrabar alertcondition frequency");
  for (const [key,label] of Object.entries(pineConditionFrequencies)) opt(conditionFrequency,key,label);
  conditionFrequency.value = existing?.pineConditionFrequency || "once_per_bar";
  conditionLabel.append(conditionFrequency);
  fields.kind.parentElement.after(scriptLabel, intervalRow, inputDetails, timingLabel, tickSourceLabel, signalLabel, plotBox, conditionLabel);
  fields.kind.parentElement.after(applyLabel,targetBox);
  let inspectedMarket = "", previewStrategy = false;
  function updatePineTiming() {
    const pine = fields.kind.value === "Pine signal", ticks = pine && timing.value === "ticks";
    const targets = applyTo.value !== "single" ? selectedTargets() :
      [{venue:fields.venue.value,pair:fields.pair.value.trim().toUpperCase()}];
    const unavailable = source => {
      for (const {venue,pair} of targets) {
        const reason = pineInputUnavailable(venue,pair,source);
        if (reason) return targets.length > 1 ? venue + " " + pair + " · " + reason : reason;
      }
      return "";
    };
    const noWorker = !state.pineRealtime?.available;
    timingLabel.hidden = !pine;
    timing.disabled = !pine;
    timing.options[1].disabled = noWorker || previewStrategy;
    tickSourceLabel.hidden = tickSource.disabled = !ticks;
    if (ticks) for (const option of tickSource.options) option.disabled = Boolean(unavailable(option.value));
    showPlotFields();
    conditionLabel.hidden = conditionFrequency.disabled = !ticks || (signal.value !== "plot" && !signal.value.startsWith("alertcondition_"));
    signal.options[0].textContent = ticks ? "Choose one indicator alert" : "All script alerts";
    for (const option of signal.options) {
      if (["fill","fill+alert"].includes(option.value)) option.disabled = ticks;
    }
    let reason = "";
    if (ticks) {
      reason = previewStrategy ? "Strategies and strategy order fills require closed candles." :
        unavailable(tickSource.value) || (signal.value === "" ? "Choose alert() calls, a plotted value or one declared condition." :
          ["fill","fill+alert"].includes(signal.value) ? "Strategy order fills require closed candles." : "");
    }
    timing.setCustomValidity(localizedLabel(reason));
    timingStatus.textContent = !pine ? "" : reason || (noWorker ? state.pineRealtime?.reason || "Intrabar evaluation is unavailable on this installation." :
      previewStrategy ? "Strategies use closed candles." : !ticks ? "" : tickSource.value === "candle-updates" ?
        "Uses the sender’s cumulative OHLCV updates for this interval." :
        targets.length === 1 ? (state.pineRealtime.nativeVenues?.includes(targets[0].venue) ? "Uses native " : "Uses webhook ") +
          targets[0].venue + " trades to update the current candle." : "Uses incoming trades to update each chart’s current candle.");
    if (ticks && !reason && signal.value === "alert") timingStatus.textContent += " Each alert() call uses its script frequency.";
  }
  timing.onchange = tickSource.onchange = updatePineTiming;
  async function inspectConditions() {
    if (fields.kind.value !== "Pine signal" || !scriptChoice.value) {
      inspectedMarket = "";
      previewStrategy = false;
      signalStatus.textContent = "";
      return;
    }
    const previewMarket = applyTo.value !== "single" ? selectedTargets()[0] : {
      venue:fields.venue.value, pair:fields.pair.value.trim().toUpperCase(), interval:Number(ruleInterval.value),
    };
    if (!previewMarket) {
      inspectedMarket = "";
      signalStatus.textContent = "Choose a chart market to inspect the indicator.";
      return;
    }
    const {venue,pair,interval} = previewMarket;
    const key = JSON.stringify([scriptChoice.value,venue,pair,interval,ruleInputs()]);
    if (key === inspectedMarket) return;
    inspectedMarket = key;
    plotPreviewReady = false;
    signalStatus.textContent = "Loading plots and alert conditions…";
    try {
      const details = await api("/api/pine-conditions?details=1", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({script:scriptChoice.value,interval,venue,pair,inputs:ruleInputs()}),
      });
      if (inspectedMarket !== key) return;
      previewStrategy = details.strategy === true;
      const previous = signal.value;
      availablePlots = details.plotSeries || [];
      plotPreviewReady = true;
      refreshPlotChoices(plotSeries,plotSeries.value);
      refreshPlotChoices(plotCompare,plotCompare.value);
      signal.options.length = defaultSignalChoices;
      if (details.strategy) {
        opt(signal, "fill", signalName("fill"));
        opt(signal, "fill+alert", signalName("fill+alert"));
      }
      for (const { id, title } of details.conditions) {
        const value = id + ":" + title;
        if (![...signal.options].some(o => o.value === value)) opt(signal, value, signalName(value));
      }
      const missing = previous && ![...signal.options].some(o => o.value === previous);
      const unavailableStrategyCondition = details.strategy && previous.startsWith("alertcondition_");
      if (missing) {
        const saved = new Option(signalName(previous), previous);
        saved.disabled = unavailableStrategyCondition;
        signal.add(saved);
      }
      signal.value = previous;
      updatePineTiming();
      signalStatus.textContent = unavailableStrategyCondition ? "This saved condition cannot fire in a strategy. Choose alert() calls or order fills." :
        missing ? "The selected condition was missing from this preview." : plotFeedback();
    } catch (error) {
      if (inspectedMarket === key) signalStatus.textContent = error.message;
    }
  }
  signal.onchange = () => { signalStatus.textContent = plotFeedback(); updatePineTiming(); };
  scriptChoice.onchange = () => {
    stopInputWorker();
    inspectedMarket = "";
    inputScript = null;
    inputBody.replaceChildren();
    inputDetails.hidden = !scriptChoice.value;
    loadInputs();
    signal.options.length = defaultSignalChoices;
    signal.value = "";
    availablePlots = [];
    plotPreviewReady = false;
    refreshPlotChoices(plotSeries,"");
    refreshPlotChoices(plotCompare,"");
    previewStrategy = false;
    updatePineTiming();
    inspectConditions();
  };
  fields.venue.addEventListener("change", inspectConditions);
  fields.pair.addEventListener("change", inspectConditions);
  fields.venue.addEventListener("change",updatePineTiming);
  fields.pair.addEventListener("input",updatePineTiming);
  ruleInterval.onchange = inspectConditions;
  opt(fields.kind, "Pine signal");
  const priceVenues = state.ruleVenues?.arbitrage || state.venues;
  for (const v of priceVenues) opt(fields.reference, v);
  fields.reference.value = priceVenues.find((v) => v !== c.venue) || "";
  const thresholdDrafts = new Map();
  function validateRange() {
    const invalid = !fields.upperThreshold.disabled && fields.upperThreshold.valueAsNumber <= fields.threshold.valueAsNumber;
    const message="Upper price must be greater than lower price.";
    const localized=uiText(message);
    fields.upperThreshold.setCustomValidity(!invalid?"":localized===message&&document.documentElement.lang!=="en"
      ?uiText("Upper price")+" > "+uiText("Lower price"):localized);
  }
  fields.threshold.oninput = fields.upperThreshold.oninput = validateRange;
  const refreshValidation=()=>{ validateRange(); updatePineTiming(); };
  window.addEventListener("xa-language",refreshValidation);
  $("modal").addEventListener("close",()=>window.removeEventListener("xa-language",refreshValidation),{once:true});
  let previousThresholdGroup;
  function update() {
    const k = fields.kind.value,
      prev = fields.venue.value;
    const moving = k.startsWith("candle close moves ");
    fields.lookback.parentElement.hidden = fields.lookback.disabled = !moving;
    const group = moving ? "percent move" : k.startsWith("price ") || k.startsWith("candle close ") ? "price" : k;
    if (previousThresholdGroup !== undefined && group !== previousThresholdGroup) {
      thresholdDrafts.set(previousThresholdGroup, fields.threshold.value);
      fields.threshold.value = thresholdDrafts.get(group) ?? (moving ? "2" : group === "liquidation" ? "" : fields.threshold.defaultValue);
    }
    previousThresholdGroup = group;
    fields.venue.replaceChildren();
    const options = state.ruleVenues?.[k] || (
      k === "liquidation"
        ? ["Any", "OKX", "Bybit", "Binance", ...(state.eventVenues?.liquidation || [])]
        : ["arbitrage", "Pine signal"].includes(k)
          ? state.venues
          : ["Any", ...state.venues, ...(k === "listing" ? state.eventVenues?.listing || [] : [])]);
    if (k === "liquidation" && fields.liquidationMode.value === "combined") {
      opt(fields.venue,"Any","All exchanges");
    } else {
      if (seed?.kind === "liquidation" && k === seed.kind && !options.includes(seed.venue))
        opt(fields.venue, seed.venue);
      new Set(options).forEach((v) => opt(fields.venue, v, v === "Any" ? (k === "news" ? "All sources" : "All exchanges") : v));
      fields.venue.value = options.includes(prev) ? prev : options.includes(c.venue) ? c.venue : options[0];
    }
    fields.reference.parentElement.hidden = k !== "arbitrage";
    const candleClose = k.startsWith("candle close ");
    if ((candleClose || k === "Pine signal") && fields.pair.value.includes("*")) {
      const fallback = [c,cell(selected)].find(m=>m.pair && !m.pair.includes("*") && options.includes(m.venue));
      fields.pair.value = fallback?.pair ?? "";
      if (fallback) fields.venue.value = fallback.venue;
    }
    for (const choice of applyTo.options) {
      const eligible = choice.value === "single" || (choice.value.startsWith("list/") ? supportsWatchlist(k) :
        candleClose || supportsWatchlist(k) || k === "Pine signal");
      choice.disabled = choice.hidden = !eligible;
    }
    applyLabel.hidden = [...applyTo.options].filter(choice => !choice.disabled).length < 2;
    if (!applyTo.selectedOptions[0] || applyTo.selectedOptions[0].disabled) applyTo.value = "single";
    const batch = layoutMode(), scoped = applyTo.value !== "single";
    targeting.hidden = scoped || k === "news" || !options.includes("Any");
    const combined = k === "liquidation" && fields.liquidationMode.value === "combined";
    targeting.children[0].disabled = combined || !options.includes(cell(selected).venue);
    targeting.children[1].disabled = combined || options.length < 2;
    suggestPairs();
    targetBox.hidden = !batch;
    if (batch) showTargetMarkets(candleClose || k === "Pine signal",options);
    fields.venue.parentElement.hidden = fields.venue.disabled = scoped;
    const range = k === "price enters range" || k === "price exits range";
    fields.upperThreshold.parentElement.hidden = fields.upperThreshold.disabled = !range;
    validateRange();
    scriptLabel.hidden = k !== "Pine signal";
    intervalRow.hidden = batch || (scriptLabel.hidden && !candleClose);
    ruleInterval.required=!intervalRow.hidden;
    if (candleClose && !moving) fields.threshold.removeAttribute("min"); else fields.threshold.min = "0";
    inputDetails.hidden = k !== "Pine signal" || !scriptChoice.value;
    inputBody.disabled = k !== "Pine signal";
    scriptChoice.required = k === "Pine signal";
    if (k === "Pine signal" && !libraryStarted) findIndicators();
    signalLabel.hidden = k !== "Pine signal";
    updateSelection();
    fields.minutes.parentElement.hidden = k !== "volatility" && !(k === "liquidation" && fields.liquidationMode.value !== "single");
    fields.minutes.disabled = fields.minutes.parentElement.hidden;
    fields.listingScope.parentElement.hidden = k !== "listing";
    fields.newsTopic.parentElement.hidden = k !== "news";
    fields.keyword.parentElement.hidden = k !== "news";
    fields.pair.parentElement.hidden = scoped || k === "news";
    fields.pair.disabled = scoped;
    fields.pair.required = !scoped && k !== "news";
    fields.venue.parentElement.querySelector("span").textContent = k === "news" ? "News source" : "Exchange";
    const supportsBasePattern = ["market deviation","volatility","liquidation"].includes(k);
    fields.pair.placeholder = k === "listing" ? "SOL, SOL-USD or *" : supportsBasePattern ? "BTC-USD, BTC-*, *-USDT or *" : k === "arbitrage" ? "BTC-USD, *-USDT or *" : "BTC-USD or *";
    fields.pair.parentElement.querySelector("span").textContent = k === "listing" ? "Base asset, trading pair or *" : supportsBasePattern ? "Market, BASE-*, *-QUOTE or *" : k === "arbitrage" ? "Market, *-QUOTE or *" : "Market";
    fields.liquidationSide.parentElement.hidden = k !== "liquidation";
    fields.liquidationMode.parentElement.hidden = k !== "liquidation";
    fields.windowMode.parentElement.hidden = k !== "volatility";
    fields.direction.parentElement.hidden = !["market deviation","price crossing", "volatility"].includes(k);
    fields.threshold.parentElement.hidden = ["listing", "news", "Pine signal"].includes(
      k,
    );
    fields.threshold.disabled = fields.threshold.parentElement.hidden;
    refLabel.hidden = k !== "arbitrage";
    basisLabel.hidden = conversionLabel.hidden = ageLabel.hidden = quoteAge.disabled = k !== "arbitrage";
    if (k === "market deviation") ageLabel.hidden = quoteAge.disabled = false;
    quoteAge.required = !quoteAge.disabled;
    $("limitLabel").textContent = k === "market deviation" ? "Deviation from 2+ other spot exchanges (%) · Up = over, Down = under" : moving ? "Minimum move (%)" :
      k === "liquidation"
        ? "Minimum notional in quote currency"
        : k === "arbitrage"
          ? "Minimum premium (%)"
          : k === "volatility"
            ? "Absolute move (%)"
            : range ? "Lower price" : "Price";
  }
  if (!existing && !seed && tiles[selected]?.reference) {
    fields.kind.value = "candle close above";
    const close = tiles[selected].bars.at(-1)?.close;
    fields.threshold.value = Number.isFinite(close) ? String(priceAtTick(close,tiles[selected].tick)) : "";
  }
  if (seed) {
    fields.kind.value = seed.kind || "arbitrage";
    if (seed.reference) fields.reference.value = seed.reference;
    if (seed.minutes) fields.minutes.value = seed.minutes;
    if (seed.direction) fields.direction.value = seed.direction;
    refPair.value = seed.referencePair || "";
    basis.value = seed.priceBasis || "last";
    conversionSide.value = seed.conversionSide || "lower";
    quoteAge.value = seed.maxQuoteAgeSeconds ?? 15;
    if (seed.liquidationMode) fields.liquidationMode.value = seed.liquidationMode;
    if (seed.listingScope) fields.listingScope.value = seed.listingScope;
    if (seed.liquidationSide) fields.liquidationSide.value = seed.liquidationSide;
    fields.threshold.value = seed.threshold ?? 0;
    fields.newsTopic.value = seed.newsTopic || "all";
    fields.keyword.value = seed.keyword || "";
  }
  if (existing) {
    fields.kind.value = existing.kind;
    fields.reference.value = existing.reference || state.venues[0];
    fields.minutes.value = existing.minutes || 5;
    fields.listingScope.value = existing.listingScope || "pair";
    fields.liquidationSide.value = existing.liquidationSide || "Any";
    fields.liquidationMode.value = existing.liquidationMode || "single";
    fields.windowMode.value = existing.windowMode || "start";
    fields.direction.value = existing.direction || "either";
    fields.newsTopic.value = existing.newsTopic || "all";
    fields.keyword.value = existing.keyword || "";
    fields.lookback.value = existing.lookback ?? 1;
    fields.threshold.value = existing.threshold ?? 0;
    fields.upperThreshold.value = existing.upperThreshold ?? "";
    fields.frequency.value = existing.frequency ?? "repeat";
    refPair.value = existing.referencePair || "";
    basis.value = existing.priceBasis || "last";
    conversionSide.value = existing.conversionSide || "lower";
    quoteAge.value = existing.maxQuoteAgeSeconds ?? 15;
  }
  fields.kind.onchange = update;
  applyTo.onchange = update;
  fields.liquidationMode.onchange = update;
  update();
  if (seed) fields.venue.value = seed.venue;
  if (existing) fields.venue.value = existing.venue;
  suggestPairs();
  updatePineTiming();
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (submitting || submit.disabled) return;
    submitting = submit.disabled = true;
    try {
      const batch = layoutMode();
      const rule = {
        ...Object.fromEntries(new FormData(f)),
        ...(applyTo.value.startsWith("list/") && {watchlistId:applyTo.value.slice(5),venue:"Any",pair:"*"}),
        expiresAt: fields.expiresAt.value === originalExpiry ? existing?.expiresAt :
          fields.expiresAt.value ? new Date(fields.expiresAt.value).getTime() : null,
        title: fields.alertTitle.value,
        destinations: fields.routing.value === "all" ? null : fields.routing.value === "log" ? [] :
          [...choices.querySelectorAll("input:checked")].map(x => x.value),
        script: scriptChoice.value,
        signal: signal.value,
        ...(fields.kind.value === "Pine signal" && signal.value === "plot" && {pinePlot:selectedPlotRule()}),
        ...(fields.kind.value === "Pine signal" && timing.value === "ticks" && {
          pineTiming:"ticks",pineTickSource:tickSource.value,
          ...(!conditionFrequency.disabled && {pineConditionFrequency:conditionFrequency.value}),
        }),
        inputs: ruleInputs(),
        ...(!batch && ruleInterval.value && {interval:Number(ruleInterval.value)}),
      };
      if(Object.hasOwn(patterns,rule.soundDuration)){
        rule.soundPattern=rule.soundDuration;
        delete rule.soundDuration;
      }
      const result = await api(batch ? "/api/rules/layout" : editing ? "/api/rules/" + existing.id : "/api/rules", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(batch ? {rule,charts:selectedTargets()} : rule),
      });
      if (!f.isConnected || !$("modal").open) return;
      ruleSaveStatus.textContent = batch ? result.added + " created · " + result.existing + " already saved" : "";
      $("modal").close();
      tab = "rules";
      await poll();
    } catch (err) {
      f.querySelector(".error").textContent = err.message;
      submitting = false;
      updateSelection();
    }
  };
}
function showDataSources() {
  dataSourcePanel({modal,el,api,poll,timing,back:showFeedStatus});
}
function showFeedStatus() {
  const box = modal("Feed status");
  const manage = el("button","Data sources");
  manage.onclick = showDataSources;
  box.append(manage);
  const details = el("div");
  details.id = "feedStatusDetails";
  box.append(details);
  renderFeedStatus(details);
  poll();
}
$("feeds").onclick = showFeedStatus;
function mappingEditor(options, previous = null) {
  const box = modal(previous ? "Edit Pine ticker mapping" : "Add Pine ticker mapping");
  const form = el("form");
  function field(title, control) {
    const label = el("label",title);
    label.append(control);
    form.append(label);
    control.required = true;
    return control;
  }
  function choices(control, values, id) {
    const list = el("datalist");
    list.id = id;
    control.setAttribute("list",id);
    for (const value of values) list.append(new Option(value,value));
    form.append(list);
    return list;
  }
  const ticker = field("Pine ticker",el("input"));
  ticker.placeholder = "USI:ADD";
  ticker.maxLength = 128;
  const venue = field("Webhook venue",el(options.allowNewVenues ? "input" : "select"));
  if (options.allowNewVenues) choices(venue,Object.keys(options.targets),"mappingVenues");
  else {
    opt(venue,"","Choose a sender");
    for (const name of Object.keys(options.targets)) opt(venue,name);
  }
  const pair = field("Webhook pair",el("input"));
  pair.placeholder = "BASE-QUOTE";
  pair.maxLength = 128;
  const pairs = choices(pair,[],"mappingPairs");
  function updatePairs() {
    const available = Object.hasOwn(options.targets,venue.value) ? options.targets[venue.value] : [];
    pairs.replaceChildren(...available.map(value=>new Option(value,value)));
  }
  venue.addEventListener("input",updatePairs);
  const type = field("Instrument type",el("select"));
  opt(type,"","Choose a type");
  for (const value of options.types) opt(type,value);
  ticker.value = previous?.ticker || "";
  venue.value = previous?.venue || "";
  pair.value = previous?.pair || "";
  type.value = previous?.type || "";
  updatePairs();
  const error = el("div","","error");
  error.setAttribute("role","alert");
  const buttons = el("div","","tapeTools");
  const save = el("button","Save mapping");
  const back = el("button","Back to Feed status");
  back.type = "button";
  back.onclick = showFeedStatus;
  buttons.append(save,back);
  async function submit(next) {
    const controls = [...buttons.querySelectorAll("button")];
    for (const control of controls) control.disabled = true;
    try {
      await api("/api/pine-mappings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({previous,next})});
      if (box.contains(form) && $("modal").open) showFeedStatus();
    } catch (e) {
      error.textContent = e.message;
    } finally {
      for (const control of controls) control.disabled = false;
    }
  }
  form.onsubmit = e => {
    e.preventDefault();
    submit({ticker:ticker.value.trim().toUpperCase(),venue:venue.value.trim(),pair:pair.value.trim().toUpperCase(),type:type.value});
  };
  if (previous) {
    const remove = el("button","Remove mapping");
    remove.type = "button";
    remove.onclick = () => {
      const target=previous.venue+" "+previous.pair;
      if (confirm(document.documentElement.lang==="en"?"Remove the "+previous.ticker+" mapping to "+target+"?":
          uiText("Remove")+" · "+uiText("Pine ticker")+" · "+previous.ticker+" → "+target+"?")) submit(null);
    };
    buttons.append(remove);
  }
  form.append(error,buttons);
  box.append(form);
  ticker.focus();
}
function renderFeedStatus(box) {
  box.replaceChildren();
  if (state.installationName) box.append(row("Installation", state.installationName));
  for (const sender of state.webhookActivity || []) {
    const title = sender.venue + " webhook";
    if (!sender.accepted) {
      box.append(row(title, "Awaiting first recorded delivery"));
      continue;
    }
    const detail = [sender.kind, sender.pair, sender.accepted + " accepted since activity tracking began"];
    if (sender.eventTime != null) detail.push("Event time " + new Date(sender.eventTime).toLocaleString());
    box.append(row(title, "Last received " + new Date(sender.received).toLocaleString(), detail.join(" / ")));
  }
  const options = state.webhookMappings;
  if (options) {
    const add = el("button","Add Pine ticker mapping");
    add.disabled = !options.allowNewVenues && !Object.keys(options.targets).length;
    add.onclick = () => mappingEditor(options);
    box.append(add);
    if (add.disabled) box.append(el("p","Configure a webhook sender to link a Pine ticker."));
  }
  for (const feed of state.mappedFeeds || []) {
    const source = feed.venue + " · " + feed.pair;
    const coverage = feed.candles.map(c => c.interval + "m").join(", ");
    const latest = Math.max(...feed.candles.map(c => c.time));
    const group = row(source, coverage
      ? "Available candle intervals: " + coverage + " · Latest opening " + new Date(latest * 1000).toLocaleString()
      : "Awaiting first webhook candle or trade");
    for (const entry of (options?.entries || []).filter(m => m.venue === feed.venue && m.pair === feed.pair)) {
      const item = el("p", entry.ticker + " · " + entry.type + " ");
      if (entry.environment) item.append(el("small","Environment setting"));
      else {
        const edit = el("button","Edit mapping");
        edit.setAttribute("aria-label","Edit " + entry.ticker + " mapping");
        edit.onclick = () => mappingEditor(options,entry);
        item.append(edit);
      }
      group.append(item);
    }
    box.append(group);
  }
  for (const item of state.deliveryStatus || []) {
    const detail = [item.configured ? "Configured" : "Unconfigured", item.pending + " queued", item.retrying + " retrying"];
    if(item.failed)detail.push(item.failed+" failed after 10 attempts · review in alert log");
    if (item.oldest) detail.push("Oldest queued " + new Date(item.oldest).toLocaleString());
    if (item.pending) detail.push(item.next > Date.now() ? "Next attempt after " + new Date(item.next).toLocaleString() : "Ready for next delivery cycle");
    if (item.success) detail.push("Last delivered " + new Date(item.success).toLocaleString());
    if (item.error) detail.push(item.error);
    box.append(row(item.channel + " notifications", detail.join(" · ")));
  }
  for (const [k, v] of Object.entries(state.health))
    if (!k.startsWith("Delivery · ")) box.append(row(k, v));
}
function row(title, detail, small) {
  const box = el("div", "", "row");
  box.append(el("b", title), el("p", detail));
  if (small) box.append(el("small", small));
  return box;
}
let spreads = [];
let movers = [], listings = [], pollVersion = 0;
const scannerView = el("select");
scannerView.setAttribute("aria-label", "Scanner view");
opt(scannerView, "premiums", "Exchange premiums");
opt(scannerView, "listings", "Trading pair listings");
opt(scannerView, "assets", "New assets");
for (const minutes of [1, 5, 15, 60]) opt(scannerView, String(minutes), minutes + "m price movers");
let assetBefore = null, assetNext = null;
const assetTools = el("div","","tapeTools"), assetVenue = el("select"), assetAlert = el("button","Create new asset alert");
assetVenue.setAttribute("aria-label","New asset exchange");
opt(assetVenue,"","All exchanges");
assetAlert.onclick = () => ruleDialog(null,{kind:"listing",venue:assetVenue.value || "Any",pair:"*",listingScope:"asset"});
assetTools.append(assetVenue,assetAlert);
assetVenue.onchange = scannerView.onchange = () => {
  saveScanner();
  assetBefore = assetNext = null;
  listings = [];
  movers = [];
  panel();
  poll();
};
let historyRule = null, historyPage = null,
  historyVersion = 0,
  historyTimer,
  historyBusy = false,
  historyError = "",
  filterText = "",
  readThrough = Number(localStorage.getItem("xiew.readThrough") || 0);
const clearedKey = "xiew.clearedThrough";
const savedLogBoundary = () => Number(localStorage.getItem(clearedKey)) || 0;
let clearedThrough = savedLogBoundary();
const readPrefix = "xiew.readEvent/";
const readEvents = new Set();
for (let i = 0; i < localStorage.length; i++) {
  const key = localStorage.key(i);
  if (key?.startsWith(readPrefix)) readEvents.add(Number(key.slice(readPrefix.length)));
}
function isUnread(id) { return id > readThrough && !readEvents.has(id); }
function readEvent(id){
  if(!isUnread(id))return;
  localStorage.setItem(readPrefix+id,"1");readEvents.add(id);
  document.querySelector('.alertEntry[data-event="'+id+'"]')?.classList.remove("unread");
  updateUnreadBadge();
}
function updateUnreadBadge() {
  let unread = latest.events.filter(event => isUnread(event.id)).length;
  if (latest.readThrough === readThrough && latest.newerCount !== undefined) {
    const newest = latest.events[0]?.id || 0;
    unread = latest.newerCount;
    for (const id of readEvents) if (id > Math.max(readThrough,clearedThrough) && id <= newest) unread--;
  }
  const button=document.querySelector('[data-tab="log"]');
  button.dataset.badge=unread>0?(unread>=100?"99+":String(unread)):"";
  button.title="Alert log"+(unread?" · "+unread+" unread":"");
}
let logRequestVersion = 0;
async function refreshLatestLog() {
  const version = ++logRequestVersion, after = clearedThrough, boundary = readThrough;
  const page = await api("/api/log/page?" + new URLSearchParams({readThrough:boundary,after}), {signal:AbortSignal.timeout(15000)});
  if (version !== logRequestVersion || clearedThrough !== after || readThrough !== boundary) return false;
  const prior=latest.events[0]?.id;
  page.events=distinctEvents(page.events);
  if(prior&&page.nextBefore&&page.nextBefore>prior){
    // A disconnected stream can miss more than one page. Recover by cursor, never by assumed consecutive IDs.
    let cursor=page.nextBefore;
    for(let i=0;i<8&&cursor>prior;i++){
      const older=await api("/api/log/page?"+new URLSearchParams({before:cursor,after:Math.max(prior,after)}));
      if(version!==logRequestVersion||clearedThrough!==after||readThrough!==boundary)return false;
      page.events=distinctEvents(page.events,older.events);
      if(!older.nextBefore||older.nextBefore>=cursor)break;
      cursor=older.nextBefore;
    }
    page.nextBefore=page.events.at(-1).id;
  }
  if(page.nextBefore&&prior&&page.events.some(e=>e.id===prior)){
    const merged=distinctEvents(page.events,latest.events.filter(e=>e.id>after));
    if(merged.length>page.events.length){
      page.events=merged.slice(0,1350);
      page.nextBefore=page.events.at(-1).id;
    }
  }
  latest = page;
  for (const t of tiles) refreshEventMarkers(t);
  if(displaced)return false;
  observeAlerts(page.events);
  desktop.observe(page,state.installationName);
  return true;
}
const alertStream = sharedAlertStream(newest => {
  if (newest > Math.max(latest.events[0]?.id || 0,clearedThrough)) queueAlertRefresh();
});
let workspacePageActive = true, alertRefreshTimer, alertRefreshBusy = false, pendingAlertRefresh = false;
function queueAlertRefresh() {
  pendingAlertRefresh = true;
  if (alertRefreshBusy || alertRefreshTimer) return;
  alertRefreshTimer = setTimeout(async () => {
    alertRefreshTimer = undefined;
    pendingAlertRefresh = false;
    alertRefreshBusy = true;
    try {
      if (await refreshLatestLog()) {
        if (tab === "log" && !historyPage) renderLatestPanel();
        else updateUnreadBadge();
      }
    } catch { /* The dashboard poll retries if the connection drops. */ }
    finally {
      alertRefreshBusy = false;
      if (pendingAlertRefresh && alertStream.active) queueAlertRefresh();
    }
  }, 150);
}
function closeAlertStream() {
  alertStream.stop();
  clearTimeout(alertRefreshTimer);
  alertRefreshTimer = undefined;
  pendingAlertRefresh = false;
}
function syncAlertStream() {
  if (!workspacePageActive || (document.hidden && !desktop.enabled())) return closeAlertStream();
  alertStream.start();
}
addEventListener("storage", ({key,newValue}) => {
  if (key === clearedKey || key === null) {
    applyLogBoundary();
    if (key === clearedKey) return;
  }
  if (key === "xiew.readThrough" || key === null) {
    readThrough = Number(localStorage.getItem("xiew.readThrough")) || 0;
    if (key === null) readEvents.clear();
    for (const row of document.querySelectorAll(".alertEntry[data-event]"))
      row.classList.toggle("unread",isUnread(Number(row.dataset.event)));
  } else if (key.startsWith(readPrefix)) {
    const id = Number(key.slice(readPrefix.length));
    if (!Number.isSafeInteger(id)) return;
    if (newValue !== null) readEvents.add(id); else readEvents.delete(id);
    if (id <= readThrough) return;
    document.querySelector('.alertEntry[data-event="' + id + '"]')?.classList.toggle("unread",isUnread(id));
  } else return;
  updateUnreadBadge();
});
const tools = el("div", "", "panelTools"),
  filter = el("input"),
  mark = el("button", "Mark read"), clearLog = el("button", "Clear view"), restoreLog = el("button", "Restore history");
const logTools = el("div","","tapeTools");
const desktopButton = el("button");
const desktop = desktopAlerts(desktopButton,() => api("/api/log/page",{signal:AbortSignal.timeout(10000)}),id => {
  if(tab!=="log"||$("panel").parentElement.hidden)document.querySelector('[data-tab="log"]').click();
  const row = document.querySelector('.alertEntry[data-event="' + id + '"]');
  row?.click();
  row?.focus();
},syncAlertStream);
const logChannel = el("select"), logStatus = el("select");
logChannel.setAttribute("aria-label","Alert delivery destination");
logStatus.setAttribute("aria-label","Alert delivery status");
opt(logChannel,"","All destinations");
for (const channel of ["Discord","Telegram","TeamSpeak"]) opt(logChannel,channel);
for (const [value,label] of [["","All delivery states"],["queued","Queued"],["retrying","Retrying"],["failed","Failed after retries"],["unconfigured","Unconfigured"],["accepted","Accepted"],["local","Log only"]]) opt(logStatus,value,label);
const hasLogFilter = () => Boolean(filterText || logChannel.value || logStatus.value);
logChannel.onchange = logStatus.onchange = () => {
  if (logStatus.value === "local") logChannel.value = "";
  filter.oninput();
};
clearLog.title = "Hide alerts through the newest entry shown on this browser";
restoreLog.title = "Show cleared alerts again";
const premiumTools = el("div", "", "tapeTools premiumTools");
function premiumBasisSelector() {
  const select = el("select");
  select.setAttribute("aria-label","Premium price basis");
  opt(select,"last","Last prices");
  opt(select,"bidAsk","Sell bid / buy ask");
  return select;
}
function conversionSelector() {
  const select = el("select");
  select.setAttribute("aria-label", "Currency conversion exchange");
  opt(select, "lower", "Convert on lower exchange");
  opt(select, "higher", "Convert on higher exchange");
  return select;
}
const higherVenue = el("select"), lowerVenue = el("select");
for (const [select, side] of [[higherVenue, "higher"], [lowerVenue, "lower"]]) {
  select.setAttribute("aria-label", "Exchange with " + side + " price");
  opt(select, "", "Any " + side + " exchange");
  select.onchange = () => {
    saveScanner();
    spreads = [];
    panel();
    poll();
  };
  premiumTools.append(select);
}
const premiumBasis = premiumBasisSelector();
premiumBasis.onchange = higherVenue.onchange;
const premiumConversion = conversionSelector();
premiumConversion.onchange = higherVenue.onchange;
const premiumAge = el("select");
premiumAge.setAttribute("aria-label","Maximum quote age");
for (const seconds of [1,3,5,10,15,30,60]) opt(premiumAge,seconds,"Quotes within " + seconds + "s");
premiumAge.value = "15";
premiumAge.onchange = higherVenue.onchange;
const premiumMinimum = el("input");
premiumMinimum.type = "number";
premiumMinimum.min = "0";
premiumMinimum.step = "any";
premiumMinimum.placeholder = "Min premium %";
premiumMinimum.setAttribute("aria-label","Minimum exchange premium percent");
premiumMinimum.oninput = higherVenue.onchange;
const premiumAlert = el("button","Create same-pair alert");
premiumAlert.title = "Watch all pairs that use the same quote currency on both selected exchanges";
premiumAlert.onclick = () => ruleDialog(null,{kind:"arbitrage",venue:higherVenue.value,reference:lowerVenue.value,
  pair:"*",priceBasis:premiumBasis.value,threshold:Number(premiumMinimum.value),maxQuoteAgeSeconds:Number(premiumAge.value)});
premiumTools.append(premiumBasis, premiumConversion, premiumAge, premiumMinimum, premiumAlert);
const moverTools = el("div", "", "tapeTools");
const moverBase = el("input");
moverBase.placeholder = "Base asset";
moverBase.setAttribute("aria-label", "Price-mover base asset");
moverBase.maxLength = 30;
moverBase.pattern = "[a-zA-Z0-9.]{1,30}";
const moverVenue = el("select"), moverDirection = el("select"), moverQuote = el("input"), moverMinimum = el("input");
moverVenue.setAttribute("aria-label", "Price-mover exchange");
moverDirection.setAttribute("aria-label", "Price-mover direction");
opt(moverVenue, "", "All exchanges");
for (const [value, text] of [["either","Gainers and losers"],["up","Gainers"],["down","Losers"]]) opt(moverDirection,value,text);
moverQuote.placeholder = "Quote currency";
moverQuote.setAttribute("aria-label", "Quote currency");
moverQuote.maxLength = 15;
moverQuote.pattern = "[a-zA-Z0-9.]{1,15}";
moverMinimum.type = "number";
moverMinimum.min = "0";
moverMinimum.step = "any";
moverMinimum.placeholder = "Min. move %";
moverMinimum.setAttribute("aria-label", "Minimum move (%)");
const moverAlert = el("button", "Create market-wide alert");
const validMoverFilters = () => moverMinimum.validity.valid && moverBase.validity.valid && moverQuote.validity.valid;
const canCreateMoverAlert = () => validMoverFilters() && (!moverVenue.value || state.ruleVenues?.volatility?.includes(moverVenue.value));
moverAlert.onclick = () => {
  const base = moverBase.value.toUpperCase(), quote = moverQuote.value.toUpperCase();
  const pair = base || quote ? (base || "*") + "-" + (quote || "*") : "*";
  ruleDialog(null, {kind:"volatility", venue:moverVenue.value || "Any", pair,
    minutes:Number(scannerView.value), direction:moverDirection.value, threshold:Number(moverMinimum.value)});
};
moverBase.oninput = moverQuote.oninput = moverMinimum.oninput = () => { saveScanner(); moverAlert.disabled = !canCreateMoverAlert(); };
moverTools.append(moverVenue, moverDirection, moverBase, moverQuote, moverMinimum, moverAlert);
for (const control of [moverVenue, moverDirection, moverBase, moverQuote, moverMinimum]) control.onchange = () => {
  saveScanner();
  movers = [];
  panel();
  poll();
};
const scanVolume=el("input");
scanVolume.type="number";scanVolume.min=0;scanVolume.step="any";
scanVolume.placeholder="Min 24h volume";
scanVolume.title="Minimum 24h turnover in each pair’s quote currency. Estimated using last price where needed. Excludes unknown volume.";
scanVolume.setAttribute("aria-label",scanVolume.title);
scanVolume.oninput=()=>{saveScanner();panel();};
const scanControls = {volume:scanVolume,view:scannerView, higher:higherVenue, lower:lowerVenue, basis:premiumBasis, conversion:premiumConversion,
  age:premiumAge, premium:premiumMinimum, moverVenue, direction:moverDirection, base:moverBase, quote:moverQuote, move:moverMinimum, assetVenue};
const scanVenues = new Set([higherVenue, lowerVenue, moverVenue, assetVenue]);
function scannerPreferences(raw) {
  const prefs = {open:raw?.open === true,search:typeof raw?.search === "string" ? raw.search : ""};
  for (const [key,control] of Object.entries(scanControls)) {
    const value = raw?.[key];
    if (typeof value !== "string" || value.length > 128 || value !== value.trim()) continue;
    if (scanVenues.has(control)) {
      if (/[\x00-\x1f]/.test(value)) continue;
    } else if (control.tagName === "SELECT") {
      if (![...control.options].some(option=>option.value===value)) continue;
    } else if (control === moverBase || control === moverQuote) {
      if (value.length > control.maxLength || !/^[A-Za-z0-9.]*$/.test(value)) continue;
    } else if (value && (!/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value) || !Number.isFinite(Number(value)))) continue;
    prefs[key] = value;
  }
  if (prefs.higher && prefs.higher === prefs.lower) delete prefs.lower;
  return prefs;
}
function saveScanner() {
  const prefs = {...settings.scanner,open:tab === "scanner"};
  for (const [key,control] of Object.entries(scanControls))
    if (control.validity.valid) prefs[key] = control.value;
  if (tab === "scanner") prefs.search = filter.value;
  settings.scanner = prefs;
  save();
}
const restoredScanner = scannerPreferences(settings.scanner);
if (tab === "scanner") {
  filter.value = restoredScanner.search;
  filterText = filter.value.trim().toLowerCase();
}
for (const [key,control] of Object.entries(scanControls)) {
  if (!Object.hasOwn(restoredScanner,key)) continue;
  const value = restoredScanner[key];
  // Keep a selected custom exchange while the local feed is waiting for its first quote.
  if (scanVenues.has(control) && value && ![...control.options].some(option=>option.value===value)) opt(control,value);
  control.value = value;
}
const newsTopic = el("select");
newsTopic.setAttribute("aria-label","News topic");
opt(newsTopic,"all","All headlines");
const newsTopicNames = {listing:"Listing announcements",delisting:"Delisting announcements"};
for (const [value,label] of Object.entries(newsTopicNames)) opt(newsTopic,value,label);
const newsSource = el("select");
newsSource.setAttribute("aria-label", "News source");
opt(newsSource, "", "All exchanges");
const newsWindow = el("select"), newsTools = el("div","","tapeTools");
newsWindow.setAttribute("aria-label","News publication window");
for (const [value,label] of [["","All dates"],["1","Last hour"],["24","Last 24 hours"],["168","Last 7 days"]]) opt(newsWindow,value,label);
let newsRequest = 0, newsTimer, newsError = "";
let newsCursor = null, nextNewsCursor = null;
async function loadNews() {
  const request = ++newsRequest;
  try {
    const result = await api("/api/news/page?" + new URLSearchParams({ source: newsSource.value, topic: newsTopic.value, q: filterText, ...(newsWindow.value && !newsCursor && {hours:newsWindow.value}), ...newsCursor }));
    if (request !== newsRequest || tab !== "news") return;
    news = result.items;
    nextNewsCursor = result.next;
    newsError = "";
  } catch (error) {
    if (request !== newsRequest || tab !== "news") return;
    newsError = error.message;
  }
  panel();
}
function changeNews(delay = 0, cursor = null) {
  newsCursor = cursor;
  nextNewsCursor = null;
  ++newsRequest;
  clearTimeout(newsTimer);
  news = [];
  newsError = "";
  newsTimer = setTimeout(loadNews, delay);
  panel();
}
newsWindow.onchange = newsTopic.onchange = newsSource.onchange = () => changeNews();
const tapeTools = el("div", "", "tapeTools"), tapeVenue = el("select"),
  tapeSide = el("select"), tapeMin = el("input");
tapeVenue.setAttribute("aria-label", "Liquidation exchange");
tapeSide.setAttribute("aria-label", "Liquidated position");
tapeMin.setAttribute("aria-label", "Minimum value in quote currency");
tapeMin.classList.add("tapeMinimum");
tapeMin.type = "number";
tapeMin.min = "0";
tapeMin.step = "any";
tapeMin.placeholder = "Min. quote value";
tapeMin.title="Hide liquidations below this value in the pair’s quote currency";
tapeMin.value=localStorage.getItem("xa.liquidationMin")||"";
tapeMin.addEventListener("input",()=>{if(tapeMin.validity.valid)localStorage.setItem("xa.liquidationMin",tapeMin.value);});
opt(tapeVenue, "", "All exchanges");
opt(tapeSide, "", "Both sides");
for (const side of ["Long", "Short"]) opt(tapeSide, side);
const tapeView = el("select");
tapeView.setAttribute("aria-label", "Liquidation view");
opt(tapeView, "", "Recent reports");
for (const minutes of [1, 5, 15, 60]) opt(tapeView, minutes, minutes + "m totals");
const tapeGroup = el("select");
tapeGroup.setAttribute("aria-label", "Liquidation total grouping");
opt(tapeGroup, "venue", "Totals per exchange");
opt(tapeGroup, "combined", "Totals across exchanges");
const tapeMode = () => !tapeView.value ? "single" : !tapeVenue.value && tapeGroup.value === "combined" ? "combined" : "total";
const tapeBase = el("input");
tapeBase.placeholder = "Base asset";
tapeBase.setAttribute("aria-label", "Liquidation base asset");
tapeBase.maxLength = 30;
tapeBase.pattern = "[A-Za-z0-9.]{1,30}";
const tapeQuote = el("input");
tapeQuote.placeholder = "Quote currency";
tapeQuote.setAttribute("aria-label", "Liquidation quote currency");
tapeQuote.maxLength = 15;
tapeQuote.pattern = "[A-Za-z0-9.]{1,15}";
const tapeAlert = el("button", "+ Alert");
tapeAlert.title="Create market-wide liquidation alert";
tapeAlert.setAttribute("aria-label",tapeAlert.title);
tapeAlert.onclick = () => {
  const base = tapeBase.value.toUpperCase(), quote = tapeQuote.value.toUpperCase();
  const pair = base || quote ? (base || "*") + "-" + (quote || "*") : "*";
  ruleDialog(null, {kind:"liquidation", venue:tapeVenue.value || "Any", pair,
    liquidationSide:tapeSide.value || "Any", liquidationMode:tapeMode(),
    minutes:Number(tapeView.value) || 5, threshold:Number(tapeMin.value)});
};
tapeTools.append(tapeView, tapeVenue, tapeGroup, tapeSide, tapeBase, tapeQuote, tapeMin, tapeAlert);
let tapeRows = [], tapeConnections = [], tapeError = "", tapeVersion = 0, tapeTimer;
let tapeCursor = null, nextTapeCursor = null;
function liquidationConnectionText(feed) {
  const state = feed.status === "connected" && feed.gapStart != null ? "reconnected" : feed.status;
  const gap = feed.gapStart != null ? " · interruption began " + new Date(feed.gapStart).toLocaleString() : "";
  return feed.name + " · " + state + " at " + new Date(feed.since).toLocaleString() + gap;
}
async function loadTape() {
  if (tab !== "liquidations" || document.hidden || tapeAlert.disabled) return;
  const version = ++tapeVersion;
  try {
    const path = tapeView.value ? "/api/liquidations" : "/api/liquidations/page";
    const result = await api(path + "?" + new URLSearchParams({
      ...(tapeView.value ? {minutes: tapeView.value, coverage:"1", group:tapeMode() === "combined" ? "combined" : "venue"} : {}),
      ...tapeCursor,
      venue: tapeVenue.value, side: tapeSide.value, min: tapeMin.value, pair: filter.value, base:tapeBase.value, quote:tapeQuote.value,
    }));
    if (version !== tapeVersion || tab !== "liquidations") return;
    tapeRows = result.items;
    tapeConnections = result.connectionIssues || [];
    nextTapeCursor = result.next ?? null;
    tapeError = "";
  } catch (err) {
    if (version !== tapeVersion || tab !== "liquidations") return;
    tapeError = err.message;
  }
  panel();
}
function changeTape(cursor = null) {
  tapeCursor = cursor;
  nextTapeCursor = null;
  tapeVersion++;
  clearTimeout(tapeTimer);
  tapeRows = [];
  tapeConnections = [];
  tapeError = "";
  tapeAlert.disabled = !tapeMin.validity.valid || !tapeBase.validity.valid || !tapeQuote.validity.valid;
  if (!tapeAlert.disabled) tapeTimer = setTimeout(loadTape, 150);
  panel();
}
tapeGroup.onchange = tapeView.onchange = tapeVenue.onchange = tapeSide.onchange = tapeMin.oninput = tapeBase.oninput = tapeQuote.oninput = () => changeTape();
setInterval(loadTape, 3000);
filter.placeholder = "Filter alert log";
filter.setAttribute("aria-label", "Filter sidebar");
function openRuleHistory(rule, term = "") {
  resetHistory();
  tab = "log";
  historyRule = rule;
  filter.value = term;
  filterText = term.trim().toLowerCase();
  historyPage = { events: [], nextBefore: null };
  loadHistory(null);
}
function resetHistory() {
  clearTimeout(historyTimer);
  historyVersion++;
  historyPage = null;
  historyBusy = false;
  historyError = "";
}
async function loadHistory(before) {
  const version = historyVersion;
  historyBusy = true;
  historyError = "";
  panel();
  try {
    const params = new URLSearchParams({ q: filterText });
    if (logChannel.value) params.set("channel",logChannel.value);
    if (logStatus.value) params.set("status",logStatus.value);
    if (historyRule) params.set("rule", historyRule.key);
    else if (clearedThrough) params.set("after",clearedThrough);
    if (before) params.set("before", before);
    const page = await api("/api/log/page?" + params);
    if (version === historyVersion) {
      historyPage = { events: [...historyPage.events, ...page.events], nextBefore: page.nextBefore };
    }
  } catch (error) {
    if (version === historyVersion) historyError = error.message;
  } finally {
    if (version === historyVersion) {
      historyBusy = false;
      panel();
    }
  }
}
filter.oninput = () => {
  filterText = filter.value.trim().toLowerCase();
  if (tab === "scanner") saveScanner();
  if (tab === "markets") catalogLimit = 100;
  resetHistory();
  if (tab === "scanner" && ["listings","assets"].includes(scannerView.value)) {
    assetBefore = assetNext = null;
    pollVersion++;
    listings = [];
    panel();
    historyTimer = setTimeout(poll, 200);
    return;
  }
  if (tab === "news") return changeNews(200);
  if (tab === "liquidations") return changeTape();
  if (tab === "log" && (hasLogFilter() || historyRule)) {
    historyPage = { events: [], nextBefore: null };
    historyBusy = true;
    historyTimer = setTimeout(() => loadHistory(null), 200);
  }
  panel();
};
function applyLogBoundary() {
  const boundary = savedLogBoundary();
  if (boundary === clearedThrough) return;
  clearedThrough = boundary;
  latest = {events:latest.events.filter(event => event.id > boundary),nextBefore:null};
  if (tab === "log" && !historyRule) {
    resetHistory();
    if (hasLogFilter()) {
      historyPage = {events:[],nextBefore:null};
      loadHistory(null);
    }
  }
  panel();
  poll();
}
clearLog.onclick = () => {
  const newest = latest.events[0]?.id;
  if (!newest) return;
  localStorage.setItem(clearedKey,String(Math.max(savedLogBoundary(),newest)));
  applyLogBoundary();
};
restoreLog.onclick = () => {
  localStorage.removeItem(clearedKey);
  applyLogBoundary();
};
mark.onclick = () => {
  readThrough = Math.max(Number(localStorage.getItem("xiew.readThrough")) || 0, readThrough, latest.events[0]?.id || 0);
  localStorage.setItem("xiew.readThrough", readThrough);
  for (const id of readEvents) if (id <= readThrough) {
    readEvents.delete(id);
    localStorage.removeItem(readPrefix + id);
  }
  panel();
};
const ruleViews = new Set();
let changingAllRules = false;
function ruleStatus(rule, now) {
  return rule.expiresAt != null && rule.expiresAt <= now ? "Expired" :
    rule.enabled === false ? "Paused" : "Active";
}
function refreshRuleViews() {
  const now = Date.now();
  for (const render of ruleViews) render(now);
}
function ruleToggles(dispose, renderRows) {
  const enable = el("button","Enable all"), disable = el("button","Disable all");
  for (const button of [enable,disable]) {
    button.type = "button";
    button.title = button.textContent + " non-expired scanner rules, including those hidden by filters";
    button.onclick = async () => {
      if (changingAllRules) return;
      const resume = button === enable;
      changingAllRules = true;
      refreshRuleViews();
      try {
        const {changed} = await api("/api/next/batch", {
          method: "POST", headers: {"Content-Type":"application/json"},
          body: JSON.stringify({action:resume ? "resumeAll" : "pauseAll", revision:state.ruleRevision}),
        });
        toast((resume ? "Enabled " : "Disabled ") + changed + (changed === 1 ? " rule" : " rules"));
      } catch (error) {
        toast(error.message);
      } finally {
        await poll();
        changingAllRules = false;
        refreshRuleViews();
      }
    };
  }
  function render(now) {
    enable.disabled = changingAllRules || !state.rules.some(r => ruleStatus(r,now) === "Paused");
    disable.disabled = changingAllRules || !state.rules.some(r => ruleStatus(r,now) === "Active");
    renderRows?.(state.rules, state.ruleRevision, now);
  }
  ruleViews.add(render);
  dispose?.(() => ruleViews.delete(render));
  render(Date.now());
  return [enable,disable];
}
const ruleTools = el("div","","tapeTools ruleTools"), ruleState = el("select"), ruleDestination = el("select");
const ruleSaveStatus = el("small");
ruleSaveStatus.setAttribute("role","status");
const manageWatchlists = el("button","Watchlists");
ruleTools.append(ruleState,ruleDestination,...ruleToggles(),manageWatchlists,ruleSaveStatus);
manageWatchlists.onclick = () => {
  const layout = tiles.map(tile => cell(tile.i));
  watchlistEditor({box:modal("Scanner watchlists"),el,api,uiText,catalogs:state.catalogs,
    quoteVenues:state.ruleVenues?.["price above"] ?? [],layout,initial:state.watchlists || [],
    onChange(lists) {
      state.watchlists = lists;
      for (const tile of tiles) updateRuleLines(tile);
      panel();
      poll();
    }});
};
ruleState.setAttribute("aria-label","Rule status");
ruleDestination.setAttribute("aria-label","Rule destination");
opt(ruleState,"","All rule states");
for (const status of ["Active","Paused","Expired"]) opt(ruleState,status);
opt(ruleDestination,"","All rule destinations");
opt(ruleDestination,"default","Installation defaults");
opt(ruleDestination,"local","Log only");
for (const channel of ["Discord","Telegram","TeamSpeak"]) opt(ruleDestination,channel);
ruleState.onchange = ruleDestination.onchange = panel;
const transferRules = el("button", "Transfer rules");
transferRules.onclick = () => {
  const box = modal("Transfer scanner rules");
  const download = el("button", "Export rules"), upload = el("button", "Import rules file");
  const file = el("input"), status = el("p");
  file.type = "file";
  file.accept = ".json,application/json";
  file.hidden = true;
  status.setAttribute("role", "status");
  box.append(el("p", "Keep this file private. It includes rule settings and the Pine sources they use. Imported rules keep their enabled or paused state. Existing rules keep their local settings."), download, upload, file, status);
  download.onclick = async () => {
    try {
      const bundle = await api("/api/rules/export");
      const link = el("a");
      link.href = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2)], {type: "application/json"}));
      link.download = "XA Charts scanner rules.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      status.textContent = "Exported " + bundle.rules.length + " rules.";
    } catch (error) { status.textContent = error.message; }
  };
  upload.onclick = () => file.click();
  file.onchange = async () => {
    const selectedFile = file.files[0];
    if (!selectedFile) return;
    upload.disabled = true;
    try {
      const result = await api("/api/rules/import", {method: "POST", headers: {"Content-Type": "application/json"}, body: await selectedFile.text()});
      status.textContent = "Added " + result.added + " rules. Already present: " + result.existing + ".";
      await poll();
    } catch (error) { status.textContent = error.message; }
    finally { file.value = ""; upload.disabled = false; }
  };
};
const newsAlert = el("button", "Create news alert");
newsAlert.onclick = () => ruleDialog(null, {kind: "news", venue: newsSource.value || "Any", newsTopic:newsTopic.value, keyword: filter.value});
logTools.append(logChannel,logStatus,desktopButton);
newsTools.append(newsSource, newsTopic, newsWindow, newsAlert);
const marketDays=new Map(),dayRequests=new Map(),dayFormats=new Map();
let catalogRows=[];
const watchTicks=watchQuotes(), visibleMarkets=new Map();
function watchStats(venue,pair){
  return watchTicks.get(venue+"/"+pair,marketDays.get(venue)?.rows[pair],Date.now());
}
function mirrorQuote(tile,serverTime){
  if(tile.reference||!tile.lastQuote||!Number.isFinite(serverTime))return;
  const {venue,pair}=cell(tile.i),key=venue+"/"+pair;
  if(!watchTicks.record(key,tile.lastQuote,serverTime)||sidebar.hidden||document.hidden)return;
  const item=visibleMarkets.get(key);
  if(item)showDay(item);
}
function showPercent(node,price,open){
  const change=Number.isFinite(price)&&open>0?(price/open-1)*100:NaN;
  const text=Number.isFinite(change)?(change>0?"+":"")+change.toFixed(2)+"%":"—";
  if(node.textContent!==text)node.textContent=text;
  node.classList.toggle("positive",change>0);
  node.classList.toggle("negative",change<0);
  node.title=Number.isFinite(change)?"24h change · starting price "+open:"24h reference unavailable";
}
function percentPerTick(tick,price,tiers){
  return nextTickPercent(price,tiers??[{from:0,tick}]);
}
const pptFormat=new Intl.NumberFormat("en-US",{maximumSignificantDigits:4,useGrouping:false});
function colorMarketRow(row,change){
  const tier=settings.colorMarkets?severity(change.textContent):"";
  if(tier)row.dataset.tier=tier;
  else delete row.dataset.tier;
}
function describeDay(node,stats){
  if(!stats)return;
  if(stats.sampled)node.title="Approximate rolling 24h change · local sample "+new Date(stats.sampleTime).toLocaleString();
  else if(stats.open>0)node.title="Exchange-reported "+node.title;
  if(stats.sessionOpen>0 && Number.isFinite(stats.last))
    node.title+=" · Separate session change "+((stats.last/stats.sessionOpen-1)*100).toFixed(2)+"%";
}
function showDay({venue,pair,tick,tiers,last,change,amount,volume,extended,ppt,row}){
  const stats=watchStats(venue,pair);
  tick=stats?.tick??tick;
  if(!dayFormats.has(tick))dayFormats.set(tick,marketPriceFormat(tick).quote);
  const value=Number.isFinite(stats?.last)?dayFormats.get(tick).format(stats.last):"—";
  if(last.textContent!==value)last.textContent=value;
  last.title=venue+" · "+pair+" · "+value+(stats?.time?" · "+new Date(stats.time).toLocaleString():"");
  if(ppt){
    const n=percentPerTick(tick,stats?.last,tiers);
    ppt.textContent=n==null?"—":pptFormat.format(n)+"%";
    ppt.title=n==null?"Price or tick unavailable":"Next legal tick · "+pptFormat.format(n*stats.last/100)+" ÷ "+value+" × 100";
  }
  showPercent(change,stats?.last,stats?.open);
  colorMarketRow(row,change);
  amount.textContent=stats?.open>0?dayFormats.get(tick).format(stats.last-stats.open):"—";
  volume.textContent=Number.isFinite(stats?.volume)?stats.volume.toLocaleString(undefined,{notation:"compact",maximumFractionDigits:2}):"—";
  volume.title=(stats?.estimated?"Estimated ":"")+"24h turnover · "+pair.split("-").at(-1);
  extended.textContent=stats?.extended??"—";
  extended.title=stats?.extended?"Extended session":"No separate extended trading session";
  describeDay(change,stats);
}
function updateDay(t){
  const {venue,pair,interval}=cell(t.i);
  const stats=marketDays.get(venue)?.rows[pair];
  t.snapshotDay=stats?{...stats,venue,pair}:null;
  let open=stats?.open;
  if(!open&&t.bars.length&&!["Kraken","Upbit"].includes(venue)){
    const at=Date.now()-86400000;
    const bar=t.bars[candleIndexAt(t.bars,at,interval)];
    if(bar&&interval<=60)open=bar.open;
  }
  showPercent(t.day,t.lastQuote?.price??stats?.last??t.bars.at(-1)?.close,open);
  describeDay(t.day,stats);
  if(!stats?.open&&open)t.day.title="Approximate 24h change using the historical candle open";
  if(!marketDays.has(venue)&&!dayRequests.has(venue))fetchDay(venue);
}
async function fetchDay(venue,age=55000){
  if(!venue||document.hidden||dayRequests.has(venue)||Date.now()-(marketDays.get(venue)?.time||0)<age)return;
  dayRequests.set(venue,true);
  try{
    const rows=await api("/api/market-day?"+new URLSearchParams({venue}),{signal:AbortSignal.timeout(15000)});
    marketDays.set(venue,{rows,time:Date.now()});
    for(const t of tiles)if(cell(t.i).venue===venue)updateDay(t);
    for(const item of catalogRows)if(item.venue===venue)showDay(item);
    refreshCatalogOrder();
    if(tab==="scanner"&&Number(scanVolume.value)>0)panel();
  }catch{
    marketDays.set(venue,{rows:{},time:Date.now()});
  }finally{dayRequests.delete(venue);}
}
function refreshDays(){
  if(document.hidden)return;
  if(!sidebar.hidden)for(const venue of new Set(catalogRows.map(r=>r.venue)))fetchDay(venue,2500);
  for(const venue of new Set(tiles.map(t=>cell(t.i).venue)))fetchDay(venue);
}
setInterval(refreshDays,3000);
document.addEventListener("visibilitychange",refreshDays);
function alertMove(e){
  const message=String(e.message).split(" · ").slice(1).join(" · ")||String(e.message);
  const move=message.match(/\b(Up|Down)\s+(\d+(?:\.\d+)?)%/i)??String(e.message).match(/^(Up|Down)\s+(\d+(?:\.\d+)?)%/i);
  if(move)return (move[1].toLowerCase()==="down"?"-":"+")+move[2]+"%";
  const signed=message.match(/([+-]\d+(?:\.\d+)?)%/);
  return signed?.[0];
}
async function blockMarket(pair,blocked,button){
  button.disabled=true;
  try{
    state.blockedPairs=await api("/api/scanner/blocked",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pair,blocked})});
    panel();
  }catch(err){button.disabled=false;button.textContent=err.message;}
}
function blockAction(node,pair){
  const blocked=state.blockedPairs?.includes(pair);
  const button=el("button",(blocked?"Unblock ":"Block ")+pair+" alerts");
  button.title="All exchanges · Suppress new alerts and deliveries for this exact pair on this installation";
  button.onclick=()=>blockMarket(pair,!blocked,button);
  node.append(button);
}
function compactResult(title,detail,small){
  const node=el("details","","compactResult"), summary=el("summary");
  const key=JSON.stringify([tab,title,tab==="liquidations"||scannerView.value==="listings"?small:""]);
  node.dataset.result=key;
  summary.append(el("b",title),el("span",detail));
  summary.title=title+" · "+detail;
  node.append(summary,el("p",detail),el("small",small));
  return node;
}
function passesVolume(...legs){
  if(!(Number(scanVolume.value)>0))return true;
  let include=true;
  for(const {venue,pair} of legs){
    fetchDay(venue);
    const value=marketDays.get(venue)?.rows[pair]?.volume;
    if(!(value>=Number(scanVolume.value)))include=false;
  }
  return include;
}
const catalogTools = el("div","","tapeTools"), catalogVenue = el("select"), catalogAlert = el("button","Exchange alert");
catalogVenue.setAttribute("aria-label","Watchlist exchange");
let catalogLimit = 100,expandedExchange="";
const marketScope=el("div","","marketScope"),loadMarkets=el("button","Load All Markets"),allMarkets=el("span","All Markets"),collapseMarkets=el("button","×");
collapseMarkets.title="Return to the first 100 markets";
collapseMarkets.setAttribute("aria-label","Collapse all markets");
function expandMarkets(expand){
  expandedExchange=expand?catalogVenue.value:"";
  catalogLimit=100;
  $("panel").scrollTop=0;
  panel();
}
loadMarkets.onclick=()=>expandMarkets(true);
collapseMarkets.onclick=()=>expandMarkets(false);
const savedPick=el("select"),editList=el("button","Lists");
savedPick.setAttribute("aria-label","Saved watchlist");
savedPick.onchange=()=>{
  settings.watchlistId=savedPick.value;
  save();expandMarkets(false);
};
editList.onclick=()=>{
  if(savedPick.value)localStorage.setItem("xa.next.list",JSON.stringify(savedPick.value));
  window.dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Lists"}}));
};
window.addEventListener("storage",e=>{
  if(tab==="markets"&&e.key==="xa.next.rows."+settings.watchlistId)panel();
});
window.addEventListener("xa-list-layout",e=>{
  if(tab==="markets"&&e.detail===settings.watchlistId)panel();
});
catalogVenue.onchange = () => {
  settings.watchlistId="";
  settings.catalogVenue = catalogVenue.value;
  save();
  expandMarkets(false);
};
catalogAlert.onclick = () => savedPick.value
  ? ruleDialog(null,{kind:"volatility",venue:cell(selected).venue,pair:cell(selected).pair,watchlistId:savedPick.value})
  : ruleDialog(null,{kind:"listing",venue:catalogVenue.value || "Any",pair:"*",listingScope:"firstPair"});
const watchOptions=el("details","","watchOptions"),watchMenu=el("div");
watchOptions.append(el("summary","•••"),watchMenu);
watchOptions.firstChild.title="Watchlist settings";
document.addEventListener("pointerdown",e=>{if(!watchOptions.contains(e.target))watchOptions.open=false;});
const watchDefaults={table:true,group:"No group",last:true,change:true,amount:false,volume:false,ppt:false,extended:false,logo:false,display:"Symbol"};
function watchPreferences(){return {...watchDefaults,...settings.watchView};}
watchOptions.ontoggle=()=>{
  if(!watchOptions.open)return;
  watchMenu.replaceChildren();
  function set(key,value){
    settings.watchView={...watchPreferences(),[key]:value};
    if(!value&&settings.catalogOrder?.sort===key)delete settings.catalogOrder;
    save();panel();
  }
  function toggle(key,title){
    const input=checkbox(watchMenu,title,watchPreferences()[key]);
    input.onchange=()=>set(key,input.checked);
  }
  function select(key,title,items){
    const input=el("select");
    for(const item of items)opt(input,item);
    input.value=watchPreferences()[key];input.setAttribute("aria-label",title);
    input.onchange=()=>set(key,input.value);
    watchMenu.append(el("small",title),input);
  }
  toggle("table","Table view");
  select("group","Group by",["No group","Custom sections","Currency","Symbol type","Sector","Exchange"]);
  watchMenu.append(el("small","Columns"));
  for(const [key,label] of [["last","Last"],["amount","Change"],["change","Change %"],["volume","Volume"],["ppt","Percent per tick (PPT)"],["extended","Extended hours"]])toggle(key,label);
  toggle("logo","Logo");
  select("display","Symbol display",["Symbol","Name"]);
  watchMenu.append(el("small","Right-click a market to set its name, section or sector. Extended hours require a separate session feed."));
};
function customizeMarket(item){
  const id=item.venue+"/"+item.pair;
  const box=modal("Watchlist · "+id),inputs={};
  for(const [key,title] of [["name","Display name"],["section","Custom section"],["sector","Sector"]]){
    const label=el("label",title),input=inputs[key]=el("input");
    input.maxLength=48;input.value=settings.watchLabels?.[id]?.[key]||"";
    label.append(input);box.append(label);
  }
  const apply=el("button","Save");
  apply.onclick=()=>{
    settings.watchLabels||={};
    settings.watchLabels[id]=Object.fromEntries(Object.entries(inputs).map(([k,n])=>[k,n.value.trim()]));
    save();panel();$("modal").close();
  };
  box.append(apply);
}
function watchGroup(item,mode){
  if(mode==="Currency")return item.pair.split("-").at(-1);
  if(mode==="Exchange")return item.venue;
  if(mode==="Symbol type")return item.reference?"Reference":/Perp|SWAP|Inverse|USDC/.test(item.venue)?"Perpetual":"Spot";
  if(mode==="Custom sections")return item.section||"Other";
  if(mode==="Sector")return item.sector||"Unclassified";
  return "";
}


const quoteOptions=el("details","","quoteOptions"), quoteSummary=el("summary","All quote currencies");
const hideLabel=el("label"),hideBase=el("input");
hideBase.type="checkbox";hideLabel.append(hideBase," Hide Base");
hideBase.onchange=()=>{settings.hideBase=hideBase.checked;save();panel();};
const quoteChoices=el("div");
quoteOptions.append(quoteSummary,quoteChoices);
document.addEventListener("pointerdown",e=>{if(!quoteOptions.contains(e.target))quoteOptions.open=false;});
function quoteFilter(names){
  const currencies=[...new Set(names.flatMap(name=>state.catalogs[name].map(p=>p.pair.split("-").at(-1))))].sort();
  const key=catalogVenue.value||"*";
  settings.quoteFilters||={};
  const selectedQuotes=new Set((settings.quoteFilters[key]||[]).filter(c=>currencies.includes(c)));
  if(selectedQuotes.size)quoteSummary.dataset.userText="";
  else delete quoteSummary.dataset.userText;
  quoteSummary.textContent=selectedQuotes.size?[...selectedQuotes].join(", "):"All quote currencies";
  if(!quoteOptions.open||quoteChoices.dataset.key!==key){
    quoteChoices.dataset.key=key;
    quoteChoices.replaceChildren();
    const all=el("button","All quote currencies");
    all.onclick=()=>{delete settings.quoteFilters[key];quoteOptions.open=false;save();panel();};
    quoteChoices.append(all);
    for(const currency of currencies){
      const label=el("label"),check=el("input");
      check.type="checkbox";check.checked=selectedQuotes.has(currency);
      check.onchange=()=>{
        settings.quoteFilters[key]=[...quoteChoices.querySelectorAll("input:checked")].map(x=>x.value);
        catalogLimit=100;save();panel();
      };
      check.value=currency;label.dataset.userText="";label.append(check," "+currency);quoteChoices.append(label);
    }
  }
  return selectedQuotes;
}
function catalogOrder(a,b){
  const {sort="symbol",direction=1}=settings.catalogOrder||{};
  const value=item=>{
    const row=watchStats(item.venue,item.pair);
    if(sort==="ppt")return percentPerTick(row?.tick??item.tick,row?.last,item.tiers);
    if(["last","volume","extended"].includes(sort))return row?.[sort];
    return row?.open>0?(sort==="amount"?row.last-row.open:row.last/row.open-1):null;
  };
  const fallback=a.pair.localeCompare(b.pair)||a.venue.localeCompare(b.venue);
  if(sort==="symbol")return direction*fallback;
  const x=value(a),y=value(b);
  if(!Number.isFinite(x)||!Number.isFinite(y))return Number(Number.isFinite(y))-Number(Number.isFinite(x))||fallback;
  return direction*(x-y)||fallback;
}
let catalogRefresh;
function refreshCatalogOrder(){
  if(settings.watchlistId||tab!=="markets"||!settings.catalogOrder||settings.catalogOrder.sort==="symbol"||sidebar.hidden)return;
  clearTimeout(catalogRefresh);
  catalogRefresh=setTimeout(()=>{
    if(tab==="markets"&&!sidebar.hidden){
      const box=$("panel");
      const top=box.scrollTop,left=box.scrollLeft;
      if(expandedExchange&&watchPreferences().group==="No group"){
        // Every filtered row is already mounted. Move only rows whose rank changed.
        catalogRows.sort(catalogOrder);
        let next=box.querySelector(".catalogRow");
        for(const {row} of catalogRows){
          if(row!==next)box.insertBefore(row,next);
          else next=next.nextElementSibling;
        }
      }else panel();
      box.scrollTop=top;box.scrollLeft=left;
    }
  },100);
}
let treeSelection=null,indicatorClipboard=null;
const foldedFolders=new Set();
function treeItems(t){
  const c=cell(t.i),items=[];
  for(const id of new Set(c.compare||[])){
    const style=c.compareStyle?.[id]||{};
    items.push({key:"c/"+id,id,name:id,kind:"comparison",style});
  }
  for(const id of activeIndicators(c)){
    const style=id===SESSIONS?c.tradingSessions:id===VAP?c.visibleAverage:id===VRVP?{...c.vrvp,hidden:c.hideProfile}:plotStyle(id,t.i);
    items.push({key:"i/"+id,id,name:id.split("/").at(-1).replace(/\.pine$/i,""),kind:"indicator",profile:id===VRVP,average:id===VAP,pane:c.nextPanes?.[id],style});
  }
  for(const s of c.nextStudies??[]){
    items.push({key:"n/"+s.id,id:s.id,name:isNetwork(s.kind)?dailyLabel(s,networkAsset(c.pair)):isBooker(s.kind)?bookerLabel(s):cciLabel(s),kind:"study",style:s,pane:c.nextPanes?.[s.id]});
  }
  for(const d of t.drawingStorage.read()?.drawings||[]){
    const name=(d.type==="trendline"?"Trend line":d.type)+(d.text?" · "+d.text:"");
    items.push({key:"d/"+d.id,id:d.id,name,kind:"drawing",style:d});
  }
  for(const item of items){
    const meta=item.kind==="drawing"?item.style:c.treeMeta?.[item.key];
    item.folder=meta?.folder||"";
    const status=inherited(c,item.key,item.kind==="drawing"?meta:null);
    item.parentLocked=status.locked;
    item.locked=!!meta?.locked||status.locked;
    item.parentHidden=status.hidden;
    item.parentLimited=status.limited;
    item.hidden=item.kind==="drawing"?item.style.visible===false:!!item.style.hidden;
  }
  if(items.some(o=>o.folder)||c.objectGroups?.length){
    const model=objectModel(c,items);
    const byKey=new Map(items.map(o=>[o.key,o]));
    return model.sequence().filter(r=>byKey.has(r.key)).map(r=>Object.assign(byKey.get(r.key),{ancestors:r.ancestors,rank:r.rank}));
  }
  return items;
}
function selectObjects(t,keys,anchor=keys[0]){
  drawings.cancel();
  treeSelection=keys.length?{t,keys:new Set(keys),anchor}:null;
  panel();
}
function selectedObjects(t){
  return treeSelection?.t===t?treeItems(t).filter(o=>treeSelection.keys.has(o.key)):[];
}
function snapshotObjects(t,items){
  const c=cell(t.i);
  const byKey=new Map(treeItems(t).map(item=>[item.key,item]));
  const required=new Map(items.map(item=>[item.key,item]));
  const chain=o=>{
    const parents=[],seen=new Set([o.id]);
    for(let source=o.style.source;source;){
      const binding=sourceBinding(source);
      if(binding.kind==="pine"){
        const pine=byKey.get("i/"+binding.id);
        if(pine&&!required.has(pine.key))required.set(pine.key,{...pine,dependency:true});
        break;
      }
      const s=c.nextStudies?.find(v=>v.id===source);
      if(!s||seen.has(source))break;
      seen.add(source);parents.unshift(byKey.get("n/"+source)??{style:s,pane:c.nextPanes?.[source]});source=s.source;
    }
    return parents
  };
  const parents=new Map(items.filter(o=>o.kind==="study").map(o=>[o.key,chain(o)]));
  for(const item of required.values()){
    if(item.kind!=="indicator"||isRangeIndicator(item.id))continue;
    for(const {id} of pineLinks(storedInputs(item.id,t.i))){
      const parent=byKey.get("i/"+id);
      if(parent&&!required.has(parent.key))required.set(parent.key,{...parent,dependency:true});
    }
  }
  return structuredClone([...required.values()].map(o=>({...o,...(o.kind==="study"?{parents:parents.get(o.key)}:{}),...(o.kind==="indicator"&&!isRangeIndicator(o.id)?{inputs:storedInputs(o.id,t.i)}:{})})));
}
function copyObjects(t,items){
  indicatorClipboard=snapshotObjects(t,items);
  toast("Copied "+items.length+" · Select a chart and press Ctrl+V");
}
function pasteObjects(t,items){
  const finish=beginEdit([t],items.map(o=>o.id),t);
  const c=cell(t.i),layers=new Set(chartScripts(c)),added=[],keys=[];
  const protectedKeys=new Set(treeItems(t).filter(o=>o.locked).map(o=>o.key));
  let refresh=false;
  let remap=new Map(),groups;
  try{
    const plan=objectModel(c,treeItems(t));
    for(const o of items){
      if(o.folder&&plan.blocked(plan.ensure(o.folder,o.ancestors)))throw Error("Unlock the destination folder before pasting");
    }
    groups=plan.finish().groups;
  }catch(error){toast(error.message);return}
  const studies=items.some(o=>o.kind==="study");
  const include=items.filter(o=>o.kind==="indicator"&&!protectedKeys.has(o.key)&&(!o.dependency||!layers.has(o.id)));
  if(studies||include.length){
    try{
      const incoming=new Map(include.filter(o=>!isRangeIndicator(o.id)).map(o=>[o.id,o]));
      checkLockedInputs(c,t.i,[...layers],new Map([...incoming].map(([id,item])=>[id,item.inputs??{}])),storedInputs);
      pineOrder([...new Set([...layers,...incoming.keys()])].map(id=>({id,inputs:incoming.get(id)?.inputs??storedInputs(id,t.i)})));
      const plan=planStudies(c,items,{scripts:[...layers],include});
      remap=plan.ids;
      Object.assign(c,plan.changes);
    }catch(error){toast(error.message);return;}
  }
  if(groups.length)c.objectGroups=groups;
  for(const o of structuredClone(items)){
    const {id,style,key}=o;
    if(o.kind==="drawing"){
      const copy={...style,id:crypto.randomUUID(),createdAt:Date.now()};
      added.push(copy);keys.push("d/"+copy.id);continue;
    }
    if(o.kind==="study"){
      keys.push("n/"+remap.get(id));continue;
    }
    if(o.dependency&&layers.has(id))continue;
    if(protectedKeys.has(key))continue;
    if(o.kind==="comparison"){
      const [venue,pair]=id.split("/");
      if(venue===c.venue||pair.split("-")[0]!==c.pair.split("-")[0]||!c.pair.endsWith("-USD"))continue;
      c.compare=[...new Set([...(c.compare||[]),id])];
      (c.compareStyle??={})[id]=style;
    }else if(id===SESSIONS){
      c.tradingSessions=sessionOptions(style);
    }else if(id===VAP){
      c.visibleAverage=averageOptions(style);
    }else if(id===VRVP){
      c.hideProfile=style.hidden;delete style.hidden;c.vrvp=style;
    }else{
      layers.add(id);
      writeWorkspaceChanges(new Map([
        [styleKey(id,t.i),JSON.stringify(style)],
        [inputKey(id,t.i),JSON.stringify(o.inputs||{})]
      ]));
      refresh=true;
    }
    (c.treeMeta??={})[key]={folder:o.folder,locked:o.locked};
    keys.push(key);
  }
  if(added.length)drawings.change(rows=>[...rows,...added],t,false);
  if(remap.size&&!refresh)renderStyledPlots(t);
  if(refresh){[c.script,...c.extraScripts]=layers;reset(t);}
  else {setupProfile(t);if(items.some(o=>o.kind==="comparison")){clearComparisons(t);refreshComparisons(t);}}
  save();finish();
  for(const o of items)if(o.folder)foldedFolders.delete(JSON.stringify([t.i,o.folder]));
  selectObjects(t,keys);
  toast("Pasted "+keys.length+" on chart "+(t.i+1)+(keys.length<items.length?" · Skipped locked or incompatible targets":""));
}
function duplicateMenu(t,items){
  const snapshot=snapshotObjects(t,items),box=modal("Duplicate to chart…");
  box.append(el("p",items.map(o=>o.name).join(", ")));
  const list=el("div","","duplicateTargets");
  for(const target of tiles){
    if(t===target)continue;
    const c=cell(target.i),existing=items.some(o=>activeIndicators(c).includes(o.id));
    const b=el("button","Chart "+(target.i+1)+" · "+c.venue+" "+c.pair+" · "+intervalLabel(c.interval)+(existing?" · Replace settings":""));
    b.onclick=()=>{$("modal").close();selectTile(target.i);pasteObjects(target,snapshot);};
    list.append(b);
  }
  const copy=el("button","Copy selection · Ctrl+C");
  copy.onclick=()=>{copyObjects(t,items);$("modal").close();};
  box.append(list,copy);
}
function editTree(t,transform){
  const c=cell(t.i),items=treeItems(t);
  try{
    const disk=JSON.parse(localStorage.getItem(workspaceKey)??"null")?.cells?.[t.i];
    if(disk&&["objectGroups","treeMeta"].some(key=>JSON.stringify(c[key])!==JSON.stringify(disk[key])))
      throw Error("This tree changed in another tab. Reload before editing.");
    const result=transform(objectModel(c,items));
    if(!result)return;
    const before=fieldsOf(c,["objectGroups","treeMeta"]),finish=beginEdit([t],[],t);
    const meta=structuredClone(c.treeMeta??{}),shapes=new Map();
    for(const {key,folder,parentId,rank} of result.nodes){
      const next={folder,parentId,rank};
      if(key.startsWith("d/"))shapes.set(key.slice(2),next);
      else meta[key]={...meta[key],...next};
    }
    c.objectGroups=result.groups;c.treeMeta=meta;
    try{
      save();
      if(shapes.size)drawings.change(rows=>rows.map(d=>shapes.has(d.id)?{...d,...shapes.get(d.id)}:d),t,false);
    }catch(error){Object.assign(c,before);save();throw error}
    storingTree=true;
    try{finish()}finally{storingTree=false}
    t.lines.load(t.drawingStorage.read());
    if(c.vrvp||c.visibleAverage||c.tradingSessions)setupProfile(t);
    for(const [id,line] of t.comparisons??[]){
      const style=c.compareStyle?.[id];
      line.series.applyOptions({visible:inherited(c,"c/"+id).shown&&!style?.hidden&&(!style?.intervals||style.intervals.includes(Number(c.interval)))});
    }
    renderStyledPlots(t);panel();
    return true;
  }catch(error){toast(error.message);return false}
}
function editObjects(t,items,field,setting){
  if(field==="folder"){
    return editTree(t,model=>model.move(items.map(o=>o.key),model.ensure(setting)));
  }
  if(items.some(o=>o.parentLocked)){toast("Unlock the parent folder first");return}
  const finish=beginEdit([t],[],t);
  const c=cell(t.i),changes=new Map(),removed=new Set();
  let repaint=false,profile=false;
  if(field==="delete"){
    const ids=new Set(items.filter(o=>o.kind==="study"&&!o.locked).map(o=>o.id));
    const scripts=new Set(items.filter(o=>o.kind==="indicator"&&!o.locked&&!isRangeIndicator(o.id)).map(o=>o.id));
    if(ids.size||scripts.size){
      try{checkSourceRemoval(c,t.i,chartScripts(c),scripts,ids,storedInputs);}
      catch(error){toast(error.message);return;}
    }
  }
  for(const o of items){
    const {id,key,kind,style}=o;
    const value=typeof setting==="function"?setting(o):setting;
    if(o.locked&&field!=="locked")continue;
    if(kind==="drawing"){
      changes.set(id,field==="delete"?null:field==="hidden"?{visible:!value}:{[field]:value});
    }else if(field==="folder"||field==="locked"){
      const meta=c.treeMeta??={};
      meta[key]={...meta[key],[field]:value};
    }else if(kind==="study"){
      if(field==="delete"){
        c.nextStudies=c.nextStudies.filter(v=>v.id!==id);
        delete c.treeMeta?.[key];delete c.nextPanes?.[id]
      }else style[field]=value;
      repaint=true;
    }else if(field==="delete"){
      if(c.treeMeta)delete c.treeMeta[key];
      if(kind==="comparison"){
        c.compare=c.compare.filter(k=>k!==id);
        delete c.compareStyle?.[id];
        const line=t.comparisons?.get(id);
        if(line){t.chart.removeSeries(line.series);t.comparisons.delete(id);}
      }else if(isRangeIndicator(id)){removeRangeIndicator(c,id);profile=true;}
      else removed.add(id);
    }else if(kind==="comparison"){
      const next=(c.compareStyle??={})[id]={...style,[field]:value};
      t.comparisons?.get(id)?.series.applyOptions({...(field==="color"?{color:value}:{}),visible:inherited(c,key).shown&&!next.hidden&&(!next.intervals||next.intervals.includes(Number(c.interval)))});
    }else if(id===SESSIONS){
      c.tradingSessions[field]=value;
      profile=true;
    }else if(id===VAP){
      c.visibleAverage[field]=value;
      profile=true;
    }else if(id===VRVP){
      if(field==="hidden")c.hideProfile=value;
      else c.vrvp[field]=value;
      profile=true;
    }else{
      writeWorkspaceChanges(new Map([[styleKey(id,t.i),JSON.stringify({...style,[field]:value})]]));
      repaint=true;
    }
  }
  if(changes.size)drawings.change(rows=>rows.flatMap(d=>!changes.has(d.id)?[d]:changes.get(d.id)?[{...d,...changes.get(d.id)}]:[]),t,false);
  if(profile)setupProfile(t);
  if(removed.size){[c.script,...c.extraScripts]=chartScripts(c).filter(id=>!removed.has(id));reset(t);}
  else if(repaint)renderStyledPlots(t);
  if(field==="delete")treeSelection=null;
  if(items.some(o=>o.locked)&&field!=="locked")toast("Locked objects were skipped");
  save();finish();panel();
}
function folderDialog(t,items){
  const box=modal("Group objects"),input=el("input"),names=el("datalist"),apply=el("button","Group","accent");
  names.id="objectFolders";
  for(const name of new Set(treeItems(t).map(o=>o.folder).filter(Boolean)))names.append(new Option(name,name));
  input.setAttribute("list",names.id);input.placeholder="New or existing group";input.maxLength=64;
  apply.onclick=()=>{
    if(!input.value.trim())return input.focus();
    foldedFolders.delete(JSON.stringify([t.i,input.value.trim()]));
    $("modal").close();editObjects(t,items,"folder",input.value.trim());
  };
  input.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();apply.click();}};
  box.append(input,names,apply);input.focus();
}
// Imported and detached layouts may use intervals absent from this device's menu.
function visibilityChoices(current,styles){
  const saved=styles.flatMap(style=>Array.isArray(style.intervals)?style.intervals:[]);
  return [...new Set([...timeChoices(),current,...saved].filter(n=>Number.isFinite(n)&&n>0))].sort((a,b)=>a-b);
}
function timeframeDialog(t,items,folderId=null){
  const box=modal("Visible timeframes"),grid=el("div","","treeTimes"),checks=new Map();
  const current=Number(cell(t.i).interval);
  const supports=(o,n)=>o.id!==SESSIONS||n<1440;
  const sessionsOnly=items.every(o=>o.id===SESSIONS);
  if(items.some(o=>o.id===SESSIONS))box.append(el("small","Trading Sessions applies only to intraday charts."));
  let preset;
  for(const n of visibilityChoices(current,items.map(item=>item.style))){
    const applicable=items.filter(o=>supports(o,n));
    if(!applicable.length)continue;
    const count=applicable.filter(o=>!o.style.intervals||o.style.intervals.includes(n)).length;
    const check=checkbox(grid,intervalLabel(n),count===applicable.length);
    check.indeterminate=count>0&&count<applicable.length;
    checks.set(n,check);
  }
  for(const [label,test] of [["All",()=>true],["Current only",n=>n===current],["Current and lower",n=>n<=current],["Current and higher",n=>n>=current],["None",()=>false]]){
    const b=el("button",label);
    b.disabled=sessionsOnly&&current>=1440&&["Current only","Current and higher"].includes(label);
    b.onclick=()=>{preset=label;for(const [n,x] of checks){x.indeterminate=false;x.checked=test(n);}};box.append(b);
  }
  const apply=el("button","Apply","accent");
  apply.onclick=()=>{
    $("modal").close();
    function selectedIntervals(o){
      const available=[...checks].filter(([n])=>supports(o,n));
      const selected=available.filter(([n,x])=>x.indeterminate?
        (!o.style.intervals||o.style.intervals.includes(n)):x.checked).map(([n])=>n);
      // Unrestricted visibility also covers intervals created after this edit.
      // Profile defaults use a fixed list, so keep an explicit all marker there.
      const unrestricted=preset==="All"||(!preset&&!o.style.intervals);
      return unrestricted&&selected.length===available.length?(o.profile?null:undefined):selected;
    }
    if(folderId)return editTree(t,model=>model.setFolder(folderId,"intervals",selectedIntervals(items[0])));
    editObjects(t,items,"intervals",selectedIntervals);
  };
  box.append(grid,apply);
}
function markIndicatorError(t,row){
  const id=row.dataset.indicator;
  const message=isRangeIndicator(id)?"":t.plotAttempt?.error||t.lastPlots?.warnings?.find(w=>w.startsWith(id+" · "))||"";
  row.classList.toggle("treeWarning",!!message);
  row.title=message;
  row.firstChild.title=message||id+" · Ctrl+C to copy · Right-click to duplicate";
}
function refreshObjectTree(){if(tab==="objects")panel();}
let drawingRuleRevision=0;
function refreshDrawingBadges(){
  if(tab!=="objects"||sidebar.hidden)return;
  const revision=++drawingRuleRevision;
  api("/api/next/alerts").then(({alerts})=>{
    if(revision!==drawingRuleRevision||tab!=="objects")return;
    for(const row of document.querySelectorAll(".treeRow[data-drawing]")){
      const t=tiles[+row.dataset.tile],id=row.dataset.drawing;
      const linked=alerts.filter(r=>r.body.type==="drawing"&&r.body.shape.id===id&&(!r.body.link||r.body.link===t?.drawingStorage.key));
      const mark=row.querySelector(".drawingRules");
      if(!mark)continue;
      mark.textContent=linked.length?"◷ "+linked.length:"+";
      mark.title=linked.map(({body:a,last})=>[a.title||a.direction,"r"+(a.shape.revision??1),a.suspended??(a.enabled?"Active":"Paused"),
        last?new Date(last.time).toLocaleString():"Awaiting quote"].join(" · ")).join("\n")||"Create drawing alert";
      mark.setAttribute("aria-label",mark.title);
    }
    const orphans=alerts.filter(r=>r.body.suspended&&r.body.type==="drawing"&&r.body.link===tiles[selected]?.drawingStorage.key);
    const warning=document.querySelector(".treeGroup[open] .treeOrphans");
    if(warning){warning.hidden=!orphans.length;warning.textContent=orphans.length+" suspended · Review drawing alerts"}
  }).catch(()=>{});
}
window.addEventListener("xa-drawing-rules",refreshDrawingBadges);
function showObjects(box){
  queueMicrotask(refreshDrawingBadges);
  for(const t of tiles){
    const c=cell(t.i),group=el("details","","treeGroup"),head=el("summary",(t.i+1)+" · "+c.pair+" · "+intervalLabel(c.interval));
    group.open=t.i===selected;
    head.onclick=e=>{if(selected!==t.i){e.preventDefault();selectTile(t.i);}};
    group.append(head);box.append(group);
    const status=checkbox(group,"Show status and indicator names",appearance(t.i).status);
    status.parentElement.className="treeStatus";
    status.onchange=()=>{
      const enabled=status.checked;
      selectTile(t.i);
      setTreeStatus(t,enabled);
      $("toggleStatus").setAttribute("aria-pressed",String(enabled));
      updateIndicatorStatus(t);
      panel();
    };
    const items=treeItems(t),chosen=treeSelection?.t===t?items.filter(o=>treeSelection.keys.has(o.key)):[],order=[];
    const model=objectModel(c,items),sequence=model.sequence(),lookup=new Map(items.map(o=>[o.key,o]));
    function moveKeys(key){return chosen.some(o=>o.key===key)?sequence.filter(o=>treeSelection.keys.has(o.key)).map(o=>o.key):[key]}
    function bindMove(row,node,isGroup=false){
      const key=node.key;
      row.dataset.object=key;
      row.draggable=true;
      row.ondragstart=e=>{
        if(selected!==t.i)selectTile(t.i);
        e.dataTransfer.effectAllowed="move";
        e.dataTransfer.setData("application/x-xacharts-tree",JSON.stringify({i:t.i,keys:moveKeys(key)}));
      };
      row.ondragover=e=>{
        if(!e.dataTransfer.types.includes("application/x-xacharts-tree"))return;
        e.preventDefault();row.classList.add("treeDrop");
      };
      row.ondragleave=()=>row.classList.remove("treeDrop");
      row.ondrop=e=>{
        row.classList.remove("treeDrop");
        const raw=e.dataTransfer.getData("application/x-xacharts-tree");
        if(!raw)return;
        e.preventDefault();
        try{
          const drag=JSON.parse(raw);
          if(drag.i!==t.i)throw Error("Use Copy and Paste to move objects between charts");
          editTree(t,m=>m.move(drag.keys,isGroup?node.id:node.parentId,isGroup?null:key));
        }catch(err){toast(err.message)}
      };
      row.title="Drag to a folder or before a row · Alt + ↑/↓ reorder · Alt + ←/→ outdent or nest";
      row.onkeydown=e=>{
        if(!e.altKey||!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key))return;
        e.preventDefault();e.stopPropagation();
        const keys=moveKeys(key),others=model.siblings(node.parentId);
        const first=others.findIndex(o=>keys.includes(o.key)),last=others.findLastIndex(o=>keys.includes(o.key));
        let target=node.parentId,before=null;
        if(e.key==="ArrowLeft"){
          if(!target)return;
          target=model.find("g/"+target)?.parentId??null;
        }else if(e.key==="ArrowRight"){
          const folder=others.slice(0,first).findLast(o=>o.key.startsWith("g/"));
          if(!folder)return;
          target=folder.id;
        }else if(e.key==="ArrowUp"){
          if(first<=0)return;
          before=others[first-1].key;
        }else{
          if(last>=others.length-1)return;
          before=others[last+2]?.key??null;
        }
        if(editTree(t,m=>m.move(keys,target,before))){
          document.querySelector(".treeGroup[open] [data-object='"+CSS.escape(key)+"'] button")?.focus({preventScroll:true});
        }
      };
    }
    function button(parent,label,title,run){
      const b=el("button",label);b.title=title;b.setAttribute("aria-label",title);
      b.onclick=e=>{if(t.i!==selected)selectTile(t.i);run(e);};
      parent.append(b);return b;
    }
    function tools(parent,rows){
      const locked=rows.every(o=>o.locked),hidden=rows.every(o=>o.hidden);
      const edit=(field,value)=>editObjects(t,rows,field,value);
      button(parent,locked?"Unlock":"Lock","Toggle lock",()=>edit("locked",!locked));
      button(parent,hidden?"Show":"Hide","Toggle visibility",()=>edit("hidden",!hidden));
      button(parent,parent.classList.contains("treeBatch")?"Timeframes":"TF","Visible timeframes",()=>timeframeDialog(t,rows));
    }
    if(t.i===selected){
      const review=button(group,"","Review suspended alerts",()=>window.dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Alerts"}})));
      review.className="treeOrphans";review.hidden=true;
    }
    if(chosen.length){
      const bar=el("div","","treeBatch");
      button(bar,chosen.length+" ×","Clear selection",()=>selectObjects(t,[]));
      const shapes=chosen.filter(o=>o.kind==="drawing"&&!o.locked);
      if(shapes.length)button(bar,"Style","Edit selected drawing styles",()=>drawings.properties(t,shapes.map(o=>o.style)));
      button(bar,"Group","Group selection",()=>folderDialog(t,chosen));
      if(chosen.some(o=>o.folder))button(bar,"Ungroup","Ungroup selection",()=>editObjects(t,chosen,"folder",""));
      tools(bar,chosen);
      button(bar,"Copy","Copy selection",()=>copyObjects(t,chosen));
      button(bar,"Delete","Delete selection",()=>editObjects(t,chosen,"delete")).disabled=chosen.every(o=>o.locked);
      group.append(bar);
    }else if(items.length)group.append(el("small","Ctrl-click to select · Shift-click for a range","treeHint"));
    for(const node of sequence){
      if(!filterText&&node.ancestors.some(g=>foldedFolders.has(JSON.stringify([t.i,g.id]))))continue;
      if(node.key.startsWith("g/")){
        const folder=node.path,members=items.filter(o=>o.folder===folder||o.folder.startsWith(folder+"/"));
        if(!members.some(o=>matches(o.name,folder,c.venue,c.pair)))continue;
        const heading=el("div","","treeFolder"),key=JSON.stringify([t.i,node.id]),closed=foldedFolders.has(key)&&!filterText;
        heading.style.paddingLeft=Math.min(48,node.ancestors.length*9)+"px";
        const expand=button(heading,closed?"▸":"▾","Toggle group "+folder,()=>{
          if(closed)foldedFolders.delete(key);else foldedFolders.add(key);panel();
        });
        expand.setAttribute("aria-expanded",String(!closed));
        button(heading,node.name+" ("+members.length+")","Select group "+folder,()=>selectObjects(t,members.map(o=>o.key)));
        const ancestor=node.ancestors.some(g=>g.locked);
        const set=(field,value)=>editTree(t,m=>m.setFolder(node.id,field,value));
        button(heading,node.locked?"Unlock":"Lock","Toggle lock",()=>set("locked",!node.locked)).disabled=ancestor;
        button(heading,node.hidden?"Show":"Hide","Toggle visibility",()=>set("hidden",!node.hidden)).disabled=ancestor||node.locked;
        button(heading,"TF","Visible timeframes",()=>timeframeDialog(t,[{style:node}],node.id)).disabled=ancestor||node.locked;
        const dissolve=button(heading,"↥","Dissolve group "+folder,()=>editTree(t,m=>m.ungroup(node.id)));
        dissolve.classList.add("dissolveGroup");
        dissolve.disabled=ancestor||node.locked;
        bindMove(heading,node,true);
        group.append(heading);
        continue;
      }
      const o=lookup.get(node.key),folder=o.folder;
      if(!matches(o.name,folder,c.venue,c.pair))continue;
      {
        const {key,name,kind,id,style,locked,hidden}=o;
        order.push(key);
        const row=el("div","","treeRow"),picked=treeSelection?.t===t&&treeSelection.keys.has(key);
        if(kind==="drawing")row.dataset.drawingType=style.type==="trendline"?"Trend line":style.type;
        row.classList.toggle("chosen",!!picked);
        row.classList.toggle("nested",!!folder);
        const limited=o.parentLimited||style.intervals&&!style.intervals.includes(Number(c.interval));
        if(folder)row.style.marginLeft=Math.min(54,node.ancestors.length*12)+"px";
        row.classList.toggle("treeMuted",o.parentHidden);
        bindMove(row,node);
        row.classList.toggle("outOfRange",!!limited);
        row.classList.toggle("treeLocked",locked);
        const select=button(row,name,name,e=>{
          const multi=e.ctrlKey||e.metaKey;
          const keys=new Set(multi&&treeSelection?.t===t?treeSelection.keys:[]);
          const anchor=treeSelection?.anchor,a=order.indexOf(anchor),b=order.indexOf(key);
          if(e.shiftKey&&a>=0){
            for(const k of order.slice(Math.min(a,b),Math.max(a,b)+1))keys.add(k);
          }else if(keys.has(key))keys.delete(key);else keys.add(key);
          selectObjects(t,[...keys],e.shiftKey&&a>=0?anchor:key);
        });
        select.setAttribute("aria-pressed",String(!!picked));
        row.oncontextmenu=e=>{
          e.preventDefault();if(selected!==t.i)selectTile(t.i);
          if(!picked)selectObjects(t,[key]);
          duplicateMenu(t,picked?chosen:[o]);
        };
        const edit=()=>kind==="study"?(selectTile(t.i),window.dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Studies",editStudy:id}}))):kind==="drawing"?drawings.context(style):kind==="comparison"?$("compareMarkets").click():editIndicator(t,id);
        if(kind==="indicator"||kind==="study"){
          row.classList.add("treeIndicator");row.dataset.indicator=id;
          const profile=isRangeIndicator(id);
          const shown=profile?!style.hideStatus&&!!(style.showName||style.showValues||style.showInputs||t.appearance.indicatorValues||t.appearance.indicatorInputs):style.showName!==false;
          const display=button(row,"Aa",(shown?"Hide":"Show")+" name and status for "+name,()=>{
            if(profile){
              const finish=beginEdit([t]);
              Object.assign(id===SESSIONS?c.tradingSessions:id===VAP?c.visibleAverage:c.vrvp,{hideStatus:shown,showName:!shown});
              save();finish();
            }else if(kind==="study"){style.showName=!shown;style.hideStatus=shown;save()}
            else writeWorkspaceChanges(new Map([[styleKey(id,t.i),JSON.stringify({...style,showName:!shown,hideStatus:shown})]]));
            if(!shown){setTreeStatus(t,true);$("toggleStatus").setAttribute("aria-pressed","true");}
            updateIndicatorStatus(t);panel();
          });
          display.setAttribute("aria-pressed",String(shown));display.disabled=locked;
          markIndicatorError(t,row);
        }
        if(kind==="comparison"){
          const line=t.comparisons?.get(id);
          row.dataset.comparison=id;row.dataset.tile=t.i;
          row.style.borderLeft="3px solid "+(style.color||line?.label.color||"var(--green)");
          row.title=line?.label.textContent||"Comparison · "+id;
        }
        if(kind==="drawing"&&["Ray","Trend line","trendline","Extended line","Horizontal line"].includes(style.type)){
          row.dataset.drawing=id;row.dataset.tile=t.i;row.classList.add("treeDrawing");
          button(row,"+","Create drawing alert",()=>window.dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Alerts",drawing:style}}))).className="drawingRules";
        }
        const visibility=()=>button(row,hidden?"○":"◉",(hidden?"Show ":"Hide ")+name,()=>editObjects(t,[o],"hidden",!hidden)).disabled=locked;
        if(kind==="comparison")visibility();
        button(row,"⚙","Settings for "+name,edit).disabled=locked;
        if(kind!=="comparison")visibility();
        button(row,"×","Remove "+name,()=>editObjects(t,[o],"delete")).disabled=locked;
        group.append(row);
      }
    }
    if(!items.length)group.append(el("small","No indicators, comparisons or drawings"));
  }
}
catalogAlert.textContent="+";
catalogAlert.setAttribute("aria-label","Exchange alert");
catalogTools.classList.add("catalogTools");
const colorLabel=el("label","","colorMarkets"),colorMarkets=el("input");
colorMarkets.type="checkbox";
colorLabel.append(colorMarkets,"Color code");
function refreshBands(){
  colorLabel.title="24h change in either direction · "+bands().map((n,i)=>n+"% "+tierNames[i]).join(" · ");
  for(const {row,change} of catalogRows)colorMarketRow(row,change);
}
window.addEventListener("xa-bands",()=>{refreshBands();panel()});
refreshBands();
colorMarkets.onchange=()=>{
  settings.colorMarkets=colorMarkets.checked;
  save();
  for(const {row,change} of catalogRows)colorMarketRow(row,change);
};
marketScope.append(quoteOptions,colorLabel,loadMarkets,allMarkets,collapseMarkets);
const savedBar=el("div","","savedListBar");
savedBar.append(savedPick,editList);
catalogTools.append(savedBar,catalogVenue,catalogAlert,hideLabel,watchOptions,marketScope);
function showCatalog(box) {
  const names = Object.keys(state.catalogs).sort();
  const venue = settings.catalogVenue ?? cell(selected).venue;
  catalogVenue.replaceChildren(new Option("All exchanges",""));
  for (const name of names) opt(catalogVenue,name,name+" · "+state.catalogs[name].length);
  catalogVenue.value = names.includes(venue) ? venue : "";
  if(expandedExchange!==catalogVenue.value)expandedExchange="";
  const lists=state.watchlists||[], chosen=lists.find(o=>o.id===settings.watchlistId);
  savedPick.replaceChildren(new Option("Exchange catalog",""));
  for(const list of lists)opt(savedPick,list.id,watchlistLabel(list));
  const missing=settings.watchlistId&&!chosen;
  if(missing)opt(savedPick,settings.watchlistId,"List unavailable");
  savedPick.value=settings.watchlistId||"";
  catalogVenue.hidden=quoteOptions.hidden=!!settings.watchlistId;
  if(settings.watchlistId)expandedExchange="";
  const limit=expandedExchange||chosen?Infinity:catalogLimit;
  colorMarkets.checked=settings.colorMarkets===true;
  loadMarkets.hidden=!!settings.watchlistId||!catalogVenue.value||!!expandedExchange;
  allMarkets.hidden=collapseMarkets.hidden=!expandedExchange;
  catalogAlert.disabled = !state.ruleVenues?.listing?.includes(catalogVenue.value || "Any");
  catalogAlert.title = "Watch for new pairs on "+(catalogVenue.value || "all exchanges");
  catalogAlert.setAttribute("aria-label",chosen?"List alert":"Exchange alert");
  if(chosen){catalogAlert.disabled=false;catalogAlert.title="Create alert for "+chosen.name;}
  if(missing){catalogAlert.disabled=true;box.append(el("p","Saved list unavailable. Choose another list or the exchange catalog."));return;}
  hideBase.checked=!!settings.hideBase;
  const prefs=watchPreferences();
  const allowed=chosen?new Set():quoteFilter(catalogVenue.value?[catalogVenue.value]:names);
  const keys=chosen&&new Set(chosen.markets.map(m=>m.venue+"/"+m.pair));
  const term = filterText.replaceAll("-","");
  const items = [];
  for (const name of names) {
    if (!chosen && catalogVenue.value && name !== catalogVenue.value) continue;
    for (const product of state.catalogs[name]) {
      if(keys&&!keys.has(name+"/"+product.pair))continue;
      if(allowed.size&&!allowed.has(product.pair.split("-").at(-1)))continue;
      if ((name+" "+product.pair).toLowerCase().replaceAll("-","").includes(term))
        items.push({venue:name,pair:product.pair,tick:product.tick,tiers:product.tiers,reference:product.reference,
          name:product.name,sector:product.sector,...settings.watchLabels?.[name+"/"+product.pair]});
    }
  }
  if(!chosen&&!sidebar.hidden&&settings.catalogOrder?.sort&&settings.catalogOrder.sort!=="symbol")
    for(const name of new Set(items.map(x=>x.venue)))fetchDay(name,2500);
  if(chosen){
    let saved=[];
    try{saved=JSON.parse(localStorage.getItem("xa.next.rows."+chosen.id)??"[]");}catch{}
    const lookup=new Map(items.map(item=>[item.venue+"/"+item.pair,item]));
    items.length=0;
    let folded=false;
    for(const r of orderedRows(chosen,saved)){
      if(r.section){
        items.push({...r,saved});
        folded=!!r.collapsed;
      }else if(!folded&&lookup.has(r.key)){
        items.push({...lookup.get(r.key),group:"",flag:r.flag});
      }else if(!folded&&!term)items.push({unavailable:r.key});
    }
  }else{
    for(const item of items)item.group=watchGroup(item,prefs.group);
    items.sort((a,b)=>a.group.localeCompare(b.group)||catalogOrder(a,b));
  }
  const head=el("div","","catalogHead");
  head.title="24-hour change in each pair’s quote currency · — means unavailable";
  const order=chosen?{}:settings.catalogOrder||{sort:"symbol",direction:1};
  const columns=[["symbol","Symbol"],["last","Last"],["amount","Chg"],["change","24h %"],["volume","Vol"],["ppt","PPT"],["extended","Ext"]].filter(([k])=>k==="symbol"||prefs[k]);
  const compact=columns.length>=4;
  const sizes=columns.map(([key])=>{
    if(key==="symbol")return compact?68:70;
    if(key==="last")return compact?76:80;
    return compact?52:58;
  });
  box.style.setProperty("--watchCols",sizes.map((size,i)=>"minmax("+size+"px,"+(i===0||columns[i][0]==="last"?1:.75)+"fr)").join(" ")+" 18px");
  box.style.setProperty("--watchMin",sizes.reduce((sum,n)=>sum+n+(compact?3:4),22)+"px");
  box.classList.toggle("watchTight",compact);
  box.classList.toggle("watchCards",!prefs.table);
  for(const [sort,label] of columns){
    const b=el("button",label+(sort===order.sort?(order.direction===1?" ↑":" ↓"):""));
    b.dataset.sort=sort;
    if(chosen){b.disabled=true;b.title="Manual order · open Lists to sort or reorder";}
    if(sort==="ppt")b.title="Percent per tick · Minimum price increment ÷ last price × 100";
    b.onclick=()=>{
      settings.catalogOrder={sort,direction:order.sort===sort?-order.direction:sort==="symbol"?1:-1};
      save();panel();box.scrollTop=0;
    };
    head.append(b);
  }
  box.append(head);
  let group="";
  for (const item of items.slice(0,limit)) {
    if(item.section){
      const fold=el("button",(item.collapsed?"▸ ":"▾ ")+item.section,"watchGroup");
      fold.dataset.userText="";
      fold.setAttribute("aria-expanded",String(!item.collapsed));
      fold.onclick=()=>withListLock(()=>writeLayout(chosen.id,item.saved.map(r=>r.key===item.key?{...r,collapsed:!r.collapsed}:r),JSON.stringify(item.saved))).catch(e=>{toast(e.message);panel()});
      box.append(fold);
      continue;
    }
    if(item.unavailable){box.append(el("small",item.unavailable+" · unavailable"));continue;}
    if(item.group!==group){group=item.group;box.append(el("h4",group,"watchGroup"));}
    const base=item.pair.split("-")[0];
    const title=prefs.display==="Name"&&item.name?item.name:settings.hideBase?base:item.pair;
    const row=el("div","","catalogRow"),open=el("button",title),alert=el("button","+");
    if(prefs.logo)open.prepend(el("i",base.slice(0,1),"marketLogo"));
    row.oncontextmenu=e=>{e.preventDefault();customizeMarket(item);};
    alert.title="Create alert for "+item.venue+" "+item.pair;
    if (chosen||!catalogVenue.value) open.append(el("small",item.venue));
    if(item.flag){
      const mark=el("span","⚑ ");
      mark.setAttribute("role","img");mark.setAttribute("aria-label","Flag "+item.flag);
      mark.style.color=item.flag;open.prepend(mark);
    }
    const last=el("span","—"), change=el("span","—");
    const amount=el("span","—"),volume=el("span","—"),extended=el("span","—");
    const ppt=prefs.ppt?el("span","—"):null;
    catalogRows.push({...item,row,last,change,amount,volume,extended,ppt});
    showDay(catalogRows.at(-1));
    row.dataset.market=item.venue+"/"+item.pair;
    visibleMarkets.set(row.dataset.market,catalogRows.at(-1));
    row.classList.toggle("marketSelected",row.dataset.market===currentMarketKey());
    open.onclick = () => applyMarket(selected,item.venue,item.pair);
    open.title = "Open "+item.venue+" "+item.pair+" in selected chart";
    const quote = state.ruleVenues?.["price crossing"]?.includes(item.venue);
    alert.disabled = !quote && !state.ruleVenues?.["candle close above"]?.includes(item.venue);
    alert.onclick = () => {
      ruleDialog(null,{kind:quote ? "price crossing" : "candle close above",...item});
      const input = $("content").querySelector("[name=threshold]");
      input.value = "";
      input.focus();
    };
    const cells={symbol:open,last,change,amount,volume,extended,ppt};
    for(const [name,label] of columns){cells[name].dataset.column=label;row.append(cells[name]);}
    row.append(alert);
    box.append(row);
  }
  if(!sidebar.hidden)for(const venue of new Set(catalogRows.map(r=>r.venue)))fetchDay(venue);
  if (items.length > limit) {
    const more = el("button","Show more markets","moreMarkets");
    more.onclick = () => { catalogLimit += 100; panel(); };
    box.append(more);
  }
}
tools.append(filter, scannerView, mark, clearLog, restoreLog, transferRules);
$("panel").before(tools);
$("panel").before(logTools, ruleTools, catalogTools, newsTools, tapeTools, premiumTools, moverTools, assetTools);
const matches = (...values) =>
  values.join(" ").toLowerCase().includes(filterText);

const panelHeading=el("span"),alertMute=el("select");
alertMute.id="alertMute";
alertMute.setAttribute("aria-label","Mute alert sounds");
bindAlertMute(alertMute);
$("panelTitle").append(panelHeading,alertMute);
function panel() {
  if (settings.panelTab!==tab || (settings.scanner?.open === true) !== (tab === "scanner")) {
    settings.panelTab=tab;
    settings.scanner = {...settings.scanner,open:tab === "scanner"};
    save();
  }
  const box = $("panel");
  alertMute.hidden=tab!=="rules"&&tab!=="log";
  panelHeading.textContent=document.querySelector('[data-tab="'+tab+'"]')?.dataset.panelName||tab;
  catalogRows=[];
  visibleMarkets.clear();
  box.dataset.view=tab;
  const openResults=new Set([...box.querySelectorAll(".compactResult[open]")].map(n=>n.dataset.result));
  const showFeedDetails = box.querySelector("#liquidationFeedDetails")?.open;
  const showBitgetCoverage = box.querySelector("#bitgetLiquidationCoverage")?.open;
  box.replaceChildren();
  document
    .querySelectorAll("[data-tab]")
    .forEach(n=>{
      const on=!sidebar.hidden&&n.dataset.tab===tab;
      n.classList.toggle("selected",on);n.setAttribute("aria-pressed",String(on));
    });
  filter.placeholder =
    "Filter " +
    {
      markets: "exchange or pair",
      news: "headlines",
      rules: "rules",
      scanner: scannerView.value === "premiums" ? "premiums" : scannerView.value === "listings" ? "listings" : scannerView.value === "assets" ? "assets or markets" : "price movers",
      liquidations: "market pair",
      log: "alert log",objects:"objects",values:"fields or studies",
    }[tab];
  catalogTools.hidden = tab !== "markets";
  logTools.hidden = tab !== "log";
  logChannel.disabled = logStatus.value === "local";
  mark.hidden = tab !== "log" || Boolean(historyRule);
  mark.textContent = hasLogFilter() ? "Mark all read" : "Mark read";
  clearLog.hidden = tab !== "log" || Boolean(historyRule || historyPage || filterText) || !latest.events.length;
  restoreLog.hidden = tab !== "log" || Boolean(historyRule) || !clearedThrough;
  ruleTools.hidden = transferRules.hidden = tab !== "rules";
  newsTools.hidden = tab !== "news";
  scannerView.hidden = tab !== "scanner";
  assetTools.hidden = tab !== "scanner" || scannerView.value !== "assets";
  for (const venue of state.ruleVenues?.listing || []) {
    if (venue !== "Any" && ![...assetVenue.options].some(option=>option.value===venue)) opt(assetVenue,venue);
  }
  moverTools.hidden = tab !== "scanner" || !(Number(scannerView.value) > 0);
  scanVolume.hidden=tab!=="scanner"||moverTools.hidden&&scannerView.value!=="premiums";
  const volumeTools=moverTools.hidden?premiumTools:moverTools;
  if(scanVolume.parentElement!==volumeTools)volumeTools.insertBefore(scanVolume,volumeTools.lastElementChild);
  moverAlert.disabled = !canCreateMoverAlert();
  for (const venue of state.ruleVenues?.volatility || []) {
    if (venue !== "Any" && ![...moverVenue.options].some(o => o.value === venue)) opt(moverVenue, venue);
  }
  assetAlert.disabled = Boolean(assetVenue.value && !state.ruleVenues?.listing?.includes(assetVenue.value));
  premiumAlert.disabled = !state.ruleVenues?.arbitrage?.includes(higherVenue.value) || !state.ruleVenues?.arbitrage?.includes(lowerVenue.value) || higherVenue.value === lowerVenue.value || !premiumMinimum.validity.valid;
  premiumTools.hidden = tab !== "scanner" || scannerView.value !== "premiums";
  for (const select of [higherVenue, lowerVenue]) {
    for (const venue of state.ruleVenues?.arbitrage || [])
      if (![...select.options].some(option => option.value === venue)) opt(select, venue);
    const other = select === higherVenue ? lowerVenue : higherVenue;
    for (const option of select.options) option.disabled = Boolean(option.value && option.value === other.value);
  }
  tapeTools.hidden = tab !== "liquidations";
  tapeGroup.hidden = !tapeView.value || Boolean(tapeVenue.value);
  for (const venue of state.ruleVenues?.liquidation || [])
    if (venue !== "Any" && ![...tapeVenue.options].some(o => o.value === venue)) opt(tapeVenue, venue);
  for (const feed of state.newsSources || [])
    if (![...newsSource.options].some(option => option.value === feed.source)) opt(newsSource, feed.source);
  updateUnreadBadge();
  if(tab==="scanner"&&state.blockedPairs?.length){
    const blocked=el("details","","blockedPairs");
    blocked.append(el("summary","Blocked pair alerts · "+state.blockedPairs.length));
    for(const pair of state.blockedPairs)blockAction(blocked,pair);
    box.append(blocked);
  }
  if(tab==="values")readings.open(box,filterText);
  else if(tab==="objects")showObjects(box);
  else if (tab === "markets") {
    showCatalog(box);
  } else if (tab === "log") {
    const page = historyPage || latest;
    // Expanded deliveries can change state while a history page is open.
    const events = page.events.filter(event => {
      const notifications = event.notifications || [];
      if (logStatus.value === "local") return !notifications.length;
      if (!logChannel.value && !logStatus.value) return true;
      return notifications.some(item => (!logChannel.value || item.channel === logChannel.value) &&
        (!logStatus.value || item.status === logStatus.value));
    });
    if (historyRule || hasLogFilter()) {
      if (historyRule) box.append(el("h3", historyRule.name));
      const refresh = el("button", "Refresh history");
      refresh.onclick = () => openRuleHistory(historyRule, filter.value);
      box.append(refresh);
    }
    if (historyPage) {
      const back = el("button", "Latest alerts");
      back.onclick = () => {
        historyRule = null;
        logChannel.value = logStatus.value = "";
        filterText = filter.value = "";
        resetHistory();
        panel();
        poll();
      };
      box.append(back);
    }
    let previousDate;
    for (const e of events) {
      const when = new Date(e.time), date = when.toLocaleDateString(undefined, {year: "numeric", month: "short", day: "numeric"});
      if (date !== previousDate) box.append(el("h3", date, "alertDate"));
      previousDate = date;
      const n=el("button","","alertEntry"), move=alertMove(e);
      n.dataset.event=String(e.id);
      const tier=severity(move);
      if(tier)n.dataset.tier=tier;
      const contract=e.kind==="liquidation"&&liquidationVenue(e);
      const venue=contract&&chartablePairs.get(contract)?.has(e.pair)?contract:e.venue;
      const available=chartablePairs.get(venue)?.has(e.pair);
      if(available)n.dataset.chartable="true";
      n.classList.toggle("marketSelected",activeAlert===n.dataset.event);
      n.title=(tier?tier+" · ":"")+venue+" · "+e.pair+(available?"":" · No chart available");
      n.append(el("span",move||"—",move?(move.startsWith("-")?"negative":"positive"):""),
        el("b",e.pair),el("time",when.toLocaleTimeString(undefined,{hourCycle:"h23"})));
      if (isUnread(e.id)) n.classList.add("unread");
      n.onclick=()=>{
        if(available&&tiles[selected]){
          applyMarket(selected,venue,e.pair,false);
          activeAlert=n.dataset.event;
          highlightMarket();
          tiles[selected].node.scrollIntoView({block:"nearest",inline:"nearest"});
        }
        readEvent(e.id);
      };
      const strip=el("div","","alertStrip"),jump=el("button","⌖","jumpAlert");
      jump.title=available?"Jump to event":"Event details";
      jump.setAttribute("aria-label",jump.title+" · "+e.pair);
      jump.onclick=async()=>{
        try{await jumpToAlert(tiles[selected],{...e,venue});readEvent(e.id)}
        catch(error){toast(error.message)}
      };
      strip.append(n,jump);box.append(strip);
    }
    if (historyBusy) box.append(el("p", "Loading alerts…", "empty"));
    else if (historyError || page.nextBefore) {
      if (historyError) box.append(el("p", historyError, "empty"));
      const more = el("button", historyError ? "Retry" : "Older alerts");
      more.onclick = () => {
        historyPage = page;
        loadHistory(page.nextBefore);
      };
      box.append(more);
    } else if ((hasLogFilter() || historyRule) && !events.length) {
      box.append(el("p", "No matching alerts.", "empty"));
    }
  } else if (tab === "liquidations") {
    if (tapeError) box.append(el("p", tapeError, "empty"));
    if (tapeVenue.value === "Bitget" || tapeRows.some(row => row.venue === "Bitget" || row.exchanges?.includes("Bitget"))) {
      const details = el("details");
      details.id = "bitgetLiquidationCoverage";
      details.open = Boolean(showBitgetCoverage);
      details.append(el("summary","Bitget reporting coverage"),
        el("p","For each perpetual contract, Bitget publishes the largest long and short liquidation each second. Totals include the amounts in those reports."));
      box.append(details);
    }
    if (tapeConnections.length) {
      const details = el("details");
      details.id = "liquidationFeedDetails";
      details.open = Boolean(showFeedDetails);
      details.append(el("summary","Partial feed window · " + [...new Set(tapeConnections.map(feed=>feed.venue))].join(", ")));
      for (const feed of tapeConnections) details.append(el("p",liquidationConnectionText(feed)));
      box.append(details);
    }
    for (const e of tapeRows) {
      const currency = e.pair.split("-").at(-1);
      const money = value => formatQuoteAmount(value) + " " + currency;
      const total = Boolean(tapeView.value);
      const item = total
        ? compactResult(e.pair + " · " + (e.exchanges?.join(", ") ?? e.venue), money(e.amount) + " across " + e.reports + " report" + (e.reports === 1 ? "" : "s"),
          "Long " + money(e.longs) + " / Short " + money(e.shorts))
        : compactResult(e.pair + " · " + e.venue, e.side + " liquidation · " + money(e.amount),
          new Date(e.time).toLocaleString() + " · " + e.size + " @ " + e.price);
      const amount=item.querySelector("summary span");
      amount.textContent=(total?"":e.side+" · ")+money(e.amount);
      if(!total)amount.className=e.side==="Long"?"negative":"positive";
      const button = el("button", total ? "Create rolling alert" : "Create liquidation alert");
      button.onclick = () => ruleDialog(null, {kind: "liquidation", venue: e.venue, pair: e.pair,
        liquidationSide: total ? tapeSide.value || "Any" : e.side, threshold: e.amount,
        liquidationMode:tapeMode(), minutes: total ? Number(tapeView.value) : undefined});
      item.append(button);
      for (const venue of e.exchanges ?? [e.venue]) {
        const chartVenue = liquidationVenue({venue,pair:e.pair}) || venue;
        alertChart(item, chartVenue, e.pair, e.exchanges ? "Chart " + venue : "Open market chart");
        if (!total) marketCandle(item, e, chartVenue, e.pair, "View liquidation candle");
      }
      box.append(item);
    }
    if (!tapeRows.length && !tapeError) box.append(el("p", "Waiting for matching liquidations.", "empty"));
    if (nextTapeCursor) {
      const older = el("button", "Older reports");
      older.onclick = () => changeTape(nextTapeCursor);
      box.append(older);
    }
    if (tapeCursor) {
      const latestReports = el("button", "Latest reports");
      latestReports.onclick = () => changeTape();
      box.append(latestReports);
    }
  } else if (tab === "scanner" && scannerView.value === "assets") {
    for (const item of listings) {
      const n = compactResult(item.base + " · " + item.venue, item.pairs.join(", "),
        (item.source === "webhook" ? "Listing webhook" : "Exchange catalog") + " · " + new Date(item.time).toLocaleString());
      for (const pair of item.pairs){alertChart(n,item.venue,pair,"Chart " + pair);blockAction(n,pair);}
      box.append(n);
    }
    if (!listings.length) box.append(el("p", filterText || assetVenue.value ? "No matching new assets." : "Waiting for first asset listings.", "empty"));
    function pageButton(label,cursor) {
      const button = el("button",label);
      button.onclick = () => {
        assetBefore = cursor;
        assetNext = null;
        listings = [];
        panel();
        poll();
      };
      box.append(button);
    }
    if (assetBefore) pageButton("Latest assets",null);
    if (assetNext) pageButton("Older assets",assetNext);
  } else if (tab === "scanner" && scannerView.value === "listings") {
    for (const item of listings) {
      const n = compactResult(item.pair + " · " + item.venue, item.source === "webhook" ? "Listing webhook" : item.returned ? "Returned to exchange catalog" : "Exchange catalog",
        new Date(item.time).toLocaleString());
      alertChart(n, item.venue, item.pair, "Open market chart");
      const watch = el("button", "Watch asset listings");
      watch.onclick = () => ruleDialog(null, {kind: "listing", venue: "Any", pair: item.pair.split("-")[0] + "-*", listingScope: "asset"});
      n.append(watch);blockAction(n,item.pair);
      box.append(n);
    }
    if (!listings.length) box.append(el("p", filterText ? "No matching listings." : "Waiting for new exchange listings.", "empty"));
  } else if (tab === "scanner" && scannerView.value !== "premiums") {
    for (const item of movers.filter(x => matches(x.venue, x.pair)&&passesVolume(x)).slice(0, 100)) {
      const percent = Math.abs(item.change);
      const title = item.pair + " · " + (item.change > 0 ? "+" : "−") + displayPremium(percent) + "%";
      const n = compactResult(title, item.venue + " · " + item.baseline + " → " + item.price + " " + item.pair.split("-").at(-1),
        new Date(item.time).toLocaleTimeString());
      n.querySelector("summary span").textContent=item.venue+" · "+item.price;
      n.querySelector("summary b").className=item.change>0?"positive":"negative";
      alertChart(n, item.venue, item.pair, "Open market chart");
      blockAction(n,item.pair);
      const button = el("button", "Create volatility alert");
      button.onclick = () => ruleDialog(null, {kind: "volatility", venue: item.venue, pair: item.pair,
        minutes: Number(scannerView.value), threshold: percent, direction: item.change > 0 ? "up" : "down"});
      n.append(button);
      box.append(n);
    }
    if (!box.querySelector(".compactResult")&&Number(scanVolume.value)>0)box.append(el("p","No movers meet the minimum 24h volume. Unknown volume is excluded.","empty"));
    if (!box.childNodes.length) box.append(el("p", "No matching movers. A market needs a fresh price and a trade in the starting minute.", "empty"));
  } else if (tab === "scanner") {
    for (const item of spreads
      .filter((x) => matches(x.pair, x.lower.pair, x.higher.venue, x.lower.venue, x.conversion?.pair)&&passesVolume(x.higher,x.lower))
      .slice(0, 100)) {
      const { higher, lower, conversion } = item;
      const oldest = Math.min(higher.time, lower.time, conversion?.time ?? Infinity);
      const detail = conversion
        ? ` · ${conversion.venue} ${conversion.pair} · 1 ${higher.currency} = ${Number(conversion.rate.toPrecision(9))} ${lower.currency}`
        : "";
      const n = compactResult(
        item.pair + " · " + displayPremium(item.premium) + "%",
        `${higher.venue} ${item.priceBasis === "bidAsk" ? "bid " : ""}${higher.price} ${higher.currency} / ${lower.venue} ${item.priceBasis === "bidAsk" ? "ask " : ""}${lower.price} ${lower.currency}`,
        "Oldest quote " + new Date(oldest).toLocaleTimeString() + detail,
      );
      n.querySelector("summary span").textContent=higher.venue+" / "+lower.venue;
      for(const pair of new Set([higher.pair,lower.pair]))blockAction(n,pair);
      compareCharts(n, higher, lower);
      if (conversion) compareCharts(n, higher, lower, conversion);
      if (![higher, lower].every(m => chartablePairs.get(m.venue)?.has(m.pair))) {
        for (const m of [higher, lower]) alertChart(n, m.venue, m.pair, "Chart " + m.venue);
      }
      const button = el("button", "Create premium alert");
      const seed = {venue:higher.venue, reference:lower.venue, threshold:premiumMinimum.value === "" ? item.premium : Number(premiumMinimum.value), maxQuoteAgeSeconds:Number(premiumAge.value),
        priceBasis:item.priceBasis || "last",conversionSide:premiumConversion.value};
      button.onclick = () => ruleDialog(null, {...seed, pair:higher.pair, referencePair:lower.pair === higher.pair ? "" : lower.pair});
      const all = el("button", "Create market-wide premium alert");
      all.onclick = () => ruleDialog(null, {...seed, pair:"*-" + higher.currency,
        referencePair:higher.currency === lower.currency ? "" : "*-" + lower.currency});
      n.append(button, all);
      box.append(n);
    }
    if (!box.childNodes.length) {
      let message = premiumBasis.value === "bidAsk" ? "Waiting for a positive sell-bid / buy-ask premium from two venues." : "Waiting for matching trades from two venues.";
      if (Number(scanVolume.value)>0) message="No comparisons meet the filters. Both markets need known 24h volume.";
      else if (!premiumMinimum.validity.valid) message = "Enter a nonnegative minimum premium.";
      else if (Number(premiumMinimum.value) > 0) message = "No fresh comparisons meet the minimum premium.";
      box.append(el("p",message,"empty"));
    }
  } else if (tab === "rules") {
    const activity = new Map((state.ruleActivity || []).map(item => [item.id, item]));
    const now = Date.now();
    for (const r of state.rules) {
      const status = ruleStatus(r,now);
      const expired = status === "Expired";
      if (ruleState.value && status !== ruleState.value) continue;
      const defaults = r.destinations == null;
      const channels = defaults ? state.channels : r.destinations;
      const destination = ruleDestination.value;
      if (destination === "default" && !defaults) continue;
      if (destination === "local" && channels.length) continue;
      if (["Discord","Telegram","TeamSpeak"].includes(destination) && !channels.includes(destination)) continue;
      const routing = channels.length ? channels.map(ch => state.channels.includes(ch) ? ch : ch + " (unconfigured)").join(", ") : "Log only";
      const detail = status + " · " + (defaults ? "Installation defaults · " : "") + routing;
      const list = r.watchlistId && state.watchlists?.find(item => item.id === r.watchlistId);
      const scopeName = list ? "Watchlist · " + watchlistLabel(list) : r.watchlistId ? "Watchlist unavailable" : "";
      if (!matches(r.title, r.pair, r.kind, uiText(r.kind), r.venue, r.reference, r.referencePair, r.script, r.keyword, scopeName, detail)) continue;
      const n = row(
        scopeName || (r.kind === "news" ? [newsTopicNames[r.newsTopic] || "",r.keyword].filter(Boolean).join(" · ") || "All headlines" : r.pair) + " · " + r.venue,
        r.kind +
          (r.kind === "Pine signal"
            ? " · " + r.script + " · " + r.interval + "m" + (r.pineTiming === "ticks" ?
              " · Intrabar " + (r.pineTickSource === "candle-updates" ? "webhook candle updates" : "trades") : " · Closed candles") +
              (r.signal ? " · " + signalName(r.signal,r.pinePlot) : "") + (r.pineTiming === "ticks" && (r.signal === "plot" || r.signal?.startsWith("alertcondition_")) ?
                " · " + pineConditionFrequencies[r.pineConditionFrequency ?? "once_per_bar"] : "")
            : ["listing", "news"].includes(r.kind)
              ? ""
              : " " + r.threshold + (r.upperThreshold != null ? " to " + r.upperThreshold : "")) +
          (r.lookback ? "% over "+r.lookback+(r.lookback === 1 ? " candle" : " candles") : "") +
          (r.kind.startsWith("candle close ") ? " · " + r.interval + "m" : "") +
          (r.frequency === "once" ? " · once, then pause" : "") +
          (r.kind === "listing" && r.listingScope === "asset" ? " · first base-asset listing" : "") +
          (r.kind === "listing" && r.listingScope === "firstPair" ? " · first trading-pair observation" : "") +
          (r.kind === "price crossing" ? " · " + (r.direction === "either" ? "either direction" : r.direction + " only") : "") +
          (r.kind === "liquidation" && r.liquidationSide && r.liquidationSide !== "Any" ? " · " + r.liquidationSide + " only" : "") +
          (r.kind === "liquidation" && ["total","combined"].includes(r.liquidationMode) ? " · rolling " + r.minutes + "m total" + (r.liquidationMode === "combined" ? " across exchanges" : " per exchange") : "") +
          (r.reference ? " vs " + [r.reference, r.referencePair].filter(Boolean).join(" ") : "") +
          (r.kind === "arbitrage" && r.priceBasis === "bidAsk" ? " · sell bid / buy ask" : "") +
          (r.kind === "market deviation" ? " · "+r.direction+" · USD median · "+(r.maxQuoteAgeSeconds ?? 15)+"s" : "") +
          (r.kind === "arbitrage" ? " · max quote age " + (r.maxQuoteAgeSeconds ?? 15) + "s" : "") +
          (r.kind === "volatility" ? "% / " + r.minutes + "m" + (r.windowMode === "extreme" ? " from high or low" : "") +
            (r.direction === "up" ? " · upward only" : r.direction === "down" ? " · downward only" : " · either direction") : ""),
      );
      const ruleName = r.title || r.kind + " · " + (scopeName || r.venue + " · " + r.pair);
      if (r.title) {
        const name=el("strong",r.title);
        name.dataset.userText="";
        n.prepend(name);
      }
      n.append(el("small", detail));
      if (r.kind === "Pine signal" && r.pineTiming === "ticks") {
        const reason = pineInputUnavailable(r.venue,r.pair,r.pineTickSource ?? "trades");
        if (reason) n.append(el("small","Intrabar evaluation unavailable · " + reason));
      }
      const info = activity.get(r.id);
      if (info) {
        if (info.lastTriggered != null) n.append(el("small", "Last triggered " + new Date(info.lastTriggered).toLocaleString()));
        const history = el("button", "Alert history");
        history.onclick = () => openRuleHistory({key: info.historyKey, name: ruleName});
        n.append(history);
      }
      const edit = el("button", "Edit");
      edit.onclick = () => ruleDialog(r);
      n.append(edit);
      if (r.kind === "Pine signal" || supportsWatchlist(r.kind)) {
        const duplicate = el("button","Duplicate");
        duplicate.onclick = () => ruleDialog(r,undefined,true);
        n.append(duplicate);
      }
      if (r.expiresAt != null) n.append(el("small", (expired ? "Expired " : "Expires ") + new Date(r.expiresAt).toLocaleString()));
      const toggle = el("button", r.enabled === false ? "Resume" : "Pause");
      toggle.onclick = async () => {
        await api("/api/rules/" + r.id, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ enabled: r.enabled === false }),
        });
        await poll();
      };
      if (!expired) n.append(toggle);
      const b = el("button", "Remove");
      b.onclick = async () => {
        await api("/api/rules/" + r.id, { method: "DELETE" });
        await poll();
      };
      n.append(b);
      const entry=el("details","","compactResult ruleCompact"),caption=el("summary");
      entry.dataset.result="rule/"+r.id;
      entry.open=openResults.has(entry.dataset.result);
      const heading=el("b",ruleName);
      if(r.title)heading.dataset.userText="";
      caption.append(heading,el("span",status,status==="Active"?"positive":""),
        el("small",n.querySelector("b").textContent+" · "+r.kind));
      if(r.kind==="volatility")entry.dataset.tier=severity(r.threshold);
      const a=appearance(0),tone=r.sound||a.sound;
      const test=el("button","▶ Test","ruleTest");
      test.disabled=tone==="Off";
      test.title=tone+" · "+(patterns[r.soundPattern]?.label||(+ (r.soundDuration??a.duration)?(r.soundDuration??a.duration)+"s":"Once"))+" · "+(r.soundLevel??100)+"% of master";
      test.setAttribute("aria-label","Test sound for "+ruleName);
      test.onclick=event=>{
        event.preventDefault();event.stopPropagation();
        const prefs=appearance(0),level=alertLevel(prefs.level,r.soundLevel);
        play({sound:r.sound||prefs.sound,soundClip:r.soundClip,soundPitch:r.soundPitch,level,soundPattern:r.soundPattern,duration:r.soundDuration??prefs.duration});
        if(!level)toast("Sound volume is zero");
      };
      caption.append(test);
      entry.append(caption,n);
      box.append(entry);
    }
  } else {
    const sources = (state.newsSources || []).filter(feed => !newsSource.value || newsSource.value === feed.source);
    if (state.newsEnabled === false) box.append(el("p", "Public news polling is off on this installation.", "empty"));
    for (const feed of sources) {
      if (feed.webhook && (!feed.polled || !state.newsEnabled)) {
        if (newsSource.value) box.append(el("p",feed.source + " · Webhook · Latest publication " + new Date(feed.latestPublication).toLocaleString(),"empty"));
        continue;
      }
      if (!state.newsEnabled) continue;
      if (feed.disabled) {
        if (newsSource.value) box.append(el("p",feed.source+" · Automatic news pulls off","empty"));
        continue;
      }
      const stale = feed.success && Date.now() - feed.success > 15 * 60000;
      if (feed.error || stale || newsSource.value) {
        const last = feed.success ? "Last refreshed " + new Date(feed.success).toLocaleString() : "Awaiting first successful refresh";
        box.append(el("p", feed.source + " · " + (feed.error ? feed.error + " · " : "") + last +
          (feed.latestPublication ? " · Latest publication " + new Date(feed.latestPublication).toLocaleString() : ""), "empty"));
      }
    }
    if (newsCursor) {
      const latestNews = el("button", "Latest headlines");
      latestNews.onclick = () => changeNews();
      box.append(latestNews);
    }
    if (newsError) box.append(el("p", newsError, "empty"));
    if (!news.length && !newsError) box.append(el("p", "No matching headlines.", "empty"));
    for (const n of news) {
      if (!matches(n.title, n.source)) continue;
      const boxrow = el("div", "", "row"),
        a = el("a", n.title);
      a.dataset.userText="";
      a.href = n.url;
      a.target = "_blank";
      a.rel = "noopener";
      boxrow.append(
        a,
        el("small", n.source + (n.topic === "delisting" ? " · Delisting announcement" : n.topic === "listing" ? " · Listing announcement" : "") + " · " + new Date(n.time).toLocaleString()),
      );
      if (n.topic === "listing" && state.ruleVenues?.listing?.includes(n.source)) {
        const watch = el("button", "Watch for trading pair");
        watch.onclick = () => {
          const pairs = new Set(Array.from(n.title.matchAll(/(?<![\w./-])([A-Z0-9][A-Z0-9.]{0,29})\/([A-Z0-9]+(?:\.[A-Z0-9]+)*)(?![\w/-]|\.[\w])/g),
            match => match[1] + "-" + match[2]));
          const [pair] = pairs;
          ruleDialog(null, {kind:"listing",venue:n.source,pair:pairs.size === 1 && /-(USDT|USDC|USD|EUR|GBP|JPY|KRW|BTC|ETH)$/.test(pair) ? pair : "",listingScope:"firstPair"});
          $("content").querySelector('[name="pair"]').focus();
        };
        boxrow.append(watch);
      }
      box.append(boxrow);
    }
    if (nextNewsCursor) {
      const older = el("button", "Older headlines");
      older.onclick = () => changeNews(0, nextNewsCursor);
      box.append(older);
    }
  }
  for(const node of box.querySelectorAll(".compactResult"))if(openResults.has(node.dataset.result))node.open=true;
  if (!box.childNodes.length)
    box.append(
      el(
        "p",
        tab === "log"
          ? "Triggered alerts appear here."
          : tab === "rules"
            ? (state.rules.length ? "No rules match these filters." : "No alert rules yet.")
            : "Waiting for exchange feeds.",
        "empty",
      ),
    );
}
const panelIcons={
  markets:"M5 3H19V21L12 16L5 21Z M8 7H16 M8 11H14",
  rules:"M4 17H20L18 14V10A6 6 0 0 0 6 10V14Z M10 20Q12 23 14 20 M12 2V4",
  log:"M3 12A9 9 0 1 0 12 3Q6 3 3 8M3 3V8H8M12 7V12L16 15",
  scanner:"M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21M6 11L9 8L11 11L14 8",
  liquidations:"M14 2L4 14H11L10 22L20 9H13Z",
  news:"M3 4H17V18Q17 21 19 21H6Q3 21 3 18Z M19 21Q21 21 21 18V8H17M7 8H13M7 12H13M7 16H11",
  values:"M3 4H21V20H3Z M3 9H21 M3 14H21 M11 9V20",
  objects:"M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12M2 17L12 22L22 17"
};
const sidebar=$("panel").parentElement;
const readings=dataWindow({cell,current:()=>tiles[selected],active:()=>tab==="values"&&!sidebar.hidden,el});
document.querySelectorAll("[data-tab]").forEach(b=>{
    b.dataset.panelName=b.textContent;
    b.title=b.textContent;
    b.setAttribute("aria-label",b.textContent);
    b.insertAdjacentHTML("afterbegin",`<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${panelIcons[b.dataset.tab]}"/></svg>`);
    b.onclick = () => {
      if(tab==="markets"){
        expandedExchange="";
        catalogLimit=100;
        if(tab===b.dataset.tab&&!sidebar.hidden){
          catalogRows=[];
          visibleMarkets.clear();
          $("panel").replaceChildren();
        }
      }
      if(tab===b.dataset.tab&&!sidebar.hidden){
        setSidebarVisible(false);
        b.classList.remove("selected");
        b.setAttribute("aria-pressed","false");
        return;
      }
      setSidebarVisible(true);
      resetHistory();
      historyRule = null;
      logChannel.value = logStatus.value = "";
      tab = b.dataset.tab;
      assetBefore = assetNext = null;
      listings = [];
      filter.value = tab === "scanner" ? settings.scanner?.search || "" : "";
      filterText = filter.value.trim().toLowerCase();
      if (tab === "scanner") poll();
      if (tab === "news") changeNews();
      if (tab === "liquidations") changeTape();
      panel();
    };
});
function renderLatestPanel() {
  const box = $("panel"), top = box.getBoundingClientRect().top;
  const anchor = box.scrollTop > 0 && [...box.querySelectorAll(".alertEntry")].find(row => row.getBoundingClientRect().bottom > top);
  const offset = anchor && anchor.getBoundingClientRect().top;
  const focused = document.activeElement, activeRow = focused?.closest(".alertEntry");
  panel();
  if (activeRow) {
    const row = box.querySelector('[data-event="' + activeRow.dataset.event + '"]');
    row?.focus({preventScroll:true});
  }
  if (anchor) {
    const same = box.querySelector('[data-event="' + anchor.dataset.event + '"]');
    if (same) box.scrollTop += same.getBoundingClientRect().top - offset;
  }
}
async function poll() {
  if(displaced)return;
  const version = ++pollVersion;
  try {
    const query = new URLSearchParams();
    if (state.catalogRevision) query.set("catalogRevision", state.catalogRevision);
    if ($("modal").open && $("feedStatusDetails")) query.set("feeds", "1");
    const results = await Promise.all([
      api("/api/state?" + query),
      refreshLatestLog(),
      tab === "scanner" && scannerView.value === "premiums" && premiumMinimum.validity.valid ? api("/api/scanner?" + new URLSearchParams({higher: higherVenue.value, lower: lowerVenue.value, priceBasis:premiumBasis.value, conversionSide: premiumConversion.value, maxQuoteAgeSeconds:premiumAge.value,minimum:premiumMinimum.value})) : [],
      tab === "scanner" && Number(scannerView.value) > 0 && validMoverFilters() ? api("/api/scanner/movers?" + new URLSearchParams({minutes:scannerView.value,
        venue:moverVenue.value, base:moverBase.value, quote:moverQuote.value, direction:moverDirection.value, minimum:moverMinimum.value})) : [],
      tab === "scanner" && scannerView.value === "assets" ? api("/api/scanner/assets?" + new URLSearchParams({
        q:filterText,venue:assetVenue.value,...(assetBefore && {before:assetBefore})})) :
        tab === "scanner" && scannerView.value === "listings" ? api("/api/scanner/listings?" + new URLSearchParams({q: filterText})) : [],
    ]);
    if (version !== pollVersion) return;
    const [nextState] = results;
    if (nextState.catalogs) {
      chartablePairs = new Map(Object.entries(nextState.catalogs).map(([venue, products]) =>
        [venue, new Set(products.map(product => product.pair))]));
    } else {
      nextState.catalogs = state.catalogs;
      nextState.referenceCatalog = state.referenceCatalog;
    }
    const previouslyOff = state.disabledVenues || [];
    const changeNetwork = state.networkEnabled!==nextState.networkEnabled;
    if(changeNetwork)clearProvider();
    const priorCatalogs = state.catalogs;
    [state, , spreads, movers] = results;
    const contractSourcesChanged=priorCatalogs!==state.catalogs||JSON.stringify(previouslyOff)!==JSON.stringify(state.disabledVenues??[]);
    forgetContracts(state,contractSourcesChanged);
    for (const tile of tiles) {
      if(tile.bars?.length&&cell(tile.i).nextStudies?.some(s=>isContract(s.kind))&&
        (contractDue(tile,state)||contractSourcesChanged))
        renderStyledPlots(tile);
      if(changeNetwork&&tile.bars?.length&&cell(tile.i).nextStudies?.some(s=>isNetwork(s.kind)))renderStyledPlots(tile);
      const {venue} = cell(tile.i);
      if(previouslyOff.includes(venue)!==!!state.disabledVenues?.includes(venue)&&tile.bars?.length&&tile.deltaSources?.size)
        renderStyledPlots(tile);
      if(state.disabledVenues?.includes(venue)&&!previouslyOff.includes(venue)){
        clearFeedRetry(tile);
        queue.delete(tile);
        tile.cancelCandleWait?.();
        dataBadge(tile,"Off",venue+" is turned off");
      }
      if (previouslyOff.includes(venue) !== !!state.disabledVenues?.includes(venue) ||
          (!priorCatalogs[venue] && state.catalogs[venue] && !tile.bars.length)) schedule(tile);
    }
    refreshRuleViews();
    for (const tile of tiles) updateRuleLines(tile);
    listings = results[4].assets ?? results[4];
    assetNext = results[4].nextBefore ?? null;
    document.title = "XA Charts | " + (state.installationName || "Market workspace");
    const details = $("feedStatusDetails");
    if ($("modal").open && details) renderFeedStatus(details);
    if (tab === "news" && !newsCursor) await loadNews();
    if (tab === "log" && !historyPage) renderLatestPanel();
    else panel();
    $("summary").textContent =
      Object.keys(state.catalogs).length +
      " exchange catalogs · " +
      state.rules.length +
      " rules · " +
      state.library +
      " indicators";
  } catch (e) {
    $("summary").textContent = e.message;
  }
}
setInterval(() => {
  const zone = tiles[selected]?.appearance?.zone || "UTC";
  const locale=document.documentElement.lang;
  $("clock").textContent = new Date().toLocaleTimeString(locale==="en"?"en-GB":locale,{timeZone:zone,timeZoneName:"short",hourCycle:"h23"});
  for (const tile of tiles) {
    if(!document.hidden)tile.xaTables?.refresh();
    if (tile.nextRuleExpiry <= Date.now()) updateRuleLines(tile);
    if(tile.appearance.countdown&&!document.hidden&&tile.node.getClientRects().length)updateCountdown(tile);
    const raw=tile.sourceBars??tile.bars;
    const bars = withoutExpiredForming(raw);
    if (bars === raw) continue;
    if (!bars.length) { reset(tile); continue; }
    setChartData(tile,bars);
    paintBars(tile);
    plotQueue.schedule(tile,new Map()).catch(error => { if (tile.alive) tile.status.textContent = error.message; });
    schedule(tile);
  }
},1000);
function currentMarketKey(){
  const c=cell(selected);
  return c.venue+"/"+c.pair;
}
function highlightMarket(scroll=false){
  if(tab!=="markets"&&tab!=="log")return;
  const box=$("panel");
  box.querySelector(".marketSelected")?.classList.remove("marketSelected");
  const row=tab==="markets"?catalogRows.find(o=>o.row.dataset.market===currentMarketKey())?.row:
    activeAlert&&box.querySelector('[data-event="'+CSS.escape(activeAlert)+'"]');
  if(!row)return;
  row.classList.add("marketSelected");
  if(scroll)row.scrollIntoView({block:"nearest",inline:"nearest"});
}
function stepMarket(step){
  const box=$("panel"),watch=tab==="markets";
  if(sidebar.hidden||(!watch&&(tab!=="log"||!activeAlert)))return false;
  const rows=[...box.querySelectorAll(watch?".catalogRow":".alertEntry[data-chartable]")];
  if(!rows.length)return false;
  const index=rows.findIndex(row=>row.classList.contains("marketSelected"));
  if(!watch&&index<0)return false;
  if(watch&&step>0&&index===rows.length-1&&box.querySelector(".moreMarkets")){
    box.querySelector(".moreMarkets").click();
    return stepMarket(step);
  }
  if(!watch&&step>0&&index===rows.length-1){
    const page=historyPage||latest;
    if(!historyBusy&&page.nextBefore){
      const alert=activeAlert,version=historyVersion;
      historyPage=page;
      loadHistory(page.nextBefore).then(()=>{
        if(version!==historyVersion||historyError||tab!=="log"||activeAlert!==alert||sidebar.hidden)return;
        if(box.querySelectorAll(".alertEntry[data-chartable]").length>rows.length)stepMarket(1);
      });
    }
    return true;
  }
  const next=index<0?(step>0?0:rows.length-1):index+step;
  const row=watch?rows[(next+rows.length)%rows.length]:rows[next];
  if(row){
    const button=watch?row.querySelector("button"):row;
    button.focus({preventScroll:true});
    button.click();
    row.scrollIntoView({block:"nearest",inline:"nearest"});
  }
  return true;
}
const hotkeyHelp=[
  ["↑ / ↓","Move to the previous or next watchlist pair or alert"],
  ["Ctrl+C / Ctrl+V","Copy selected objects / paste into the active chart"],
  ["Ctrl-click / Shift-click","Select individual objects / select a range"],
  ["Ctrl+G / Ctrl+Shift+G","Group or ungroup selected objects"],
  ["Ctrl+K or a letter","Find market"],["/","Indicators"],[".","Layout"],[", or a number","Choose interval"],
  ["Ctrl+S","Save layout"],["Alt+D","Object tree"],["Alt+A","New alert"],["Alt+N","Place note"],["Alt+G","Go to date"],
  ["Tab / Shift+Tab","Next / previous chart"],["Alt+Enter","Maximize or restore"],["Shift+F","Fullscreen"],
  ["← / →","Pan one bar"],["Ctrl+← / →","Pan a page"],["Ctrl+↑ / ↓","Zoom"],["Alt+Shift+← / →","First / latest bar"],
  ["Alt+I","Invert price scale"],["Alt+L / Alt+P","Log / percent scale"],["Alt+R","Reset chart"],
  ["Ctrl+Alt+S","Save image"],["Ctrl+Shift+S","Copy image"],["Alt+T / H / V / J / C","Trend / horizontal / vertical / ray / cross"],
  ["Alt+F","Fib retracement"],["Alt+Shift+R","Rectangle"],["Ctrl+Alt+H","Hide or show drawings"],["Shift+click","Measure"],
  ["Delete / Backspace","Remove selected unlocked objects"],["Ctrl+Z","Undo chart edit"],["Ctrl+Y / Ctrl+Shift+Z","Redo chart edit"],["?","Keyboard shortcuts"]
];
function keyHelp(){
  const box=modal("Keyboard shortcuts");
  for(const [keys,description] of hotkeyHelp){
    const line=el("div","","keyLine");line.append(el("kbd",keys),el("span",description));box.append(line);
  }
}
$("keyHelp").onclick=keyHelp;
function zoomChart(t,ratio){
  const axis=t.chart.timeScale(),range=axis.getVisibleLogicalRange();
  if(range)axis.setVisibleLogicalRange({from:range.to-Math.max(3,(range.to-range.from)*ratio),to:range.to});
}
function panChart(t,offset){
  const axis=t.chart.timeScale(),range=axis.getVisibleLogicalRange();
  if(range)axis.setVisibleLogicalRange({from:range.from+offset,to:range.to+offset});
}
async function jumpToAlert(t,e){
  const {venue,pair}=e,at=eventTime(e);
  if(!t||!Number.isFinite(at))throw Error("No chart time");
  if(!chartablePairs.get(venue)?.has(pair)){
    const box=modal("Event details · "+venue+" "+pair);
    box.append(el("p",new Date(e.time).toISOString()),el("p",e.message),el("p","No chart is available for this market."));
    return;
  }
  const index=t.i,interval=Number(cell(index).interval);
  const stamp=Symbol("event");t.jumpOwner=stamp;
  const live=()=>t===tiles[index]&&t.alive&&t.jumpOwner===stamp&&cell(index).venue===venue&&cell(index).pair===pair&&Number(cell(index).interval)===interval;
  if(cell(index).venue!==venue||cell(index).pair!==pair)applyMarket(index,venue,pair,false);
  for(let i=0;i<100&&live()&&!t.bars.length;i++)await new Promise(done=>setTimeout(done,80));
  if(!live())return;
  if(!t.bars.length)throw Error("No candles for "+pair);
  const market=cell(index);
  let i=candleIndexAt(t.bars,at,interval);
  if(i<0){
    const before=Math.min(Math.floor(Date.now()/1000),Math.floor(at/1000)+Math.max(1,sourceInterval(market)*60*20));
    const raw=await api("/api/candles?"+new URLSearchParams({venue,pair,interval:sourceInterval(market),before}));
    if(!live())return;
    const merged=mergeCandlePage(t.sourceBars??t.bars,canonicalRows(Array.isArray(raw)?raw:raw.bars).bars);
    setChartData(t,merged);paintBars(t);
    i=candleIndexAt(t.bars,at,interval);
  }
  if(i<0)throw Error("No candle covers "+new Date(at).toISOString());
  const time=t.bars[i].time;
  const from=time*1000,to=t.bars[i].closeTime??from+interval*60000;
  const nearby=await api("/api/log/candle?"+new URLSearchParams({venue,pair,from,to})).catch(()=>({ids:[]}));
  if(!live())return;
  i=candleIndexAt(t.bars,at,interval);
  if(i<0||t.bars[i].time!==time)return;
  const axis=t.chart.timeScale(),logical=axis.coordinateToLogical(axis.timeToCoordinate(time))??i;
  const ids=new Set([...nearby.ids,e.id]);
  t.nextEvent?.detach();
  t.nextEvent=createSeriesMarkers(t.series,[{time,position:"aboveBar",shape:"arrowDown",color:"#fed377",text:ids.size>1?ids.size+" alerts":e.kind}]);
  axis.setVisibleLogicalRange({from:logical-40,to:logical+40});
  activeAlert=String(e.id);highlightMarket();
  t.status.textContent=new Date(from).toISOString()+" · "+ids.size+" alert"+(ids.size>1?"s":"");
}
function goDate(t){
  const box=modal("Go to date · UTC"),input=el("input"),go=el("button","Go"),message=el("p");
  input.type="datetime-local";input.value=new Date().toISOString().slice(0,16);
  box.append(input,go,message);input.focus();
  go.onclick=async()=>{
    const at=Date.parse(input.value+"Z")/1000;
    if(!Number.isFinite(at)||!t.bars.length)return;
    go.disabled=true;
    const market=cell(t.i),key=t.key;
    try{
      if(at<t.bars[0].time){
        const rows=await api("/api/candles?"+new URLSearchParams({venue:market.venue,pair:market.pair,interval:sourceInterval(market),before:Math.min(Math.floor(Date.now()/1000),at+sourceInterval(market)*60)}));
        if(t.key!==key||!t.alive)return;
        setChartData(t,mergeCandlePage(t.sourceBars??t.bars,Array.isArray(rows)?rows:rows.bars));paintBars(t);
      }
      const index=candleIndexAt(t.bars,at*1000,market.interval);
      if(index<0){message.textContent="No candle available at this time.";return;}
      t.chart.timeScale().setVisibleLogicalRange({from:index-40,to:index+40});$("modal").close();
    }catch(err){message.textContent=err.message;}finally{go.disabled=false;}
  };
}
document.addEventListener("keydown",e=>{
  if(e.defaultPrevented||document.querySelector("dialog[open]")||e.target.closest("input,select,textarea,[contenteditable]"))return;
  const t=tiles[selected];if(!t)return;
  const k=e.key.toLowerCase(),ctrl=e.ctrlKey||e.metaKey,plain=!ctrl&&!e.altKey&&!e.shiftKey;
  if(plain&&(k==="arrowup"||k==="arrowdown")&&stepMarket(k==="arrowup"?-1:1)){
    e.preventDefault();return;
  }
  const selection=tab==="objects"&&!sidebar.hidden?selectedObjects(t):[];
  if(selection.length&&plain&&(k==="delete"||k==="backspace")){
    editObjects(t,selection,"delete");
  }else if(selection.length&&plain&&k==="escape"){
    selectObjects(t,[]);
  }else if(selection.length&&ctrl&&!e.altKey&&k==="g"){
    if(e.shiftKey)editObjects(t,selection,"folder","");
    else folderDialog(t,selection);
  }else if(ctrl&&!e.altKey&&!e.shiftKey&&k==="c"&&selection.length&&!window.getSelection()?.toString()){
    copyObjects(t,selection);
  }else if(ctrl&&!e.altKey&&!e.shiftKey&&k==="v"&&indicatorClipboard){
    pasteObjects(t,indicatorClipboard);
  }else if(k==="?"&&!ctrl&&!e.altKey)keyHelp();
  else if(plain&&k==="/")$("indicators").click();
  else if(plain&&k===".")$("layoutPicker").open=!$("layoutPicker").open;
  else if(plain&&(k===","||/^[0-9]$/.test(k))){
    intervalMenu.open=true;
    requestAnimationFrame(()=>{intervalSearch.value=k===","?"":k;showIntervals();intervalSearch.focus();});
  }else if((ctrl&&!e.altKey&&k==="k")||(plain&&/^[a-z]$/.test(k))){
    setMarket(t.i);
    const search=$("content").querySelector("input");
    if(search){search.focus();if(!ctrl){search.value=k.toUpperCase();search.dispatchEvent(new Event("input"));}}
  }else if(k==="tab"&&!ctrl&&!e.altKey&&!e.target.closest("button,a,summary")){
    selectTile((selected+tiles.length+(e.shiftKey?-1:1))%tiles.length);
  }else if(e.altKey&&!ctrl&&k==="enter")focusChart.click();
  else if(e.altKey&&!ctrl&&k==="a")$("create").click();
  else if(e.altKey&&!ctrl&&k==="g")goDate(t);
  else if(e.altKey&&!ctrl&&k==="n")drawings.choose("Note");
  else if(e.altKey&&!ctrl&&k==="d")document.querySelector("[data-tab=objects]").click();
  else if(e.altKey&&!ctrl&&k==="i"){
    const scale=t.series.priceScale();scale.applyOptions({invertScale:!scale.options().invertScale});
  }else if(e.altKey&&!ctrl&&(k==="p"||k==="l")){
    const mode=k==="l"?"log":"percent";
    $("priceScale").value=t.priceScale===mode?"price":mode;$("priceScale").onchange();
  }else if(e.shiftKey&&!ctrl&&!e.altKey&&k==="f"){
    if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{});
  }else if(ctrl&&e.altKey&&k==="s")$("snapshot").querySelector("[value=save]").click();
  else if(ctrl&&!e.altKey&&!e.shiftKey&&k==="s"){save();$("summary").textContent="Workspace saved locally";}
  else if(ctrl&&!e.altKey&&(k==="arrowup"||k==="arrowdown"))zoomChart(t,k==="arrowup"?.8:1.25);
  else if((k==="arrowleft"||k==="arrowright")&&(!e.altKey||e.shiftKey)){
    const axis=t.chart.timeScale(),range=axis.getVisibleLogicalRange();if(!range)return;
    const width=range.to-range.from,sign=k==="arrowleft"?-1:1;
    if(e.altKey)axis.setVisibleLogicalRange(sign===1?{from:t.bars.length-width,to:t.bars.length}:{from:0,to:width});
    else panChart(t,sign*(ctrl?Math.max(1,Math.round(width*.8)):1));
  }else return;
  e.preventDefault();
});


if(!restoreCheckpoint&&workspaceKey==="xiew.workspace"&&!localStorage.getItem(workspaceKey)){
  try{
    const profiles=JSON.parse(localStorage.getItem("xiew.profiles")||"{}");
    const meta=JSON.parse(localStorage.getItem("xa.next.layoutMeta")||"{}");
    const label=Object.keys(meta).find(k=>meta[k].default&&profiles[k]);
    if(label)openWorkspace(label,validateSnapshot(profiles[label],chartLayouts));
  }catch(e){toast("Startup layout unavailable · "+e.message)}
}
if(restoreCheckpoint){
  try{
    const item=restoreCheckpoint;
    sessionStorage.setItem("xa.restored."+workspaceKey,recoveryWarning);
    openRecoveredWorkspace(item.time,item.body);
    // Do not start a default editor between committing the snapshot and reload.
    if(detached)await new Promise(()=>{});
  }catch(error){
    sessionStorage.removeItem("xa.restored."+workspaceKey);
    if(detached){
      // A partial in-memory editor would save without its drawing profile.
      switchingWorkspace=true;
      document.body.replaceChildren(el("p","Could not save the detached checkpoint. Close this tab and use Recover here in the original window, or free browser storage and reload."));
      await new Promise(()=>{});
    }
    const {drawings,inputs,...rest}=restoreCheckpoint.body;
    settings=rest;
    settings.sync??={};
    restoreCheckpoint=null;
    recoveryWarning+=" · Cannot persist recovery. Export before closing.";
  }
}
await poll();
renderGrid(settings.focused===true);
const recovered=sessionStorage.getItem("xa.restored."+workspaceKey);
if(recovered||recoveryWarning){
  sessionStorage.removeItem("xa.restored."+workspaceKey);
  toast(recovered||recoveryWarning);
}
if(tab==="liquidations"&&!sidebar.hidden)changeTape();
mount({fitToolbar,captureCharts:(tiles,scale)=>capture(tiles,cell,scale),cell,settings,chooseChartSwap,sameChartGroup,save,studio,el,api,refreshPanel:panel,current:()=>tiles[selected],tiles:()=>tiles,selected:()=>selected,focus:selectTile,
  app:()=>state,events:()=>latest.events,logPage:()=>latest,logBoundary:()=>clearedThrough,readEvent,isUnread,markThrough:()=>mark.onclick(),jumpToAlert,alertMove,applySessions,chartScripts,renderStyledPlots,applyMarket,applyInterval,indicatorSettings,editObjects,editTree,previewDrawingScope,
  refreshEventMarkers,activeNameKey,activeProfile:()=>drawingWorkspace,writeWorkspaceChanges,restoreTileInputs,appearanceKey,appearance,visualArchive,checkedVisualArchive,
  drawingKey:(name,venue,pair)=>drawingStore(venue,pair,name).key,readDrawings:(name,venue,pair)=>drawingStore(venue,pair,name).read(),
  snapshotWorkspace,openWorkspace,openRecoveredWorkspace,ownsWorkspace,newWorkspaceWindow,recovery,chartLayouts,checkpointWorkspace,workspaceKey,reset,renderGrid,drawings,treeItems,snapshotObjects,pasteObjects,updateIndicatorStatus,ruleDialog,
  fetchRules:poll,ruleToggles,ruleStatus,createSeriesMarkers,recordChartEdit,beginEdit,styleKey,inputKey,storedInputs,plotStyle,toast,intervalLabel,play,modal,historyButton,applyAppearance,paintBars});
if (new URLSearchParams(location.search).get("sources") === "1") showDataSources();
syncAlertStream();
document.addEventListener("visibilitychange",syncAlertStream);
document.addEventListener("visibilitychange",syncChartSubscriptions);
addEventListener("pageshow",event => {
  if(detached && event.persisted){
    // A cached editor may have lost ownership or missed newer saved edits.
    // Re-enter through claimWindow before reopening streams or saving ranges.
    switchingWorkspace=true;
    workspacePageActive=false;
    location.reload();
    return;
  }
  if(displaced)return;
  workspacePageActive = true;
  syncChartSubscriptions();
  if (event.persisted) {
    ++logRequestVersion;
    desktop.reset();
    queueAlertRefresh();
  }
  syncAlertStream();
});
addEventListener("xa-editor-displaced",()=>{
  switchingWorkspace=true;
  ++pollVersion;
  stopWorkspaceStreams();
},{once:true});
addEventListener("pagehide",() => {
  if(!switchingWorkspace && tiles.some(t=>t.rangeReady && cell(t.i).rememberRange)){
    for(const t of tiles)saveRange(t,false);
    save();
  }
  stopWorkspaceStreams();
});
function stopWorkspaceStreams(){
  workspacePageActive = false;
  if(detached) switchingWorkspace=true;
  chartStream.close();
  clearTimeout(plotTimer);
  plotTimer = undefined;
  livePlots.clear();
  ++logRequestVersion;
  closeAlertStream();
}
setInterval(poll, 10000);
setInterval(() => {
  for (const t of tiles) schedule(t);
}, 20000);

let priceRequest = false;
async function updatePrices() {
  if (priceRequest || !tiles.length) return;
  priceRequest = true;
  const versions = new Map(tiles.map(t=>[t,t.quoteVersion]));
  const keys = tiles.map((t) => cell(t.i).venue + "/" + cell(t.i).pair);
  const params = new URLSearchParams([...new Set(keys)].map(key => ["market", key]));
  params.set("snapshot", "1");
  params.set("chart","1");
  if(tiles.some(t=>t.appearance.bidAsk!=="Hidden"))params.set("books","1");
  let snapshot;
  try {
    snapshot = await api("/api/prices?" + params, {signal:AbortSignal.timeout(5000)});
  } catch {
    snapshot = null;
  } finally {
    priceRequest = false;
  }
  for (const t of tiles) {
    const key = cell(t.i).venue + "/" + cell(t.i).pair;
    if (!keys.includes(key)) continue;
    const previousTick = t.tick;
    if (snapshot) t.webhookTick = snapshot.candleTicks?.[key];
    applyPriceFormat(t);
    const streamed = versions.get(t) !== t.quoteVersion;
    if (snapshot) {
      if (!streamed&&!olderQuote(snapshot.prices[key],t.lastQuote)) {
        t.lastQuote = snapshot.prices[key];
        t.lastCandleClose = snapshot.candleCloses?.[key];
      }
      const revision = snapshot.candleRevisions?.[key];
      t.observedCandleRevision = revision;
      if (((revision !== undefined && revision !== t.webhookCandleRevision) || previousTick !== t.tick) && !t.busy) {
        schedule(t);
      }
    }
    t.book=snapshot?.books?.[key];
    updateScaleLines(t);
    if (!streamed) displayQuote(t,snapshot?.time);
  }
}
function displayQuote(t,serverTime) {
  const snapshot = serverTime != null;
  const q = t.lastQuote;
  mirrorQuote(t,serverTime);
  updateDay(t);
  paintTrade(t,serverTime ?? Date.now());
  t.paper?.tick();
  const bar = t.reference && t.bars.at(-1);
  const close = t.lastCandleClose;
  const marketTitle = cell(t.i).venue + " · " + cell(t.i).pair;
  t.price.disabled = true;
  t.price.removeAttribute("aria-label");
  if (bar) {
    const value = t.quoteFormat.format(bar.close);
    t.price.dataset.state = "close";
    t.price.dataset.value = "Close " + value;
    t.price.title = "Yahoo Finance reference candle · Opened " + new Date(bar.time * 1000).toLocaleString();
    t.market.title = marketTitle + " · " + t.price.title;
    enableChartAlert(t,bar.close);
    return;
  }
  if (close) {
    const value = t.quoteFormat.format(close.price);
    t.price.dataset.state = snapshot ? "close" : "offline";
    t.price.dataset.value = snapshot ? "Close " + value : "Offline";
    t.price.title = (snapshot ? "" : "Quote update unavailable · ") + close.interval + "m webhook candle closed at " + new Date(close.time).toLocaleString() + " · " + value;
    t.market.title = marketTitle + " · " + t.price.title;
    enableChartAlert(t, snapshot && close.price);
    return;
  }
  const state = !snapshot ? "offline" : !q ? "waiting" : serverTime - q.time >= 60000 ? "stale" : "fresh";
  const value = q ? t.quoteFormat.format(q.price) : "";
  const description = {offline:"Quote update unavailable", waiting:"Waiting for first quote",
    stale:"Last quote is at least one minute old", fresh:"Latest quote"}[state];
  if(t.appearance.marketStatus)t.market.dataset.feed=state;
  if(t.connection?.hidden||["Offline","Stale","Delayed"].includes(t.connection?.dataset.state)){
    const age=q&&snapshot?serverTime-q.time:0;
    const alert=state==="offline"?"Offline":state==="stale"?"Stale":age>15000?"Delayed":null;
    const last=q?.time?" · Last quote "+new Date(q.time).toLocaleTimeString():"";
    dataBadge(t,alert,(alert==="Delayed"?"Quote is over 15 seconds old":description)+last);
  }
  t.price.dataset.state = state;
  t.price.dataset.value = state === "offline" ? "Offline" : state === "stale" ? "Stale" : value;
  t.price.title = description + (q ? " · " + value + " · " + new Date(q.time).toLocaleString() : "");
  t.market.title = marketTitle + " · " + t.price.title;
  enableChartAlert(t, state === "fresh" && q.price);
}
function enableChartAlert(tile, price) {
  const {venue, pair} = cell(tile.i);
  const kind = tile.price.dataset.state === "close" ? "candle close above" : "price crossing";
  if (!Number.isFinite(price) || !state.ruleVenues?.[kind]?.includes(venue)) return;
  tile.price.disabled = false;
  tile.price.title += " · Create " + kind + " alert for " + venue + " " + pair;
  tile.price.setAttribute("aria-label", "Create " + kind + " alert for " + venue + " " + pair + " at " + tile.quoteFormat.format(price));
}
setInterval(updatePrices, 3000);
addEventListener("online", () => {
  poll();
  updatePrices();
  for (const t of tiles) {
    clearFeedRetry(t);
    schedule(t);
  }
});

const comparisonColors = ["#54caff","#ffb454","#d59aff","#ff7c91","#80db80","#f0da65","#8eafff","#47dacf"];
function clearComparisons(t) {
  for (const line of t.comparisons?.values() || []) t.chart.removeSeries(line.series);
  t.comparisons = null;
}
$("compareMarkets").onclick = async () => {
  const t = tiles[selected], c = cell(t.i), [base,unit] = c.pair.split("-");
  const content = modal("Compare exchanges · "+base+" in USD");
  const compareBox = el("div","","comparePanel");
  content.append(compareBox);
  const alert = el("button","Arbitrage Opportunity");
  alert.onclick = ()=>ruleDialog(null,{kind:"market deviation",venue:"Any",pair:base+"-*",threshold:5,direction:"either"});
  compareBox.append(alert,el("p","Every 3 seconds, compare each spot exchange with the median of at least two others. Alerts run independently of these lines. Last trades exclude fees and slippage."));
  if (unit!=="USD") {
    compareBox.append(el("p","Choose a USD chart to keep prices on the same scale. Symbol sync also applies."));
    for (const venue of ["Coinbase","Kraken","Bitstamp","Binance.US"]) {
      if (!state.catalogs[venue]?.some(p=>p.pair===base+"-USD")) continue;
      const change = el("button","Use "+venue+" "+base+"-USD");
      change.onclick = ()=>{applyMarket(t.i,venue,base+"-USD");$("compareMarkets").click();};
      compareBox.append(change);
    }
    return;
  }
  let snapshot;
  try { snapshot = await api("/api/comparison?base="+encodeURIComponent(base)); }
  catch (err) { compareBox.append(el("p",err.message)); return; }
  if (!compareBox.isConnected) return;
  compareBox.append(el("p","Historical USD estimates use rates recorded by each bar close. Gaps mean a rate or candle was unavailable. Live prices require trades within 15 seconds. "+Object.values(snapshot.sources).join(" · ")));
  const choices = new Map(),colors=new Map(),kinds=new Map();
  const all=el("button","All on"),off=el("button","All off"),mass=el("select");
  mass.setAttribute("aria-label","Style for all exchanges");
  const types=["Line","Candles","Hollow candles"];
  opt(mass,"","Set all styles");
  for(const type of types)opt(mass,type);
  all.onclick=()=>choices.forEach(input=>input.checked=true);
  off.onclick=()=>choices.forEach(input=>input.checked=false);
  mass.onchange=()=>{if(mass.value)kinds.forEach(select=>select.value=mass.value);mass.value="";};
  compareBox.append(all,off,mass);
  for (const venue of snapshot.venues) {
    if (venue===c.venue) continue;
    for (const quote of ["USD","USDT","USDC","KRW"]) {
      const pair = base+"-"+quote, key = venue+"/"+pair;
      if (!state.catalogs[venue]?.some(p=>p.pair===pair)) continue;
      const row = snapshot.rows.find(r=>r.venue===venue && r.pair===pair);
      const label = venue+" · "+pair+" · "+(row ? "$"+Number(row.usd.toPrecision(8)) : snapshot.rates[quote] ? "waiting for trade" : "FX unavailable");
      const coverage=t.comparisons?.get(key)?.coverage;
      const entry=el("div","","exchangeStyle"),color=el("input"),kind=el("select");
      color.type="color";color.value=c.compareStyle?.[key]?.color||comparisonColors[choices.size%comparisonColors.length];
      color.setAttribute("aria-label",key+" color");kind.setAttribute("aria-label",key+" style");
      for(const type of types)opt(kind,type);
      kind.value=c.compareStyle?.[key]?.type||"Line";
      choices.set(key,checkbox(entry,label,c.compare?.includes(key)));
      colors.set(key,color);kinds.set(key,kind);
      entry.append(kind,color);compareBox.append(entry);
      if(coverage)compareBox.append(el("small",coverage));
    }
  }
  const apply = el("button","Apply comparisons"), clear = el("button","Clear"), status = el("span");
  compareBox.append(apply,clear,status);
  clear.onclick = ()=>choices.forEach(input=>input.checked=false);
  apply.onclick = ()=>{
    for(const [key,input] of choices)if(lockedItem(c,"c/"+key)){
      input.checked=c.compare?.includes(key);
      colors.get(key).value=c.compareStyle?.[key]?.color||colors.get(key).value;
      kinds.get(key).value=c.compareStyle?.[key]?.type||"Line";
    }
    const keys = [...choices.keys()].filter(key=>choices.get(key).checked);
    c.compareStyle=Object.fromEntries([...choices.keys()].map(key=>[key,{...c.compareStyle?.[key],color:colors.get(key).value,type:kinds.get(key).value,hidden:!!c.compareStyle?.[key]?.hidden&&keys.includes(key)}]));
    c.compare = keys;
    save();
    clearComparisons(t);
    $("modal").close();
    refreshComparisons(t);
    refreshObjectTree();
  };
};
async function refreshComparisons(t) {
  const c = cell(t.i), [base,unit] = c.pair.split("-");
  if (!t.bars.length || !Array.isArray(c.compare) || !c.compare.length || unit!=="USD") return;
  if (!t.comparisons) {
    t.comparisons = new Map();
    for (const key of new Set(c.compare)) {
      if (typeof key!=="string") continue;
      const [venue,pair] = key.split("/");
      if (venue===c.venue || pair?.split("-")[0]!==base || !state.catalogs[venue]?.some(p=>p.pair===pair)) continue;
      const style=c.compareStyle?.[key];
      const color=/^#[0-9a-f]{6}$/i.test(style?.color)?style.color:comparisonColors[t.comparisons.size%comparisonColors.length], label = {textContent:key,title:"",color};
      const candle=["Candles","Hollow candles"].includes(style?.type);
      const opts=candle?{upColor:style.type==="Hollow candles"?"transparent":color,downColor:color+"88",
        wickUpColor:color,wickDownColor:color,borderUpColor:color,borderDownColor:color}:{color,lineWidth:2,crosshairMarkerVisible:true};
      const series=t.chart.addSeries(candle?CandlestickSeries:LineSeries,{...opts,visible:inherited(c,"c/"+key).shown&&!style?.hidden&&(!style?.intervals||style.intervals.includes(Number(c.interval))),priceLineVisible:false,lastValueVisible:false});
      t.comparisons.set(key,{venue,pair,label,series,candle});
    }
  }
  const lines = t.comparisons, current = ()=>tiles[t.i]===t && t.comparisons===lines;
  if (lines.busy || !lines.size) return;
  lines.busy = true;
  try {
    const snapshot = await api("/api/comparison?base="+encodeURIComponent(base));
    if (!current()) return;
    await Promise.all([...lines].map(async ([key,line])=>{
      const {venue,pair,label,series} = line, quote = pair.split("-")[1];
      const rate = snapshot.rates[quote], row = snapshot.rows.find(r=>r.venue===venue && r.pair===pair);
      label.title = snapshot.sources[quote] || "No fresh conversion rate";
      try {
        if (!line.bars || Date.now()-line.loaded>30000) {
          const response=await api("/api/candles?"+new URLSearchParams({venue,pair,interval:presetBases.get(c.interval)??c.interval,usd:1}));
          const coverage=response.coverage;
          if(!coverage || coverage.unit!==quote || !Array.isArray(response.bars))throw Error("Missing historical conversion metadata");
          line.bars=presetBases.has(c.interval)?periodBars(response.bars,c.interval,presetBases.get(c.interval)):response.bars;
          line.coverage=(coverage.total-coverage.missing)+"/"+coverage.total+" historical candles"+
            (coverage.estimated?" · USD estimate at bar close":" · native USD")+
            (coverage.references?" · "+coverage.references+" daily FX references":"")+
            (coverage.providers.length?" · "+coverage.providers.join(", "):"");
          line.loaded = Date.now();
        }
        if (!current()||lines.get(key)!==line) return;
        label.title+=" · "+line.coverage;
        const history=new Map(line.bars.map(b=>[b.time,b]));
        const last=t.bars.at(-1)?.time;
        const live=row&&row.time>=last*1000&&row.time<(t.bars.at(-1).closeTime??(last+c.interval*60)*1000);
        const data=[];
        for(const {time} of t.bars){
          const b=history.get(time),fresh=live&&time===last;
          if(!b&&!fresh){
            // Line renderers otherwise join the points on either side of a whitespace row.
            if(!line.candle && data.at(-1)?.value!=null)data.at(-1).color="transparent";
            data.push({time});
            continue;
          }
          const close=fresh?row.usd:b.close;
          data.push(line.candle?{time,open:b?b.open:close,high:b?Math.max(close,b.high):close,
            low:b?Math.min(close,b.low):close,close}:{time,value:close});
        }
        line.points=data;line.version=(line.version??0)+1;series.setData(data);
        label.textContent=key+(row ? " $"+Number(row.usd.toPrecision(7)) : rate ? " · stale" : " · FX unavailable");
      } catch (err) { if(current()&&lines.get(key)===line){line.points=[];series.setData([]);}label.textContent=key+" · unavailable"; label.title=err.message; }
    }));
  } catch (err) {
    for (const [key,line] of lines) line.label.textContent=key+" · offline";
  } finally {
    lines.busy = false;
    if(current()&&t.i===selected)readings.schedule();
    if(current()&&tab==="objects")for(const node of $("panel").querySelectorAll("[data-comparison]")){
      if(+node.dataset.tile!==t.i)continue;
      const label=lines.get(node.dataset.comparison)?.label;
      if(label)node.title=label.textContent+" · "+label.title;
    }
  }
}
setInterval(()=>tiles.forEach(refreshComparisons),3000);

function isRangeIndicator(id){return id===VRVP||id===VAP||id===SESSIONS;}
function removeRangeIndicator(c,id){
  if(id===VRVP){delete c.vrvp;delete c.hideProfile;}
  if(id===VAP)delete c.visibleAverage;
  if(id===SESSIONS)delete c.tradingSessions;
  delete c.treeMeta?.["i/"+id];
}
function editIndicator(t,id){
  if(lockedItem(cell(t.i),"i/"+id)){toast("Unlock the indicator to edit its settings");return;}
  if(isRangeIndicator(id))editRangeIndicator(t,id);
  else indicatorSettings(t,id);
}
function activeIndicators(c) {
  const ids=chartScripts(c);
  if(c.tradingSessions)ids.unshift(SESSIONS);
  if(c.visibleAverage)ids.unshift(VAP);
  if(c.vrvp)ids.unshift(VRVP);
  return ids;
}
function legendAction(t,action,key){
  if(!t.alive)return;
  if(t.i!==selected)selectTile(t.i);
  if(action==="expandChart"){
    focusSelectedChart(true);
    const toggle=t.status.querySelector(".legendGroup > button");
    (toggle??focusChart).focus({preventScroll:true});
    return;
  }
  const c=cell(t.i);
  if(action==="collapse"){
    const entries=new Map(Object.entries(c.nextLegendState??{}));
    entries.delete(key);entries.set(key,!(c.nextLegendState?.[key]??c.nextCollapsed));
    c.nextLegendState=Object.fromEntries([...entries].slice(-128));
    save();updateIndicatorStatus(t);return;
  }
  const item=treeItems(t).find(o=>o.key===key);
  if(action==="alert"&&item){
    if(item.kind==="study"&&!historicalStudies(c.nextStudies??[]).some(s=>s.id===item.id))return;
    const conditionSeed=item.kind==="study"?{study:item.id}:{script:item.id};
    window.dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Alerts",conditionSeed}}));
    return;
  }
  if(!item||item.locked&&action!=="locked")return;
  if(action==="settings"){
    if(item.kind==="study")window.dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Studies",editStudy:item.id}}));
    else editIndicator(t,item.id);
    return;
  }
  editObjects(t,[item],action,!item[action]);
  updateIndicatorStatus(t);
}
function updateIndicatorStatus(t,p=t.profile?.current) {
  if(t.i===selected)readings.schedule();
  t.hasEci=false;
  const c=cell(t.i), cfg=c.vrvp, rows=[], profile=[],legends=[];
  const alertable=c.nextStudies?.length?new Set(historicalStudies(c.nextStudies).map(s=>s.id)):null;
  const legend=(id,key,text,style,hidden=false,color=null)=>{
    if(!text||style.hideStatus||!inherited(c,key).shown)return;
    const output=t.nextSeries?.find(o=>o.id===id);
    const slot=t.nextPaneSlots?.get(id);
    const pane=slot?(output?.pane??"price"):c.nextPanes?.[id]?.pane??"price";
    const owner=slot??t.nextPaneSlots?.get(t.nextSeries?.find(o=>o.pane===pane)?.id);
    legends.push({key,alertable:key.startsWith("n/")?alertable.has(id):chartScripts(c).includes(id),name:id===VRVP?"VRVP":style.kind??id.split("/").at(-1).replace(/\.pine$/i,""),
      text,hidden:!!hidden,color:color??style.color,locked:lockedItem(c,key),pane:owner?pane:"price",slot:owner});
  };
  if(cfg && (!cfg.intervals||cfg.intervals.includes(Number(c.interval)))){
    if(!cfg.hideStatus&&cfg.showName&&t.appearance.indicatorTitles) profile.push("VRVP");
    if(!cfg.hideStatus&&t.profileInfo&&(cfg.showName||cfg.showValues||cfg.basis!=="Chart candles"))profile.push(t.profileInfo);
    if(!cfg.hideStatus&&(cfg.showInputs||t.appearance.indicatorInputs)) profile.push(cfg.rows+" · "+cfg.mode+" · "+cfg.area+"%"+(cfg.capArea?" capped":""));
    if(!cfg.hideStatus&&(cfg.showValues||t.appearance.indicatorValues) && p) profile.push("POC "+t.quoteFormat.format(p.poc)+" · VAH "+t.quoteFormat.format(p.vah)+" · VAL "+t.quoteFormat.format(p.val));
  }
  if(profile.length)legend(VRVP,"i/"+VRVP,profile.join(" · "),cfg,c.hideProfile);
  const avg=c.visibleAverage;
  if(avg&&(!avg.intervals||avg.intervals.includes(Number(c.interval)))){
    const parts=[],reading=t.average?.current;
    if(avg.showName&&t.appearance.indicatorTitles)parts.push(VAP);
    if(avg.showInputs||t.appearance.indicatorInputs)parts.push(avg.source);
    if(avg.showValues||t.appearance.indicatorValues)parts.push(reading?(t.quoteFormat?.format(reading.price)??String(reading.price)):"—");
    legend(VAP,"i/"+VAP,parts.join(" · "),avg,avg.hidden);
  }
  const sessions=c.tradingSessions;
  if(sessions&&sessionInterval(c)&&!sessions.hideStatus){
    const parts=[];
    if(sessions.showName&&t.appearance.indicatorTitles)parts.push(SESSIONS);
    if(sessions.showInputs||t.appearance.indicatorInputs)parts.push(sessions.sessions.filter(s=>s.enabled).map(s=>s.name).join(", "));
    if(sessions.showValues||t.appearance.indicatorValues){
      for(const b of t.tradingSessions?.at(cursorTime(t))??[])parts.push((b.name||"Session")+" "+(b.ticks??"—")+" ticks");
    }
    legend(SESSIONS,"i/"+SESSIONS,parts.filter(Boolean).join(" · "),sessions,sessions.hidden);
  }
  if(t.lastPlots){
    for(const id of chartScripts(c)){
      const style=plotStyle(id,t.i);
      if(style.intervals&&!style.intervals.includes(Number(c.interval)))continue;
      if(style.hideStatus || t.filteredLayers?.has(chartScripts(c).indexOf(id)))continue;
      if(id.startsWith("XA/ECI Vol - ")){
        const layer=chartScripts(c).indexOf(id),series=t.lastPlots.series.find(s=>s.layer===layer);
        if(!t.appearance.status||!t.appearance.indicatorTitles||style.showName===false||!series||style.plots?.[series.name]?.visible===false)continue;
        t.hasEci=true;
        const amount=t.nextSeries?.find(p=>p.id===id&&p.name===series.name)?.read?.(cursorTime(t));
        const title=id.slice(3).replace(/ (USD|USDT)\.pine$/,"");
        legend(id,"i/"+id,title+" · "+(Number.isFinite(amount)?formatQuoteAmount(amount):"—"),style,style.hidden,
          style.plots?.[series.name]?.color||series.color);
        continue;
      }
      const parts=[];
      if(t.appearance.indicatorTitles&&style.showName!==false)parts.push(id.split("/").pop());
      if(t.appearance.indicatorInputs)parts.push(Object.values(storedInputs(id,t.i)||{}).join(", "));
      if(t.appearance.indicatorValues){
        const layer=chartScripts(c).indexOf(id);
        for(const s of t.lastPlots.series||[]){
          if(s.layer===layer&&style.plots?.[s.name]?.visible!==false){
            const output=t.nextSeries?.find(p=>p.id===id&&p.name===s.name);
            if(output)parts.push(s.name+" "+output.format(output.read(cursorTime(t))));
          }
        }
      }
      const row=parts.filter(Boolean).join(" · ");
      if(row)legend(id,"i/"+id,row,style,style.hidden,t.lastPlots.series.find(s=>s.layer===chartScripts(c).indexOf(id))?.color);
    }
    rows.push(...(t.lastPlots.warnings||[]).filter(w=>!w.startsWith("XA/")));
  }
  for(const study of c.nextStudies??[]){
    const s=t.nextSeries?.find(o=>o.id===study.id);
    if(!s&&!study.hidden||study.hideStatus||study.intervals&&!study.intervals.includes(Number(c.interval)))continue;
    const title=t.appearance.indicatorTitles&&study.showName!==false?(s?.name??study.kind+" "+study.n):"";
    const value=t.appearance.indicatorValues&&s?s.format(s.read(cursorTime(t))):"";
    const offset=title&&s?.offsetLabel?"("+s.offsetLabel+")":"";
    legend(study.id,"n/"+study.id,[title,offset,value].filter(Boolean).join(" "),study,study.hidden);
  }
  if(t.historyIssues?.length)rows.push(...t.historyIssues);
  if(t.sessionAt)rows.push("Session history · "+c.sessionPolicy.mode+" · raw quotes and alerts");
  if(t.bars.at(-1)?.partial)rows.push("Incomplete interval");
  if(t.nextError)rows.push(t.nextError);
  if(t.networkNotes?.length)rows.push(...t.networkNotes);
  if(t.deltaNotes?.length)rows.push(...t.deltaNotes);
  if(t.contractNotes?.length)rows.push(...t.contractNotes);
  if(t.axisWarning)rows.push(t.axisWarning);
  const notice=t.plotAttempt?.error || (c.vrvp||c.visibleAverage||c.tradingSessions||t.lastPlots||c.nextStudies?.length||t.sessionAt||t.historyIssues?.length||t.bars.at(-1)?.partial?rows.filter(Boolean).join("\n"):c.venue);
  t.plotStatus=[...legends.filter(r=>!(c.nextLegendState?.[r.pane]??c.nextCollapsed)).map(o=>o.text),notice].filter(Boolean).join("\n");
  if(t.status.title!==t.plotStatus)t.status.title=t.plotStatus;
  renderLegends(t,c,legends,notice||"",(action,key)=>legendAction(t,action,key));
}
function setupProfile(t) {
  t.profile?.dispose();
  t.profile=null;t.profileInfo="";
  const c=cell(t.i);
  if(c.vrvp){
    c.vrvp=profileOptions(c.vrvp);
    if(!c.hideProfile&&inherited(c,"i/"+VRVP).shown&&(!c.vrvp.intervals||c.vrvp.intervals.includes(Number(c.interval)))) t.profile=attachProfile(t,c.vrvp,result=>updateIndicatorStatus(t,result),{api,market:c.venue+"/"+c.pair,interval:c.interval});
  }
  setupSessions(t);
  setupAverage(t);
}
function sessionInterval(c){
  return c.interval<1440&&(!c.tradingSessions.intervals||c.tradingSessions.intervals.includes(Number(c.interval)));
}
function sessionReadout(t){
  const cfg=t.tradingSessions&&cell(t.i).tradingSessions;
  return cfg&&!cfg.hideStatus&&(cfg.showValues||t.appearance.indicatorValues);
}
function setupSessions(t){
  t.tradingSessions?.dispose();
  t.tradingSessions=null;
  const c=cell(t.i);
  if(c.tradingSessions&&!c.tradingSessions.hidden&&sessionInterval(c)&&inherited(c,"i/"+SESSIONS).shown)
    t.tradingSessions=attachTradingSessions(t,c.tradingSessions);
}
function copySessionSettings(c,config){
  c.tradingSessions={...sessionOptions(config),hidden:c.tradingSessions?.hidden??false};
}
function setupAverage(t){
  t.average?.dispose();
  t.average=null;
  const c=cell(t.i);
  if(c.visibleAverage){
    const cfg=c.visibleAverage=averageOptions(c.visibleAverage);
    if(!cfg.hidden&&inherited(c,"i/"+VAP).shown&&(!cfg.intervals||cfg.intervals.includes(Number(c.interval))))
      t.average=attachAverage(t,cfg,()=>updateIndicatorStatus(t));
  }
  updateIndicatorStatus(t);
}
function copyAverageSettings(c,settings){
  const hidden=c.visibleAverage?.hidden??false;
  c.visibleAverage=averageOptions({...settings,hidden});
}
function editRangeIndicator(t,id){
  const original=cell(t.i),average=id===VAP,key=id===SESSIONS?"tradingSessions":average?"visibleAverage":"vrvp";
  const editor=id===SESSIONS?sessionEditor:profileEditor;
  editor({panel:modal(id),el,checkbox,config:original[key],intervals:timeChoices(),average,current:Number(original.interval),apply(config,all){
    if(!t.alive||cell(t.i)!==original||lockedItem(original,"i/"+id)){toast("Reopen settings for the current chart");return;}
    const targets=tiles.filter(tile=>tile===t||cell(tile.i)[key]&&!lockedItem(cell(tile.i),"i/"+id)&&
      (all||settings.sync["Indicator settings"]&&sameChartGroup(t.i,tile.i)));
    const finish=beginEdit(targets);
    for(const tile of targets){
      const c=cell(tile.i);
      if(average){copyAverageSettings(c,config);setupAverage(tile);}
      else if(id===SESSIONS){copySessionSettings(c,config);setupSessions(tile);updateIndicatorStatus(tile);}
      else{c.vrvp=structuredClone(config);setupProfile(tile);}
    }
    save();finish();refreshObjectTree();$("modal").close();
  }});
}
function styleKey(id,i) { return "xiew.plotStyle/"+inputKey(id,i); }
function plotStyle(id,i) {
  try {
    return {lines:!isDivergence(id),...JSON.parse(localStorage.getItem(styleKey(id,i)))};
  } catch { return {}; }
}
function renderStyledPlots(t) {
  const ids=chartScripts(cell(t.i)),styles=ids.map(id=>plotStyle(id,t.i)), data=t.lastPlots??{series:[]};
  for (const [i,style] of styles.entries()) {
    if(!inherited(cell(t.i),"i/"+ids[i]).shown)style.hidden=true;
    if (style.intervals && !style.intervals.includes(Number(cell(t.i).interval))) style.hidden=true;
  }
  const tables=ids.filter((id,i)=>isChartTable(id)&&!styles[i].hidden).map(id=>({id,inputs:storedInputs(id,t.i)}));
  if(tables.length||t.xaTables){
    t.xaTables??=chartTables(t,api,()=>cell(t.i));
    t.xaTables.configure(tables);
  }
  const series=[];
  for (const p of data.series) {
    const layer=styles[p.layer], custom=layer?.plots?.[p.name];
    if (layer?.hidden || custom?.visible===false) continue;
    const plot={...p,hideName:layer?.showName===false};
    if (custom?.color) {
      plot.color=custom.color;
      plot.points=p.points.map(point=>({...point,color:p.volumeOverlay?custom.color+"66":custom.color}));
    }
    if (custom?.width) plot.lineWidth=custom.width;
    if (custom?.pattern) plot.lineStyle=custom.pattern;
    if (custom?.track!=null) plot.track=custom.track;
    series.push(plot);
  }
  const drawings=data.drawings?.filter(d=>{
    const style=styles[d.layer];
    return !style?.hidden && (d.kind==="table"|| (d.kind==="label"?style?.labels!==false:style?.lines!==false));
  });
  prepareNetwork(t,cell(t.i),api,state.networkEnabled,renderStyledPlots);
  prepareContracts(t,cell(t.i),state,api,renderStyledPlots);
  prepareDelta(t,cell(t.i),api,state.disabledVenues?.includes(cell(t.i).venue),renderStyledPlots,chartStream,syncChartSubscriptions);
  seriesFor(t,cell(t.i),ids,series);
  const opacityFor=layer=>(t.appearance.plotOpacity??100)*(styles[layer]?.opacity??100)/100;
  for(const plot of series){
    const opacity=plot.plotOpacity=opacityFor(plot.layer);
    if(opacity===100)continue;
    plot.points=plot.points.map(point=>{
      if(!point.color&&!point.wickColor&&!point.borderColor)return point;
      const copy={...point};
      for(const key of ["color","wickColor","borderColor"])if(copy[key])copy[key]=fadePlotColor(copy[key],opacity);
      return copy;
    });
  }
  renderPlots(t,{series,drawings:[...(drawings??[]),...t.studyDrawings].map(d=>({...d,plotOpacity:opacityFor(d.layer)})),
    markers:data.markers?.filter(m=>!styles[m.layer]?.hidden && styles[m.layer]?.markers!==false)
      .map(m=>({...m,color:fadePlotColor(m.color,opacityFor(m.layer))}))});
  t.nativeRevision=t.barRevision;
  const pending=gridPaints.get(t);
  if(pending)pending.studies=pending.delta=false;
  updateIndicatorStatus(t);
}
function indicatorSettings(t,id) {
  const panel=modal("Indicator settings · Chart "+(t.i+1));
  const form=el("form","","layerSettings"), inputs=el("section"), styles=el("section"), actions=el("div");
  const draft=storedInputs(id,t.i), style=plotStyle(id,t.i);
  const tabs=el("div"), visibility=el("section");
  for (const [name,section] of [["Inputs",inputs],["Style",styles],["Visibility",visibility]]) {
    const tab=el("button",name);
    tab.type="button";
    tab.onclick=()=>{
      for (const item of [inputs,styles,visibility]) item.hidden=item!==section;
      for (const other of tabs.children) other.setAttribute("aria-pressed",String(other===tab));
    };
    tabs.append(tab);
  }
  form.append(el("b",id),tabs,inputs,styles,visibility,actions);
  panel.append(form);
  tabs.firstChild.click();
  visibility.append(el("h4","Show on chart intervals"));
  const intervals=new Map();
  for (const value of visibilityChoices(Number(cell(t.i).interval),[style])) {
    const n=Number(value), name=intervalLabel(n);
    intervals.set(n,checkbox(visibility,name,!style.intervals || style.intervals.includes(n)));
  }
  let unrestricted=!style.intervals;
  for (const [title,match] of [["All intervals",()=>true],["4h only",n=>n===240],["None",()=>false]]) {
    const button=el("button",title);
    button.type="button";
    button.onclick=()=>{
      unrestricted=title==="All intervals";
      intervals.forEach((check,n)=>check.checked=match(n));
    };
    visibility.append(button);
  }
  const showName=checkbox(actions,"Show indicator name on chart",style.showName!==false);
  const visible=checkbox(styles,"Show indicator",!style.hidden);
  const opacity=el("input"),opacityLabel=el("label","Opacity (%)");
  Object.assign(opacity,{type:"number",min:"0",max:"100",step:"1",required:true,value:style.opacity??100});
  opacityLabel.append(opacity);styles.append(opacityLabel);
  const markers=checkbox(styles,"Show markers",style.markers!==false);
  styles.append(el("h4","Graphic objects"));
  const labels=checkbox(styles,"Pane labels",style.labels!==false);
  const lines=checkbox(styles,"Lines",style.lines!==false);
  const index=chartScripts(cell(t.i)).indexOf(id);
  const plots=t.lastPlots?.series.filter(p=>p.layer===index) || [];
  const controls=new Map();
  for (const plot of plots) {
    const custom=style.plots?.[plot.name] || {};
    const row=el("fieldset"), enabled=checkbox(row,plot.name,custom.visible!==false);
    const color=el("input"), width=el("select"), pattern=el("select");
    color.type="color";
    color.value=custom.color || (/^#[0-9a-f]{6}/i.test(plot.color)?plot.color.slice(0,7):"#63c3ee");
    let override=custom.color;
    color.oninput=()=>override=color.value;
    for(let n=1;n<=4;n++) width.add(new Option(n+" px",n));
    width.value=String(custom.width || Math.max(1,Math.min(4,plot.lineWidth||1)));
    for (const name of ["solid","dashed","dotted"]) pattern.add(new Option(name,"linestyle_"+name));
    pattern.value=custom.pattern || plot.lineStyle || "linestyle_solid";
    for (const [control,label] of [[color,"Color"],[width,"Width"],[pattern,"Line style"]]) {
      control.setAttribute("aria-label",label+" · "+plot.name);
      row.append(control);
    }
    const track=checkbox(row,"Price label",custom.track ?? !!plot.track);
    const initial={width:width.value,pattern:pattern.value,track:track.checked};
    controls.set(plot.name,()=>({visible:enabled.checked,color:override,
      width:width.value!==initial.width?Number(width.value):custom.width,
      pattern:pattern.value!==initial.pattern?pattern.value:custom.pattern,
      track:track.checked!==initial.track?track.checked:custom.track}));
    styles.append(row);
  }
  if (!plots.length) styles.append(el("p","Plot controls appear after the indicator returns numeric plots."));
  const sync=checkbox(actions,"Sync settings to every chart using this indicator",false);
  const resetButton=el("button","Defaults"), cancel=el("button","Cancel"), apply=el("button","Apply","accent");
  resetButton.type=cancel.type="button";
  actions.append(resetButton,cancel,apply);
  cancel.onclick=()=>$("modal").close();
  function commit(defaults) {
    const enabled=[...intervals.keys()].filter(n=>intervals.get(n).checked);
    const nextStyle=defaults?{}:{opacity:opacity.valueAsNumber,showName:showName.checked,hidden:!visible.checked,markers:markers.checked,labels:labels.checked,lines:lines.checked,
      intervals:unrestricted&&enabled.length===intervals.size?undefined:enabled,
      plots:{...style.plots,...Object.fromEntries([...controls].map(([k,get])=>[k,get()]))}};
    const targets=tiles.filter(tile=>!lockedItem(cell(tile.i),"i/"+id)&&chartScripts(cell(tile.i)).includes(id)&&
      (tile===t||sync.checked||settings.sync["Indicator settings"]&&sameChartGroup(t.i,tile.i)));
    const x=studyContext(t),plans=[];
    try{
      for(const tile of targets){
        const values=defaults?{}:draft;
        try{
          const plan=planPineSync(x,t,tile,[{id,inputs:values,style:nextStyle}]);
          for(const link of pineLinks(values)){
            const owner=chartScripts(cell(tile.i)).includes(link.id)?tile:t;
            const scripts=chartScripts(cell(owner.i));
            if(!owner.lastPlots?.series?.some(p=>scripts[p.layer]===link.id&&p.name===link.title&&(p.plotId??p.name)===link.plot))
              throw Error("Missing source plot · "+link.id+" · "+link.title);
          }
          plans.push(plan);
        }catch(error){throw Error("Chart "+(tile.i+1)+" · "+error.message);}
      }
      commitIndicatorPlans(t,plans);
    }catch(error){toast(error.message);return;}
    $("modal").close();
  }
  resetButton.onclick=()=>commit(true);
  form.onsubmit=e=>{e.preventDefault();commit(false);};
  inputs.textContent="Reading inputs…";
  const worker=new Worker("/pine-worker.js",{type:"module"});
  const stop=()=>{worker.terminate();$("modal").removeEventListener("close",stop);};
  $("modal").addEventListener("close",stop);
  worker.onerror=e=>{stop();inputs.textContent=e.message;};
  worker.onmessage=({data})=>{
    stop();
    inputs.replaceChildren();
    if (data.error || !data.inputs?.length) {inputs.textContent=data.error || "This indicator declares no inputs.";return;}
    const fields=xaControls(id,inputs,draft,data.inputs,cell(t.i));
    let group="";
    for (const field of fields) {
      if(field.group && field.group!==group) inputs.append(el("h4",field.group));
      group=field.group;
      const value=draft[field.id] ?? draft[field.varId] ?? draft[field.name] ?? field.defval;
      if(field.type==="source"){
        const scripts=chartScripts(cell(t.i));
        field.linked=(t.lastPlots?.series??[]).filter(p=>scripts[p.layer]&&scripts[p.layer]!==id)
          .map(p=>[pineLink(scripts[p.layer],p),scripts[p.layer].split("/").at(-1)+" · "+p.name]);
      }
      inputs.append(pineInputControl(field,value,next=>draft[field.id]=next));
    }
  };
  worker.postMessage({inspectInputs:id});
}
