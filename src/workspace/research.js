import {exportPalette,uiText} from "./workspace-controls.js";
import {strategyExample,strategyReport} from "./strategy-program.mjs";
import {fingerprint} from "./simulated-session.mjs";
import { replay } from "./replay-panel.js";
import { listHistory } from "./list-history.js";
import { screen, stats } from "./quote-screen.js";
import { columns, metrics, byValue } from "./columns.mjs";
import {liquidationPanel} from "./liquidation-panel.js";
import {signalPanel} from "./signal-panel.js";
import {venuePanel} from "./venue-panel.js";
import { funding } from "./funding-panel.js";
import { flow } from "./flow-panel.js";
import {
  createChart,
  LineSeries,
  createSeriesMarkers,
  ColorType,
} from "/charts.js";
import { runStrategy } from "./studies.js";
import { technical } from "./technical-panel.js";
import { calendar } from "./events.js";
import {
  orderedRows,
  withListLock,
  writeLayout,
  previewList,
  encodeList,
} from "./list-files.mjs";
function graph(x, host) {
  const chart = createChart(host, {
    autoSize: true,
    layout: {
      attributionLogo: false,
      background: { type: ColorType.Solid, color: "#0b131c" },
      textColor: "#a3b6c6",
    },
    grid: { vertLines: { color: "#172332" }, horzLines: { color: "#172332" } },
    timeScale: { timeVisible: true, secondsVisible: true },
  });
  function repaint(){
    const {bg,ink,grid}=exportPalette();
    chart.applyOptions({layout:{background:{type:ColorType.Solid,color:bg},textColor:ink},
      grid:{vertLines:{color:grid},horzLines:{color:grid}}});
  }
  repaint();
  window.addEventListener("xa-theme",repaint);
  x.dispose(() => {window.removeEventListener("xa-theme",repaint);chart.remove()});
  return chart;
}
function testerPng(run,fmt){
  const palette=exportPalette();
  const canvas=document.createElement("canvas");
  canvas.width=1600;canvas.height=900;
  const g=canvas.getContext("2d"), mint=palette.up, red=palette.down, muted=palette.muted;
  const text=(value,x,y,size,color=palette.ink,width=1472,weight=600)=>{
    g.font=weight+" "+size+"px Segoe UI, sans-serif";
    g.fillStyle=color;
    g.fillText(String(value),x,y,width);
  };
  g.fillStyle=palette.bg;g.fillRect(0,0,1600,900);
  const curve=run.curve, first=curve[0], last=curve.at(-1);
  const stamp=t=>new Date(t*1000).toISOString().slice(0,16).replace("T"," ");
  const gain=(run.equity/run.capital-1)*100, color=gain>=0?mint:red;
  text("XA CHARTS   /   "+uiText("STRATEGY TESTER"),64,65,24,mint);
  text(run.market+"   ·   "+run.interval+" "+(document.documentElement.lang==="en"?"min":uiText("Minutes")),64,137,48);
  text((run.program?uiText("Pine strategy"):uiText("EMA crossover")+" "+run.fast+" / "+run.slow)+"    ·    "+stamp(first.time)+" – "+stamp(last.time)+" UTC",64,186,25,muted);
  const stats=[["Return",(gain>0?"+":"")+fmt(gain,2)+"%"],["Final equity",fmt(run.equity,2)],["Max drawdown",fmt(run.drawdown*100,2)+"%"],["Win rate",run.exits?fmt(100*run.wins/run.exits,1)+"%":"—"],["Round trips",run.exits],["Fees",fmt(run.fees,2)]];
  stats.forEach(([name,value],i)=>{
    const x=64+248*i;
    g.fillStyle=palette.strip;g.beginPath();g.roundRect(x,222,232,126,12);g.fill();
    text(uiText(name),x+17,262,21,muted,200);
    text(value,x+17,316,34,i?undefined:color,200);
  });
  text(uiText("Equity"),64,408,26,undefined,265);
  text(uiText("Initial capital")+"  "+fmt(run.capital,2)+ "    ·    "+uiText("Open size")+"  "+fmt(run.qty)+"    ·    "+curve.length+" "+uiText("bars"),345,408,22,muted,1180);
  let lo=run.capital,hi=lo;
  for(const b of curve){lo=Math.min(lo,b.value);hi=Math.max(hi,b.value);}
  const pad=(hi-lo)*.07||Math.abs(hi)*.01||1;
  lo-=pad;hi+=pad;
  const y=v=>760-300*(v-lo)/(hi-lo);
  for(let i=0;i<=4;i++){
    const v=lo+(hi-lo)*i/4;
    g.fillStyle=palette.grid;g.fillRect(64,y(v),1304,1);
    text(fmt(v,4),1388,y(v)+7,20,muted,148);
  }
  g.beginPath();g.moveTo(64,y(run.capital));
  for(const b of curve)g.lineTo(64+1304*(b.time-first.time)/Math.max(1,last.time-first.time),y(b.value));
  g.lineWidth=4;g.strokeStyle=color;g.stroke();
  g.lineTo(1368,760);g.lineTo(64,760);g.closePath();
  const fade=g.createLinearGradient(0,460,0,760);
  fade.addColorStop(0,color+"55");fade.addColorStop(1,color+"03");g.fillStyle=fade;g.fill();
  const terms=run.settings??run;
  text(uiText("Fee")+" "+terms.feeBps+ " bps   ·   "+uiText("Slippage")+" "+(run.program?terms.slippageTicks+" "+(document.documentElement.lang==="en"?"ticks":uiText("Ticks")):run.slippageBps+" bps")+"   ·   "+(terms.processClose?uiText("Signal close"):uiText("Next open")),64,820,22,muted);
  text(uiText("Simulated results only. Past performance does not guarantee future returns."),64,866,21,muted);
  return new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
}
function tester(x) {
  const { t, c, box, btn, el, bar, input, field, table, fmt, download } = x;
  const fast = input(9, "number"),
    slow = input(21, "number"),
    capital = input(10000, "number"),
    fee = input(10, "number"),
    slip = input(2, "number"),
    results = el("div"),
    host = el("div", "", "nxPreview");
  let out,generation=0;
  const shareStatus=el("span");
  shareStatus.setAttribute("role","status");
  const share=btn("Copy PNG",async()=>{
    if(!out?.curve.length)return;
    const png=testerPng(out,fmt);
    try{
      await navigator.clipboard.write([new ClipboardItem({"image/png":png})]);
      shareStatus.textContent="Copied";
    }catch{
      const blob=await png;
      if(!blob)throw Error("Could not encode Tester PNG");
      const link=el("a");
      link.href=URL.createObjectURL(blob);
      link.download="XA-Charts-Backtest.png";
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      shareStatus.textContent="Clipboard unavailable. PNG download started.";
    }
  });
  share.disabled=true;
  const source=el("textarea"),report=el("div"),history=el("div");
  source.setAttribute("aria-label","Pine strategy");
  source.value=x.read("strategySource",strategyExample);
  source.spellcheck=false;source.rows=8;
  source.style.cssText="width:100%;font:13px monospace";
  const editor=el("details");
  editor.append(el("summary","Pine strategy · supported subset · v4 / v5 / v6"),source,
    el("p","One statement per line. Literal strategy settings, fixed or equity sizing, EMA / SMA, comparisons, crossings, if, entry, exit, close, close_all, cancel and cancel_all. Unsupported statements report a line number. The script sets fees and slippage. Prices use the chart quote currency."),
    bar(btn("Run Pine strategy",()=>run(true),true),btn("Load example",()=>source.value=strategyExample)),report);
  box.append(
    bar(
      el("h4", "EMA crossover · next open"),
      field("Fast", fast),
      field("Slow", slow),
      field("Capital", capital),
      field("Fee bps", fee),
      field("Slippage bps", slip),
      btn("Run backtest", ()=>run(false), true),
      btn("Export", () => {
        if (out) download("XA-backtest.json", out);
      }),
      share,shareStatus,
    ),
    editor,results,
    host,history,
  );
  const chart = graph(x, host),
    line = chart.addSeries(LineSeries, { color: "#56e0b7", lineWidth: 2 }),
    markers = createSeriesMarkers(line, []);
  async function run(pine=false) {
    const token=++generation;
    share.disabled=true;shareStatus.textContent="";
    out=null;line.setData([]);markers.setMarkers([]);results.replaceChildren();history.replaceChildren();report.replaceChildren();
    const bars = t.bars.filter(
      (b) =>
        !b.partial && b.final!==false&& Math.max(b.available??b.availableAt??0,b.closeTime ?? (b.time + c.interval * 60) * 1000) <= Date.now(),
    );
    if (!pine&&bars.length <= +slow.value)
      throw Error("Load more history for this lookback");
    const answer=pine?strategyReport(source.value,bars,+t.tick||.01):{
      ...runStrategy(
        bars,
        +fast.value,
        +slow.value,
        +capital.value,
        +fee.value,
        +slip.value,
      ),
      market: x.market,
      interval: c.interval,
      capital: +capital.value,
      fast: +fast.value,
      slow: +slow.value,
      feeBps: +fee.value,
      slippageBps: +slip.value,
    };
    const [dataHash,eventHash]=await Promise.all([fingerprint(bars),fingerprint(answer.journal??answer.fills)]);
    if(token!==generation||!x.live())return;
    out={...answer,dataHash,eventHash,market:x.market,interval:c.interval};
    share.disabled=!out.curve.length;
    if(pine){
      x.store("strategySource",answer.program.source);
      report.append(el("p",answer.program.title+" · "+answer.policy),el("p","Realized "+fmt(out.realized,8)+" · profit factor "+fmt(out.profitFactor,3)+" · "+out.pending.length+" pending · "+out.journal.filter(e=>e.kind==="reject").length+" rejected"));
    }
    line.setData(out.curve);
    chart.timeScale().fitContent();
    markers.setMarkers(
      out.fills.map((f) => ({
        time: f.time,
        shape: f.side === "Buy" ? "arrowUp" : "arrowDown",
        position: f.side === "Buy" ? "belowBar" : "aboveBar",
        color: f.side === "Buy" ? "#64e7af" : "#ff7979",
      })),
    );
    results.replaceChildren(
      x.cards({
        "Final equity": fmt(out.equity, 2),
        Return: fmt((out.equity / (out.capital??+capital.value) - 1) * 100, 2) + "%",
        "Max drawdown": fmt(out.drawdown * 100, 2) + "%",
        Fees: fmt(out.fees, 2),
        "Round trips": out.exits,
        "Win rate": out.exits
          ? fmt((out.wins / out.exits) * 100, 1) + "%"
          : "—",
        "Open size": fmt(out.qty),
      }),
    );
    history.replaceChildren(
      table(
        ["UTC", "Side", "Quantity", "Price", "Fee", "P&L", "Order", "Policy"],
        out.fills.map((f) => [
          new Date(f.time * 1000).toISOString(),
          f.side,
          fmt(f.qty),
          fmt(f.price),
          fmt(f.fee),fmt(f.pnl),f.id,f.reason,
        ]),
      ),
    );
  }
  if (t.bars.length > 22) run().catch(e=>{if(x.live())x.notice(e)});
}
const days = (x, venue) =>
  x.api("/api/market-day?venue=" + encodeURIComponent(venue));
