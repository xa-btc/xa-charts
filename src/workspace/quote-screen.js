import { calendarWindow, returnCalendar } from "./data-window.mjs";
import {exportPalette,uiText} from "./workspace-controls.js";
import { columns, metrics, byValue, treemap, heatViews as views, heatSides, heatPeriods, heatHistory, heatLimits as limits, heatLayouts as layouts, initialMaps, validMaps, rankMap } from "./columns.mjs";
import { breadth, evaluate } from "./screens.mjs";
import { ppt } from "./xa.mjs";

export function stats(x, venue, pair, info, day) {
  const last = day?.last,
    open = day?.open;
  const amount = Number.isFinite(last) && open > 0 ? last - open : null;
  return {
    key: venue + "/" + pair,
    venue,
    pair,
    last,
    amount,
    change: amount === null ? null : (100 * amount) / open,
    volume: day?.volume,
    ppt: ppt(last, info?.tiers ?? [{ from: 0, tick: day?.tick ?? info?.tick }]),
    tick: day?.tick ?? info?.tick,
    time: day?.time,
  };
}
const operators = [">=", "<=", ">", "<", "="];
const defaults = {
  a: "change",
  aa: ">=",
  av: "0",
  join: "none",
  b: "volume",
  bb: ">=",
  bv: "0",
  sort: "volume",
  quote: "USD",
  size: "volume",
  color: "change",
  map: true,
  refresh: "Manual",
  formulas: "",
  direction: "Descending",
};
const assert = (condition, msg) => {
  if (!condition) throw Error(msg);
};
export function validateScreen(spec) {
  assert(
    spec?.version === 1 &&
      typeof spec.venue === "string" &&
      spec.venue.length > 0,
    "Choose a supported universe",
  );
  for (const k of Object.keys(spec))
    assert(
      ["version", "venue", "revision", "maps", ...Object.keys(defaults)].includes(k),
      "Unsupported preset field " + k,
    );
  assert(spec.maps === undefined || validMaps(spec.maps), "Invalid heatmap options");
  const lib = columns(spec.formulas),
    fields = metrics.concat(lib.names);
  for (const k of ["a", "b", "sort", "color"])
    assert(fields.includes(spec[k]), "Unavailable field " + spec[k]);
  assert(
    ["volume", "equal", ...fields].includes(spec.size),
    "Unsupported size metric",
  );
  for (const k of ["aa", "bb"])
    assert(operators.includes(spec[k]), "Unsupported condition");
  for (const k of ["av", "bv"])
    assert(
      ["number", "string"].includes(typeof spec[k]) &&
        String(spec[k]).trim() &&
        Number.isFinite(+spec[k]),
      "Use a numeric threshold",
    );
  assert(
    ["and", "or", "none"].includes(spec.join) &&
      ["Manual", "60 seconds", "5 minutes"].includes(spec.refresh) &&
      ["Ascending", "Descending"].includes(spec.direction) &&
      typeof spec.map === "boolean" &&
      typeof spec.quote === "string" &&
      /^[\w.]{0,20}$/.test(spec.quote),
    "Invalid screen options",
  );
  return lib;
}
const heatIcons = {
  BTC:["#f7931a","₿"], ETH:["#627eea","♦"], XRP:["#202733","X"],
  ZEC:["#f4b728","Z"], SOL:["#171524","≡"], ADA:["#1951d2","A"],
  USDT:["#229c7e","T"], USDC:["#2775ca","$"], DOGE:["#b59942","Ð"],
  LTC:["#345d9d","Ł"], BNB:["#dfa300","◆"],
};
const heatColors=["#b62337","#942535","#712634","#48282f","#303236","#19372c","#0a5236","#046e43","#008e54"];
function heatColor(value,limit){
  if(!Number.isFinite(value)||!value)return heatColors[4];
  const band=Math.min(4,Math.ceil(Math.abs(value)/limit*4));
  return heatColors[4+Math.sign(value)*band];
}
// Render the frozen screen directly, independent of panel height, scroll and hover.
function heatPng(panels, layout) {
  const canvas=document.createElement("canvas");
  const cols=layout==="Stacked" || panels.length===1 ? 1 : 2;
  canvas.width=1800*cols;
  canvas.height=1200*Math.ceil(panels.length/cols);
  const c=canvas.getContext("2d");
  c.fillStyle=exportPalette().bg;
  c.fillRect(0,0,canvas.width,canvas.height);
  panels.forEach((panel,i)=>{
    const centered=cols===2 && panels.length%2 && i===panels.length-1;
    c.save();
    c.translate(centered?900:(i%cols)*1800,Math.floor(i/cols)*1200);
    drawHeat(c,panel);
    c.restore();
  });
  return encodePng(canvas);
}

function encodePng(canvas) {
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("Could not encode heatmap PNG")),"image/png"));
}

function copyButton(x, panels, layout, caption) {
  return imageButton(x,()=>heatPng(panels,layout),caption,"XA-Charts-Heatmap.png");
}

function imageButton(x,render,caption,filename) {
  const feedback=x.el("span");
  feedback.setAttribute("role","status");
  const copy=x.btn(caption,async()=>{
    const png=render();
    try {
      await navigator.clipboard.write([new ClipboardItem({"image/png":png})]);
      feedback.textContent="Copied";
    } catch {
      const a=document.createElement("a");
      a.href=URL.createObjectURL(await png);
      a.download=filename;
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      feedback.textContent="Clipboard unavailable. PNG download started.";
    }
    setTimeout(()=>{feedback.textContent="";},3500);
  },true);
  return [feedback,copy];
}

