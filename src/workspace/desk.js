import {languagePicker,themePicker,runShortcut,shortcuts as chartShortcuts} from "./workspace-controls.js";
import {installContext} from "./context.js";
import {registerWindows} from "./windows.js";
import {connectPreferences} from "./pref-panel.js";
import {dockSizes,portableComparisons} from "./recovery.mjs";
import {validScopes} from "./drawing-scope.mjs";
import {inherited,readGroupSettings} from "./object-tree.mjs";
import { chartViews, restoreTheme } from "./views.js";
import { research } from "./research.js";
import { trading, applyColors } from "./trading.js";
import { layers,plotSource,sourceBinding } from "./studies.js";
import {parameters} from "./native-studies.mjs";
import {channelPlot,cciLabel,oscillatorLevels,importedStudyStyle,studyStroke,averageOffset,spanDisplay,woodiesHistogram,woodiesOptions} from "./study-plans.mjs";
import { cursorSeries } from "./indicators.mjs";
import {isNetwork,networkAsset,networkOptions} from "./network-metrics.mjs";
import {dailyLabel,fundOption} from "./financials.mjs";
import {isDelta,deltaOptions} from "./volume-delta.mjs";
import {isContract,contractOptions,contractUnit} from "./contract-studies.mjs";
import {bookerOptions,isBooker,signedBooker,levelBooker,bookerLabel,bookerDrawings} from "./booker.mjs";

function uiKey(key){
  const id=typeof location==="object"?new URLSearchParams(location.search).get("detached"):null;
  return id&&/^[a-f0-9-]{36}$/.test(id)&&["view","open","height"].includes(key)?"xa.next.window."+id+"."+key:"xa.next."+key;
}
const read = (key, otherwise) => {
  try {
    return JSON.parse(localStorage.getItem(uiKey(key))) ?? otherwise;
  } catch {
    return otherwise;
  }
};
const store = (key, value) =>
  localStorage.setItem(uiKey(key), JSON.stringify(value));
