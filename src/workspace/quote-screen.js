import {exportPalette,uiText} from "./workspace-controls.js";
import { columns, metrics, byValue, treemap } from "./columns.mjs";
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
      ["version", "venue", "revision", ...Object.keys(defaults)].includes(k),
      "Unsupported preset field " + k,
    );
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
function heatPng(grid, market, spec, cutoff, limitLabel, omitted) {
  const palette=exportPalette();
  const canvas=document.createElement("canvas");
  canvas.width=1800;
  canvas.height=1200;
  const c=canvas.getContext("2d");
  c.fillStyle=palette.strip;
  c.fillRect(0,0,1800,1200);
  c.textBaseline="middle";
  function draw(text,x,y,size,maxWidth,color="#fff",weight=600){
    c.font=weight+" "+size+"px Segoe UI, sans-serif";
    c.fillStyle=color;
    c.fillText(text,x,y,maxWidth);
  }
  draw(market.replace(/^Markets\b/,uiText("Markets"))+"  /  "+uiText("Heatmap"),24,37,32,690,palette.ink);
  draw(uiText("Area")+": "+uiText(spec.size)+"    "+uiText("Color")+": "+uiText(spec.color),746,37,22,590,palette.muted);
  c.textAlign="right";
  draw("XA Charts",1776,37,30,380,palette.accent);
  c.textAlign="center";
  for(const node of grid.children){
    const [icon,symbol,value]=node.children;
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
    const radius=Math.min(37,d*(showTicker?.17:.32));
    const font=Math.min(38,Math.floor(d*.19));
    const iconY=cy-(showValue?font*1.24:showTicker?font*.7:0);
    c.fillStyle=icon.style.backgroundColor;
    c.beginPath();
    c.arc(cx,iconY,radius,0,2*Math.PI);
    c.fill();
    draw(icon.textContent,cx,iconY,radius*1.25,radius*1.6);
    const baseline=iconY+radius+font*.8;
    if(showTicker)draw(symbol.textContent,cx,baseline,font,w-10);
    if(showValue)draw(value.textContent,cx,baseline+font*1.2,font*.89,w-10,"#fff",500);
  }
  c.textAlign="left";
  const stamp=new Date(cutoff).toISOString().slice(0,19).replace("T"," ")+" UTC";
  draw(stamp+"    /    "+grid.childElementCount+" "+uiText("markets")+(omitted?"    /    "+omitted+" "+uiText("unweighted omitted"):""),24,1167,20,760,palette.muted);
  draw(uiText("Gray: zero or missing"),814,1167,19,275,palette.muted);
  c.textAlign="right";
  draw(limitLabel[0],1260,1167,20,150,palette.ink);
  heatColors.forEach((color,i)=>{c.fillStyle=color;c.fillRect(1275+i*41,1159,39,16);});
  c.textAlign="left";
  draw(limitLabel[1],1658,1167,20,125,palette.ink);
  return new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
}
function tileMap(x, rows, spec, jump, cutoff) {
  const { el, btn, fmt } = x,
    box = el("div"),
    grid = el("div", "", "nxTreemap");
  const { cells, missing } = treemap(rows, spec.size);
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
  head.append(el("strong",market),el("span","Area · "+spec.size+"    /    Color · "+spec.color));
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
  if(cells.length){
    const feedback=el("span");
    feedback.setAttribute("role","status");
    const copy=btn("Copy PNG",async()=>{
      const png=heatPng(grid,market,spec,cutoff,[label(-limit),label(limit)],missing.length);
      try{
        await navigator.clipboard.write([new ClipboardItem({"image/png":png})]);
        feedback.textContent="Copied";
      }catch{
        const blob=await png;
        if(!blob)throw Error("Could not encode heatmap PNG");
        const a=document.createElement("a");
        a.href=URL.createObjectURL(blob);
        a.download="XA-Charts-Heatmap.png";
        a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        feedback.textContent="Clipboard unavailable. PNG download started.";
      }
      setTimeout(()=>{feedback.textContent="";},3500);
    },true);
    copy.title="Copy the full heatmap as an image";
    head.append(feedback,copy);
  }
  const detail=el("div","","nxHeatDetail");
  const hint="Select a market to open its chart · Gray indicates zero or missing data";
  detail.textContent=hint;
  box.className="nxHeatMap";
  box.append(head);
  for (const { row: r, x: left, y, w, h } of cells) {
    const value = r[spec.color],
      text =
        r.key +
        " · " +
        spec.color +
        " " +
        fmt(value, 3) + (Number.isFinite(value)?unit:"") +
        " · " +
        spec.size +
        " " +
        (spec.size === "equal" ? 1 : fmt(r[spec.size], 3));
    const node = btn("", () => jump(r));
    const asset=r.pair.split("-")[0];
    const ticker=quotes.size===1?asset:r.pair;
    const [color,mark]=heatIcons[asset]??["hsl("+Array.from(asset).reduce((n,c)=>(n*31+c.charCodeAt(0))%360,0)+" 55% 40%)",asset.slice(0,1)];
    const icon=el("span",mark,"nxCoin");
    icon.style.background=color;
    icon.setAttribute("aria-hidden","true");
    const symbol=el("strong",ticker);
    const amount=el("span",label(value),"nxHeatValue");
    symbol.style.setProperty("--letters",Math.max(4,ticker.length));
    amount.style.setProperty("--letters",Math.max(6,amount.textContent.length));
    node.append(icon,symbol,amount);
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
        "Missing or nonpositive " + spec.size + " · " + missing.length,
      ),
    );
    for (const r of missing) list.append(btn(r.key, () => jump(r)));
    box.append(list);
  }
  return box;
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
    map: input(true, "checkbox"),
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
    map,
    refresh,
    formulas,
  } = controls;
  formulas.rows = 2;
  formulas.cols = 44;
  formulas.placeholder = "edge = tick / last * 100";
  const settings = () => ({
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
    if (
      !universe().some(([id]) => id === data.venue) &&
      ![...venue.options].some((o) => o.value === data.venue)
    )
      venue.add(new Option("Unavailable · " + data.venue, data.venue));
    for (const [key, v] of Object.entries(controls)) {
      if (v.type === "checkbox") v.checked = data[key];
      else v.value = data[key];
    }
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
        "Dated USD cap": totals.covered + " of " + assets.size + " assets",
      }),
    );
    if (totals.covered < assets.size)
      body.append(el("small", "Partial coverage · Cap shares use only assets with dated supply and a USD price."));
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
    if (spec.map && rows.length) body.append(tileMap(x, rows, spec, jump, cutoff));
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
      field("Area", size),
      field("Color by", color),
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
      field("Heatmap", map),
      btn("Run screen", () => run(), true),
    ),
    advanced,
    body,
  );
  await run();
}
