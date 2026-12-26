import {followWorkspaceLanguage} from "/workspace/workspace-controls.js";
import {editor} from "/workspace/editor.js";
import {dataSourcePanel} from "/data-sources.js";
import { pineInputControl, inputKey, storedInputs } from "/pine-input.js";
import {drawingLayer} from "/drawing-shapes.js";
import { drawingStore } from "/workspace-drawings.js";
import {libraryFilter,savedCopyLabel,showPublicationLinks,sourceFilter,libraryPage} from "/library-filter.js";
import { mergeCandlePage, recoverCandleGap, withoutExpiredForming } from "/market-price.js";
import { candleChartKey, chartCandleStream } from "/chart-stream.js";
import {runtimeSource,pineDiagnostic} from "/pine-data.js";
import {Indicator} from "/pine.js";
import {calculateLayers,closedCandlePage,comparePlotValues} from "/pine-calculation.js";
import {renderPlots,bindChartZoom,bindMeasurement} from "/chart-tools.js";
import {createChart,CandlestickSeries,PriceScaleMode} from "/charts.js";
import {marketPriceFormat} from "/market-price.js";

followWorkspaceLanguage();
function marketAdvice(reason){
  if(/unsupported venue or interval/i.test(reason))return " · Check the exchange and timeframe in Market workspace";
  if(/permission denied|forbidden|unauthorized/i.test(reason))return " · Check provider access";
  return /\bdisabled\b|off in Data sources/i.test(reason)?" · Review Data sources":
        /market unavailable|reference feed does not list/i.test(reason)?" · Check the symbol and exchange":
        /unsupported.*(?:interval|timeframe)|invalid (?:interval|timeframe)|second-based market data unavailable|does not supply \d+-second candles/i.test(reason)?" · Choose a supported timeframe":
        reason.startsWith("No candles")?" · Check the requested dates and trading hours":"";
}
function fieldsFor(source) {
  try{return new Indicator(runtimeSource(source)).getInputsMeta().map(field=>({...field,key:field.id}));}
  catch(error){throw Error(pineDiagnostic(source,error));}
}
let studio,refreshEditor;
function element(tag,text="",cls=""){
  const node=document.createElement(tag);
  node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
function marketTime(label,ms){
  const date=Number.isFinite(ms)?new Date(ms):null;
  return date&&Number.isFinite(date.getTime())?
    " · "+label+" "+date.toISOString().slice(0,19).replace("T"," ")+" UTC":"";
}
function showMarkets(rows=[]){
  const panel=$("marketData"), list=$("marketRows");
  const problems=rows.filter(row=>row.error);
  const prior=rows.filter(row=>!row.error&&row.priorOnly);
  const issues=problems.length+prior.length;
  const wasFailing=panel.hasAttribute("data-issues");
  panel.toggleAttribute("data-issues",!!issues);
  panel.hidden=!rows.length;
  if(!rows.length)panel.open=false;
  else if(issues&&!wasFailing)panel.open=true;
  $("retryMarkets").hidden=!issues;
  $("marketSummary").textContent="Market data · "+rows.length+(rows.length===1?" request":" requests")+
    (problems.length?" · "+problems.length+" unavailable":"")+
    (prior.length?" · "+prior.length+" prior history only":"");
  const nodes=[];
  for(const row of [...problems,...prior,...rows.filter(r=>!r.error&&!r.priorOnly)]){
    const layer=studio?.layers[row.layer], name=layer?.id?.split("/").pop()||"Layer "+(row.layer+1);
    const tf=/^\d+$/.test(row.tf)?row.tf+"m":row.tf;
    const item=element("div");
    item.append(element("b",row.symbol+" · "+tf),element("small",name+(row.source?" · "+row.source:"")));
    if(row.provider&&row.provider!==row.source)item.append(element("small","Feed · "+row.provider));
    if(row.error){
      const advice=marketAdvice(row.error);
      item.append(element("small",row.error+advice,"problem"));
    }else{
      if(row.priorOnly)item.append(element("small","History ends before the chart starts. Check trading hours or retry for newer candles.","problem"));
      item.append(element("small",row.count+(row.count===1?" candle":" candles")+
        (row.count>1?marketTime("First open",row.first*1000):"")+marketTime("Last open",row.last*1000)+
        marketTime("Last interval ends",row.endsAt)));
      if(row.intrabars){
        const {full,partial,empty}=row.intrabars;
        item.append(element("small","Intrabars across closed chart bars · "+full+" full · "+partial+" partial · "+empty+" empty"));
        if(partial||empty)item.append(element("small","Exchange hours and missing candles can leave gaps."));
      }
    }
    nodes.push(item);
  }
  list.replaceChildren(...nodes);
}
async function recalculate() {
  const t = studio;
  if (!t) throw Error("Waiting for candles");
  clearTimeout(t.pending);
  t.cancelWorker?.();
  t.dirty=false;
  if (!t.layers.length) {t.inspection=[];t.warning="";clearInspection(t);showMarkets();renderPlots(t,{series:[]});return;}
  const revision=t.editRevision, run=t.running={};
  try {
    const asOf=Date.now(),batch=new Map(),bars=t.bars,market={...t.market,historyFrom:t.history()};
    const layers=t.layers.map(layer=>({...layer,inputs:{...layer.inputs}}));
    const result = await calculateLayers(t,batch,layers,bars,market,t.seconds);
    if (!result || t !== studio || t.editRevision!==revision) return;
    showMarkets(result.markets);
    if (result.error){clearInspection(t);throw Error(result.error);}
    renderPlots(t,result);
    t.inspection=result.series.concat(result.dataWindow??[]);
    t.inspectionSources=layers.map(layer=>layer.source);
    // Retain at most one run. Keep references to the actual replies only,
    // never the worker, its job queue, or unbounded copies of large histories.
    const pages=new Map();
    const count=result.markets.reduce((n,row)=>n+(row.count||0),0);
    const problem=result.markets.find(row=>row.error);
    const issue=problem?problem.symbol+" · "+problem.error:
      count>100000?"Load at most 100,000 secondary candles to compare":result.warnings?.join(" · ");
    if(!issue)for(const [key,page] of batch)if(key.startsWith("/api/pine-market?"))pages.set(key,page.promise);
    const n=inspectIndex.valueAsNumber;
    if(t.snapshot&&t.snapshot.bars[n-1]?.time!==bars[n-1]?.time)cancelComparison();
    t.snapshot={pages,bars,market,layers,series:t.inspection,emptyPlots:result.emptyPlots??[],issue,asOf};
    if(inspectPanel.open)refreshInspector();
    const previous=t.warning;
    t.warning = result.warnings?.join(" · ") || (result.markets?.some(row=>row.error)?"Missing market data":"");
    if (t.warning || previous&&$("message").textContent===previous) $("message").textContent = t.warning;
  } finally {
    if(t.running===run){
      t.running=null;
      if(t.dirty&&t===studio&&t.editRevision===revision)scheduleCalculation(true);
    }
  }
}
function scheduleCalculation(live=false) {
  if(!live)clearInspection(studio);
  // Keep an in-flight exchange read alive. One follow-up uses the latest bars.
  if(live&&studio.running){studio.dirty=true;return;}
  clearTimeout(studio.pending);
  studio.pending = setTimeout(()=>recalculate().catch(err=>$("message").textContent=err.message),100);
}
async function runScopedIndicator(chart,source,inputs,file) {
  if (!chart || !studio) throw Error("Waiting for candles");
  const fields = fieldsFor(source), layer = {id:file,source,inputs:{...inputs}};
  clearInspection(studio);
  studio.layers.push(layer);
  const remove = ()=>{studio.layers = studio.layers.filter(item=>item !== layer);scheduleCalculation();};
  try { await recalculate(); } catch (error) {
    // Keep the failed request visible until the user edits or tries again.
    if(studio?.layers.length===1){clearTimeout(studio.pending);studio.layers=[];}
    else if(studio)remove();
    throw error;
  }
  return {ok:true,handle:{title:file || "Pine script",inputs:fields,inputValues:()=>layer.inputs,
    setInput(key,value){layer.inputs[key]=value;scheduleCalculation();},remove}};
}
const $ = (id) => document.getElementById(id);
$("closeFeeds").onclick=()=>$("modal").close();
$("retryMarkets").onclick=async()=>{
  if(!studio||studio.running||$("run").disabled)return;
  $("retryMarkets").disabled=true;
  try{
    if(!studio.layers.length)await run();
    else await recalculate();
  }catch(error){$("message").textContent=error.message;}
  finally{$("retryMarkets").disabled=false;}
};
$("chartFeeds").onclick=$("manageFeeds").onclick=()=>dataSourcePanel({api,el:element,poll:async()=>{
  if(studio?.layers.length)scheduleCalculation();
},modal:()=>{
  $("sourceContent").replaceChildren();
  $("modal").showModal();
  return $("sourceContent");
}});
const q = new URLSearchParams(location.search);
const tile = /^\d+$/.test(q.get("tile")) && Number(q.get("tile")) < 64 ? Number(q.get("tile")) : null;
const workspace = q.get("workspace") ?? localStorage.getItem("xiew.activeName") ?? "";
const venue = q.get("venue") || "Coinbase",
  pair = q.get("pair") || "BTC-USD",
  interval = +(q.get("interval") || 5);
$("market").textContent = venue + " · " + pair + " · " + interval + "m" + (tile === null ? "" : " · Chart " + (tile+1));
async function api(url, options) {
  const res = await fetch(url, options),
    data = await res.json();
  if (!res.ok) throw Error(data.error);
  return data;
}
let chart,
  seq = 0,
  loadSequence = 0,
  activeFile = q.get("script") || "";
let nextScript = null;
let draft = {changes:{},shared:false}, inputRequest = 0, inputTimer, inputFields = [];
function draftInputs(file, selection) {
  const saved = file ? storedInputs(file,selection?.shared ? null : tile,workspace) : {};
  return {...saved,...selection?.changes};
}
function renderDraftInputs() {
  const values = draftInputs(activeFile,draft);
  $("nextInputFields").replaceChildren(...inputFields.map(field =>
    pineInputControl(field,values[field.key] ?? field.defval,value => {
      draft = {...draft,changes:{...draft.changes,[field.key]:value}};
      $("nextShared").hidden = !activeFile || tile === null;
    })));
  if (!inputFields.length) $("nextInputFields").textContent = "This script declares no inputs.";
  $("nextShared").hidden = !activeFile || tile === null ||
    (!Object.keys(draft.changes).length && (draft.shared || localStorage.getItem(inputKey(activeFile,tile,workspace)) === null));
}
function inspectDraftInputs(delay = 0) {
  const request = ++inputRequest;
  clearTimeout(inputTimer);
  if (!$("nextInputs").open) return;
  const file = activeFile, source = $("source").value;
  $("nextShared").hidden = true;
  $("nextInputFields").textContent = "Reading inputs…";
  inputTimer = setTimeout(async () => {
    try {
      if (request !== inputRequest) return;
      inputFields = fieldsFor(source);
      renderDraftInputs();
    } catch (error) {
      if (request === inputRequest) $("nextInputFields").textContent = error.message;
    }
  }, delay);
}
function resetDraft(delay = 0) {
  draft = {changes:{},shared:false};
  inspectDraftInputs(delay);
}
$("nextInputs").ontoggle = () => inspectDraftInputs();
$("nextShared").onclick = () => {
  draft = {changes:{},shared:true};
  renderDraftInputs();
};
window.addEventListener("storage", event => {
  if (activeFile && (event.key === null || event.key === inputKey(activeFile) ||
      event.key === inputKey(activeFile,tile,workspace))) inspectDraftInputs();
});
const scope = libraryFilter(), librarySource = sourceFilter(api);
scope.add(new Option("Source previews with a TradingView edition","editions"));
$("library").before(librarySource,scope);
librarySource.onchange = scope.onchange = () => search().catch(e => $("message").textContent = e.message);
let availableCopies = {};
async function search(after = null) {
  const n = ++seq, query = $("filter").value, list = $("library"), more = $("moreScripts");
  more.disabled = true;
  if (after === null) {
    more.hidden = true;
    list.replaceChildren();
  }
  try {
    const page = await libraryPage(api,librarySource.value,scope,query,after);
    if (n !== seq) return;
    list.append(...page.items.map(id => new Option(id, id)));
    nextScript = page.next;
    more.hidden = nextScript === null;
    more.textContent = "Show more scripts (" + list.length + " of " + page.total + ")";
  } catch (error) {
    if (n === seq) throw error;
  } finally {
    if (n === seq) more.disabled = false;
  }
}
$("moreScripts").onclick = () => search(nextScript).catch(e => $("message").textContent = e.message);
function findWorkspaceCopy(id) {
  scope.value = "all";
  librarySource.value = "All";
  $("filter").value = id;
  return search();
}
async function load(id) {
  if (!id) return;
  const request = ++loadSequence;
  resetPublication();
  const { source, credit, setup, original, publicationCheck, canCheckPublication, matchingCopies = [], missing, availableCopies: copies } = await api(
    "/api/script?dependencies=1&id=" + encodeURIComponent(id),
  );
  if (request !== loadSequence) return;
  resetPublication();
  $("missingImport").replaceChildren(...missing.map(key => new Option(key, key)));
  availableCopies = copies || {};
  selectMissingImport();
  $("missingLibraries").hidden = !missing.length;
  $("checkPublication").hidden = !canCheckPublication;
  if (publicationCheck) displayPublication(publicationCheck);
  const saved = $("matchingSavedCopies");
  for (const copy of matchingCopies) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Open matching saved copy · " + savedCopyLabel(copy);
    button.onclick = async () => {
      const selection = ++loadSequence;
      try { await findWorkspaceCopy(copy.id); }
      catch (error) {
        if (selection === loadSequence) $("message").textContent = error.message;
        return;
      }
      if (selection !== loadSequence) return;
      $("library").value = copy.id;
      await load(copy.id).catch(error => $("message").textContent = error.message);
    };
    saved.append(button);
  }
  saved.hidden = !matchingCopies.length;
  $("coverage").textContent = [original && "Local variant of "+original,setup].filter(Boolean).join(" · ");
  if(!studio?.layers.length)showMarkets();
  $("source").value = source;
  refreshEditor?.();
  activeFile = id;
  resetDraft();
  $("name").value =
    credit?.title ||
    id
      .split("/")
      .pop()
      .replace(/\.pine$/i, "");
  document.getElementById("credit")?.remove();
  if (credit) {
    const a = document.createElement("a");
    a.id = "credit";
    a.textContent = credit.title + " · " + credit.author + (credit.version ? " · v" + credit.version : "");
    a.href = credit.url;
    a.target = "_blank";
    a.rel = "noopener";
    $("source").before(a);
  }
  return source;
}
function resetPublication() {
  $("matchingSavedCopies").replaceChildren();
  $("matchingSavedCopies").hidden = true;
  $("missingLibraries").hidden = true;
  $("libraryFile").value = "";
  $("attachLibrary").disabled = true;
  $("checkPublication").hidden = true;
  $("checkPublication").disabled = false;
  $("publicationStatus").textContent = "";
  showPublicationLinks(null,$("linkedEdition"),$("editionLink"),$("velaSourceLink"));
}
function selectMissingImport() {
  const copies = availableCopies[$("missingImport").value] || [];
  $("savedLibrary").replaceChildren(new Option("Choose a saved copy",""),
    ...copies.map(copy => new Option(copy.script + " · " + copy.sha256.slice(0,12), copy.script)));
  $("savedLibraryLabel").hidden = !copies.length;
  $("libraryPublication").value = "";
  $("libraryFile").value = "";
  $("attachLibrary").disabled = true;
}
$("missingImport").onchange = selectMissingImport;
$("savedLibrary").onchange = () => {
  $("libraryPublication").value = "";
  $("libraryFile").value = "";
  $("attachLibrary").disabled = !$("savedLibrary").value;
};
$("libraryPublication").oninput = () => {
  $("savedLibrary").value = "";
  $("libraryFile").value = "";
  $("attachLibrary").disabled = !$("libraryPublication").value.trim() || !$("libraryPublication").validity.valid;
};
$("libraryFile").onchange = () => {
  $("libraryPublication").value = "";
  $("savedLibrary").value = "";
  $("attachLibrary").disabled = !$("libraryFile").files.length;
};
$("attachLibrary").onclick = async () => {
  const file = $("libraryFile").files[0], key = $("missingImport").value;
  const fromScript = $("savedLibrary").value;
  const publicationUrl = $("libraryPublication").value.trim();
  if ((!file && !fromScript && !publicationUrl) || !activeFile) return;
  const request = loadSequence, script = activeFile;
  $("attachLibrary").disabled = true;
  try {
    const attachment = publicationUrl ? {publicationUrl} : fromScript ? {fromScript} : {text:await file.text()};
    if (request !== loadSequence) return;
    const {id} = await api("/api/workspace-scripts/library", {method:"POST",
      headers:{"Content-Type":"application/json"}, body:JSON.stringify({script, key, ...attachment})});
    if (request !== loadSequence) return;
    await findWorkspaceCopy(id);
    if (request !== loadSequence) return;
    $("library").value = id;
    await load(id);
    $("message").textContent = "Saved workspace copy with " + key;
  } catch (error) {
    if (request === loadSequence) {
      $("message").textContent = error.message;
      $("attachLibrary").disabled = false;
    }
  }
};
function displayPublication(result) {
  $("publicationStatus").textContent = publicationMessage(result);
  showPublicationLinks(result,$("linkedEdition"),$("editionLink"),$("velaSourceLink"));
}
function publicationMessage(result) {
  if (result.imported) return "Imported preview · " + result.shown + " of " + result.total + " lines at the exporting installation’s check.";
  if (!result.matches) return "This file differs from the publisher’s source.";
  if (result.total === null) return "This file matches the publisher’s " + result.shown + " displayed lines.";
  if (result.shown < result.total) return "Publisher preview · " + result.shown + " of " + result.total + " lines.";
  return "This file matches all " + result.total + " lines reported by the publisher.";
}
$("checkPublication").onclick = async () => {
  const request = loadSequence, id = activeFile;
  const button = $("checkPublication"), status = $("publicationStatus");
  button.disabled = true;
  status.textContent = "Checking the publisher’s public source…";
  try {
    const result = await api("/api/publication-source", {method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({id, source:$("source").value})});
    if (request !== loadSequence || id !== activeFile) return;
    displayPublication(result);
  } catch (error) {
    if (request === loadSequence && id === activeFile) status.textContent = error.message;
  } finally {
    if (request === loadSequence && id === activeFile) button.disabled = false;
  }
};
async function run(source = $("source").value, file = activeFile) {
  $("run").disabled = true;
  const revision=loadSequence;
  $("message").textContent = "Evaluating…";
  try {
    const selection = file === activeFile && source === $("source").value ? draft : null;
    const inputs = draftInputs(file,selection);
    const result = await runScopedIndicator(chart, source, inputs, file);
    if(revision!==loadSequence){result.handle?.remove();return;}
    if (!result.ok) throw Error(result.error?.message || result.error);
    const group = document.createElement("details"),
      summary = document.createElement("summary");
    summary.textContent = file
      ? file.split("/").pop()
      : result.handle.title || "Indicator";
    group.append(summary);
    const controls = document.createElement("div");
    group.append(controls);
    const reset = document.createElement("button");
    const storageKey = inputKey(file,tile,workspace);
    if (file && selection && (selection.shared || Object.keys(selection.changes).length)) {
      if (selection.shared && !Object.keys(selection.changes).length) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey,JSON.stringify(inputs));
      if (selection === draft) resetDraft();
    }
    reset.textContent = "Use shared inputs";
    reset.hidden = !file || tile === null || localStorage.getItem(storageKey) === null;
    const values = result.handle.inputValues();
    const renderInputs = values => controls.replaceChildren(...result.handle.inputs.map(field =>
      pineInputControl(field, values[field.key] ?? field.defval, value => {
        result.handle.setInput(field.key, value);
        if (file) {
          localStorage.setItem(storageKey, JSON.stringify({...storedInputs(file,tile,workspace), [field.key]:value}));
          reset.hidden = tile === null;
          if (file === activeFile) inspectDraftInputs();
        }
      })));
    renderInputs(values);
    reset.onclick = () => {
      localStorage.removeItem(storageKey);
      const shared = storedInputs(file);
      for (const field of result.handle.inputs)
        result.handle.setInput(field.key, shared[field.key] ?? field.defval);
      renderInputs(shared);
      reset.hidden = true;
      if (file === activeFile) inspectDraftInputs();
    };
    group.append(reset);
    const button = document.createElement("button");
    button.textContent = "Remove indicator";
    button.onclick = () => {
      result.handle.remove();
      group.remove();
    };
    group.append(button);
    $("layers").append(group);
    $("message").textContent =
      studio.warning || "Applied " + (result.handle.title || "indicator");
  } catch (err) {
    if(revision===loadSequence)$("message").textContent = err.message;
  } finally {
    $("run").disabled = false;
  }
}
async function bars(before) {
  const params = new URLSearchParams({ venue, pair, interval });
  if (before) params.set("before", before / 1000);
  return (
    await api("/api/candles?" + params, {signal:AbortSignal.timeout(60000)})
  ).map((b) => ({ ...b, time: b.time * 1000 }));
}
try {
  let data = [];
  const initialLayers = [];
  $("candleStatus").textContent = "Loading candles…";
  let historyFrom = 0;
  let updateTick;
  let unbindDrawings;
  async function startChart(firstPage) {
    const state = await api("/api/state");
    if (disposed) return;
    const host = $("studio");
    chart = createChart(host,{autoSize:true,layout:{attributionLogo:false,background:{color:"#10161e"},textColor:"#92a2b3"},
      grid:{vertLines:{color:"#1a2530"},horzLines:{color:"#1a2530"}},
      timeScale:{timeVisible:true,secondsVisible:interval<1},
      rightPriceScale:{mode:({log:PriceScaleMode.Logarithmic,percent:PriceScaleMode.Percentage,indexed:PriceScaleMode.IndexedTo100})[q.get("priceScale")] ?? PriceScaleMode.Normal}});
    const product = state.catalogs[venue]?.find(item=>item.pair===pair);
    const series = chart.addSeries(CandlestickSeries,{priceFormat:marketPriceFormat(product?.tick).series});
    studio = {chart,series,inspectMarkets:true,overlays:[],layers:[],bars:[],history:()=>historyFrom,seconds:state.pineEvaluationSeconds,
      market:{venue,pair,interval,...product}};
    updateTick = tick=>{
      const next = tick ?? product?.tick;
      if (studio.market.tick === next) return false;
      studio.market.tick = next;
      series.applyOptions({priceFormat:marketPriceFormat(next).series});
      return true;
    };
    const unbindZoom=bindChartZoom(host,chart,()=>studio.bars,studio);
    const measure=bindMeasurement(host,studio,()=>interval);
    const lines = drawingLayer(studio,()=>Number(interval)), store = drawingStore(venue,pair,workspace);
    const refresh = ()=>lines.load(store.read());
    const unsubscribe=store.subscribe(refresh);
    unbindDrawings=()=>{unsubscribe();measure.dispose();unbindZoom();};
    refresh();
    await paint(firstPage);
    chart.timeScale().fitContent();
  }
  $("run").onclick = () => run();
  $("source").oninput = () => {
    loadSequence++;
    cancelComparison();
    if(studio){studio.editRevision=loadSequence;studio.cancelWorker?.();}
    if(!studio?.layers.length)showMarkets();
    $("message").textContent="Edited · run to refresh inspected plots";
    resetDraft(250);
    resetPublication();
    $("coverage").textContent = "";
  };
  $("import").onchange = async () => {
    const file = $("import").files[0];
    if (!file) return;
    const request = ++loadSequence;
    const source = await file.text();
    if (request !== loadSequence) return;
    activeFile = "";
    if(!studio?.layers.length)showMarkets();
    resetPublication();
    document.getElementById("credit")?.remove();
    $("coverage").textContent = "";
    $("source").value = source;
    refreshEditor?.();
    resetDraft();
    $("name").value = file.name.replace(/\.pine$/i, "");
    $("message").textContent =
      "Loaded local file. Save a copy to use it in the scanner.";
  };
  $("save").onclick = async () => {
    try {
      const result = await api("/api/workspace-scripts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: $("name").value,
          source: $("source").value,
          libraryParent: activeFile,
          parent: $("creditSelection").checked
            ? $("library").value
            : activeFile,
        }),
      });
      activeFile = result.id;
      loadSequence++;
      resetPublication();
      await findWorkspaceCopy(activeFile);
      $("library").value = activeFile;
      await load(activeFile);
      $("message").textContent = "Saved to workspace library";
    } catch (err) {
      $("message").textContent = err.message;
    }
  };
  const publication = $("indicatorPublication"), importButton = $("importPublication");
  let importing = false;
  function updateImportButton() {
    importButton.disabled = importing || !publication.value.trim() || !publication.validity.valid;
    $("importEdition").disabled = importing;
  }
  publication.oninput = updateImportButton;
  importButton.onclick = () => importPublishedCopy(publication.value.trim());
  $("importEdition").onclick = () => importPublishedCopy($("editionLink").href);
  async function importPublishedCopy(url) {
    const request = ++loadSequence;
    importing = true;
    updateImportButton();
    $("message").textContent = "Reading published Pine source…";
    try {
      const {id} = await api("/api/workspace-scripts/publication", {method:"POST",
        headers:{"Content-Type":"application/json"}, body:JSON.stringify({url})});
      if (request !== loadSequence) return;
      await findWorkspaceCopy(id);
      if (request !== loadSequence) return;
      $("library").value = id;
      if (await load(id)) $("message").textContent = "Published copy saved to the workspace";
    } catch (error) {
      if (request === loadSequence) $("message").textContent = error.message;
    } finally {
      importing = false;
      updateImportButton();
    }
  }
  $("filter").oninput = () =>
    search().catch((e) => ($("message").textContent = e.message));
  $("load").onclick = () =>
    load($("library").value).catch(
      (e) => ($("message").textContent = e.message),
    );
  if (activeFile) {
    for (const id of new Set(q.getAll("script"))) {
      try {
        $("filter").value = id;
        await search();
        $("library").value = id;
        const source = await load(id);
        if (source === undefined) break;
        initialLayers.push({source, file:id});
      } catch (error) { $("message").textContent = error.message; }
    }
  } else {
    $("source").value =
      '//@version=6\nindicator("EMA 20", overlay=true)\nplot(ta.ema(close, 20), color=color.teal)';
    await search().catch(error => $("message").textContent = error.message);
  }
  let busy = false;
  let disposed = false;
  let exhausted = false;
  let earlierBefore = null;
  let staged = [];
  const gaps = [];
  const market = {venue,pair,interval}, chartKey = candleChartKey(market);
  let render = Promise.resolve(), liveQueued = false, lastLiveVersion = 0;
  let refreshPending = false, pageActive = true;
  let stagedVersion, lastHistoryTime;
  function changeChart(action) {
    const result = render.then(() => pageActive && !disposed && action());
    render = result.catch(() => {});
    return result;
  }
  async function paint(dataNext) {
    const previous = data;
    data = dataNext;
    try {
      studio.bars = dataNext.map(bar=>({...bar,time:bar.time/1000}));
      studio.series.setData(studio.bars);
      if (studio.layers.length) scheduleCalculation(true);
    }
    catch (error) { data = previous; throw error; }
  }
  function queueLivePaint() {
    if (liveQueued || !chart || !data.length || !pageActive || document.hidden) return;
    liveQueued = true;
    let painted = false;
    changeChart(async () => {
      const version = chartStream.version;
      const merged = mergeCandlePage(data,chartStream.since(chartKey,lastLiveVersion,undefined,1000));
      if (merged !== data) await paint(merged);
      lastLiveVersion = version;
      painted = true;
    }).catch(error => { $("candleStatus").textContent = error.message; }).finally(() => {
      liveQueued = false;
      if (painted && lastLiveVersion < chartStream.version) queueLivePaint();
    });
  }
  function requestHistory() {
    refreshPending = true;
    if (pageActive && !busy && !document.hidden) refreshCandles();
  }
  const chartStream = chartCandleStream({delay:600,onUpdate(updates, invalidated) {
    if (updates.has(chartKey)) queueLivePaint();
    if (invalidated.size) requestHistory();
  }});
  const earlier = $("earlier");
  earlier.disabled = !data.length;
  earlier.onclick = async () => {
    if (busy || !data.length) return;
    busy = earlier.disabled = true;
    try {
      const before = data[0].time;
      const params = new URLSearchParams({venue,pair,interval,before:Math.min(before/1000,earlierBefore ?? Infinity),earlier:1});
      const result = await api("/api/candles?"+params,{signal:AbortSignal.timeout(60000)});
      const rows = Array.isArray(result) ? result.filter(bar=>bar.time<before/1000) : result.bars;
      const page = rows.map(bar=>({...bar,time:bar.time*1000}));
      if (!page.length) {
        earlierBefore = result.nextBefore;
        exhausted = !earlierBefore;
        $("message").textContent = exhausted ? "Earliest available candle" : "No trades in this range · Select Earlier bars to continue";
        return;
      }
      await changeChart(async () => {
        const priorStart = historyFrom;
        historyFrom = page[0].time / 1000;
        try { await paint(mergeCandlePage(data,page)); }
        catch (error) { historyFrom = priorStart; throw error; }
        earlierBefore = null;
        chart.timeScale().setVisibleRange({from: page[0].time/1000,to:before/1000});
      });
    } catch (error) {
      $("message").textContent = error.message;
    } finally {
      busy = false;
      earlier.disabled = exhausted;
      if (refreshPending) requestHistory();
    }
  };
  const retryChart=$("retryChart"),chartProblem=$("chartProblem");
  retryChart.onclick=requestHistory;
  async function refreshCandles() {
    if (!pageActive || disposed || busy || document.hidden) return;
    refreshPending = false;
    retryChart.disabled = busy = earlier.disabled = true;
    try {
      await changeChart(async () => {
        const retained = withoutExpiredForming(data);
        if (retained !== data) {
          if (retained.length) await paint(retained);
          else {
            data = retained;
            $("studio").hidden = true;
            $("run").disabled = true;
          }
        }
      });
      const requestVersion = chartStream.version;
      const latest = withoutExpiredForming(await bars());
      if (!latest.length) throw Error("No candles available");
      const previouslyLoaded = data.length > 0;
      const next = mergeCandlePage(staged,latest,true);
      stagedVersion ??= requestVersion;
      if (lastHistoryTime !== undefined && latest[0].time > lastHistoryTime)
        gaps.push({after:lastHistoryTime,before:latest[0].time});
      lastHistoryTime = latest.at(-1).time;
      staged = next;
      for (let pages = 0; gaps.length && pages < 4; pages++) {
        $("candleStatus").textContent = "Recovering candle history…";
        const gap = gaps[0], recovered = await recoverCandleGap(gap, interval * 60000, bars);
        staged = mergeCandlePage(staged,recovered.bars);
        if (recovered.complete) gaps.shift();
        else gap.before = recovered.before;
      }
      if (gaps.length) return;
      await changeChart(async () => {
        const merged = chartStream.reconcile(chartKey,stagedVersion,data,staged,1000);
        const version = chartStream.version;
        if (merged[0].time < latest[0].time) historyFrom = merged[0].time / 1000;
        $("studio").hidden = false;
        // Refreshing identical candles still lets Pine request fresh secondary market data.
        if (chart) await paint(merged);
        else {
          try { await startChart(merged); data = merged; }
          catch (error) { unbindDrawings?.(); studio?.cancelWorker?.(); clearTimeout(studio?.pending); chart?.remove(); studio=null; chart = null; throw error; }
        }
        staged = [];
        stagedVersion = undefined;
        lastLiveVersion = version;
      });
      if (!pageActive) return;
      if (chartStream.version > lastLiveVersion) queueLivePaint();
      chartProblem.hidden=true;
      $("chartReason").textContent="";
      $("candleStatus").textContent = "";
      if (initialLayers.length) {
        for (const layer of initialLayers.splice(0)) await run(layer.source, layer.file);
      } else if (!previouslyLoaded) $("run").disabled = false;
      return true;
    } catch (e) {
      const reason=e.message||"Chart request failed";
      $("candleStatus").textContent=data.length?"Chart update delayed":"Waiting for chart data";
      $("chartReason").textContent="Chart · "+$("market").textContent+" · "+reason+marketAdvice(reason)+
        (data.length?" · Showing the last loaded candles":"")+" · Automatic retry enabled";
      chartProblem.hidden=false;
    } finally {
      retryChart.disabled = busy = false;
      earlier.disabled = exhausted || !data.length;
      if (refreshPending) requestHistory();
    }
  }
  const marketKey = venue + "/" + pair;
  const snapshotUrl = "/api/prices?" + new URLSearchParams({market:marketKey,snapshot:"1"});
  let checkingRevision = false, appliedRevision;
  async function checkWebhookCandles() {
    if (disposed || document.hidden || busy || checkingRevision) return;
    checkingRevision = true;
    try {
      if (data.at(-1)?.formingUntil <= Date.now()) { await refreshCandles(); return; }
      const snapshot = await api(snapshotUrl,{signal:AbortSignal.timeout(5000)});
      const revision = snapshot.candleRevisions?.[marketKey];
      const tickChanged = updateTick?.(snapshot.candleTicks?.[marketKey]);
      if ((tickChanged || (revision !== undefined && revision !== appliedRevision)) && await refreshCandles()) appliedRevision = revision;
    } catch {
      // Candle loads report feed errors. A missed revision check retries on the next poll.
    } finally {
      checkingRevision = false;
    }
  }
  const revisionTimer = setInterval(checkWebhookCandles,3000);
  const timer = setInterval(refreshCandles, 20000);
  function syncChartSubscription() {
    chartStream.setCharts(pageActive && !document.hidden ? [market] : []);
  }
  document.addEventListener("visibilitychange",syncChartSubscription);
  syncChartSubscription();
  addEventListener("online", refreshCandles);
  addEventListener("pageshow", event => {
    if (event.persisted) {
      pageActive = true;
      syncChartSubscription();
      requestHistory();
    }
  });
  refreshCandles();
  addEventListener(
    "pagehide",
    event => {
      pageActive = false;
      cancelComparison();
      chartStream.close();
      if (event.persisted) return;
      disposed = true;
      unbindDrawings?.();
      clearInterval(revisionTimer);
      clearInterval(timer);
      document.removeEventListener("visibilitychange",syncChartSubscription);
      removeEventListener("online", refreshCandles);
      studio?.cancelWorker?.(); clearTimeout(studio?.pending); chart?.remove(); studio=null;
    },
  );
} catch (err) {
  $("message").textContent = err.message;
}
refreshEditor=editor($("source"),$("message"));
const inspectPanel=document.createElement("details"),inspectTitle=document.createElement("summary"),inspectOutput=document.createElement("pre"),inspectIndex=document.createElement("input");
inspectTitle.textContent="Inspect calculated bar";
inspectIndex.type="number";inspectIndex.min="1";inspectIndex.max="100000";inspectIndex.value="42";inspectIndex.setAttribute("aria-label","Bar number");
inspectOutput.style.cssText="max-height:120px;overflow:auto;font-size:11px";
const coverage=element("div");
coverage.id="plotCoverage";
const numericFields=["value","open","high","low","close"];
function clearInspection(t){
  t.snapshot=null;
  t.inspection=[];
  cancelComparison();
  if(inspectPanel.open)refreshInspector();
}
let coverageSnapshot;
function showPlotCoverage(){
  const snapshot=studio?.snapshot;
  if(snapshot===coverageSnapshot)return;
  coverageSnapshot=snapshot;
  coverage.replaceChildren();
  if(!snapshot)return;
  const positions=new Map(snapshot.bars.map((bar,i)=>[bar.time,i+1]));
  const plots=[...snapshot.series,...snapshot.emptyPlots];
  for(const plot of plots.slice(0,100)){
    const indices=new Set();
    for(const point of plot.points??[]){
      const index=positions.get(point.time);
      if(index&&numericFields.some(key=>Number.isFinite(point[key])))indices.add(index);
    }
    const row=element("div");
    row.append(element("small","Layer "+(plot.layer+1)+" · "+plot.name+(plot.dataOnly?" · Data window":"")+" · "+indices.size+"/"+positions.size+" bars with values"));
    if(!indices.size){
      row.append(element("small","No numeric values. Check the timeframe, warm-up and script conditions.","problem"));
    }else{
      let first=Infinity,last=0;
      for(const index of indices){first=Math.min(first,index);last=Math.max(last,index);}
      for(const [label,index] of [["First",first],["Last",last]]){
        const button=element("button",label+" · "+index);
        button.type="button";
        button.onclick=()=>{
          if(studio?.snapshot!==snapshot)return;
          const time=snapshot.bars[index-1]?.time;
          const current=studio.bars.findIndex(b=>b.time===time);
          if(current<0)return;
          inspectIndex.value=String(current+1);
          inspectIndex.oninput();
        };
        row.append(button);
      }
    }
    coverage.append(row);
  }
  if(plots.length>100)coverage.append(element("small","First 100 plots shown"));
}
function inspectedPoint(point){
  if(Number.isFinite(point?.value))return point.value;
  return ["open","high","low","close"].filter(key=>Number.isFinite(point?.[key]))
    .map(key=>key+" "+point[key]).join(" · ")||"—";
}
function inspectValues(){
 const n=inspectIndex.valueAsNumber;
 const bar=Number.isSafeInteger(n)&&n>=1&&n<=100000?studio?.bars?.[n-1]:null;
 inspectOutput.textContent=bar?[new Date(bar.time*1000).toISOString(),...["open","high","low","close","volume"].map(k=>k+" "+bar[k]),...(studio.inspection??[]).slice(0,100).map(s=>
    (s.sourceLine?"Line "+s.sourceLine+" · ":"")+s.name+" "+inspectedPoint(s.points.find(p=>p.time===bar.time)))].join("\n"):"Choose a loaded bar";
}
const compare=element("button","Compare at bar close"),comparison=element("div");
compare.type="button";
compare.id="compareClose";
comparison.id="closeComparison";
comparison.setAttribute("role","status");
let replay;
function cancelComparison(){
  replay?.cancelWorker?.();
  replay=null;
  compare.textContent="Compare at bar close";
  comparison.replaceChildren();
}
compare.onclick=async()=>{
  if(replay){cancelComparison();return;}
  const snapshot=studio?.snapshot,n=inspectIndex.valueAsNumber;
  const bar=Number.isSafeInteger(n)&&n>0?snapshot?.bars[n-1]:null;
  if(!snapshot){comparison.textContent="Apply an indicator first.";return;}
  if(snapshot.issue){comparison.textContent=snapshot.issue;return;}
  if(!bar||bar.time!==studio.bars[n-1]?.time){comparison.textContent="Choose a loaded bar after the chart finishes updating.";return;}
  const cutoff=bar.closeTime??bar.time*1000+snapshot.market.interval*60000;
  if(!Number.isFinite(cutoff)||cutoff<=bar.time*1000||cutoff>snapshot.asOf||bar.partial||bar.final===false||bar.formingUntil!=null){
    comparison.textContent="Choose a completed candle.";return;
  }
  const isolated=replay={inspectMarkets:true,async readSnapshot(url,query){
    const page=snapshot.pages.get(url),request=new URLSearchParams(query);
    const symbol=request.get("symbol"),tf=request.get("tf");
    if(!page)throw Error("No saved data for "+symbol+" · "+tf);
    const closed=closedCandlePage(await page,tf,cutoff);
    if(!closed.bars.length)throw Error("No completed candles for "+symbol+" · "+tf);
    return closed;
  }};
  compare.textContent="Cancel comparison";
  comparison.textContent="Recalculating through bar "+n+"…";
  try{
    const result=await calculateLayers(isolated,new Map(),snapshot.layers,snapshot.bars.slice(0,n),snapshot.market,studio.seconds);
    if(!result||isolated!==replay)return;
    const problem=result.error||result.markets?.find(row=>row.error)?.error||result.warnings?.join(" · ");
    if(problem)throw Error(problem);
    const rows=comparePlotValues(snapshot.series,result.series.concat(result.dataWindow??[]),bar.time);
    const changed=rows.filter(row=>row.full!==row.atClose);
    const count=rows.length===1?(changed.length?"1 value differs":"1 value matches"):changed.length+" of "+rows.length+" values differ";
    comparison.replaceChildren(element("b",rows.length?count:"No numeric plot values on this bar"),
      element("small","Bar "+n+" · "+new Date(cutoff).toISOString().slice(0,19).replace("T"," ")+" UTC"));
    const display=changed.length?changed:rows;
    for(const row of display.slice(0,100)){
      const layer=snapshot.layers[row.layer]?.id?.split("/").pop()||"Layer "+(row.layer+1);
      comparison.append(element("div",layer+" · "+row.name+" · "+(row.atClose??"—")+" → "+(row.full??"—")));
    }
    if(display.length>100)comparison.append(element("small","First 100 shown"));
    comparison.append(element("small","At close → full history. Uses loaded candles. Data revisions, clock time and publication delays can affect live results."));
  }catch(error){if(replay===isolated)comparison.textContent=error.message;}
  finally{if(replay===isolated){replay=null;compare.textContent="Compare at bar close";}}
};
inspectPanel.append(inspectTitle,inspectIndex,inspectOutput,compare,comparison);
const inspectSites=document.createElement("div");
inspectPanel.append(coverage,inspectSites);
function refreshInspector(){
  showPlotCoverage();
  inspectValues();
  inspectSites.replaceChildren();
  for(const plot of (studio?.inspection??[]).slice(0,100)){
    if(!plot.sourceLine||studio.inspectionSources?.[plot.layer]!==$("source").value)continue;
    const button=document.createElement("button");
    button.type="button";button.textContent="Line "+plot.sourceLine+" · "+plot.name;
    button.onclick=()=>{
      const edit=$("source");
      if(studio.inspectionSources?.[plot.layer]!==edit.value)return;
      const lines=edit.value.split("\n"),start=lines.slice(0,plot.sourceLine-1).reduce((n,row)=>n+row.length+1,0);
      edit.focus();edit.setSelectionRange(start,start+lines[plot.sourceLine-1].length);
    };
    inspectSites.append(button);
  }
}
$("layers").before(inspectPanel);
inspectPanel.ontoggle=()=>{if(inspectPanel.open)refreshInspector();else {cancelComparison();coverage.replaceChildren();coverageSnapshot=null;}};
inspectIndex.oninput=()=>{cancelComparison();refreshInspector();};