// Precision is shared by many plots. Keep only the bounded chart digit choices.
const formatters=new Map();
export function studyFormatter(digits=4) {
  if(formatters.has(digits))return formatters.get(digits);
  const formatter=new Intl.NumberFormat(undefined,{useGrouping:false,minimumFractionDigits:digits,maximumFractionDigits:digits});
  const format=value=>Number.isFinite(value)?formatter.format(value===0?0:value):"—";
  if(Number.isInteger(digits)&&digits>=0&&digits<=20)formatters.set(digits,format);
  return format;
}
export function seriesFor(tile, cell, ids, series) {
  const pane = cell.nextPanes ?? {};
  const source=Object.create(null);
  const wanted=new Set(cell.nextStudies?.map(s=>s.source));
  // Shifted plots share one time index. Retain their original values for
  // cursor readouts without constructing a second set of points per line.
  let barIndex;
  function originalReader(values){
    barIndex??=new Map(tile.bars.map(({time},i)=>[time,i]));
    return time=>values[barIndex.get(time)]??null;
  }
  // Visibility is a rendering choice, not a break in the calculation chain.
  for(const p of tile.lastPlots?.series??series){
    const id=ids[p.layer],ref=plotSource(id,p),legacy=id+" · "+p.name;
    if(wanted.has(ref)||wanted.has(legacy)){
      const lookup=cursorSeries(p.points);
      const input=tile.bars.map(b=>lookup(b.time));
      source[ref]=input;source[legacy]=input;
    }
  }
  for(const p of series)p.nextId=ids[p.layer];
  tile.nextError = "";
  tile.studyDrawings=[];
  try {
    const asset=networkAsset(cell.pair);
    const networkValues=s=>tile.networkValues?.(s)??Array(tile.bars.length).fill(null);
    const visuals=new Map();
    const delta=s=>tile.deltaData?.get(s.id)?.result.points??tile.bars.map(({time})=>({time}));
    const contract=s=>tile.contractData?.get(s.id)?.points??tile.bars.map(({time})=>({time}));
    for (const s of layers(cell.nextStudies ?? [], tile.bars, source,networkValues,{visuals,delta,contract,seconds:Number(cell.interval)*60})) {
      if (
        s.hidden || !inherited(cell,"n/"+s.id).shown ||
        (s.intervals && !s.intervals.includes(Number(cell.interval)))
      )
        continue;
      const macd=["MACD histogram","PPO histogram","PVO histogram"].includes(s.kind),volume=s.kind==="Volume";
      const network=isNetwork(s.kind);
      if(isContract(s.kind)){
        const {style,metric}=s.contract;
        series.push({layer:s.id,nextId:s.id,nativePlot:true,nativeKind:s.kind,name:cciLabel(s),
          color:s.color,style:tile.contractData?.get(s.id)?.markers?"circles":style,lineWidth:2,overlay:false,hideName:s.showName===false,unit:contractUnit(metric),
          base:style==="histogram"?0:undefined,points:contract(s)});
        continue;
      }
      if(isDelta(s.kind)){
        const {style}=s.delta,points=delta(s);
        series.push({layer:s.id,nextId:s.id,nativePlot:true,nativeKind:s.kind,name:cciLabel(s),
          color:s.color,style,lineWidth:2,overlay:false,hideName:s.showName===false,
          base:style==="histogram"?0:undefined,
          points:style==="candle"?points:points.map(({time,close,color})=>close==null?{time}:{time,value:close,color})});
        continue;
      }
      const booker=isBooker(s.kind)?visuals.get(s.id):undefined,signal=signedBooker(s.kind);
      // Offset only the final plot. Dependencies consume the original time series.
      const offset=averageOffset(s);
      const shiftStyle=spanDisplay(s);
      const displayed=i=>s.values[i-offset]??null;
      const columns=signal||macd||volume||s.kind==="Up volume"||s.kind==="Down volume"||network&&s.network.style==="histogram";
      // Preserve the study swatch on positive bars and keep both directions distinct.
      const negative=volume?tile.appearance?.volumeDown:tile.appearance?.down;
      const down=(macd||volume)&&[negative,"#ed7788","#46cfaa"].find(
        color=>typeof color==="string"&&color.toLowerCase()!==String(s.color).toLowerCase(),
      );
      const palette=s.histogramColors;
      const custom=key=>typeof palette?.[key]==="string"&&/^#[0-9a-f]{6}$/i.test(palette[key])?palette[key]:null;
      series.push({
        layer: s.id,
        nativePlot: true,
        nativeKind: s.kind,
        nextId: s.id,
        name: network ? dailyLabel(s,asset) : booker ? bookerLabel(s) : cciLabel(s),
        ...(s.woodies!==undefined&&{woodies:woodiesOptions(s)}),
        ...(shiftStyle&&{shiftStyle,shift:parameters(s.kind,s.n,s.params).displacement??visuals.get(s.id)?.forward.length??0,
          forward:visuals.get(s.id)?.forward??[],lagBars:shiftStyle.lagging?tile.bars:undefined}),
        unit:network ? tile.networkUnits?.get(s.id) : undefined,
        channel:channelPlot(s),
        oscillatorLevels: oscillatorLevels(s.kind,s.levels),
        lineWidth: booker?.options.width??(columns?2:studyStroke(s).width),
        lineStyle: booker||columns?undefined:"linestyle_"+studyStroke(s).pattern.toLowerCase(),
        style: columns?"histogram":booker?.options.period&&!s.kind.includes("Ghost")?"step":"line",
        ...(booker&&{annotations:bookerDrawings(s,tile.bars,booker),annotationOnly:signal||levelBooker(s.kind)}),
        base: columns?0:undefined,
        color: s.color,
        overlay: s.overlay,
        ...(offset&&{plotOffset:offset,readOriginal:originalReader(s.values)}),
        ...(offset>0&&{shiftStyle:{project:true},shift:offset,
          forward:Array.from({length:offset},(_,i)=>displayed(s.values.length+i))}),
        points: s.values.map((value,i)=>{
          if(offset)value=displayed(i);
          const {time,open,close}=tile.bars[i];
          if(value===null)return {time};
          if(signal)return {time,value,color:value<0?booker.options.down:s.color};
          if(macd){
            const previous=s.values[i-1];
            const rising=Number.isFinite(previous)?value>previous:value>=0;
            const color=value<0?(rising?custom("negativeRising"):custom("negativeFalling"))??down:
              rising?s.color:custom("positiveFalling")??s.color;
            return {time,value,color};
          }
          if(volume){
            const prior=tile.bars[i-1]?.close;
            const reference=s.volumePreviousClose===true&&Number.isFinite(prior)?prior:open;
            return {time,value,color:close<reference?custom("down")??down:s.color};
          }
          return {time,value};
        }),
      });
    }
  } catch (e) {
    tile.nextError = e.message;
  }
  for (const p of series) {
    const cfg = pane[p.nextId] ?? {};
    if (cfg.pane) {
      p.overlay = cfg.pane === "price";
      if(!p.overlay || cfg.side && cfg.side!==tile.series?.options?.().priceScaleId)p.volumeOverlay=false;
    }
    p.nextPane = cfg.pane ?? p.nextId ?? p.layer;
    p.nextSettings = cfg;
    p.nextMaximize = cell.nextMaxPane === p.nextPane;
  }
  tile.filteredLayers=new Set();
  if (cell.nextMaxPane && series.some((p) => !p.overlay && p.nextMaximize)) {
    for (let i = series.length - 1; i >= 0; i--)
      if (!series[i].overlay && !series[i].nextMaximize) {
        tile.filteredLayers.add(series[i].layer);
        series.splice(i,1);
      }
  }
  tile.nextSeries = series.map((p) => ({
    id: p.nextId,
    ...(p.unit ? {unit:p.unit} : {}),
    plotId:p.plotId??p.name,
    name: p.name,
    ...(p.plotOffset&&{offsetLabel:(p.plotOffset>0?"+":"")+p.plotOffset+" bars",readOriginal:p.readOriginal}),
    read: cursorSeries(p.points),
    format: studyFormatter(p.nextSettings?.digits),
    pane: p.overlay ? "price" : p.nextPane,
  }));
  // Keep decorative bars behind the lines and out of readouts and alert sources.
  const histograms=[];
  for(const plot of series)if(!plot.overlay&&plot.woodies?.role==="slow"&&plot.woodies.histogram){
    histograms.push({...plot,woodies:undefined,decoration:true,style:"histogram",base:0,hideName:true,
      points:woodiesHistogram(plot.points,plot.woodies,Number(cell.interval)*60)});
  }
  if(histograms.length)series.unshift(...histograms);
  for(const plot of series)if(plot.annotations){
    if(plot.overlay||signedBooker(plot.nativeKind)||plot.nativeKind==="Rob Booker ADX Breakout")
      tile.studyDrawings.push(...plot.annotations);
    if(plot.overlay&&plot.annotationOnly){
      if(signedBooker(plot.nativeKind)&&cell.nextStudies?.find(s=>s.id===plot.layer)?.booker?.marks===false)
        tile.nextError="Enable price markers or place the signal in a separate pane";
      // Keep the readout and source history. Signed values must never rescale the price pane.
      plot.points=plot.points.map(({time})=>({time}));
      plot.hideName=true;
    }
  }
  return series;
}
export function mount(ctx) {
  for(const event of ["xa-theme","xa-language"])window.addEventListener(event,()=>{
    for(const t of ctx.tiles())if(t.alive&&t.series&&t.volume)ctx.applyAppearance(t,ctx.cell(t.i));
  });
  themePicker(document.getElementById("quickTheme"),store);
  restoreTheme();
  applyColors();
  window.addEventListener("storage",e=>{
    if(["xa.next.theme","xa.next.width"].includes(e.key))restoreTheme();
    if(["xa.next.ticket","xa.next.accountName"].includes(e.key))for(const tile of ctx.tiles())tile.paper?.refresh();
    if(["xa.next.colors","xa.next.bands"].includes(e.key)){applyColors();window.dispatchEvent(new Event("xa-bands"))}
  });
  const { el, api, cell, selected, tiles } = ctx;
  const root = el("section");
  root.id = "nextDesk";
  root.hidden = true;
  const opener = document.getElementById("nextOpen");
  const tabs = el("div", "", "nxTabs"),
    message = el("div", "", "nxMessage"),
    area = el("div", "", "nxBody"),
    grip = el("div", "", "nxResize");
  tabs.setAttribute("role", "tablist");
  area.setAttribute("role", "tabpanel");
  message.setAttribute("role", "status");
  const panelBar = el("div", "", "nxPanelBar");
  panelBar.append(tabs);
  root.append(grip, panelBar, message, area);
  document.querySelector("main").after(root);
  const title = el("span", "", "nxTitle");
  tabs.append(title);
  const clean = [],
    buttons = new Map(),
    state = {};
  let version = 0,
    active = read("view", "Chart"),
    identity = "",
    owner;
  const fmt = (n, d = 6) =>
    n == null || !Number.isFinite(+n)
      ? "—"
      : Number(n).toLocaleString("en-US", { maximumFractionDigits: d });
  const date = (time) => new Date(time).toLocaleString();
  const notice = (e) => {
    message.textContent = e?.message ?? String(e ?? "");
  };
  const safe = (fn) => async (e) => {
    try {
      await fn(e);
    } catch (err) {
      notice(err);
    }
  };
  const btn = (label, fn, primary = false) => {
    const b = el("button", label, primary ? "nxAction" : "");
    b.type = "button";
    b.onclick = safe(async (e) => {
      b.disabled = true;
      try {
        await fn(e);
      } finally {
        b.disabled = false;
      }
    });
    return b;
  };
  const input = (value = "", type = "text") => {
    const field = el("input");
    field.type = type;
    if (type === "checkbox") field.checked = !!value;
    else field.value = value;
    if (type === "number") field.step = "any";
    return field;
  };
  const select = (items, value) => {
    const s = el("select");
    for (const item of items) {
      const [v, k] = Array.isArray(item) ? item : [item, item];
      s.add(new Option(k, v));
    }
    if (value != null && [...s.options].some((o) => o.value === String(value)))
      s.value = value;
    return s;
  };
  const field = (label, node) => {
    const wrap = el("label", label);
    node.setAttribute("aria-label", label);
    wrap.append(node);
    return wrap;
  };
  const bar = (...nodes) => {
    const b = el("div", "", "nxBar");
    b.append(...nodes);
    return b;
  };
  const cards = (values) => {
    const b = el("div", "", "nxCards");
    for (const [k, v] of Object.entries(values)) {
      const s = el("span", k);
      s.append(el("b", String(v)));
      b.append(s);
    }
    return b;
  };
  const table = (columns, rows) => {
    const box = el("table"),
      head = box.createTHead().insertRow(),
      body = box.createTBody();
    columns.forEach((v) => {
      const th = el("th");
      th.append(v);
      head.append(th);
    });
    for (const row of rows) {
      const tr = body.insertRow();
      for (const item of row) {
        const td = tr.insertCell();
        if (Array.isArray(item)) td.append(...item);
        else td.append(item ?? "—");
      }
    }
    return box;
  };
  const download = (name, value) => {
    const a = el("a");
    a.download = name;
    a.href = URL.createObjectURL(
      typeof value==="string" && /\.(txt|csv|json)$/i.test(name) ? new Blob([value],{type:name.endsWith(".csv")?"text/csv":"text/plain"}) : new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const post = (path, data, method = "POST") =>
    api(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  const current = () => tiles()[selected()];
  const key = () => {
    const c = cell(selected());
    return [selected(), c.venue, c.pair, c.interval].join("/");
  };
  function reset() {
    version++;
    while (clean.length) clean.pop()();
    area.replaceChildren();
    message.textContent = "";
  }
  const close = () => {
    reset();
    root.hidden = true;
    opener.setAttribute("aria-expanded", "false");
    opener.title = "Expand tools panel";
    opener.querySelector("path").setAttribute("d","M3 10.5 8 5.5 13 10.5");
    store("open", false);
  };
  const panel = { ...chartViews, ...research, ...trading };
  const knownShortcut = name => Object.hasOwn(panel,name) || Object.hasOwn(chartShortcuts,name);
  const shortcuts = read("shortcuts", null);
  if (
    shortcuts &&
    Object.values(shortcuts).some((name) => !knownShortcut(name))
  ) {
    store(
      "shortcuts",
      Object.fromEntries(
        Object.entries(shortcuts).filter(([, name]) =>
          knownShortcut(name),
        ),
      ),
    );
  }
  async function show(name = active) {
    if (!knownShortcut(name)) name = "Chart";
    const tile = current();
    if (!tile) return;
    reset();
    active = name;
    identity = key();
    owner = tile;
    root.hidden = false;
    opener.setAttribute("aria-expanded", "true");
    opener.title = "Collapse tools panel";
    opener.querySelector("path").setAttribute("d","M3 5.5 8 10.5 13 5.5");
    store("view", name);
    store("open", true);
    const c = cell(tile.i),
      market = c.venue + "/" + c.pair;
    title.textContent = c.venue + " · " + c.pair;
    for (const [label, b] of buttons)
      b.setAttribute("aria-selected", String(name === label));
    const v = version,
      scope = el("div");
    area.append(scope);
    const live = () => version === v && identity === key() && tile.alive;
    function dispose(fn) {
      if (!live()) fn();
      else clean.push(fn);
    }
    function every(ms, fn) {
      let busy = false;
      const timer = setInterval(async () => {
        if (document.hidden || !live() || busy) return;
        busy = true;
        try {
          await fn();
        } catch (e) {
          if (live()) notice(e);
        } finally {
          busy = false;
        }
      }, ms);
      dispose(() => clearInterval(timer));
    }
    try {
      await panel[name]({
        ...ctx,
        root,
        box: scope,
        show,
        close,
        c,
        market,
        t: tile,
        live,
        dispose,
        every,
        state,
        fmt,
        date,
        notice,
        safe,
        btn,
        input,
        select,
        field,
        bar,
        cards,
        table,
        download,
        post,
        read,
        store,
        panelNames: Object.keys(panel),
      });
    } catch (e) {
      if (live()) notice(e);
    }
  }
  for (const name of Object.keys(panel)) {
    const b = btn(name, () => show(name));
    buttons.set(name, b);
    b.setAttribute("role", "tab");
    tabs.append(b);
  }
  languagePicker(ctx.fitToolbar);
  const grow = btn("↕", () =>
    size(
      root.offsetHeight > innerHeight * 0.56
        ? innerHeight * 0.35
        : innerHeight * 0.72,
    ),
  );
  grow.classList.add("nxEnd");
  grow.title = "Expand or restore";
  const dismiss = btn("×", close);
  dismiss.setAttribute("aria-label", "Close tools panel");
  dismiss.title = "Close tools panel";
  panelBar.append(grow, dismiss);
  registerWindows(ctx);
  const size=dockSizes(ctx,document.querySelector("main > aside"),root,grip);
  connectPreferences(ctx,()=>{restoreTheme();window.dispatchEvent(new Event("xa-layout-size"))});
  opener.onclick = () => (root.hidden ? show() : close());
  opener.disabled = false;
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
    e.stopPropagation();
  });
  setInterval(() => {
    if (
      !root.hidden &&
      current() &&
      (identity !== key() || owner !== current())
    )
      show();
  }, 300);
  window.addEventListener("keydown",e=>runShortcut(e,ctx,read,buttons,show),true);
  installContext(ctx,show,btn);
  addEventListener("xa-charts-swapped",()=>{if(!root.hidden)show(active);});
  addEventListener("xa-next", (e) => {
    Object.assign(state, e.detail);
    show(e.detail.view);
  });
  // Undo and redo replace the arrays captured by an open Studies editor.
  addEventListener("xa-chart-history",()=>{
    if(!root.hidden&&active==="Studies")show(active);
  });
  if (read("open", false)) show();
}

// Validate Next-only layout fields before the existing source importer writes files.
export function importedChart(c, scripts) {
  const out = {},
    ids = new Set(scripts);
  const invalid = () => {
    throw Error("Invalid indicator, source or pane settings");
  };
  for (const key of [
    "rememberRange",
    "nextCollapsed",
    "autoHistory",
    "nextShare",
    "hideProfile",
  ]) {
    if (key in c) {
      if (typeof c[key] !== "boolean") invalid();
      out[key] = c[key];
    }
  }
  if(c.drawingScopes)out.drawingScopes=validScopes(c.drawingScopes);
  if(c.nextLegendState){
    const pairs=Object.entries(c.nextLegendState);
    if(pairs.length>128||pairs.some(([key,v])=>typeof v!=="boolean"||!key||key.length>512||["__proto__","prototype","constructor"].includes(key)))invalid();
    out.nextLegendState=Object.fromEntries(pairs);
  }
  if(c.releaseMarkers){
    const {source,region,impact}=c.releaseMarkers;
    if(typeof source!=="string"||source.length>180||typeof region!=="string"||region.length>180||!["All","Low","Medium","High"].includes(impact))invalid();
    out.releaseMarkers={source,region,impact};
  }
  if(c.sessionPolicy){
    const {source,market,mode,extended}=c.sessionPolicy;
    if(typeof source!=="string" || source.length>180 || typeof market!=="string" || market.length>260 ||
       !["raw","split","total"].includes(mode) || typeof extended!=="boolean")invalid();
    out.sessionPolicy={source,market,mode,extended};
  }
  if (c.nextGroups) {
    out.nextGroups = {};
    for (const key of ["Symbol", "Interval", "Crosshair", "Range", "Settings"]) {
      const id = c.nextGroups[key] ?? "";
      if (typeof id !== "string" || !/^([A-F])?$/.test(id)) invalid();
      out.nextGroups[key] = id;
    }
  }
  const validView=v=>v && typeof v.key==="string" && v.key.length<=300 &&
    [v.from,v.to,v.span,v.margin].every(Number.isFinite) && v.from>0 && v.to>=v.from &&
    v.margin>=0 && v.margin<=100000 && Math.abs(v.span)<=1000000 &&
    (v.live==null || typeof v.live==="boolean") &&
    (v.layout==null || typeof v.layout==="string" && v.layout.length<=100) &&
    (v.width==null || Number.isFinite(v.width) && v.width>0 && v.width<=1000000 &&
      Number.isFinite(v.offset) && Math.abs(v.offset)<=1000000);
  if(validView(c.view))out.view=c.view;
  if(c.views){
    if(!Array.isArray(c.views)||c.views.length>32||!c.views.every(validView))invalid();
    out.views=c.views;
  }
  if (c.nextStudies) {
    if (!Array.isArray(c.nextStudies) || c.nextStudies.length > 32) invalid();
    const external = {};
    out.nextStudies = c.nextStudies.map((s) => {
      if (
        !s ||
        typeof s.source !== "string" ||
        typeof s.id !== "string" ||
        !/^[0-9a-f-]{36}$/.test(s.id) ||
        ids.has(s.id) ||
        !/^#[A-Fa-f0-9]{6}$/.test(s.color)
      )
        invalid();
      if (
        s.intervals &&
        (!Array.isArray(s.intervals) || !s.intervals.every(Number.isFinite))
      )
        invalid();
      const binding=sourceBinding(s.source);
      if(binding.kind==="pine" && scripts.includes(binding.id)) external[s.source]=[];
      ids.add(s.id);
      return {
        id: s.id,
        n: s.n,
        kind: s.kind,
        ...(s.params!==undefined?{params:parameters(s.kind,s.n,s.params)}:{}),
        ...(isNetwork(s.kind)?{network:networkOptions(s)}:{}),
        ...(s.fund!==undefined?{fund:fundOption(s)}:{}),
        ...(isDelta(s.kind)?{delta:deltaOptions(s)}:{}),
        ...(isContract(s.kind)?{contract:contractOptions(s)}:{}),
        ...(isBooker(s.kind)?{booker:bookerOptions(s.kind,s.n,s.booker)}:{}),
        ...(s.woodies!==undefined?{woodies:woodiesOptions(s)}:{}),
        ...importedStudyStyle(s),
        ...(s.shiftStyle!==undefined?{shiftStyle:spanDisplay(s)}:{}),
        source: s.source,
        color: s.color,
        intervals: s.intervals,
        overlay: !!s.overlay,
        hidden: !!s.hidden,
        hideStatus: !!s.hideStatus,
        showName: s.showName !== false,
      };
    });
    layers(out.nextStudies, [], external,()=>[],{delta:()=>[],contract:()=>[]});
  }
  if (c.nextPanes) {
    out.nextPanes = {};
    for (const [id, p] of Object.entries(c.nextPanes)) {
      if (!ids.has(id) || Object.hasOwn(Object.prototype, id)) continue;
      if (
        !p ||
        (p.pane && !/^(price|p[0-9]|p1[01])$/.test(p.pane)) ||
        (p.mode && !["linear", "log", "percent", "indexed"].includes(p.mode)) ||
        (p.side && !["left", "right"].includes(p.side))
      )
        invalid();
      if (
        (p.digits != null &&
          (!Number.isInteger(p.digits) || p.digits < 0 || p.digits > 12)) ||
        (p.weight != null &&
          !(Number.isFinite(p.weight) && p.weight > 0 && p.weight <= 20)) ||
        (p.rank != null && !(Number.isFinite(p.rank) && p.rank >= 0))
      )
        invalid();
      out.nextPanes[id] = {
        pane: p.pane,
        mode: p.mode,
        side: p.side,
        weight: p.weight,
        rank: p.rank,
        digits: p.digits,
        inverted: !!p.inverted,
        hideAxis: !!p.hideAxis,
      };
    }
  }
  if (
    typeof c.nextMaxPane === "string" &&
    (ids.has(c.nextMaxPane) || /^p\d{1,2}$/.test(c.nextMaxPane))
  )
    out.nextMaxPane = c.nextMaxPane;
  if (c.nextPlotStyles)
    out.nextPlotStyles = Object.fromEntries(
      Object.entries(c.nextPlotStyles).filter(
        ([k, v]) =>
          scripts.includes(k) &&
          v &&
          typeof v === "object" &&
          !Array.isArray(v),
      ),
    );
  return Object.assign(out,readGroupSettings(c),portableComparisons(c));
}
export function remapChart(c, mapping) {
  if(c.treeMeta)c.treeMeta=Object.fromEntries(Object.entries(c.treeMeta).map(([key,v])=>[key.startsWith("i/")&&mapping[key.slice(2)]?"i/"+mapping[key.slice(2)]:key,v]));
  for (const key of ["nextPlotStyles", "nextPanes", "nextLegendState"])
    if (c[key])
      c[key] = Object.fromEntries(
        Object.entries(c[key]).map(([k, v]) => [mapping[k] ?? k, v]),
      );
  if (c.nextMaxPane) c.nextMaxPane = mapping[c.nextMaxPane] ?? c.nextMaxPane;
  for (const s of c.nextStudies ?? []) {
    const ref=sourceBinding(s.source);
    if(ref.kind==="pine"&&Object.hasOwn(mapping,ref.id)){
      s.source=s.source.startsWith("plot:")?plotSource(mapping[ref.id],{plotId:ref.plot,name:ref.title}):
        mapping[ref.id]+s.source.slice(ref.id.length);
    }
    s.binding=sourceBinding(s.source);
  }
}