function drawHeat(c,{grid,market,spec,cutoff,limitLabel,omitted}) {
  const palette=exportPalette();
  c.fillStyle=palette.strip;
  c.fillRect(0,0,1800,1200);
  c.textBaseline="middle";
  function draw(text,x,y,size,maxWidth,color="#fff",weight=600){
    c.font=weight+" "+size+"px Segoe UI, sans-serif";
    c.fillStyle=color;
    c.fillText(text,x,y,maxWidth);
  }
  draw(market.replace(/^Markets\b/,uiText("Markets"))+"  /  "+uiText(spec.title)+" · "+spec.period,24,37,32,690,palette.ink);
  const area = spec.title===views.cap && spec.rows.some(r=>r.source==="CoinPaprika")
    ? "USD cap · CoinPaprika" : spec.title===views.volume && spec.rows.some(r=>r.estimated)
      ? "Volume (est.)" : spec.area ?? spec.size;
  draw(uiText("Area")+": "+uiText(area)+"    "+uiText("Color")+": "+uiText(spec.color),746,37,22,590,palette.muted);
  c.textAlign="right";
  draw("XA Charts",1776,37,30,380,palette.accent);
  c.textAlign="center";
  for(const node of grid.children){
    const [icon,symbol,value,change]=node.children;
    const edge=(start,length,total)=>Math.round((parseFloat(start)+parseFloat(length))*total/100);
    const x=edge(node.style.left,"0",1800), y=edge(node.style.top,"0",1060)+74;
    const w=edge(node.style.left,node.style.width,1800)-x;
    const h=edge(node.style.top,node.style.height,1060)+74-y;
    if(w<1||h<1)continue;
    c.fillStyle=node.style.backgroundColor;
    c.fillRect(x,y,Math.max(1,w-2),Math.max(1,h-2));
    const d=Math.min(w,h);
    if(d<20)continue;
    const cx=x+w/2-1,cy=y+h/2-1;
    const showTicker=w>=48&&h>=50,showValue=w>=70&&h>=76;
    const showChange=change && w>=86 && h>=102;
    const radius=Math.min(37,d*(showChange ? .13 : showTicker ? .17 : .32));
    const font=Math.min(38,Math.floor(d*(showChange ? .15 : .19)));
    const iconY=cy-(showChange ? font*1.92 : showValue ? font*1.24 : showTicker ? font*.7 : 0);
    c.fillStyle=icon.style.backgroundColor;
    c.beginPath();
    c.arc(cx,iconY,radius,0,2*Math.PI);
    c.fill();
    draw(icon.textContent,cx,iconY,radius*1.25,radius*1.6);
    const baseline=iconY+radius+font*.8;
    if(showTicker)draw(symbol.textContent,cx,baseline,font,w-10);
    if(showValue)draw(value.textContent,cx,baseline+font*1.2,font*.89,w-10,"#fff",500);
    if(showChange)draw(change.textContent,cx,baseline+font*2.22,font*.75,w-10,"#fff",500);
  }
  c.textAlign="left";
  const stamp=spec.range ?? new Date(cutoff).toISOString().slice(0,19).replace("T"," ")+" UTC";
  draw(stamp+"    /    "+grid.childElementCount+" "+uiText("markets")+(omitted?"    /    "+omitted+" "+uiText("unweighted omitted"):""),24,1167,20,760,palette.muted);
  draw(uiText("Gray: zero or missing"),814,1167,19,275,palette.muted);
  c.textAlign="right";
  draw(limitLabel[0],1260,1167,20,150,palette.ink);
  heatColors.forEach((color,i)=>{c.fillStyle=color;c.fillRect(1275+i*41,1159,39,16);});
  c.textAlign="left";
  draw(limitLabel[1],1658,1167,20,125,palette.ink);

}
const compactValue = new Intl.NumberFormat("en-US", {notation:"compact", maximumSignificantDigits:3});
function tileMap(x, rows, spec, jump, cutoff) {
  const { el, btn, fmt } = x,
    box = el("div"),
    grid = el("div", "", "nxTreemap");
  const { cells, missing } = treemap(rows, spec.size);
  if (spec.excluded) missing.push(...spec.excluded);
  const financial = spec.title === views.volume || spec.title === views.cap;
  const percent=["change","ppt"].includes(spec.color);
  const magnitudes=cells.map(c=>Math.abs(c.row[spec.color])).filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
  const limit=magnitudes[Math.floor(magnitudes.length*.9)]||1;
  const unit=percent?"%":"";
  const label=value=>{
    if(!Number.isFinite(value))return "—";
    const magnitude=Math.abs(value);
    const sign=value>0?"+":value<0?"−":"";
    if(percent && magnitude>0 && magnitude<.01)return sign+"<0.01%";
    return sign+(percent?magnitude.toFixed(2):fmt(magnitude,3))+unit;
  };
  const head=el("div","","nxHeatHead");
  const venues=new Set(rows.map(r=>r.venue));
  const quotes=new Set(rows.map(r=>r.pair.split("-").at(-1)));
  const market=(venues.size===1?rows[0].venue:"Markets")+(quotes.size===1?" / "+[...quotes][0]:"");
  head.append(el("strong",spec.title+" · "+market+" · "+spec.period),el("span","Area · "+(spec.area ?? spec.size)+"    /    Color · "+spec.color));
  const scale=el("div","","nxHeatScale");
  scale.append(el("span",label(-limit)));
  for(const color of heatColors){
    const swatch=el("i");
    swatch.style.background=color;
    scale.append(swatch);
  }
  scale.append(el("span",label(limit)));
  scale.title="Gray: zero or missing. Color saturates at the 90th percentile of absolute values.";
  head.append(scale);
  const panel={grid,market,spec,cutoff,limitLabel:[label(-limit),label(limit)],omitted:missing.length};
  if(cells.length) head.append(...copyButton(x,[panel],"Automatic","Copy PNG"));
  const detail=el("div","","nxHeatDetail");
  const hint="Select a market to open its chart · Gray indicates zero or missing data"+
    (spec.title===views.volume && rows.some(r=>r.estimated) ? " · Includes estimated turnover" : "");
  detail.textContent=hint;
  box.className="nxHeatMap";
  box.append(head);
  if(spec.coverage) box.append(el("small",spec.coverage,"nxHeatDetail"));
  if(!cells.length) box.append(el("p","No eligible markets for this heatmap.","nxHeatDetail"));
  for (const { row: r, x: left, y, w, h } of cells) {
    const currency = spec.title === views.cap ? "USD" : r.pair.split("-").at(-1);
    const value = r[spec.color],
      text =
        r.key +
        " · " +
        spec.color +
        " " +
        fmt(value, 3) + (Number.isFinite(value)?unit:"") +
        " · " +
        (spec.area ?? spec.size) +
        " " +
        fmt(r[spec.size], 3) + (spec.title === views.volume ? " "+currency : "") +
        (r.source ? " · "+r.source : "") + (r.estimated && spec.title===views.volume ? " · Estimated volume" : "");
    const node = btn("", () => jump(r));
    const asset=r.pair.split("-")[0];
    const ticker=quotes.size===1?asset:r.pair;
    const [color,mark]=heatIcons[asset]??["hsl("+Array.from(asset).reduce((n,c)=>(n*31+c.charCodeAt(0))%360,0)+" 55% 40%)",asset.slice(0,1)];
    const icon=el("span",mark,"nxCoin");
    icon.style.background=color;
    icon.setAttribute("aria-hidden","true");
    const symbol=el("strong",ticker);
    const number = financial ? compactValue.format(r[spec.size]) : "";
    const amount=el("span",financial ? (currency==="USD" ? "$"+number : number+" "+currency) : label(value),"nxHeatValue");
    symbol.style.setProperty("--letters",Math.max(4,ticker.length));
    amount.style.setProperty("--letters",Math.max(6,amount.textContent.length));
    node.append(icon,symbol,amount);
    if (financial) {
      const change=el("span",label(value),"nxHeatChange");
      change.style.setProperty("--letters",Math.max(6,change.textContent.length));
      node.append(change);
    }
    const reveal=()=>{detail.textContent=text;};
    const clear=()=>{detail.textContent=grid.querySelector(":focus")?.title||hint;};
    node.onmouseenter=node.onfocus=reveal;
    node.onmouseleave=node.onblur=clear;
    node.title = text;
    node.setAttribute("aria-label", text);
    node.dataset.market = r.key;
    Object.assign(node.style, {
      left: left * 100 + "%",
      top: y * 100 + "%",
      width: w * 100 + "%",
      height: h * 100 + "%",
      background:heatColor(value,limit),
    });
    grid.append(node);
  }
  if (cells.length) box.append(grid,detail);
  if (missing.length) {
    const list = el("details");
    list.append(
      el(
        "summary",
        "Missing or zero " + (spec.area ?? spec.size) + " · " + missing.length,
      ),
    );
    for (const r of missing) list.append(btn(r.key, () => jump(r)));
    box.append(list);
  }
  return {box,panel:cells.length ? panel : null};
}