const scores = metrics;
async function compare(x) {
  const { box, el, field, bar, btn, input, fmt, table, api, market } = x;
  const fee = input(10, "number"),
    transfer = input(0, "number"),
    out = el("div");
  box.append(
    bar(
      field("Fee per side · bps", fee),
      field("Transfer per unit · USD", transfer),
      btn("Update", load),
      el("span", "Spot only · fresh quotes within 20s · spreads per unit"),
    ),
    out,
  );
  async function load() {
    const data = await api(
      "/api/next/compare?" +
        new URLSearchParams({
          market,
          fee: fee.value,
          transfer: transfer.value,
        }),
    );
    if (!x.live()) return;
    const delta = data.deviation;
    out.replaceChildren(
      x.cards({
        "Chart USD": fmt(data.candidate?.usd, 8),
        "Peer median": fmt(delta?.basis, 8),
        "Deviation %": fmt(delta?.percent, 4),
        "Fresh venues": data.rows.length,
      }),
      el(
        "p",
        Object.values(data.sources).join(" · ") +
          " · Spreads are estimates. Verify depth and transfers.",
      ),
      table(
        [
          "Venue",
          "Pair",
          "USD",
          "Premium $",
          "Premium %",
          "Bid",
          "Ask",
          "Buy here / sell there",
          "Buy there / sell here",
        ],
        data.rows.map((r) => [
          r.venue,
          r.pair,
          fmt(r.usd, 9),
          fmt(r.premium?.dollars, 8),
          fmt(r.premium?.percent, 4),
          fmt(r.bid, 8),
          fmt(r.ask, 8),
          fmt(r.sellThere, 8),
          fmt(r.buyThere, 8),
        ]),
      ),
    );
  }
  await load();
  x.every(3000, load);
}
async function lists(x) {
  const {
    box,
    bar,
    btn,
    el,
    field,
    input,
    select,
    api,
    post,
    fmt,
    table,
    read,
    store,
    show,
    app,
  } = x;
  const url = "/api/watchlists",
    all = await api(url);
  if (!x.live()) return;
  const pick = select(
      all.map((o) => [o.id, o.name]),
      read("list", null),
    ),
    a = all.find((o) => o.id === pick.value),
    name = input(a?.name ?? (document.documentElement.lang==="en"?"My watchlist":uiText("Watchlist")));
  for(const option of pick.options)option.dataset.userText="";
  const refresh = async (id) => {
    store("list", id);
    await x.fetchRules();
    if (x.live()) show();
  };
  pick.onchange = () => refresh(pick.value);
  const keyOf = (m) => m.venue + "/" + m.pair,
    member = (key) => {
      const [venue, pair] = key.split("/");
      return { venue, pair };
    };
  const marketKeys = new Map(
    Object.entries(app().catalogs).flatMap(([venue, markets]) =>
      markets.map((m) => [keyOf({ venue, pair: m.pair }), m]),
    ),
  );
  const create = async (markets) => {
    if (
      all.some((l) => l.name.toLowerCase() === name.value.trim().toLowerCase())
    )
      throw Error("Choose a new list name");
    const result = await post(url, { name: name.value, markets });
    return refresh(result.id);
  };
  const head = bar(
    field("List", pick),
    field("Name", name),
    btn("Create with chart", () => create([member(x.market)]), true),
  );
  box.append(head);
  if (!a) return;
  const k = "rows." + a.id,
    saved = read(k, []);
  let rows = orderedRows(a, saved),
    visibleKeys = [],
    anchor;
  const selection = el("small"),
    includeHidden = input(false, "checkbox");
  const targets = () =>
    new Set(
      (includeHidden.checked ? [...chosen] : visibleKeys).filter((key) =>
        chosen.has(key),
      ),
    );
  function counts() {
    selection.textContent =
      targets().size +
      " selected · " +
      [...chosen].filter((k) => !visibleKeys.includes(k)).length +
      " hidden";
  }
  includeHidden.onchange = counts;
  const chosen = new Set(),
    out = el("div"),
    details = el("div"),
    filter = input(""),
    order = select(["Manual", ...scores, "Formula"]),
    flagFilter = input(false, "checkbox"),
    group = input("Section"),
    flag = input("#e9b43b", "color"),
    target = select(all.filter((o) => o !== a).map((o) => [o.id, o.name]));
  for(const option of target.options)option.dataset.userText="";
  const part = a.markets.map((m) => m.venue),
    quotes = new Map();
  const data = (key) => {
    const { venue, pair } = member(key);
    return stats(
      x,
      venue,
      pair,
      marketKeys.get(key),
      quotes.get(venue)?.[pair],
    );
  };
  const calc = read("calc." + a.id, ["*", "change", "volume"]),
    expr = el("textarea"),
    sparks = input(false, "checkbox"),
    asc = input(false, "checkbox");
  expr.rows = 2;
  expr.cols = 38;
  expr.value = read(
    "columns." + a.id,
    "Formula = " + calc[1] + " " + calc[0] + " " + calc[2],
  );
  let lib;
  function updateColumns() {
    const next = columns(expr.value),
      key = order.value;
    if (next.names.some((k) => k === "Manual"))
      throw Error("Reserved column name");
    lib = next;
    order.replaceChildren(
      ...["Manual", ...scores, ...lib.names].map((k) => new Option(k, k)),
    );
    if ([...order.options].some((o) => o.value === key)) order.value = key;
  }
  try {
    updateColumns();
  } catch (err) {
    x.notice(err);
    expr.value = "";
    updateColumns();
  }
  let layoutRevision = JSON.stringify(saved);
  function verify() {
    if (layoutRevision !== JSON.stringify(read(k, [])))
      throw Error(
        "List display changed in another tab. Reopen Lists before saving.",
      );
  }
  const persist = () =>
    withListLock(() => {
      verify();
      writeLayout(a.id, rows, layoutRevision);
      layoutRevision = JSON.stringify(rows);
      draw();
    }).catch((err) => {
      rows = JSON.parse(layoutRevision);
      draw();
      x.notice(err);
    });
  const countRules = (id) =>
    (app().rules ?? []).filter((r) => r.watchlistId === id).length;
  async function save(next, action = "Update") {
    const markets = next.filter((r) => !r.section).map((r) => member(r.key));
    const prev = new Set(a.markets.map(keyOf)),
      after = new Set(markets.map(keyOf));
    const plus = [...after].filter((key) => !prev.has(key)),
      minus = [...prev].filter((key) => !after.has(key));
    if (
      (plus.length || minus.length || action !== "Update") &&
      !confirm(
        [
          uiText(action==="Append to"?"Append import":action) + " · " + a.name + "?",
          uiText("Markets")+" "+markets.length+" · "+uiText("Linked rules")+" "+countRules(a.id),
          uiText("Add")+" "+plus.length+(plus.length?" · "+plus.slice(0,8).join(", "):""),
          uiText("Remove")+" "+minus.length+(minus.length?" · "+minus.slice(0,8).join(", "):""),
        ].join("\n"),
      )
    )
      return;
    await withListLock(async () => {
      verify();
      await post(
        url + "/" + a.id,
        { markets, name: name.value, revision: a.revision },
        "PUT",
      );
      writeLayout(a.id, next, layoutRevision);
    });
    return refresh(a.id);
  }
  async function transfer(move) {
    const b = all.find((l) => l.id === target.value),
      keys = targets();
    if (!b || !keys.size) throw Error("Select markets and a destination");
    const old = new Set(b.markets.map(keyOf)),
      extra = rows.filter((r) => keys.has(r.key) && !old.has(r.key));
    if (
      !confirm(
        [
          uiText(move?"Move":"Copy")+" · "+uiText("Markets")+" × "+keys.size+"?",
          uiText("Source")+" · "+a.name+" · "+uiText("Linked rules")+" "+countRules(a.id),
          uiText("Destination")+" · "+b.name+" · "+uiText("Linked rules")+" "+countRules(b.id),
          uiText("Add")+" "+extra.length+" · "+uiText("Already in destination")+" "+(keys.size-extra.length),
          uiText("Removed from source")+" "+(move?keys.size:0),
        ].join("\n"),
      )
    )
      return;
    await withListLock(async () => {
      verify();
      const dest = orderedRows(b, read("rows." + b.id, []));
      await post("/api/next/transfer", {
        from: a.id,
        to: b.id,
        sourceRev: a.revision,
        targetRev: b.revision,
        keys: [...keys],
        move,
      });
      writeLayout(b.id, dest.concat(extra));
      if (move)
        writeLayout(
          a.id,
          rows.filter((r) => !keys.has(r.key)),
          layoutRevision,
        );
    });
    return refresh(a.id);
  }
  const file = input("", "file"),
    summary = el("details"),
    format = select(["json", "csv", "txt"]);
  file.accept = ".json,.csv,.txt";
  file.setAttribute("aria-label", "Import watchlist");
  let staged,
    generation = 0;
  file.onchange = x.safe(async () => {
    staged = null;
    const version = ++generation,
      f = file.files[0];
    summary.replaceChildren();
    if (!f) return;
    if (f.size > 1000000) throw Error("File over 1 MB");
    const text = await f.text();
    if (generation !== version) return;
    const result = previewList(
      text,
      f.name.split(".").at(-1).toLowerCase(),
      marketKeys,
      rows,
    );
    const { rows: valid, skipped, append, conflicts } = result;
    staged = { ...result, revision: layoutRevision };
    summary.append(
      el(
        "summary",
        valid.length +
          " valid · " +
          skipped.length +
          " skipped · " +
          conflicts.length +
          " existing · " +
          append.length +
          " new",
      ),
      el(
        "p",
        valid.filter((r) => r.section).length +
          " sections · " +
          valid.filter((r) => r.flag).length +
          " flags",
      ),
      el(
        "p",
        skipped
          .concat(conflicts.map((key) => "Already listed · " + key))
          .slice(0, 100)
          .join(" / "),
      ),
      el(
        "p",
        valid
          .slice(0, 100)
          .map((r) => r.section || r.key + " " + (r.flag ?? ""))
          .join(" · "),
      ),
    );
  });
  function commit(replace) {
    if (!staged || staged.revision !== layoutRevision)
      throw Error("Preview the file against the current list first");
    if (!staged.rows.some((r) => !r.section))
      throw Error("No known markets in this file");
    return save(
      replace ? staged.rows : rows.concat(staged.append),
      replace ? "Replace" : "Append to",
    );
  }
  head.append(
    btn("Rename", () => save(rows)),
    btn("+ Chart", () => {
      if (rows.some((r) => r.key === x.market)) throw Error("Already listed");
      return save([...rows, { key: x.market }]);
    }),
    btn("Delete list", async () => {
      if (confirm(uiText("Delete")+" "+a.name+"?")) {
        await post(url + "/" + a.id, { revision: a.revision }, "DELETE");
        return refresh(null);
      }
    }),
    el(
      "span",
      a.markets.length +
        " markets · " +
        (app().rules ?? []).filter((r) => r.watchlistId === a.id).length +
        " linked rules",
    ),
  );
  const linked = (app().rules ?? []).filter((r) => r.watchlistId === a.id);
  head.append(
    btn("List alert", () =>
      x.ruleDialog(null, {
        kind: "volatility",
        venue: x.c.venue,
        pair: x.c.pair,
        watchlistId: a.id,
      }),
    ),
  );
  if (linked.length)
    head.append(
      btn("Manage alerts", () =>
        details.replaceChildren(
          table(
            ["Rule", "Status", ""],
            linked.map((r) => [
              r.title || r.kind,
              x.ruleStatus(r, Date.now()),
              btn("Edit", () => x.ruleDialog(r)),
            ]),
          ),
        ),
      ),
    );
  box.append(
    bar(
      field("Filter", filter),
      field("Sort ↓", order),
      field("Match color", flagFilter),
      field("Section", group),
      btn("Add section", () => {
        if (!group.value.trim() || group.value.trim().length > 100)
          throw Error("Use 1–100 characters for the section");
        rows.unshift({
          key: "#" + crypto.randomUUID(),
          section: group.value.trim(),
        });
        persist();
      }),
      field("Color", flag),
      btn("Flag", () => {
        const subset = targets();
        rows.forEach((r) => {
          if (subset.has(r.key)) r.flag = flag.value;
        });
        persist();
      }),
      btn("Unflag", () => {
        const subset = targets();
        rows.forEach((r) => {
          if (subset.has(r.key)) delete r.flag;
        });
        persist();
      }),
      selection,
      field("Include hidden", includeHidden),
      field("Destination", target),
      btn("Copy", () => transfer(false)),
      btn("Move", () => transfer(true)),
      btn("Remove selected", () => {
        const keys = targets();
        if (keys.size) return save(rows.filter((r) => !keys.has(r.key)));
      }),
    ),
    bar(
      field("Calculated columns", expr),
      btn("Apply", () => {
        updateColumns();
        store("columns." + a.id, expr.value);
        draw();
      }),
      el(
        "small",
        "last, tick, change, amount, volume, ppt · one formula per line",
      ),
      field("Ascending", asc),
      field("Sparklines", sparks),
      field("Format", format),
      btn("Export", () =>
        x.download(a.name + "." + format.value, encodeList(rows, format.value)),
      ),
      file,
      summary,
      btn("Append import", () => commit(false)),
      btn("Replace import", () => commit(true)),
    ),
    details,
    out,
  );
  let dragged;
  const history = listHistory(x, details, marketKeys, all, data, quotes);
  function draw() {
    history.reset();
    let collapsed = false;
    const visible = rows.filter((r) => {
      if (r.section) {
        collapsed = r.collapsed;
        return true;
      }
      return (
        !collapsed &&
        (!flagFilter.checked || r.flag === flag.value) &&
        r.key.toLowerCase().includes(filter.value.toLowerCase())
      );
    });
    const selectAll = input(false, "checkbox");
    selectAll.onchange = () => {
      for (const r of visible)
        if (!r.section)
          selectAll.checked ? chosen.add(r.key) : chosen.delete(r.key);
      draw();
    };
    const raw = new Map(
      visible
        .filter((r) => !r.section)
        .map((r) => [r.key, lib.run(data(r.key))]),
    );
    if (order.value !== "Manual") {
      const compare = byValue(order.value, asc.checked ? 1 : -1);
      for (let first = 0; first < visible.length; ) {
        if (visible[first].section) {
          first++;
          continue;
        }
        let end = first + 1;
        while (end < visible.length && !visible[end].section) end++;
        visible.splice(
          first,
          end - first,
          ...visible
            .slice(first, end)
            .sort((a, b) => compare(raw.get(a.key).row, raw.get(b.key).row)),
        );
        first = end;
      }
    }
    visibleKeys = visible.filter((r) => !r.section).map((r) => r.key);
    const selected = visibleKeys.filter((key) => chosen.has(key)).length;
    selectAll.checked = selected > 0 && selected === visibleKeys.length;
    selectAll.indeterminate = selected > 0 && !selectAll.checked;
    selectAll.setAttribute("aria-label", "Select visible markets");
    counts();
    const shift = (r, step) => {
      if (order.value !== "Manual") return;
      const index = rows.indexOf(r),
        to = index + step;
      if (to < 0 || to >= rows.length) return;
      rows.splice(index, 1);
      rows.splice(to, 0, r);
      return persist();
    };
    const arrows = (r) =>
      order.value === "Manual"
        ? [-1, 1].map((step) => {
            const b = btn(step < 0 ? "↑" : "↓", () => shift(r, step));
            b.setAttribute(
              "aria-label",
              "Move " + (r.section || r.key) + (step < 0 ? " up" : " down"),
            );
            return b;
          })
        : [];
    const grid = table(
      [
        selectAll,
        "Exchange / pair",
        "Last",
        "24h %",
        "Turnover",
        "PPT %",
        ...lib.names.map((k) => k + " · " + lib.unit(k)),
        sparks.checked ? "48h" : "",
        "",
      ],
      visible.map((r) => {
        if (r.section)
          return [
            "",
            btn((r.collapsed ? "▸ " : "▾ ") + r.section, () => {
              r.collapsed = !r.collapsed;
              persist();
            }),
            arrows(r),
            btn("Remove section", () => {
              rows = rows.filter((o) => o !== r);
              persist();
            }),
          ];
        const { row: d, reasons } = raw.get(r.key),
          check = input(chosen.has(r.key), "checkbox"),
          label = btn(r.key, (e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey) {
              if (e.shiftKey && visibleKeys.includes(anchor)) {
                const i = visibleKeys.indexOf(anchor),
                  j = visibleKeys.indexOf(r.key);
                if (!e.ctrlKey && !e.metaKey) chosen.clear();
                for (const key of visibleKeys.slice(
                  Math.min(i, j),
                  Math.max(i, j) + 1,
                ))
                  chosen.add(key);
              } else {
                if (chosen.has(r.key)) chosen.delete(r.key);
                else chosen.add(r.key);
                anchor = r.key;
              }
              draw();
            } else return x.applyMarket(x.t.i, d.venue, d.pair, false);
          });
        check.setAttribute("aria-label", r.key);
        check.onchange = () => {
          if (check.checked) chosen.add(r.key);
          else chosen.delete(r.key);
          anchor = r.key;
          counts();
          const n = visibleKeys.filter((key) => chosen.has(key)).length;
          selectAll.checked = n === visibleKeys.length;
          selectAll.indeterminate = n > 0 && n < visibleKeys.length;
        };
        if (r.flag) {
          const glyph = el("span", "⚑ ");
          glyph.setAttribute("aria-label", "Flag " + r.flag);
          glyph.setAttribute("role", "img");
          glyph.style.color = r.flag;
          label.prepend(glyph);
        }
        const canvas = el("canvas");
        canvas.width = 200;
        canvas.height = 40;
        canvas.className = "nxSpark";
        canvas.dataset.key = r.key;
        if (sparks.checked) history.observe(canvas);
        return [
          check,
          [label, ...arrows(r)],
          fmt(d.last, 10),
          fmt(d.change, 3),
          fmt(d.volume, 1),
          fmt(d.ppt),
          ...lib.names.map(
            (k) =>
              reasons[k] ??
              (typeof d[k] === "boolean" ? String(d[k]) : fmt(d[k], 6)),
          ),
          sparks.checked ? canvas : "",
          btn("Details", () => history.show(r.key)),
        ];
      }),
    );
    Array.from(grid.tBodies[0].rows).forEach((node, i) => {
      node.draggable = order.value === "Manual";
      node.dataset.key = visible[i].key;
      node.onkeydown = (e) => {
        if (e.altKey && ["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
          shift(visible[i], e.key === "ArrowUp" ? -1 : 1);
        } else if (
          !e.altKey &&
          !e.ctrlKey &&
          ["ArrowUp", "ArrowDown"].includes(e.key) &&
          history.selected()
        ) {
          e.preventDefault();
          e.stopPropagation();
          const key =
            visibleKeys[
              visibleKeys.indexOf(history.selected()) +
                (e.key === "ArrowUp" ? -1 : 1)
            ];
          if (key) {
            history.show(key);
            grid.tBodies[0].rows[
              visible.findIndex((r) => r.key === key)
            ].lastElementChild
              .querySelector("button")
              .focus();
          }
        }
      };
      node.ondragend = () => {
        dragged = null;
      };
      node.ondragstart = () => {
        dragged = visible[i];
      };
      node.ondragover = (e) => e.preventDefault();
      node.ondrop = (e) => {
        e.preventDefault();
        if (order.value !== "Manual" || !dragged || dragged === visible[i])
          return;
        const selected = targets();
        const moved = rows.filter(
          (o) =>
            o === dragged || (selected.has(dragged.key) && selected.has(o.key)),
        );
        if (moved.includes(visible[i])) return;
        rows = rows.filter((o) => !moved.includes(o));
        rows.splice(rows.indexOf(visible[i]), 0, ...moved);
        dragged = null;
        persist();
      };
    });
    out.replaceChildren(grid);
    if (history.selected() && !visibleKeys.includes(history.selected()))
      history.close();
  }
  filter.oninput = draw;
  flagFilter.onchange = flag.onchange = order.onchange = draw;
  sparks.onchange = asc.onchange = draw;
  draw();
  async function load() {
    const venues = [...new Set(part)];
    for (let i = 0; i < venues.length && x.live(); i += 3)
      await Promise.all(
        venues.slice(i, i + 3).map(async (v) => {
          try {
            quotes.set(v, await days(x, v));
          } catch {
            quotes.delete(v);
          }
        }),
      );
    if (x.live()) {
      draw();
      if (history.selected()) history.show(history.selected());
    }
  }
  await load();
  x.every(30000, load);
}
export const research = {
  Replay: replay,
  Tester: tester,
  Screen: screen,
  Technical: technical,
  Compare: compare,
  Spreads: venuePanel,
  Signals: signalPanel,
  Liquidations: liquidationPanel,
  Flow: flow,
  Funding: funding,
  Lists: lists,
  Calendar: calendar,
};
