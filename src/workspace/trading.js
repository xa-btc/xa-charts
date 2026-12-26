import {uiText,uiMessage} from "./workspace-controls.js";
import {orderEditor} from "./order-editor.js";
import {conditionPanel,conditionSummary,alertStudyLabel} from "./condition-panel.js";
import {ruleManager} from "./rule-panel.js";
import {clipOptions,clipsReady,removeClip,setDefaultClip,currentClip,saveClip} from "/alert-clips.js";
import {bands,palette,validBands,defaultBands,defaultColors,tierNames,tierPreset} from "/tones.js";
import { kinds, historicalStudies, studyOrder, fields as studyFields } from "./studies.js";
import {bookerLength} from "./booker.mjs";
import {chartSources,primaryPeriod} from "./native-studies.mjs";
import {studyControls} from "./study-plans.mjs";
import { alertLevel, appearance } from "/chart-tools.js";
import { mutedUntil } from "/desktop-alerts.js";
import {clusters,distinctEvents} from "./inbox.mjs";
import {tierIndex} from "/tones.js";
import { title } from "/drawing-shapes.js";
const paperPath = "/api/next/paper";
async function paper(x) {
  const {
    market,
    t,
    box,
    el,
    select,
    btn,
    input,
    field,
    bar,
    fmt,
    date,
    table,
    post,
    api,
    live,
    show,
    state,
    store,
    read,
    notice,
  } = x;
  const id = read("account", null),
    path = paperPath + "?account=" + encodeURIComponent(id ?? "");
  const data = await api(path);
  if (!live()) return;
  const name = input("Paper " + (data.accounts.length + 1)),
    funds = input("10000", "number"),
    accounts = select(
      data.accounts.map((a) => [a.id, a.name]),
      id,
    );
  accounts.onchange = () => {
    store("account", accounts.value);
    show();
  };
  const mode=select([["cash","USD cash"],["margin","Margin · shorts enabled"],["multi","Multi-currency cash"]]);
  const initial=input(50,"number"), maintenance=input(25,"number"),borrow=input(0,"number");
  const margin=bar(field("Initial %",initial),field("Maintenance %",maintenance),field("Annual borrow %",borrow));
  mode.onchange=()=>margin.hidden=mode.value!=="margin";
  mode.onchange();
  const newAccount = btn("Create account", async () => {
    const result = await post(paperPath, {
      kind: "create",
      name: name.value,
      amount: funds.value,mode:mode.value,...(mode.value==="margin"?{initial:initial.value,maintenance:maintenance.value,borrow:borrow.value}:{}),
      request: crypto.randomUUID(),
    });
    store("account", result.id);
    show();
  });
  const link = input(read("ticket", false), "checkbox");
  function identify(){
    store("ticket", link.checked);
    store("accountName",data.account?.name??"Select account");
    for(const tile of x.tiles())tile.paper?.refresh();
  }
  link.onchange = identify;
  if(data.account && read("account",null)===id){store("account",data.account.id);identify()}
  box.append(
    bar(
      el("b", "PAPER · "+(data.account?data.account.name+" · "+data.account.mode+" · USD reporting":"SIMULATION")),
      field("Use for chart Buy/Sell", link),
      field("Account", accounts),
      field("New account", name),
      field("Starting USD", funds),field("Account type",mode),margin,
      newAccount,
    ),
  );
  if (!data.account) {
    box.append(
      el(
        "p",
        "Create a funded account to start. Orders use simulated prices. No exchange login or order transport.",
      ),
    );
    return;
  }
  const a = data.account,
    side = select(["buy", "sell"], state.side),
    type = select(["market", "limit", "stop", "bracket","stop-limit","trailing"]),
    qty = input("1", "number"),
    price = input(t.lastQuote?.price ?? t.bars.at(-1)?.close ?? "", "number"),
    stop = input("", "number"),
    fee = input(read("fee", "10"), "number"),
    slip = input(read("slip", "0"), "number");
  delete state.side;
  const renderAccount = el("div"),
    stats = el("div"),
    quote = el("span"),
    log = el("div");
  async function send(fields) {
    if (!live() || accounts.value !== a.id || read("account",null)!==a.id)
      throw Error("Market or account changed. Reopen the ticket.");
    await post(paperPath, {
      account: a.id,
      revision: a.revision,
      request: crypto.randomUUID(),
      ...fields,
    });
    if (live()) show();
  }
  const order = btn(
    "Place simulated order",
    () => {
      store("fee", fee.value);
      store("slip", slip.value);
      return send({
        kind: "order",
        market,
        type: type.value,
        side: side.value,
        qty: qty.value,
        trigger: price.value,
        stop: stop.value,
        maxFill: cap.hidden ? null : maxFill.value,
        fee: fee.value,
        slippage: slip.value,...editor.values(),
      });
    },
    true,
  );
  const maxFill = input("", "number"),
    cap = field("Maximum fill per tick", maxFill);
  const p = field("Limit / stop", price),
    s = field("Bracket stop", stop);
  type.onchange = () => {
    p.hidden = ["market","trailing"].includes(type.value);
    s.hidden = type.value !== "bracket";
    side.disabled = !s.hidden;
    if (!s.hidden) side.value = +a.positions.find(p=>p.market===market)?.qty<0?"buy":"sell";
  };
  type.onchange();
  const risk = input(100, "number"),
    riskStop = input("", "number"),
    target = input("", "number");
  const unit=x.c.pair.split("-").at(-1);
  if(a.mode==="multi"){
    const units=["USD","KRW","USDC","USDT"],from=select(units),to=select(units,"KRW"),amount=input(100,"number");
    box.append(bar(field("From",from),field("To",to),field("Debit",amount),btn("Convert funds",()=>send({kind:"convert",from:from.value,to:to.value,amount:amount.value}))));
  }
  box.append(
    stats,
    bar(
      quote,
      field("Side", side),
      field("Order type", type),
      field("Quantity", qty),
      p,
      s,
      cap,
      field("Fee bps", fee),
      field("Slippage bps", slip),
      order,
    ),
    bar(
      field("Risk "+unit, risk),
      field("Risk stop", riskStop),
      field("Target", target),
      btn("Size trade", () => {
        const entry =
            ["market","trailing"].includes(type.value) ? t.lastQuote?.price :type.value==="stop-limit"?+editor.values().limit: +price.value,
          sign = side.value === "buy" ? 1 : -1;
        const cost = editor.cost(entry,+riskStop.value);
        const loss = (entry - +riskStop.value) * sign + cost,
          reward = (+target.value - entry) * sign - editor.cost(entry,+target.value);
        if (
          !(
            entry > 0 &&
            +risk.value > 0 &&
            +riskStop.value > 0 &&
            +target.value > 0 &&
            loss > cost &&
            reward > 0
          )
        )
          throw Error("Enter a valid entry, stop and target");
        const available=+a.balances.find(v=>v.unit===unit)?.free||0;
        const held=a.positions.find(v=>v.market===market);
        const closing=held&&+held.qty*sign<0?+held.free:0;
        const max=editor.reduce.checked?closing:sign===1?Math.max(closing,available/(entry+editor.cost(entry,0))):a.mode==="margin"?Math.max(closing,available/(entry*a.initial/100+editor.cost(entry,0))):closing;
        qty.value=editor.snapSize(Math.min(max,+risk.value/loss));
        if(!(qty.value>0))throw Error("Insufficient funds or quantity at this increment");
        editor.change();
        notice(
          "Reward / risk " +
            fmt(reward / loss, 2) +
            " · includes estimated round-trip costs",
        );
      }),
    ),
  );
  const editor=orderEditor(x,a,{side,type,qty,price,stop,riskStop,target,fee,slip,order,cap,maxFill});
  const onStorage=(e)=>{if(e.key==="xa.next.account"||e.key==="xa.next.ticket"){editor.restore();show()}};
  window.addEventListener("storage",onStorage);
  x.dispose(()=>window.removeEventListener("storage",onStorage));
  box.append(renderAccount,log);
  function history(rows) {
    return table(
      [
        "Time",
        "Event",
        "Market",
        "Side",
        "Quantity",
        "Price",
        "Fee",
        "Cash",
        "Notes",
      ],
      rows.map((e) => {
        const note = input(e.note ?? "");
        return [
          date(e.time),
          e.kind,
          e.market,
          e.side,
          e.qty,
          fmt(e.price ?? e.trigger, 10),
          fmt(e.commission),
          fmt(e.cash),
          [
            note,
            btn("Save", () =>
              send({ kind: "note", seq: e.seq, text: note.value }),
            ),
          ],
        ];
      }),
    );
  }
  const report = el("div"),
    kind = select([
      "All",
      "fill",
      "submit",
      "partial",
      "cancel",
      "rejected",
      "archived",
      "deposit","amend","borrow","close-out","convert","trail","trigger","expired",
    ]),
    match = input("");
  const filter = () =>
    rows.filter(
      (r) =>
        (kind.value === "All" || r.kind === kind.value) &&
        String(r.market ?? "")
          .toLowerCase()
          .includes(match.value.toLowerCase()),
    );
  kind.onchange = () => renderRows();
  match.oninput = () => renderRows();
  const entries = el("div"),
    renderRows = () => entries.replaceChildren(history(filter()));
  const legacy = JSON.parse(
    localStorage.getItem("xa.paper/" + x.c.venue + " · " + x.c.pair) || "null",
  );
  const importFills = btn("Archive legacy fills", () => {
    if (!legacy?.fills?.length) throw Error("No browser fills on this market");
    if (
      confirm(
        uiMessage("Archive past trade fills ({{count}})? Only the records will be saved. Past returns are unavailable. Balances will stay the same.",{count:legacy.fills.length}),
      )
    )
      return send({ kind: "archive", market, fills: legacy.fills });
  });
  const performance = btn("Performance", async () => {
    const details = await api(
      "/api/next/performance?account=" + encodeURIComponent(a.id),
    );
    const canvas = el("canvas");
    canvas.width = 1200;
    canvas.height = 120;
    canvas.style.cssText = "display:block;width:100%;height:120px";
    const g = canvas.getContext("2d"),
      values = details.samples.map((p) => p.equity),
      known = values.filter(Number.isFinite);
    const start=details.samples[0]?.time??0,span=(details.samples.at(-1)?.time??start)-start;
    const min = Math.min(...known),
      max = Math.max(...known);
    g.strokeStyle = "#62daa6";
    g.lineWidth = 2;
    g.beginPath();
    values.forEach((v, i) => {
      if (v != null)
        g[i && values[i - 1] != null ? "lineTo" : "moveTo"](
          span>0?1199*(details.samples[i].time-start)/span:(i * 1199) / Math.max(1, values.length - 1),
          max === min ? 60 : 112 - (105 * (v - min)) / (max - min),
        );
    });
    g.stroke();
    report.replaceChildren(
      x.cards({
        "Winning exits": details.wins,
        "Losing exits": details.losses,
        "Profit factor": fmt(details.factor, 2),
        "Max drawdown": fmt(100 * details.drawdown, 2) + "%",
        "Missing marks": details.missing,
      }),
      el(
        "p",
        "Equity at executions and 15s marks · peak USD "+fmt(details.peak,2)+" · " +
          values.length +
          " of " +
          details.pointCount +
          " points · legacy fills excluded",
      ),
      canvas,
    );
  });
  box.append(report);
  let rows = data.history;
  const showHistory = () =>
    log.replaceChildren(
      bar(
        el("h4", "Journal"),
        field("Event", kind),
        field("Market filter", match),
        performance,
        importFills,
        btn("Download JSON", async () => {
          const request={account:a.id,revision:a.revision,filter:kind.value==="All"?null:kind.value,market:match.value};
          const records=[];
          do{
            const page=await post("/api/next/paper-export",request);
            if(!live())return;
            request.version=page.version;request.before=page.before;records.push(...page.items);
          }while(request.before!==null);
          x.download("Paper-journal.json",records);
        }),
        btn("Earlier entries", async () => {
          if (!rows.length) return;
          const page = await api(path + "&before=" + rows.at(-1).seq);
          rows.push(...page.history);
          showHistory();
          renderRows();
          if (!page.history.length) notice("Start of account history");
        }),
      ),
      entries,
    );
  renderRows();
  showHistory();
  const render = (data) => {
    const m = data.account;
    if (!m) return;
    if (m.revision !== a.revision && !box.querySelector(".nxRefresh")) {
      editor.restore();
      order.disabled = true;
      notice("Account changed. Refresh before submitting another order.");
      if (!box.querySelector(".nxRefresh")) {
        const refresh = btn("Refresh account", () => show(), true);
        refresh.classList.add("nxRefresh");
        box.prepend(refresh);
      }
    }
    quote.textContent = market + " · " + fmt(t.lastQuote?.price, 10);
    stats.replaceChildren(
      x.cards({
        Cash: fmt(m.cash, 2),
        Available: fmt(m.free, 2),
        Reserved: fmt(m.reserved, 2),
        Realized: fmt(m.realized, 2),
        Unrealized: fmt(m.unrealized, 2),
        Equity: fmt(m.equity, 2),
        Fees: fmt(m.fees, 4),...(m.mode==="margin"?{Collateral:fmt(m.collateral,4),Maintenance:fmt(m.maintenance,4),Borrow:fmt(m.borrowFees,6)}:{}),
        Return:
          m.equity == null
            ? "—"
            : fmt(100 * (+m.equity / +m.capital - 1), 2) + "%",
      }),
    );
    renderAccount.replaceChildren(
      ...Object.entries(data.quoteIssues ?? {}).map(([key, message]) => {
        const issue = el("p", "Paper update failed · " + key + " · " + message);
        issue.setAttribute("role", "alert");
        return issue;
      }),
      ...(m.mode==="multi"?[table(["Currency","Balance","Held","Free","USD rate","Source","As of"],m.balances.map(v=>[v.unit,v.cash,v.reserved,v.free,fmt(v.fx?.rate,10),v.fx?.kind??"Missing",v.fx?.at?date(v.fx.at):"—"]))]:[]),
      el("h4", "Positions"),
      table(
        ["Market", "Qty", "Average", "Last", "Unrealized", ""],
        m.positions.map((o) => [
          o.market,
          o.qty,
          fmt(o.average, 10),
          fmt(o.price, 10),
          fmt(o.unrealized, 4),
          btn("Reduce", () => {
            if (o.market !== market) {
              x.applyMarket(t.i, ...o.market.split("/"), false);
              return;
            }
            editor.restore();editor.reduce.checked=true;side.value = +o.qty<0?"buy":"sell";
            qty.value = o.free;
            type.value = "market";
            type.onchange();editor.change();
          }),
        ]),
      ),
      el("h4", "Working orders · checked while the engine is running"),
      table(
        ["Market", "Side", "Type", "Quantity", "Trigger", "Group", ""],
        m.orders.map((o) => [
          o.market,
          o.side,
          o.type,
          o.qty,
          o.trigger,
          o.group?.slice(0, 8),
          [btn("Edit", () => editor.edit(o)),btn("Cancel", () => send({ kind: "cancel", order: o.id }))],
        ]),
      ),
    );
  };
  render(data);
  x.every(2500, async () => {
    const latest = await api(path);
    if (live()) render(latest);
  });
}
async function alerts(x) {
  const {
    box,
    t,
    c,
    el,
    bar,
    field,
    input,
    btn,
    select,
    state,
    market,
    api,
    post,
    show,
    notice,
    table,
    read,
    store,
  } = x;
  const route = "/api/next/alerts",
    data = await api(route);
  if (!x.live()) return;
  const shapes = x
    .treeItems(t)
    .filter(
      (o) =>
        o.kind === "drawing" &&
        ["Trend line", "Horizontal line", "Ray", "Extended line"].includes(
          title(o.style),
        ),
    )
    .map((o) => o.style);
  const chosen = shapes.find((d) => d.id === state.drawing?.id);
  delete state.drawing;
  const seed=state.conditionSeed;
  delete state.conditionSeed;
  const nested=conditionPanel(x,seed);
  const selectedStudy = state.study;
  delete state.study;
  const type = select(
      ["condition", "study", "drawing",["conditions","Nested conditions"]],
      seed?"conditions":chosen ? "drawing" : selectedStudy ? "study" : "condition",
    ),
    name = input(""),
    direction = select(["either", "up", "down"]),
    cool = input(60, "number"),
    once = input(false, "checkbox");
  const linked = input(true, "checkbox"),tolerance=input(0,"number");
  tolerance.min=0;tolerance.max=100;
  const timeframe=select([...new Set([1,3,5,15,30,60,240,1440,Number(c.interval)])].sort((a,b)=>a-b).map(n=>[n,x.intervalLabel(n)]),c.interval);
  const badge=el("span");
  function describe(){
    const d=shapes.find(o=>o.id===shape.value);
    badge.textContent=d?d.anchors.map(a=>new Date(a.time).toISOString().slice(0,19)+" UTC · "+a.price).join(" → "):"Select a line";
  }
  const shape = select(
    shapes.map((d, i) => [d.id, title(d) + " " + (i + 1)]),
    chosen?.id,
  );
  shape.onchange=describe;describe();
  const kind = select(kinds, selectedStudy?.kind),
    length = input(selectedStudy?.n ?? 14, "number"),
    threshold = input(selectedStudy ? 0 : (t.lastQuote?.price ?? 0), "number");
  const chainSource = select(
    [
      ["", "Use candle data"],
      ...historicalStudies(c.nextStudies ?? []).map((s) => [
        s.id,
        alertStudyLabel(s) + " · frozen inputs",
      ]),
    ],
    selectedStudy?.id,
  );
  const candleSource=select(studyFields,"close"),sourceField=field("Candle source",candleSource);
  const extraBar=bar();
  function setSource(value="close",frozen=false){
    sourceField.hidden=frozen||chartSources.has(kind.value)||kind.value==="ATR";
    candleSource.disabled=sourceField.hidden;
    candleSource.value=candleSource.disabled?"close":value;
    if(!candleSource.value)throw Error("Unsupported study source");
  }
  let extraInputs;
  let templateChain;
  function selectedChain(){
    if(chainSource.value==="template"&&templateChain)return structuredClone(templateChain);
    const chain=[];
    let id=chainSource.value;
    while(id){
      const s=c.nextStudies?.find(v=>v.id===id);
      if(!s)break;
      if(chain.length>=32)throw Error("Circular chain");
      chain.unshift(structuredClone(s));
      id=s.source;
    }
    if(!chain.length||!studyFields.includes(id))
      throw Error("Use a Pine plot alert for dependencies on Pine");
    return chain;
  }
  function options(saved,locked){
    extraBar.replaceChildren();
    extraInputs=studyControls(x,extraBar,[{kind:kind.value,n:+length.value}],{saved});
    extraBar.hidden=!extraInputs.count;
    if(locked)extraInputs.enable([]);
  }
  kind.onchange=()=>{
    setSource(candleSource.value||"close");
    length.value=bookerLength(kind.value)??primaryPeriod(kind.value);
    length.disabled=+length.value===1;
    options();
  };
  chainSource.onchange = () => {
    const s = chainSource.value==="template"?templateChain?.at(-1):c.nextStudies?.find((v) => v.id === chainSource.value);
    kind.disabled = length.disabled = !!s;
    if (s) {
      kind.value = s.kind;
      length.value = s.n;
      options(s.params,true);
      setSource("close",true);
    }else{
      setSource();
      kind.onchange();
    }
  };
  chainSource.onchange();
  const row = el("div", "", "nxBar");
  const variables = ["price", "previous", "bid", "ask", "spread"],
    ops = [">", "<", ">=", "<=", "="];
  const left = select(variables),
    cmp = select(ops),
    right = input(t.lastQuote?.price ?? 0, "number"),
    join = select(["none", "and", "or"]),
    left2 = select(variables, "spread"),
    cmp2 = select(ops, "<"),
    right2 = input(10, "number");
  type.onchange = () => {
    if(type.value==="conditions")row.replaceChildren(nested.root);
    if (type.value === "condition")
      row.replaceChildren(
        field("Field", left),
        field("Compare", cmp),
        field("Value", right),
        field("Combine", join),
        field("Second field", left2),
        field("Compare", cmp2),
        field("Value", right2),
      );
    if (type.value === "study")
      row.replaceChildren(
        field("Chart study", chainSource),
        field("Closed-bar study", kind),
        sourceField,
        field("Period", length),
        extraBar,
        field("Threshold", threshold),
        field("Crossing", direction),
      );
    if (type.value === "drawing")
      row.replaceChildren(
        field("Line", shape),
        field("Crossing", direction),
        field("Tolerance %",tolerance),
        field("Alert timeframe",timeframe),
        field("Follow edits", linked),badge,
        el(
          "span",
          "Linked alerts suspend when the line is removed. Uncheck to freeze coordinates.",
        ),
      );
  };
  type.onchange();
  const controls = {
    type,
    name,
    direction,
    cool,
    kind,
    length,
    threshold,
    left,
    cmp,
    right,
    join,
    left2,
    cmp2,
    right2,
  };
  const presets = read("rules", {}),
    preset = select(Object.keys(presets));
  box.append(
    bar(
      field("Rule", type),
      field("Label", name),
      field("Cooldown sec", cool),
      field("Once", once),
      btn(
        "Create alert",
        async () => {
          const spec = {
            type: type.value,
            direction: direction.value,
            title: name.value,
            interval: +c.interval,
            cooldown: +cool.value,
            once: once.checked,
          };
          if(type.value==="conditions")spec.recipe=nested.read();
          else if (type.value === "condition") {
            const expr = [cmp.value, left.value, right.valueAsNumber];
            spec.expression =
              join.value === "none"
                ? expr
                : [
                    join.value,
                    expr,
                    [cmp2.value, left2.value, right2.valueAsNumber],
                  ];
          } else if (type.value === "study") {
            Object.assign(spec, {
              kind: kind.value,
              n: +length.value,
              threshold: threshold.valueAsNumber,
            });
            if(chainSource.value)spec.chain=selectedChain();
            else{
              const params=extraInputs.count?extraInputs.read(spec.kind,spec.n):undefined;
              if(candleSource.value==="close")spec.params=params;
              else spec.chain=[{id:"alert-input",kind:spec.kind,n:spec.n,source:candleSource.value,params}];
            }
          } else {
            const d = shapes.find((o) => o.id === shape.value);
            if (!d)
              throw Error(
                "Select a line on this chart before creating the alert.",
              );
            const live=t.drawingStorage.read()?.drawings.find(o=>o.id===d.id);
            if(!live||JSON.stringify(live.anchors)!==JSON.stringify(d.anchors))throw Error("Drawing changed. Reopen Alerts.");
            spec.tolerance=tolerance.valueAsNumber;
            if(!Number.isFinite(spec.tolerance))throw Error("Enter a tolerance");
            spec.interval=+timeframe.value;
            if (linked.checked) spec.link = t.drawingStorage.key;
            spec.shape = {
              id: d.id,
              type: {
                "Trend line": "segment",
                "Horizontal line": "horizontal",
                "Extended line": "infinite",
                Ray: "ray",
              }[title(d)],
              anchors: d.anchors,
              scale: t.priceScale==="log"?"log":"linear",
            };
          }
          await post(route, { market, spec });
          window.dispatchEvent(new Event("xa-drawing-rules"));show();
        },
        true,
      ),
    ),
    row,
    bar(
      field("Templates", preset),
      btn("Save as template", () => {
        if (!name.value.trim() || Object.hasOwn(Object.prototype, name.value))
          throw Error("Enter a unique label first");
        const draft = Object.fromEntries(
          Object.entries(controls).map(([k, v]) => [k, v.value]),
        );
        if(type.value==="conditions")draft.recipe=nested.read();
        if(type.value==="study"){
          if(chainSource.value)draft.chain=selectedChain();
          else{
            draft.candleSource=candleSource.value;
            if(extraInputs.count)draft.params=extraInputs.read(kind.value,+length.value);
          }
        }
        if(type.value==="drawing"){
          const percent=tolerance.valueAsNumber;
          if(!Number.isFinite(percent)||percent<0||percent>100)throw Error("Enter a tolerance from 0 to 100%");
          draft.drawing={percent,interval:+timeframe.value,follow:linked.checked};
        }
        draft.once=once.checked;
        presets[name.value]=draft;
        store("rules", presets);
        show();
      }),
      btn("Load template", () => {
        const saved=presets[preset.value];
        if(saved?.type==="drawing"){
          const settings=saved.drawing;
          if(!settings)throw Error("Legacy drawing template lacks settings. Save a new template.");
          const {percent,interval,follow}=settings;
          if(!Number.isFinite(percent)||percent<0||percent>100||typeof follow!=="boolean"||
             !Array.from(timeframe.options).some(o=>+o.value===interval))
            throw Error("Invalid drawing template settings");
          shape.selectedIndex=-1;
          describe();
          tolerance.value=percent;
          timeframe.value=interval;
          linked.checked=follow;
        }
        if(saved?.type==="study"){
          const checkInput=(kind,source)=>{
            if(!studyFields.includes(source)||((chartSources.has(kind)||kind==="ATR")&&source!=="close"))
              throw Error("Unsupported template price source for "+kind);
          };
          if(!kinds.includes(saved.kind))throw Error("Unknown template study");
          if(!saved.chain)checkInput(saved.kind,saved.candleSource===undefined?"close":saved.candleSource);
          else if(Array.isArray(saved.chain))for(const s of saved.chain){
            if(chartSources.has(s?.kind)||s?.kind==="ATR")checkInput(s.kind,s.source);
          }
        }
        if(saved?.chain){
          studyOrder(saved.chain,()=>false);
          if(!saved.chain.length||saved.chain.at(-1).kind!==saved.kind||saved.chain.at(-1).n!==+saved.length)
            throw Error("Invalid saved study");
        }
        for (const [k, v] of Object.entries(presets[preset.value] ?? {}))
          if(k==="recipe")nested.load(v);
          else if(k==="once")once.checked=!!v;
          else if(Object.hasOwn(controls,k))controls[k].value=v;
        if(saved?.type==="study"){
          chainSource.querySelector('option[value="template"]')?.remove();
          templateChain=saved.chain;
          if(templateChain)chainSource.add(new Option("Template · "+alertStudyLabel(templateChain.at(-1)),"template"));
          chainSource.value=templateChain?"template":"";
          if(chainSource.value)chainSource.onchange();
          else{
            kind.disabled=false;
            length.disabled=primaryPeriod(kind.value)===1;
            setSource(saved.candleSource);
            options(saved.params);
          }
        }
        type.onchange();
      }),
      btn("Pine and price rules", () =>
        x.ruleDialog(null, {
          venue: c.venue,
          pair: c.pair,
          interval: c.interval,
        }),
      ),
    ),
  );
  if (data.alerts.length) {
    const controls=bar(el("h4","Engine alerts"));
    const linked=new Set(data.alerts.filter(r=>r.body.type==="drawing").map(r=>r.body.link).filter(Boolean));
    const pending=new Map();
    for(const tile of x.tiles()){
      const storage=tile.drawingStorage;
      if(!storage||!linked.has(storage.key)||pending.has(storage.key))continue;
      try{
        pending.set(storage.key,{storage,ids:storage.pendingAlerts()});
      }catch{notice("Could not read pending drawing edits. Check browser storage.");}
    }
    const unsynced=a=>a.type==="drawing"&&pending.get(a.link)?.ids.has(a.shape.id);
    const retry=new Set(data.alerts.filter(r=>unsynced(r.body)).map(r=>r.body.link));
    if(retry.size){
      controls.append(el("small","Pending drawing edits · Alerts may still use earlier prices."),
        btn("Retry drawing sync",async()=>{
          for(const link of retry)await x.drawings.retryAlerts(pending.get(link).storage);
          if(x.live())show();
        }));
    }
    controls.setAttribute("role","group");
    controls.setAttribute("aria-label","Engine alert controls");
    const actions=[];
    for(const enabled of [true,false]){
      const label=enabled?"Enable all":"Disable all";
      const button=btn(label,async()=>{
        for(const control of actions)control.disabled=true;
        try{
          const result=await post(route,{action:enabled?"resumeAll":"pauseAll",engineRevision:data.engineRevision});
          window.dispatchEvent(new Event("xa-drawing-rules"));
          if(!x.live())return;
          show();
          notice((enabled?"Enabled ":"Disabled ")+result.changed+" engine alert"+(result.changed===1?"":"s"));
        }catch(error){
          if(x.live()){show();notice(error);}
        }
      });
      button.title=enabled?"Resume paused engine alerts. Suspended alerts stay off.":"Pause all engine alerts, including linked drawings";
      button.disabled=!data.alerts.some(({body})=>enabled?!body.enabled&&!body.suspended:body.enabled);
      actions.push(button);
      controls.append(button);
    }
    box.append(
      controls,
      table(
        ["Market", "Label", "Condition", "Cooldown", "State", ""],
        data.alerts.map((r) => {
          const update = async (patch) => {
            await post(route, { id: r.id, revision: r.rev, ...patch });
            window.dispatchEvent(new Event("xa-drawing-rules"));
            show();
          };
          const a = r.body;
          return [
            r.market,
            a.title,
            a.type==="radar"?"Market signal · "+a.mode+" · see Signals":
            a.type==="conditions"?conditionSummary(a.recipe)+(r.last?" · "+x.date(r.last.time)+" · "+(r.last.hit??"Unknown"):" · Awaiting close"):
            a.type === "condition"
              ? JSON.stringify(a.expression)
              : a.type === "drawing"
                ? [a.shape.type,a.direction,x.intervalLabel(a.interval),"±"+(a.tolerance??0)+"%",a.link?"Linked":"Frozen","r"+(a.shape.revision??1),
                    r.last?x.date(r.last.time)+" · "+(r.last.level??"out of range"):"Awaiting quote"].join(" · ")
                : alertStudyLabel(a.chain?.at(-1)??a) + (a.chain?.length===1?" · "+a.chain[0].source:"") + " · " + a.threshold,
            a.cooldown,
            (unsynced(a)?"Drawing sync pending · ":"")+(a.suspended ?? (a.enabled ? (data.issues[r.id] ?? "Active") : "Paused")),
            [
              ...(a.type==="conditions"?[btn("Review copy",()=>{
                nested.load(a.recipe);type.value="conditions";name.value=a.title;once.checked=a.once;cool.value=a.cooldown;
                type.onchange();row.scrollIntoView({block:"nearest"});
              })]:[]),
              ...(a.suspended&&a.link?[btn("Freeze last geometry",()=>update({freeze:true}))]:
                [btn(a.enabled ? "Pause" : "Resume",()=>update({enabled:!a.enabled}))]),
              btn("Remove", () => {
                if (confirm(uiText("Delete alert?"))) return update({ remove: true });
              }),
            ],
          ];
        }),
      ),
    );
  }
  const selected = new Set(), scannerRows = el("div");
  let revision, nextExpiry = 0;
  const manager=ruleManager(x,selected,()=>revision);
  async function batch(action) {
    if (!selected.size) throw Error("Select rules first");
    if (
      action === "delete" &&
      !confirm(document.documentElement.lang==="en"?"Delete "+selected.size+" selected rules?":uiText("Delete")+" · "+uiText("Rules")+" × "+selected.size+"?")
    )
      return;
    await post("/api/next/batch", {
      revision,
      action,
      ids: [...selected],
    });
    await x.fetchRules();
  }
  function renderRules(rules, currentRevision, now) {
    if (revision === currentRevision && now < nextExpiry) return;
    revision = currentRevision;
    nextExpiry = Infinity;
    const all = input(false, "checkbox");
    const ids = new Set(rules.map(r => r.id));
    for (const id of selected) if (!ids.has(id)) selected.delete(id);
    function syncSelection() {
      manager.refresh(rules);
      all.checked = selected.size > 0 && selected.size === rules.length;
      all.indeterminate = selected.size > 0 && !all.checked;
    }
    const checks = rules.map((r) => {
      if (r.expiresAt > now) nextExpiry = Math.min(nextExpiry, r.expiresAt);
      const k = input(selected.has(r.id), "checkbox");
      k.onchange = () => {
        if (k.checked) selected.add(r.id);
        else selected.delete(r.id);
        syncSelection();
      };
      return k;
    });
    syncSelection();
    all.onchange = () => {
      const checked = all.checked;
      for (const k of checks) {
        k.checked = checked;
        k.onchange();
      }
    };
    scannerRows.replaceChildren(table(
      [all, "Venue", "Pair", "Rule", "Status", ""],
      rules.map((r, i) => [
        checks[i], r.venue, r.pair, r.title || r.kind, x.ruleStatus(r, now),
        btn("Edit", () => x.ruleDialog(r)),
      ]),
    ));
  }
  box.append(
    bar(
      el("h4", "Scanner rules"),
      ...x.ruleToggles(x.dispose, renderRules),
      ...["pause", "resume", "delete"].map((op) => btn(op + " selected", () => batch(op))),
      btn("Notification center", () => show("Inbox")),
    ),
    manager.host,scannerRows,
  );
}
function inbox(x) {
  const { box, el, btn, field, input, bar, table, show, read, store, notice } =
    x;
  const grouping = x.select(
      ["Market","Rule","Burst","Kind","Chronological"],
      read("group", "Market"),
    ),
    log = el("div");
  grouping.onchange = () => {
    store("group", grouping.value);
    render();
  };
  const levels=bands().map(v=>input(v,"number"));
  const colors=palette().map(v=>input(v,"color"));
  const names=tierNames;
  const file=input("","file"),clip=x.select([]),gain=input(50,"number");
  gain.min=0;gain.max=100;
  const load=()=>clipOptions(clip,currentClip());
  clipsReady.then(load);
  file.accept="audio/*";
  const presets=el("div");
  function examples(){
    presets.replaceChildren(...bands().map((n,i)=>{
      const [up,down]=[true,false].map(positive=>btn((positive?"↑ ":"↓ ")+n+"%",()=>{
        if(mutedUntil())throw Error("Alert sounds are muted");
        const a=tierPreset(i,positive);
        x.play({...a,soundClip:clip.value,level:alertLevel(appearance(0).level,a.soundLevel)});
      }));
      const pct=tierPreset(i).soundLevel;
      return bar(el("b",names[i]),up,down,el("span",pct+"% of master · "+[1,3,5,8][i]+(i?" plays · ":" play · ")+alertLevel(appearance(0).level,pct)+"% output"));
    }));
  }
  function setColors(values,inks){
    if(!validBands(values))throw Error("Use four increasing positive thresholds");
    store("bands",values);store("colors",inks);
    applyColors();examples();window.dispatchEvent(new Event("xa-bands"));render();
  }
  examples();
  box.append(
    bar(
      field("Group by", grouping),
      btn("Mark all read", () => {
        x.markThrough();
        render();
      }),
      btn("Refresh", async () => {
        await x.fetchRules();
        render();
      }),
    ),
    bar(
      field("Import sound", file),
      btn("Save clip",async()=>{
        const id=await saveClip(file.files[0]);
        clipOptions(clip,id);notice("Added to this browser. Assign it in a rule or set as default.");
      }),
      field("Audio library",clip),field("Preview %",gain),
      btn("Test",()=>{
        if(mutedUntil())throw Error("Alert sounds are muted");
        x.play({sound:"Bell",soundClip:clip.value,level:alertLevel(appearance(0).level,gain.value)});
      }),
      btn("Set default",()=>{setDefaultClip(clip.value==="builtin"?"":clip.value);load()}),
      btn("Use built-in tones",()=>{setDefaultClip("");load()}),
      btn("Remove clip",async()=>{await removeClip(clip.value);load();notice("Rules using this clip will play their fallback tone.")}),
    ),
    bar(
      ...names.flatMap((n,i)=>[field(n+" %",levels[i]),field(n+" color",colors[i])]),
      btn("Apply colors",()=>setColors(levels.map(v=>+v.value),colors.map(v=>v.value))),
      btn("Reset bands",()=>{
        levels.forEach((v,i)=>{v.value=defaultBands[i];colors[i].value=defaultColors[i]});
        setColors(defaultBands,defaultColors);
      })
    ),
    presets,
    log,
  );
  const sounds=el("details"),summary=el("summary","Sound library and severity settings");
  const config=Array.from(box.children).slice(1,-1);
  sounds.append(summary,...config);
  log.before(sounds);
  const expanded=new Set(),older=[],seconds=input(30,"number");
  let before,cutoff=x.logBoundary(),signature="";
  seconds.min=1;seconds.max=3600;
  seconds.onchange=()=>{seconds.value=Math.round(Math.max(1,Math.min(3600,+seconds.value||30)));render()};
  const header=el("span"),more=btn("Older alerts",async()=>{
    const cursor=before??x.logPage().nextBefore;
    if(!cursor)return;
    const page=await x.api("/api/log/page?"+new URLSearchParams({before:cursor,after:cutoff}));
    if(!x.live()||cutoff!==x.logBoundary())return;
    older.push(...page.events);before=page.nextBefore;render();
  });
  log.before(bar(header,field("Burst seconds",seconds),more));
  function render(){
    if(cutoff!==x.logBoundary()){older.length=0;before=undefined;cutoff=x.logBoundary()}
    const events=distinctEvents(x.events(),older).filter(e=>e.id>cutoff);
    const mode=grouping.value;
    const groups=clusters(events,mode,x.isUnread,e=>tierIndex(x.alertMove(e)),+seconds.value);
    const key=JSON.stringify([mode,seconds.value,events.map(e=>[e.id,x.isUnread(e.id),e.notifications]),[...expanded],bands()]);
    if(signature===key)return;
    signature=key;
    header.textContent=events.length+" events · "+groups.reduce((n,g)=>n+g.unread,0)+" unread in view";
    more.hidden=before===null||before===undefined&&!x.logPage().nextBefore;
    const fragment=document.createDocumentFragment();
    for(const g of groups){
      const id=mode+"/"+g.key,flat=mode==="Chronological",detail=el("details"),top=el("summary"),recent=g.items[0];
      const label=mode==="Burst"?x.date(g.key):flat?recent.venue+" "+recent.pair:String(g.key);
      const title=el("strong",label);
      top.append(title,el("span",g.items.length+" · "+g.unread+" unread"),el("span",tierNames[g.rank]??""),el("small",[...g.delivery].join(", ")));
      if(g.rank>=0)top.style.borderLeft="3px solid "+palette()[g.rank];
      const body=el("div");
      function draw(){
        if(body.childElementCount)return;
        body.append(table(["When","Market","Message","Delivery",""],g.items.map(e=>[
          x.date(e.time),e.venue+" · "+e.pair,e.message,e.notifications?.map(n=>n.channel+" · "+n.status).join(", ")||"Local",
          [btn(x.isUnread(e.id)?"Mark read":"Read",()=>{x.readEvent(e.id);render()}),
            ...(e.kind==="news"?[]:[btn("Jump",async()=>{await x.jumpToAlert(x.t,e);x.readEvent(e.id);render()})])]
        ])));
      }
      detail.append(top,body);detail.open=flat||expanded.has(id);
      detail.ontoggle=()=>{if(detail.open){if(!flat)expanded.add(id);draw()}else expanded.delete(id)};
      if(detail.open)draw();
      fragment.append(detail);
    }
    log.replaceChildren(fragment);
  }
  log.className="nxInbox";
  render();x.every(1000,render);
}
export function applyColors() {
  let style = document.getElementById("nextBands");
  if (!style) {
    style = document.createElement("style");
    style.id = "nextBands";
    document.head.append(style);
  }
  const colors=palette();
  style.textContent = ["Normal", "Elevated", "High", "Extreme"]
    .map((name, i) =>
      /^#[0-9a-f]{6}$/i.test(colors[i])
        ? '#panel [data-tier="' +
          name +
          '"]{--tier:' +
          colors[i] +
          ";--wash:color-mix(in srgb," +
          colors[i] +
          " 16%,#0e151d)}"
        : "",
    )
    .join("\n");
}
export const trading = { Paper: paper, Alerts: alerts, Inbox: inbox };