const isoDay = seconds => new Date(seconds*1000).toISOString().slice(0,10);

function calendarTable(x, result, title, range, summary) {
  const {el}=x;
  const table=el("table","","nxReturns");
  table.setAttribute("aria-label",title);
  const head=table.createTHead().insertRow();
  const body=table.createTBody();
  const labels=["UTC",...result.headings];
  for(const text of labels)head.append(el("th",text));
  const values=result.rows.flatMap(([,cells])=>cells.map(c=>Math.abs(c?.value))).filter(v=>v>0).sort((a,b)=>a-b);
  const limit=values[Math.floor(values.length*.9)] || 1;
  const weekly=labels.length===6;
  const cells=result.rows.flatMap(([,row])=>row).filter(Boolean);
  const legend=["Close to close",cells.some(c=>c.mtd && c.value!=null)?"* Month to date (UTC)":"Completed UTC periods"];
  if(cells.some(c=>c.value==null))legend.push("— Missing history");
  if(weekly)legend.push("Weeks run Monday to Sunday, labeled by start date");
  const footer=legend.join(" · ");
  for(const [label,cells] of result.rows){
    const tr=body.insertRow();
    tr.append(el("th",label));
    for(const cell of cells){
      const td=tr.insertCell();
      if(!cell)continue;
      const {start,end,value}=cell;
      const dates=isoDay(start)+(end-start>86400?" – "+isoDay(end-86400):"");
      const sign=value>0?"+":value<0?"−":"";
      const text=value==null?"—":sign+(value && Math.abs(value)<.01?"<0.01":Math.abs(value).toFixed(2))+"%";
      td.textContent=(weekly?isoDay(start).slice(5)+"  ":"")+text+(cell.mtd && value!=null?"*":"");
      td.title=dates+" UTC · "+(value==null?"Incomplete history":text+(cell.mtd?" month to date":""));
      td.setAttribute("aria-label",td.title);
      if(value!=null)td.style.backgroundColor=heatColor(value,limit);
    }
  }
  function png(){
    const palette=exportPalette(), canvas=el("canvas");
    const width=weekly?255:labels.length>20?112:140, left=156, height=42;
    canvas.width=left+width*(labels.length-1)+32;
    canvas.height=166+height*table.rows.length;
    const ctx=canvas.getContext("2d");
    ctx.fillStyle=palette.bg;
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.textBaseline="middle";
    ctx.font="bold 32px Segoe UI";
    ctx.fillStyle=palette.ink;
    ctx.fillText(title,20,35,canvas.width-250);
    ctx.fillStyle=palette.accent;
    ctx.fillText("XA Charts",canvas.width-180,35,160);
    ctx.font="21px Segoe UI";
    ctx.fillStyle=palette.muted;
    ctx.fillText(range+"   ·   "+summary,20,80,canvas.width-40);
    ctx.textAlign="center";
    for(const row of table.rows){
      const y=108+row.rowIndex*height;
      for(const cell of row.cells){
        const i=cell.cellIndex, x=16+(i?left+(i-1)*width:0), w=i?width:left;
        ctx.fillStyle=cell.style.backgroundColor || palette.strip;
        ctx.fillRect(x,y,w-2,height-2);
        ctx.fillStyle=cell.style.backgroundColor?"white":palette.ink;
        ctx.font=cell.tagName==="TH"?"bold 20px Segoe UI":"20px Segoe UI";
        ctx.fillText(cell.textContent,x+w/2,y+height/2,w-10);
      }
    }
    ctx.fillStyle=palette.muted;
    ctx.fillText(footer,canvas.width/2,canvas.height-28,canvas.width-40);
    return encodePng(canvas);
  }
  return {table,png,footer};
}

function pairCalendar(x) {
  const {app,c,el,field,input,select,btn,bar,read,store}=x;
  const panel=el("details","","nxSeasons nxPairCalendar");
  const venue=select(Object.keys(app().catalogs).sort(),c.venue);
  const pair=input(c.pair ?? ""), choices=el("datalist");
  choices.id="nxCalendarPairs";
  pair.setAttribute("list",choices.id);
  pair.autocomplete="off";
  const frequency=select(["Daily","Weekly","Monthly"],read("returnStep","Monthly"));
  const span=select([["12","12 months"],["24","2 years"],["36","3 years"],["60","5 years"],["120","10 years"]],read("returnSpan","12"));
  const status=el("small"), output=el("div"), actions=el("div","","nxHeatActions");
  status.setAttribute("role","status");
  const products=()=>app().catalogs[venue.value] ?? [];
  function fill(){
    const symbols=products().map(m=>m.pair).sort();
    choices.replaceChildren(...symbols.map(symbol=>new Option(symbol,symbol)));
    if(!symbols.includes(pair.value))pair.value=symbols.includes("BTC-USD")?"BTC-USD":symbols[0] ?? "";
  }
  let request,cache;
  function cancel(){
    request?.abort();
    request=null;
    output.replaceChildren();
    actions.replaceChildren();
    status.textContent="";
  }
  x.dispose(cancel);
  async function load(refresh=false){
    cancel();
    if(!panel.open)return;
    const symbol=pair.value.trim().toUpperCase(), exchange=venue.value;
    if(!products().some(p=>p.pair===symbol)){
      status.textContent="Choose a listed pair for this exchange.";
      return;
    }
    if(app().disabledVenues?.includes(exchange)){
      status.textContent="Exchange disabled in Data.";
      return;
    }
    pair.value=symbol;
    const step=frequency.value, months=+span.value;
    store("returnStep",step);
    store("returnSpan",span.value);
    const now=Math.floor(Date.now()/1000), day=86400;
    const key=exchange+"/"+symbol+"/"+Math.floor(now/day);
    const target=calendarWindow(now,step,months).start-day;
    if(refresh || cache?.key!==key)cache={key,bars:new Map(),before:0};
    const data=cache, owner=request=new AbortController();
    const active=()=>request===owner && x.live() && panel.open;
    let warning="";
    try{
      for(let page=0;page<48 && (!data.before || data.before>target);page++){
        status.textContent="Loading "+symbol+" · "+data.bars.size+" daily candles";
        const q=new URLSearchParams({venue:exchange,pair:symbol,interval:1440});
        if(data.before){q.set("earlier","1");q.set("before",data.before);}
        const response=await x.api("/api/candles?"+q,{signal:AbortSignal.any([owner.signal,AbortSignal.timeout(15000)])});
        if(!active())return;
        const bars=response.bars ?? response;
        if(!Array.isArray(bars))throw Error("Unexpected daily history response.");
        const next=bars.length?bars[0].time:response.nextBefore;
        if(!next || (data.before && next>=data.before))break;
        for(const b of bars)data.bars.set(b.time,b);
        data.before=next;
      }
    }catch(e){
      if(!active())return;
      warning=" · History request failed. Refresh to retry.";
    }
    if(!active())return;
    const result=returnCalendar([...data.bars.values()].sort((a,b)=>a.time-b.time),now,step,months);
    const range=isoDay(result.start)+" – "+isoDay(result.end-day)+" UTC";
    const summary=result.count+" returns · "+result.positive+" up · "+result.negative+" down · "+(result.count-result.positive-result.negative)+" flat";
    status.textContent=range+" · "+summary+warning;
    if(!result.count){
      output.append(el("p","No complete periods with a previous close for this range."));
      return;
    }
    const title=exchange+" · "+symbol+" · "+step+" returns";
    const {table,png,footer}=calendarTable(x,result,title,range,summary);
    const grid=el("div","","nxReturnGrid");
    grid.append(table);
    output.append(el("strong",title),grid,el("small",footer));
    actions.append(...imageButton(x,png,"Copy Calendar PNG","XA-Charts-"+symbol+"-"+step+".png"));
  }
  const update=x.safe(()=>load());
  panel.append(el("summary","Pair returns calendar · Daily, weekly, monthly"),
    bar(field("Calendar exchange",venue),field("Pair",pair),choices,field("Returns",frequency),
      field("History",span),btn("Refresh calendar",()=>load(true)),actions),status,output);
  panel.ontoggle=x.safe(()=>{
    if(!panel.open)return cancel();
    fill();
    return load();
  });
  venue.onchange=x.safe(()=>{fill();return load();});
  pair.oninput=cancel;
  pair.onchange=frequency.onchange=span.onchange=update;
  return panel;
}

export async function screen(x) {
  const {
    app,
    box,
    c,
    t,
    bar,
    btn,
    input,
    select,
    field,
    el,
    table,
    fmt,
    read,
    store,
  } = x;
  const universe = () => [
    ...Object.keys(app().catalogs)
      .sort()
      .map((v) => [v, v]),
    ...(app().watchlists ?? []).map((l) => [
      "list/" + l.id,
      "List · " + l.name,
    ]),
  ];
  const presets = read("screens", {}),
    name = input("Momentum"),
    list = select(Object.keys(presets)),
    body = el("div"),
    summary = el("small");
  const controls = {
    venue: select(universe(), x.state.scanVenue ?? c.venue),
    quote: input("USD"),
    a: select(metrics, "change"),
    aa: select(operators),
    av: input(0, "number"),
    join: select(["and", "or", "none"], "none"),
    b: select(metrics, "volume"),
    bb: select(operators),
    bv: input(0, "number"),
    sort: select(metrics, "volume"),
    direction: select(["Descending", "Ascending"]),
    size: select(["equal", ...metrics], "volume"),
    color: select(metrics, "change"),

    refresh: select(["Manual", "60 seconds", "5 minutes"]),
    formulas: el("textarea"),
  };
  const {
    venue,
    quote,
    a,
    aa,
    av,
    join,
    b,
    bb,
    bv,
    sort,
    direction,
    size,
    color,

    refresh,
    formulas,
  } = controls;
  formulas.rows = 2;
  formulas.cols = 44;
  formulas.placeholder = "edge = tick / last * 100";
  const checks = Object.fromEntries(Object.keys(views).map(k => [k,input(false,"checkbox")]));
  const limit = select(limits.map(k => [k,k === "All" ? k : "Top " + k]));
  const layout = select(layouts);
  const filtered = input(false,"checkbox");
  const side = select(heatSides);
  const period = select(heatPeriods);
  const custom = bar(field("Area",size),field("Color by",color),field("Movers",side),
    el("small","Area uses absolute values. Color keeps the sign. Table filters apply only when checked."));
  const actions = el("div","","nxHeatActions");
  const toolbar = el("section","","nxHeatTools");
  let redraw = () => {};
  function options() {
    return {selected:Object.keys(checks).filter(k => checks[k].checked),
      period:period.value, limit:limit.value, side:side.value, layout:layout.value, filtered:filtered.checked};
  }
  function applyOptions(value) {
    for (const [k,node] of Object.entries(checks)) node.checked = value.selected.includes(k);
    limit.value = value.limit;
    layout.value = value.layout;
    filtered.checked = value.filtered;
    period.value = value.period ?? "1 day";
    side.value = value.side ?? "Both";
    custom.hidden = !checks.custom.checked;
  }
  const savedMaps = read("heatmaps",null);
  applyOptions(validMaps(savedMaps) ? savedMaps : initialMaps);
  const savedFields = read("heatmapFields",null);
  if (["equal",...metrics].includes(savedFields?.size)) size.value = savedFields.size;
  if (metrics.includes(savedFields?.color)) color.value = savedFields.color;
  function rememberMaps() {
    store("heatmaps",options());
    store("heatmapFields",{size:size.value,color:color.value});
  }
  const changed = x.safe(() => {
    custom.hidden = !checks.custom.checked;
    rememberMaps();
    redraw();
  });
  function toggleAll(enabled) {
    for (const node of Object.values(checks)) node.checked = enabled;
    return changed();
  }
  toolbar.append(bar(el("strong","Heatmaps"),field("Period",period),
    ...Object.entries(checks).map(([k,node]) => field(views[k],node)),
    field("Show",limit),field("Layout",layout),field("Use table filters",filtered),
    btn("Select All",()=>toggleAll(true)),btn("Clear All",()=>toggleAll(false)),actions),custom);
  toolbar.addEventListener("change",changed);

  const settings = () => ({
    maps: options(),
    map: options().selected.length > 0,
    version: 1,
    ...Object.fromEntries(
      Object.entries(controls).map(([k, v]) => [
        k,
        v.type === "checkbox" ? v.checked : v.value,
      ]),
    ),
  });
  function fields(text, values) {
    const lib = columns(text);
    for (const k of ["a", "b", "sort", "color", "size"]) {
      const options = metrics.concat(lib.names);
      if (k === "size") options.unshift("equal");
      const v = controls[k];
      v.replaceChildren(...options.map((key) => new Option(key, key)));
      v.value = options.includes(values[k]) ? values[k] : defaults[k];
    }
    summary.textContent = lib.names
      .map((key) => key + " · " + lib.unit(key))
      .join(" / ");
  }
  function restore(spec) {
    const data =
      spec?.version == null ? { version: 1, ...defaults, ...spec } : spec;
    validateScreen(data);
    fields(data.formulas, data);
    applyOptions(data.maps ?? {...initialMaps, selected:data.map?["custom"]:[], filtered:true, limit:"All"});
    if (
      !universe().some(([id]) => id === data.venue) &&
      ![...venue.options].some((o) => o.value === data.venue)
    )
      venue.add(new Option("Unavailable · " + data.venue, data.venue));
    for (const [key, v] of Object.entries(controls)) {
      if (v.type === "checkbox") v.checked = data[key];
      else v.value = data[key];
    }
    rememberMaps();
  }
  function save(key, data) {
    key = key.trim();
    assert(
      key &&
        key.length <= 80 &&
        !["__proto__", "constructor", "prototype"].includes(key),
      "Choose a preset name",
    );
    validateScreen(data);
    const all = read("screens", {});
    if (
      Object.hasOwn(all, key) &&
      !confirm((document.documentElement.lang==="en"?"Replace saved screen ":uiText("Replace")+" · "+uiText("Screen")+" · ")+key+"?")
    )
      return;
    all[key] = data;
    store("screens", all);
    list.replaceChildren(...Object.keys(all).map((k) => new Option(k, k)));
    list.value = name.value = key;
    summary.textContent = "Saved " + key;
  }
  const history = new Map();
  let historyEnd;
  let current = 0,
    controller,
    timer;
  const cancel = () => {
    current++;
    controller?.abort();
    clearTimeout(timer);
  };
  x.dispose(cancel);
  async function run(frozen) {
    const spec = frozen ?? settings(),
      lib = validateScreen(spec);
    cancel();
    redraw = () => {};
    actions.replaceChildren();
    const n = current,
      signal = (controller = new AbortController()).signal;
    const catalogs = app().catalogs,
      v = spec.venue,
      source = app().watchlists?.find((l) => "list/" + l.id === v);
    if (!source && !Object.hasOwn(catalogs, v)) {
      body.replaceChildren(
        el("p", "Universe unavailable · " + v + " · saved settings retained"),
      );
      return;
    }
    x.state.scanVenue = v;
    const revision = source?.revision ?? app().catalogRevision ?? "local";
    const markets = (
      source?.markets ?? catalogs[v].map((m) => ({ venue: v, pair: m.pair }))
    ).filter(
      (m) => !spec.quote || m.pair.endsWith("-" + spec.quote.toUpperCase()),
    );
    const names = [...new Set(markets.map((m) => m.venue))],
      snapshots = new Map(),
      unavailable = new Set(),
      info = new Map();
    body.replaceChildren(el("p", "Loading " + markets.length + " markets…"));
    for (let i = 0; i < names.length && !signal.aborted; i += 3)
      await Promise.all(
        names.slice(i, i + 3).map(async (key) => {
          if (!catalogs[key] || app().disabledVenues?.includes(key)) {
            unavailable.add(key);
            return;
          }
          info.set(key, new Map(catalogs[key].map((m) => [m.pair, m])));
          try {
            snapshots.set(
              key,
              await x.api("/api/market-day?venue=" + encodeURIComponent(key), {
                signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
              }),
            );
          } catch {
            unavailable.add(key);
          }
        }),
      );
    if (!x.live() || n !== current) return;
    const cutoff = Date.now(),
      fields = metrics.concat(lib.names);
    const first = [spec.aa, spec.a, +spec.av],
      expr =
        spec.join === "none"
          ? first
          : [spec.join, first, [spec.bb, spec.b, +spec.bv]];
    const all = markets.map(({ venue, pair }) => {
      const d = snapshots.get(venue)?.[pair];
      const { row, reasons } = lib.run(
        stats(
          x,
          venue,
          pair,
          info.get(venue)?.get(pair),
          d?.time > cutoff || d?.time < cutoff - 60000 ? null : d,
        ),
      );
      const numeric = { ...row };
      for (const k of lib.names)
        if (typeof numeric[k] === "boolean") numeric[k] = +numeric[k];
      return {
        ...row,
        reasons,
        estimated: d?.estimated,
        accepted: evaluate(expr, numeric, fields, "boolean"),
      };
    });
    const rows = all
      .filter((r) => r.accepted === true)
      .sort(byValue(spec.sort, spec.direction === "Ascending" ? 1 : -1));
    const supplies = new Map(
      (read("events", null)?.supplies ?? [])
        .filter((r) => Number.isFinite(r.available) && r.available > 0 && r.available <= cutoff)
        .sort((a, b) => a.available - b.available)
        .map((r) => [r.asset, r]),
    );
    const assets = new Map();
    const priority = (r) =>
      (r.change != null ? 2 : 0) + (r.pair.endsWith("-USD") ? 1 : 0);
    for (const r of [...all].sort((a, b) => a.key.localeCompare(b.key, "en"))) {
      const asset = r.pair.split("-")[0],
        prev = assets.get(asset);
      if (!prev || priority(r) > priority(prev)) assets.set(asset, r);
    }
    const totals = breadth(
      [...assets].map(([asset, r]) => ({
        asset,
        change: r.change,
        usd: r.pair.endsWith("-USD") ? r.last : null,
        supply: supplies.get(asset)?.supply,
      })),
    );
    const jump = (r) => x.applyMarket(t.i, r.venue, r.pair, false);
    const missing = all.filter((r) => r.accepted === null);
    body.replaceChildren(
      el(
        "small",
        "24h snapshot · " +
          x.date(cutoff) +
          " · revision " +
          revision +
          " · one listing per asset for breadth · current USD listings preferred",
      ),
      x.cards({
        Matching: rows.length,
        Markets: all.length,
        "Unknown filter": missing.length,
        Assets: assets.size,
        Advancing: totals.advances,
        Declining: totals.declines,
        Unchanged: totals.unchanged,
        "Missing change": totals.missing,
        "Table · Dated USD cap": totals.covered + " of " + assets.size + " assets",
      }),
    );
    if (totals.covered < assets.size)
      body.append(el("small", "Table cap shares use dated supply and USD prices. The Market Cap heatmap also uses CoinPaprika."));
    if (unavailable.size)
      body.append(
        el("p", "Sources unavailable · " + [...unavailable].join(", ")),
      );
    if (missing.length) {
      const reasons = el("details");
      reasons.append(el("summary", "Unknown inputs · " + missing.length));
      for (const r of missing.slice(0, 100))
        reasons.append(
          el(
            "div",
            r.key +
              " · " +
              [spec.a, ...(spec.join === "none" ? [] : [spec.b])]
                .filter((k) => r[k] == null)
                .map((k) => r.reasons[k] ?? "Missing " + k)
                .join(", "),
          ),
        );
      body.append(reasons);
    }
    const boards = el("div","","nxHeatBoards");
    const status = el("small");
    status.setAttribute("role","status");
    body.append(status,boards);
    const end = Math.floor(cutoff / 86400000) * 86400;
    if (historyEnd !== end) {
      history.clear();
      historyEnd = end;
    }
    let caps, capTime, pending = false, loading;
    const failed = new Set();
    function enabled(row) {
      return info.has(row.venue) && !app().disabledVenues?.includes(row.venue);
    }
    function loadHistory(missing) {
      const job = loading = new AbortController();
      const stop = AbortSignal.any([signal,job.signal]);
      let cursor = 0, done = 0;
      const progress = () => {
        status.textContent = "Loading daily history · " + done + " of " + missing.length + " markets";
      };
      progress();
      async function worker() {
        while (!stop.aborted && cursor < missing.length) {
          const row = missing[cursor++];
          try {
            const query = new URLSearchParams({venue:row.venue,pair:row.pair,interval:1440});
            const data = await x.api("/api/candles?"+query,{
              priority:"low",signal:AbortSignal.any([stop,AbortSignal.timeout(15000)])
            });
            if (stop.aborted) return;
            history.set(row.key,heatHistory(data.bars ?? data,end));
          } catch {
            if (stop.aborted) return;
            failed.add(row.key);
          }
          done++;
          progress();
        }
      }
      Promise.all(Array.from({length:Math.min(3,missing.length)},worker)).then(x.safe(() => {
        if (stop.aborted || !x.live() || n !== current) return;
        loading = null;
        redraw();
      }));
    }
    redraw = () => {
      const opts = options(), panels = [];
      let pool = opts.filtered ? rows : all;
      const days = opts.period === "1 week" ? 7 : opts.period === "1 month" ? 30 : 1;
      let range;
      const caption = days === 1 ? "24h" : days+"d UTC";
      boards.replaceChildren();
      actions.replaceChildren();
      if (days === 1 || !opts.selected.length) {
        loading?.abort();
        loading = null;
        status.textContent = "";
      } else {
        if (loading) return;
        const missingHistory = pool.filter(r => enabled(r) && !history.has(r.key) && !failed.has(r.key));
        if (missingHistory.length) {
          loadHistory(missingHistory);
          return;
        }
        const total = pool.length;
        pool = pool.flatMap(r => {
          const window = enabled(r) && history.get(r.key)?.[days];
          if (!window) return [];
          const {row} = lib.run(stats(x,r.venue,r.pair,info.get(r.venue)?.get(r.pair),window));
          return [{...row,estimated:window.estimated,_currentPrice:r.last}];
        });
        const date = seconds => new Date(seconds*1000).toISOString().slice(0,10);
        range = date(end-days*86400)+" through "+date(end-86400)+" UTC";
        status.textContent = range+" · "+
          pool.length+" of "+total+" markets with complete price history · "+
          pool.filter(r=>Number.isFinite(r.volume)).length+" with volume · "+
          "Turnover estimated from daily closes when needed. Table filters use 24h data. Market cap is current.";
      }
      boards.dataset.layout = opts.layout;
      const needsCaps = opts.selected.includes("cap") && pool.length && !caps;
      if (needsCaps && !pending) {
        pending = true;
        x.api("/api/market-caps",{signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])})
          .then(result => { caps = result ?? {}; capTime = Date.now(); }, () => { caps = {}; })
          .finally(x.safe(() => {
            if (!signal.aborted && x.live() && n === current) redraw();
          }));
      }
      for (const kind of opts.selected) {
        if (kind === "cap" && needsCaps) {
          boards.append(el("p","Loading market caps…"));
          continue;
        }
        const config = rankMap(kind,pool,opts,{...spec,size:size.value,color:color.value},supplies,caps ?? {},capTime ?? cutoff);
        config.period = caption;
        config.range = range;
        if (kind === "cap" && !Object.keys(caps ?? {}).length)
          config.coverage += " · Online data unavailable. Check CoinPaprika in Data or import dated supplies.";
        const {box,panel} = tileMap(x,config.rows,config,jump,cutoff);
        boards.append(box);
        if (panel) panels.push(panel);
      }
      if (needsCaps) actions.append(el("small","Waiting for market caps…"));
      else if (panels.length) {
        if (panels.length !== opts.selected.length) actions.append(el("small","Empty maps excluded"));
        actions.append(...copyButton(x,panels,opts.layout,"Copy Selected PNG ("+panels.length+")"));
      }
    };
    redraw();

    let count = 0;
    const more = btn("Show 100 more", page);
    function page() {
      const subset = rows.slice(count, count + 100);
      count += subset.length;
      body.append(
        table(
          [
            "Symbol",
            "Last",
            "24h %",
            "Turnover",
            "PPT %",
            ...lib.names.map((k) => k + " · " + lib.unit(k)),
            "Cap share %",
            "Supply available (UTC)",
            "Quote time",
          ],
          subset.map((r) => [
            btn(source ? r.key : r.pair, () => jump(r)),
            fmt(r.last, 10),
            fmt(r.change, 3),
            fmt(r.volume, 0),
            fmt(r.ppt, 6),
            ...lib.names.map(
              (k) =>
                r.reasons[k] ??
                (typeof r[k] === "boolean" ? String(r[k]) : fmt(r[k], 6)),
            ),
            fmt(100 * totals.dominance.get(r.pair.split("-")[0]), 3),
            supplies.has(r.pair.split("-")[0])
              ? new Date(supplies.get(r.pair.split("-")[0]).available).toISOString()
              : "—",
            r.time ? x.date(r.time) : "24h snapshot",
          ]),
        ),
      );
      if (count < rows.length) body.append(more);
      else more.remove();
    }
    if (rows.length) page();
    else body.append(el("p", "No matches with the required data."));
    if (spec.refresh !== "Manual")
      timer = setTimeout(
        x.safe(() => run(spec)),
        spec.refresh === "60 seconds" ? 60000 : 300000,
      );
  }
  const file = input("", "file");
  file.accept = ".json";
  file.setAttribute("aria-label", "Preview screen file");
  let staged;
  file.onchange = x.safe(async () => {
    staged = null;
    summary.textContent = "";
    const f = file.files[0];
    if (!f) return;
    assert(f.size <= 64000, "Preset over 64 KB");
    const spec = JSON.parse(await f.text());
    validateScreen(spec);
    staged = spec;
    summary.textContent =
      (universe().some(([id]) => id === spec.venue)
        ? "Compatible"
        : "Universe unavailable") +
      " · " +
      spec.venue +
      " · " +
      spec.sort;
  });
  const advanced = el("details");
  advanced.append(
    el("summary", "Columns, heatmap and saved screens"),
    bar(
      field("Calculated columns", formulas),
      btn("Update fields", () => fields(formulas.value, settings())),

      field("Refresh", refresh),
      el(
        "small",
        "last, tick, volume, amount, change, ppt · one formula per line",
      ),
    ),
    bar(
      field("Preset", name),
      btn("Save screen", () => save(name.value, settings())),
      field("Saved", list),
      btn("Load screen", () => {
        const data = read("screens", {})[list.value];
        assert(data, "Choose a saved screen");
        restore(data);
        name.value = list.value;
        return run();
      }),
      btn("Duplicate", () => {
        const key = list.value;
        const source = read("screens", {})[key];
        assert(source, "Choose a saved screen");
        restore(source);
        save(key + " copy", settings());
      }),
      btn("Export screen", () => {
        const data = settings();
        validateScreen(data);
        x.download("screen.json", data);
      }),
      file,
      btn("Load preview", () => {
        assert(staged, "Preview a compatible screen");
        restore(staged);
        return run();
      }),
    ),
    summary,
  );
  box.append(
    bar(
      field("Exchange", venue),
      field("Quote currency", quote),
      field("Field", a),
      aa,
      av,
      join,
      b,
      bb,
      bv,
      field("Sort by", sort),
      direction,

      btn("Run screen", () => run(), true),
    ),
    advanced,
    pairCalendar(x),
    toolbar,
    body,
  );
  await run();
}
