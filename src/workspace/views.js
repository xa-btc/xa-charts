import {nativeInventory,chartSources,primaryPeriod,divergenceHistory,parameters as studyParameters} from "./native-studies.mjs";
import {controls,paintTheme,uiText} from "./workspace-controls.js";
import {localLayouts} from "./layout-panel.js";
import {scopeControls} from "./drawing-scope.mjs";
import {lockedItem} from "./object-tree.mjs";
import {dataRows,cursorTime,monthlyReturns,annualPaths} from "./data-window.mjs";
import {donchianHistory,channelTop,channelStyle,priceAverages,supportsOffset,averageOffset,applyPlans,oscillatorDefaults,oscillatorLevels,studyStroke,cciLabel,dependencies,layoutStudies,planPineSync,planStudySelection,planStudies,templateReview,woodiesDefaults,woodiesOptions,studyControls,spanDisplay} from "./study-plans.mjs";
import { fields, kinds,plotSource,sourceBinding,studyOrder,historicalStudies } from "./studies.js";
import {networkPanel} from "./network-panel.js";
import {deltaPanel} from "./delta-panel.js";
import {contractPanel} from "./contract-panel.js";
import {isContract} from "./contract-studies.mjs";
import {isDelta} from "./volume-delta.mjs";
import {financialPanel,dailyLabel} from "./financials.mjs";
import {networkAsset,isNetwork} from "./network-metrics.mjs";
import {isBooker,bookerFields,bookerHelp,bookerOptions,bookerLabel,signedBooker} from "./booker.mjs";
import { status } from "./interface.mjs";
import { signalFiles } from "./events.js";
import { ratingsPanel } from "./technical-panel.js";

const channels = ["Symbol", "Interval", "Crosshair", "Range","Settings"];
function chart(x) {
  const {
    c,
    t,
    box,
    btn,
    el,
    bar,
    field,
    input,
    select,
    save,
    show,
    tiles,
    cell,
    notice,
    historyButton,
    settings,
  } = x;
  const remember = input(c.rememberRange, "checkbox"),
    auto = input(c.autoHistory, "checkbox"),
    collapsed = input(c.nextCollapsed, "checkbox");
  for (const [node, key] of [
    [remember, "rememberRange"],
    [auto, "autoHistory"],
    [collapsed, "nextCollapsed"],
  ])
    node.onchange = () => {
      c[key] = node.checked;
      if(key==="nextCollapsed")delete c.nextLegendState;
      if(key==="rememberRange" && node.checked)t.saveRange?.();
      save();
      x.updateIndicatorStatus(t);
    };
  box.append(
    bar(
      field("Remember view", remember),
      field("Auto-load history", auto),
      field("Collapse legends", collapsed),
      btn("Earlier bars", () => historyButton.click()),
      btn("Reset view", () => document.getElementById("resetChart").click()),
      btn("Add study", () => show("Studies"), true),
      btn("Chart settings", () =>
        document.getElementById("chartSettings").click(),
      ),
    ),
  );
  const groupControls = channels.map((k) =>
    select(
      [["", "Use layout"], "A", "B", "C", "D", "E", "F"],
      c.nextGroups?.[k],
    ),
  );
  box.append(
    el("h4", "Sync groups · active chart"),
    bar(
      ...groupControls.map((s, i) => field(channels[i], s)),
      btn("Save groups", () => {
        const before = structuredClone({ nextGroups: c.nextGroups });
        c.nextGroups = Object.fromEntries(
          channels.map((k, i) => [k, groupControls[i].value]),
        );
        for (const [i, k] of channels.entries())
          if (groupControls[i].value)
            if(k==="Settings"){
              for(const option of ["Price scale","Candle type","Status line","Chart settings","Indicator settings"])settings.sync[option]=true;
            }else settings.sync[k === "Range" ? "Date range" : k] = true;
        x.recordChartEdit(t, before);
        save();
        notice(
          "Saved for chart " +
            (t.i + 1) +
            ". Assign matching letters on other charts.",
        );
      }),
    ),
  );
  const cards = el("div");
  const update = () => {
    if (!x.live()) return;
    cards.replaceChildren(
      x.table(
        [
          "Chart",
          "Venue",
          "Pair",
          "Interval",
          "Data",
          "Price",
          "Bars",
          "Action",
        ],
        tiles().map((tile) => {
          const m = cell(tile.i),
            q = tile.lastQuote,
            health = status({ time: q?.time }, Date.now(), 60000);
          return [
            String(tile.i + 1),
            m.venue,
            m.pair,
            x.intervalLabel(m.interval),
            tile.status.textContent.includes("No candles")
              ? "unavailable"
              : health.label,
            x.fmt(q?.price ?? tile.bars.at(-1)?.close),
            String(tile.bars.length),
            btn("Select", () => x.focus(tile.i)),
          ];
        }),
      ),
    );
  };
  box.append(cards);
  update();
  x.every(2000, update);
}
// Each selected line remains an ordinary study, so templates, undo and copies
// all use the existing ID and pane remapping rules.
const multiLineStudies = [
  ...["MACD","PPO","PVO"].map(k=>[k,k,k+" signal",k+" histogram"]),
  ["ADX and directional movement", "ADX", "DMI +DI", "DMI −DI"],
  ["Alligator", "Alligator jaw", "Alligator teeth", "Alligator lips"],
  ["Aroon", "Aroon up", "Aroon down"],
  ["Auto Fib extension", ...kinds.filter(k=>k.startsWith("Auto Fib extension "))],
  ["Auto Fib retracement", ...kinds.filter(k=>k.startsWith("Auto Fib retracement "))],
  ["Auto key levels", "Auto key support", "Auto key resistance"],
  ["Auto pitchfork", "Auto pitchfork upper", "Auto pitchfork median", "Auto pitchfork lower"],
  ["Auto trendlines", "Auto trendline high", "Auto trendline low"],
  ["VWAP bands","VWAP upper",["VWAP",1],"VWAP lower"],
  ["Bollinger Bands", "Bollinger upper", ["SMA",20], "Bollinger lower"],
  ["Chande Kroll stop", "Chande Kroll high", "Chande Kroll low"],
  ["Supertrend and direction", "Supertrend", "Supertrend direction"],
  ["Chandelier exit", "Chandelier long", "Chandelier short"],
  ["Donchian channels", "Donchian high", "Donchian basis", "Donchian low"],
  ["Envelopes", "Envelope upper", ["SMA",20], "Envelope lower"],
  ["Fisher transform", "Fisher transform", "Fisher trigger"],
  ["Ichimoku", "Ichimoku conversion", "Ichimoku base", "Ichimoku span A", "Ichimoku span B"],
  ["Keltner channels", "Keltner upper", ["EMA",20], "Keltner lower"],
  ["Klinger oscillator", "Klinger oscillator", "Klinger signal"],
  ["Know Sure Thing", "KST", "KST signal"],
  ["Linear regression channel", "Linear regression upper", "Linear regression", "Linear regression lower"],
  ["Moving averages", ["SMA",20], ["SMA",50], ["SMA",100], ["SMA",200]],
  ...priceAverages.map(kind=>[kind+" with smoothing",[kind,9],["SMA",14]]),
  ["Period range UTC", "Period open UTC", "Period high UTC", "Period low UTC"],
  ["Pivot levels UTC", "Pivot UTC", "R1 UTC", "R2 UTC", "S1 UTC", "S2 UTC"],
  ["Pivot points", "Pivot high", "Pivot low"],
  ...["RSI","CCI","CMO","Money flow index","Williams %R","Volume","OBV","PVT","ADL"].map(kind=>
    [kind+" with smoothing",[kind,primaryPeriod(kind)],["SMA",kind==="Volume"?20:14]]),
  ["RCI ribbon", ["RCI",9], ["RCI",27], ["RCI",54]],
  ...["True strength index","Stochastic momentum index","Price momentum oscillator","Relative vigor index"]
    .map(k=>[k,k,k+" signal"]),
  ["SMI Ergodic", "SMI ergodic", "SMI ergodic signal", "SMI ergodic oscillator"],
  ["Stochastic", ["Stochastic %K",14], ["Stochastic %D",14]],
  ["Stochastic RSI", "Stochastic RSI %K", "Stochastic RSI %D"],
  ["Up and down volume", "Up volume", "Down volume"],
  ["Vortex", "Vortex +VI", "Vortex −VI"],
  ["Williams fractals", "Williams fractal high", "Williams fractal low"],
  ["Dual CCI (Woodies periods)", ["CCI",14], ["CCI",6]],
  ["Woodies CCI", ["CCI",14], ["CCI",6]],
];
function woodiesControls(x,host,settings=woodiesDefaults,changed=()=>{}){
  const w={...woodiesDefaults,...settings},inputs={};
  host.append(x.el("small","XA transition timing counts consecutive bars above or below zero. The trend color starts after the transition bar."));
  const names={histogram:"Trend histogram",transitionBar:"Transition bar",neutral:"Before transition",transition:"Transition color",positive:"Positive trend",negative:"Negative trend",
    guides:"Show levels",level:"Levels ±",guide:"Level color"};
  const refresh=()=>{
    for(const key of ["transitionBar","neutral","transition","positive","negative"])inputs[key].disabled=!inputs.histogram.checked;
    inputs.level.disabled=inputs.guide.disabled=!inputs.guides.checked;
    changed();
  };
  for(const [key,label] of Object.entries(names)){
    const node=inputs[key]=x.input(w[key],typeof w[key]==="boolean"?"checkbox":typeof w[key]==="number"?"number":"color");
    if(node.type==="number"){node.min=key==="level"?1:2;node.max=10000;node.step=1;node.required=true;}
    node.oninput=refresh;
    host.append(x.field(label,node));
  }
  return {
    refresh,
    valid:()=>[inputs.level,inputs.transitionBar].every(node=>node.validity.valid||node.disabled),
    read:()=>woodiesOptions({kind:"CCI",source:"close",woodies:{role:"slow",...Object.fromEntries(Object.entries(inputs).map(([key,node])=>
      [key,node.type==="checkbox"?node.checked:node.type==="number"?(node.disabled?w[key]:node.valueAsNumber):node.value]))}})
  };
}
function shiftControls(x,host,{kind,editing,prefix="",changed=()=>{}}={}){
  const a="Ichimoku span A",b="Ichimoku span B";
  if(kind?.startsWith("Alligator")){
    const project=x.input(editing?.shiftStyle?.project??!editing,"checkbox");
    host.append(x.field(prefix+"Project lines",project));
    return {enable:active=>{project.disabled=!active.length;},valid:()=>true,
      reset:()=>{project.checked=true;},read:()=>({project:project.checked})};
  }
  if(kind&&kind!==a&&kind!==b)return;
  const initial=editing?.shiftStyle;
  const project=x.input(initial?.project??!editing,"checkbox");
  const lagging=x.input(initial?.lagging??!editing,"checkbox");
  const lagColor=x.input(initial?.lagColor??"#54cc89","color");
  const opacity=x.input(initial?.opacity??18,"number");
  opacity.min=0;opacity.max=100;opacity.step=1;opacity.required=true;
  host.append(x.field(prefix+"Project spans",project));
  if(kind!==b)host.append(x.field(prefix+"Lagging close",lagging),x.field(prefix+"Lagging color",lagColor),
    x.field(prefix+"Cloud opacity (%)",opacity));
  const enable=(active=[kind])=>{
    project.disabled=!active.includes(a)&&!active.includes(b);
    lagging.disabled=opacity.disabled=!active.includes(a);
    lagColor.disabled=lagging.disabled||!lagging.checked;
  };
  lagging.onchange=()=>{lagColor.disabled=!lagging.checked;changed();};
  opacity.oninput=changed;
  if(kind)enable();
  return {
    enable,valid:()=>opacity.disabled||opacity.validity.valid,
    reset(){
      project.checked=true;lagging.checked=true;lagColor.value="#54cc89";opacity.value=18;
      enable();
    },
    read(k){
      if(k!==a&&k!==b)return;
      return spanDisplay({kind:k,source:"close",shiftStyle:{project:project.checked,lagging:lagging.checked,
        lagColor:lagColor.value,opacity:opacity.valueAsNumber}});
    }
  };
}
function channelControls(x,kind,host,saved,prefix=""){
  if(!channelTop(kind))return;
  const color=x.input(saved?.color??"#899bff","color"),opacity=x.input(saved?.opacity??0,"number");
  opacity.min=0;opacity.max=100;opacity.step=1;
  host.append(x.field(prefix+"Channel fill",color),x.field(prefix+"Channel opacity %",opacity),
    x.el("small","Fill requires one matching upper and lower line on the same scale. Set opacity to 0 to turn it off."));
  return {enable(active){color.disabled=opacity.disabled=!active;},read(){
    if(opacity.disabled||opacity.valueAsNumber===0)return;
    return channelStyle(kind,{color:color.value,opacity:opacity.valueAsNumber});
  }};
}
function levelControls(x,kind,host,saved,prefix=""){
  const defaults=oscillatorDefaults(kind);
  if(!defaults)return;
  const enabled=x.input(!!saved,"checkbox"),row=x.bar(),nodes={};
  host.append(x.field(prefix+"Show oscillator levels",enabled),row);
  for(const [key,label] of Object.entries({lower:"Oversold",middle:"Midpoint",upper:"Overbought",color:"Guide color"})){
    const node=nodes[key]=x.input(saved?.[key]??defaults[key],key==="color"?"color":"number");
    if(key!=="color"){
      if(defaults.min!=null){node.min=defaults.min;node.max=defaults.max;}
      node.step="any";
    }
    row.append(x.field(prefix+label,node));
  }
  nodes.fillColor=x.input(saved?.fillColor??"#899bff","color");
  const opacity=nodes.fillOpacity=x.input(saved?.fillOpacity??0,"number");
  opacity.min=0;opacity.max=100;opacity.step=1;
  row.append(x.field(prefix+"Range fill color",nodes.fillColor),x.field(prefix+"Range opacity %",opacity),
    x.el("small","Levels appear only in a lower pane. Set opacity to 0 for lines only."));
  enabled.onchange=()=>{row.hidden=!enabled.checked;};
  enabled.onchange();
  return ()=>enabled.checked?oscillatorLevels(kind,Object.fromEntries(Object.entries(nodes).map(
    ([key,node])=>[key,node.type==="color"?node.value:node.valueAsNumber]))):undefined;
}
function histogramControls(x,kind,host,saved,prefix="",previousClose=false){
  const macd=["MACD histogram","PPO histogram","PVO histogram"].includes(kind);
  if(!macd&&kind!=="Volume")return;
  const fields=macd?[["positiveFalling","Positive falling","#b2dfdb"],["negativeRising","Negative rising","#ffcdd2"],
    ["negativeFalling","Negative falling","#ef5350"]]:[["down","Down candle","#ed7788"]];
  const enabled=x.input(!!saved,"checkbox"),colors=x.bar();
  const previous=macd?null:x.input(previousClose,"checkbox");
  if(previous)host.append(x.field(prefix+"Compare volume colors to previous close",previous));
  host.append(x.field(prefix+"Custom histogram colors",enabled),colors);
  const nodes=fields.map(([key,label,value])=>{
    const node=x.input(saved?.[key]??value,"color");
    colors.append(x.field(prefix+label,node));
    return [key,node];
  });
  colors.append(x.el("small",macd?"Main color applies to positive rising bars. Flat bars use falling colors.":"Main color applies to up and unchanged candles."));
  const refresh=()=>{
    colors.hidden=!enabled.checked;
    for(const [,node] of nodes)node.disabled=enabled.disabled||!enabled.checked;
  };
  enabled.onchange=refresh;
  refresh();
  return {enable(active){enabled.disabled=!active;if(previous)previous.disabled=!active;refresh();},
    usePrevious:()=>previous?.checked,
    read:()=>enabled.checked?Object.fromEntries(nodes.map(([key,node])=>[key,node.value])):undefined};
}
function supportsStroke(kind){
  return !isBooker(kind)&&!["MACD histogram","PPO histogram","PVO histogram","Volume","Up volume","Down volume"].includes(kind);
}
function strokeControls(select,initial){
  const {width,pattern}=studyStroke(initial);
  const size=select(["1","2","3","4"],String(width));
  const dash=select(["Solid","Dashed","Dotted"],pattern);
  return {size,dash,read:()=>size.value==="2"&&dash.value==="Solid"?undefined:
    {width:Number(size.value),pattern:dash.value}};
}
// These conventions differ from the TA-Lib comparison in the study inventory.
function variantNote(kind){
  const detail={
    ATR:"By default the first true range uses high minus low. Skip range waits for a prior close and restarts smoothing after a missing close.",
    ADX:"Full window averages the first DI period. Wilder sum smooths the accumulated changes on the last bar of that period. Both then average trend strength over the ADX smoothing period.",
    "DMI +DI":"Positive movement uses a full window of changes by default. Wilder sum applies the first decay on the last change of that window.",
    "DMI −DI":"Negative movement uses a full window of changes by default. Wilder sum applies the first decay on the last change of that window.",
    CMO:"Rolling sums the last changes. Wilder smooths gains and losses separately after the first full window.",
    "Parabolic SAR":"Close projection uses the second close and can reverse on that bar. Directional movement compares high and low changes and reverses when price touches the stop."
  }[kind];
  return detail;
}
function studySets(x) {
  const {el,bar,field,select,input,btn,c,t}=x;
  const panel=el("details","","nxStudySets"), summary=el("summary","Multi-line studies");
  const menu=select(multiLineStudies.map(([name])=>name));
  const inputs=el("div","","nxStudyParts"),description=el("small");
  const palette=["#58d8b2","#f9be5e","#889bfd","#fa7f92","#c08bff"];
  const extras=bar();
  let parts=[],sharedLength,woodies,more,cloud,hasBasis,setSource,setLevels,smoothingBands,setFill,setOffset;
  function period(value,name,min=1){
    const field=input(value,"number");
    field.min=min;field.max=500;field.step=1;field.required=true;
    field.setAttribute("aria-label",name);
    field.title=name+" ("+min+"–500)";
    field.oninput=refresh;
    return field;
  }
  const add=btn("Add selected lines",()=>{
    const items=parts.filter(p=>p.active.checked).map(({style,length,color,method,price,lines,histogram})=>{
      const n=length?length.valueAsNumber:style.n,params=more.read(style.kind,n);
      const dependent=smoothingBands&&style===parts[1].style;
      const levels=dependent?undefined:setLevels?.();
      const channelFill=channelTop(style.kind)?setFill?.read():undefined;
      const plotOffset=setOffset?averageOffset({kind:style.kind,plotOffset:setOffset.valueAsNumber}):0;
      const shiftStyle=cloud?.read(style.kind),stroke=lines?.read(),histogramColors=histogram?.read();
      return {kind:"study",style:{...style,kind:method?.value??style.kind,
        source:dependent?parts[0].style.id:price?.value||setSource?.value||"close",color:color.value,n,...(params&&{params}),
        ...(plotOffset&&{plotOffset}),...(channelFill&&{channelFill}),...(levels&&{levels}),...(shiftStyle&&{shiftStyle}),...(stroke&&{stroke}),...(histogramColors&&{histogramColors}),
        ...(histogram?.usePrevious()&&{volumePreviousClose:true}),
        ...(woodies?{woodies:style===parts[0].style?woodies.read():{role:"fast"}}:{})},
        pane:style.overlay?undefined:{pane:"p0"}};
    });
    if(smoothingBands?.enabled.checked&&parts[1].active.checked){
      const {overlay}=parts[0].style;
      for(const [i,side] of ["upper","lower"].entries()){
        items.push({kind:"study",style:{id:"band"+i,kind:"Bollinger "+side,
          source:parts[0].style.id,n:parts[1].length.valueAsNumber,overlay,
          color:smoothingBands.color.value,params:{deviations:smoothingBands.deviations.valueAsNumber}},pane:overlay?undefined:{pane:"p0"}});
      }
    }
    if(!items.length)throw Error("Select at least one line");
    const {changes}=planStudies(c,items,{scripts:x.chartScripts(c)});
    applyPlans(x,[{tile:t,patch:changes}]);
    x.show("Studies");
  },true);
  function refresh(){
    setFill?.enable(parts[0].active.checked&&parts.at(-1).active.checked);
    const bands=smoothingBands&&parts[1].active.checked&&smoothingBands.enabled.checked;
    const selected=parts.filter(p=>p.active.checked).length+(bands?2:0);
    const slots=32-(c.nextStudies?.length??0);
    let invalid=false;
    for(const {active,color,length,method,price,lines,histogram} of parts){
      histogram?.enable(active.checked);
      if(lines)lines.size.disabled=lines.dash.disabled=!active.checked;
      if(method)method.disabled=!active.checked;
      if(price)price.disabled=!active.checked;
      color.disabled=!active.checked;
      if(length){
        length.disabled=length===sharedLength?!selected:!active.checked;
        if(active.checked&&!length.validity.valid)invalid=true;
      }
    }
    if(smoothingBands){
      const {enabled,deviations,color}=smoothingBands;
      enabled.disabled=!parts[1].active.checked;
      deviations.disabled=color.disabled=!bands;
      const method=parts[1].method;
      if(bands){
        smoothingBands.previous??=method.value;
        method.value="SMA";
        method.disabled=true;
      }else if(smoothingBands.previous){
        method.value=smoothingBands.previous;
        delete smoothingBands.previous;
      }
    }
    const active=parts.filter(p=>p.active.checked).map(p=>p.style.kind);
    const center=hasBasis?parts[1]:null;
    if(center){
      const basis=more.raw(parts[0].style.kind).basis;
      center.style.kind=basis;
      center.caption.textContent="Basis ("+basis+")";
      center.color.title="Basis ("+basis+") color";
      center.color.setAttribute("aria-label",center.color.title);
    }
    more.enable(active,center?.active.checked?["basis"]:[]);
    cloud?.enable(active);
    extras.hidden=woodies?!parts[0].active.checked:!more.count;
    const badLevel=woodies&&!extras.hidden&&!woodies.valid();
    add.disabled=!selected||selected>slots||invalid||badLevel||!more.valid()||cloud?.valid()===false;
    description.textContent=(parts[0].style.overlay?"On price":"One new pane")+" · "+selected+" selected · "+slots+" slots free";
    const notes=new Set(parts.filter(p=>p.active.checked).map(p=>variantNote(p.style.kind)).filter(Boolean));
    if(notes.size)description.textContent+=" · XA variant · "+[...notes].join(" ");
    if(woodies)description.textContent+=" · HLC3 · Slow CCI owns the histogram and levels";
    else if(more.raw(parts[0].style.kind).price)description.textContent+=" · "+more.raw(parts[0].style.kind).price;
    if(badLevel)description.textContent+=" · Use whole numbers from 2 to 10,000 for the transition bar and 1 to 10,000 for the level";
    if(!more.valid())description.textContent+=" · Check the highlighted study inputs";
    if(menu.value==="Donchian channels"&&selected&&!invalid)
      description.textContent+=" · "+donchianHistory(sharedLength.valueAsNumber,more.raw(parts[0].style.kind).channelWindow);
    if(menu.value==="Ichimoku")description.textContent+=" · Span A controls the fill and lagging close. Shifted lines are visual only.";
    if(menu.value==="Alligator")description.textContent+=" · Each line extends by its offset using known values only.";
    if(parts[0].style.kind==="Period open UTC")description.textContent+=" · UTC hours · Running range from the period open";
    if(invalid)description.textContent+=" · Use whole periods from "+(parts[0].style.kind==="RCI"?2:1)+" to 500";
    if(setOffset&&!setOffset.validity.valid){
      add.disabled=true;
      description.textContent+=" · Use a whole offset from -500 to 500";
    }
    if(smoothingBands)description.textContent+=" · Smoothing uses "+parts[0].style.kind+" values. Adding bands selects SMA.";
    if(bands&&!smoothingBands.deviations.validity.valid){
      add.disabled=true;
      description.textContent+=" · Use 0.01 to 100 standard deviations";
    }
    if(selected>slots)description.textContent+=" · Deselect lines or remove a study";
  }
  menu.onchange=()=>{
    inputs.replaceChildren();
    extras.replaceChildren();
    woodies=menu.value==="Woodies CCI"?woodiesControls(x,extras,woodiesDefaults,refresh):null;
    const lines=multiLineStudies[menu.selectedIndex].slice(1).map(entry=>
      Array.isArray(entry)?entry:[entry,nativeInventory[entry].n]);
    setSource=lines.every(([kind])=>!chartSources.has(kind))?
      select(fields.filter(key=>key!=="volume"),"close"):null;
    if(setSource)inputs.append(field("Set price source",setSource));
    sharedLength=null;
    const smoothed=menu.value===lines[0][0]+" with smoothing";
    smoothingBands=null;
    if(!smoothed&&lines[0][1]!==1&&lines.every(([,n])=>n===lines[0][1])){
      const name=["MACD","PPO","PVO"].includes(lines[0][0])?"Fast length":menu.value==="Pivot points"?"Left bars":lines[0][0]==="Period open UTC"?"Period (hours)":"Set length";
      sharedLength=period(lines[0][1],name);
      const label=el("label",name);
      label.append(sharedLength);
      inputs.append(label);
    }
    hasBasis=["Bollinger Bands","Envelopes","Keltner channels"].includes(menu.value);
    parts=lines.map(([kind,n],i)=>{
      const style={kind,n,source:"close",id:"part"+i,overlay:nativeInventory[kind]?.overlay??!kind.startsWith("Stochastic %"),color:palette[i]};
      if(smoothed)style.overlay=priceAverages.includes(lines[0][0]);
      const optionalBasis=hasBasis&&menu.value!=="Bollinger Bands";
      if(optionalBasis&&i>0)style.color=palette[3-i];
      const active=input(!(optionalBasis&&i===1),"checkbox"),label=el("label"),row=el("div");
      const ribbon=menu.value==="Moving averages";
      if(smoothed&&!i)active.disabled=true;
      const name=smoothed&&i?"Smoothing":ribbon?"MA "+(i+1):woodies?(i?"Fast TCCI":"Slow CCI"):!smoothed&&lines.filter(([other])=>other===kind).length>1?kind+" "+(i+1):kind;
      if(woodies)style.color=i?"#ffc169":"#c3d5ff";
      const color=input(style.color,"color");
      color.setAttribute("aria-label",name+" color");
      color.title=name+" color";
      const length=n===1?null:sharedLength??period(n,name+" length",kind==="RCI"?2:1);
      active.onchange=refresh;
      const caption=document.createTextNode(name);
      label.append(active,caption);
      row.append(label);
      let method,price;
      if(ribbon||(smoothed&&i===1)){
        method=select(priceAverages,kind);
        method.setAttribute("aria-label",name+" type");
        row.append(method);
      }
      if(ribbon||menu.value==="RCI ribbon"){
        price=select([["","Set price"],...fields.filter(key=>key!=="volume")],"");
        price.setAttribute("aria-label",name+" source");
        price.title="Set price follows the shared price source";
        row.style.flexWrap="wrap";
        row.append(price);
      }
      if(length&&length!==sharedLength)row.append(length);
      row.append(color);
      const strokes=supportsStroke(kind)?strokeControls(select,style):null;
      if(strokes){
        const title=hasBasis&&i===1?"Basis":name;
        strokes.size.title=title+" line width";
        strokes.dash.title=title+" line pattern";
        strokes.size.setAttribute("aria-label",strokes.size.title);
        strokes.dash.setAttribute("aria-label",strokes.dash.title);
        row.style.flexWrap="wrap";
        row.append(strokes.size,strokes.dash);
      }
      inputs.append(row);
      const histogram=histogramControls(x,kind,inputs,null,"Set ");
      return {active,style,color,length,caption,method,price,lines:strokes,histogram};
    });
    if(smoothed){
      const enabled=input(false,"checkbox"),deviations=input(2,"number"),color=input("#899bff","color");
      deviations.min=.01;deviations.max=100;deviations.step="any";deviations.required=true;
      enabled.onchange=deviations.oninput=refresh;
      const name=lines[0][0];
      inputs.append(field(name+" Bollinger bands",enabled),field(name+" standard deviations",deviations),field(name+" band color",color));
      smoothingBands={enabled,deviations,color};
    }
    setFill=channelControls(x,lines[0][0],inputs,null,"Set ");
    setOffset=null;
    if(channelTop(lines[0][0])){
      setOffset=input(0,"number");
      setOffset.min=-500;setOffset.max=500;setOffset.step=1;setOffset.required=true;
      setOffset.oninput=refresh;
      inputs.append(field("Set offset (bars)",setOffset),el("small","Moves selected lines and shading. Alerts use the original bars."));
    }
    setLevels=woodies?null:levelControls(x,lines[0][0],inputs,null,"Set ");
    const linked=menu.value==="Ichimoku"?{conversion:parts[0].length,base:parts[1].length}:{};
    more=studyControls(x,extras,woodies?[]:parts.map(p=>p.style),{prefix:"Set ",linked,changed:refresh});
    cloud=["Ichimoku","Alligator"].includes(menu.value)?
      shiftControls(x,extras,{kind:menu.value==="Alligator"?"Alligator":undefined,prefix:"Set ",changed:refresh}):null;
    if(woodies)woodies.refresh();
    else refresh();
  };
  menu.onchange();
  panel.append(summary,bar(field("Study set",menu),add,btn("Reset lines",()=>menu.onchange()),description),inputs,extras);
  return panel;
}
function annualChart(x,output,result,market,months,unit,mean){
  const {el,btn,bar}=x;
  const rows=result.rows.map((row,i)=>({...row,color:["#56e4be","#ffba66","#77a9ff","#ed89b3","#bc9aff","#ded975"][i]??"hsl("+(i*137.508%360)+" 78% 72%)"}));
  if(mean)rows.push({year:"Mean",values:result.average,color:"#f2f7fc"});
  const canvas=el("canvas"),readout=el("div","","nxYearReadout"),line=el("div","","nxYearPlot");
  const extra=Math.max(0,Math.ceil((rows.length-10)/19))*17;
  canvas.width=1920;canvas.height=540+extra*2;
  const ctx=canvas.getContext("2d");
  ctx.scale(2,2);
  const left=93,right=943,top=35+extra,bottom=244+extra,xx=i=>left+(right-left)*i/365;
  let low=0,high=0;
  for(const row of rows)for(const value of row.values)if(value!=null){
    low=Math.min(low,value);high=Math.max(high,value);
  }
  if(low===high){low=-1;high=1;}
  const pad=(high-low)*.04;
  low-=pad;high+=pad;
  const yy=v=>bottom-(v-low)*(bottom-top)/(high-low);
  const fmt=v=>v==null?"—":(v>0?"+":"")+(v!==0&&(Math.abs(v)<.01||Math.abs(v)>=1e6)?v.toExponential(2):v.toFixed(2))+(unit==="%"?"%":"");
  const dateAt=i=>new Date(Date.UTC(2000,0,1+i));
  function paint(index){
    ctx.fillStyle="#0d1722";ctx.fillRect(0,0,960,270+extra);
    ctx.fillStyle="#dcf0f6";ctx.font="600 12px system-ui";ctx.textAlign="left";
    ctx.fillText(market+"   /   Annual change · "+unit+"   /   UTC",12,20,420);
    ctx.font="11px system-ui";ctx.fillStyle="#a0b7c8";
    ctx.strokeStyle="#20303e";ctx.lineWidth=1;
    for(let i=0;i<12;i++){
      const start=(Date.UTC(2000,i,1)-Date.UTC(2000,0,1))/86400000;
      ctx.beginPath();ctx.moveTo(xx(start),top);ctx.lineTo(xx(start),bottom);ctx.stroke();
      ctx.fillText(months[i],xx(start)+2,262+extra);
    }
    ctx.textAlign="right";
    for(let k=0;k<=4;k++){
      const v=low+(high-low)*k/4;
      ctx.fillText(fmt(v),left-8,yy(v)+4,left-14);
      ctx.beginPath();ctx.moveTo(left,yy(v));ctx.lineTo(right,yy(v));ctx.stroke();
    }
    ctx.strokeStyle="#527083";ctx.beginPath();ctx.moveTo(left,yy(0));ctx.lineTo(right,yy(0));ctx.stroke();
    let legend=right,legendY=20;
    for(const row of rows.toReversed()){
      const average=row.year==="Mean";
      ctx.fillStyle=ctx.strokeStyle=row.color;
      if(legend<(legendY===20?490:93)){legend=right;legendY+=17;}
      ctx.fillText(row.year,legend,legendY);legend-=47;
      ctx.setLineDash(average?[5,4]:[]);
      ctx.lineWidth=average?2.2:1.65;
      ctx.beginPath();
      let linked=false;
      for(const [i,v] of row.values.entries()){
        if(v==null){
          if(i!==59||(!average&&new Date(Date.UTC(row.year,1,29)).getUTCMonth()===1))linked=false;
          continue;
        }
        if(linked)ctx.lineTo(xx(i),yy(v));
        else{
          ctx.moveTo(xx(i),yy(v));
          if(row.values[i+1]==null)ctx.fillRect(xx(i)-1.2,yy(v)-1.2,2.4,2.4);
        }
        linked=true;
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    if(index!=null){
      ctx.strokeStyle="#94acbc";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(xx(index),top);ctx.lineTo(xx(index),bottom);ctx.stroke();
      for(const row of rows){
        const v=row.values[index];
        if(v==null)continue;
        ctx.fillStyle=row.color;ctx.beginPath();ctx.arc(xx(index),yy(v),3,0,Math.PI*2);ctx.fill();
      }
    }
  }
  let cursor=result.counts.findLastIndex(n=>n>0);
  function inspect(i){
    cursor=Math.max(0,Math.min(365,i));
    paint(cursor);
    const date=dateAt(cursor);
    readout.replaceChildren(el("strong",months[date.getUTCMonth()]+" "+date.getUTCDate()+" · "+result.counts[cursor]+(result.counts[cursor]===1?" year":" years")));
    for(const row of rows){
      const label=el("span",row.year+"  "+fmt(row.values[cursor]));
      label.style.color=row.color;readout.append(label);
    }
    canvas.setAttribute("aria-valuenow",cursor+1);
    canvas.setAttribute("aria-valuetext",[...readout.children].map(n=>n.textContent).join(" · "));
  }
  canvas.tabIndex=0;canvas.setAttribute("role","slider");
  canvas.setAttribute("aria-label","Annual change by UTC date · "+unit);
  canvas.setAttribute("aria-valuemin","1");canvas.setAttribute("aria-valuemax","366");
  canvas.onpointermove=e=>{
    const r=canvas.getBoundingClientRect();
    const i=Math.round(((e.clientX-r.left)*960/r.width-left)*365/(right-left));
    if(cursor!==i)inspect(i);
  };
  canvas.onkeydown=e=>{
    const i={ArrowLeft:cursor-1,ArrowRight:cursor+1,Home:0,End:365}[e.key];
    if(Number.isInteger(i)){e.preventDefault();inspect(i);}
  };
  const png=btn("Save annual PNG",()=>{
    paint(null);
    const a=el("a");
    a.download="XA-seasonals.png";a.href=canvas.toDataURL("image/png");
    inspect(cursor);a.click();
  });
  line.append(canvas,readout);output.append(line,bar(png,el("small","Hover or use arrow keys to compare dates. Dashed line shows the mean when enabled.")));
  inspect(cursor);
}

function seasonality(x){
  const {c,t,el,field,btn,bar,select,read,store}=x;
  const host=el("details","","nxSeasons"),output=el("div","","nxSeasonGrid");
  const info=el("small"),error=el("small","","nxSeasonError");
  error.setAttribute("role","status");
  const scope=select([["0","All loaded"],["3","3 years"],["5","5 years"],["10","10 years"],["custom","Custom"]],read("seasonYears","0"));
  const chart=select(["Monthly table","Annual lines"],read("seasonChart","Monthly table"));
  const mode=select(["Percent","Absolute"],read("seasonMode","Percent"));
  const mean=x.input(read("seasonMean",true),"checkbox"),start=x.input(read("seasonFrom",""),"number"),end=x.input(read("seasonTo",""),"number");
  const startField=field("First year",start),endField=field("Last year",end);
  for(const control of [start,end]){control.min=1970;control.max=9999;control.step=1;control.placeholder="Any";}
  const colors=x.input(read("seasonColors",true),"checkbox");
  const months="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  let daily=null,before=null,request=null,observed=null,rendered=null;
  const market=c.venue+" · "+c.pair;
  function draw(){
    if(!host.open||!x.live())return;
    observed=t.barRevision;
    const bars=daily??t.bars,now=Math.floor(Date.now()/1000);
    const source=daily?"Daily history":"Chart · "+x.intervalLabel(c.interval);
    const annual=chart.value==="Annual lines",custom=scope.value==="custom";
    const opts={absolute:mode.value==="Absolute",from:custom&&start.value?+start.value:1970,to:custom&&end.value?+end.value:9999};
    const unit=opts.absolute?(c.pair.split("-").at(-1)||"price"):"%";
    startField.hidden=endField.hidden=!custom;
    colors.parentElement.hidden=annual;
    let result;
    try{
      if(!daily&&t.sessionAt)throw Error("Filtered sessions cannot establish complete UTC history. Load daily history for the original market.");
      if(!Number.isInteger(opts.from)||!Number.isInteger(opts.to)||opts.from<1970||opts.to>9999||opts.from>opts.to)
        throw Error("Choose years from 1970 to 9999 in increasing order.");
      result=(annual?annualPaths:monthlyReturns)(bars??[],daily?1440:Number(c.interval),now,custom?0:Number(scope.value),opts);
    }catch(e){
      rendered=null;
      info.textContent=market+" · "+source;
      output.replaceChildren(el("p",e.message));return;
    }
    const span=bars?.length?[bars[0],bars.at(-1)].map(b=>new Date(b.time*1000).toISOString().slice(0,10)).join(" – "):"No history";
    const signature=JSON.stringify([source,span,colors.checked,annual,mean.checked,unit,result.rows]);
    if(signature===rendered)return;
    rendered=signature;
    output.replaceChildren();
    info.textContent=market+" · "+source+" · "+span+" · "+unit;
    const {rows,stats}=result;
    if(!rows.length){
      output.append(el("p",annual?"Annual lines need the previous December 31 close and at least one completed UTC day. Load earlier daily bars.":"No complete months in this range. Load more daily history or widen the year range."));
      return;
    }
    if(annual)return annualChart(x,output,result,market,months,unit,mean.checked);
    const table=el("table"),head=el("thead"),body=el("tbody"),labels=el("tr");
    table.setAttribute("aria-label","Monthly returns in "+(opts.absolute?unit:"percent")+" for "+market);
    for(const label of ["UTC",...months]){
      const th=el("th",label);
      th.scope="col";labels.append(th);
    }
    head.append(labels);table.append(head,body);
    function line(label,values,kind="return"){
      const tr=el("tr"),title=el("th",String(label));
      title.scope="row";tr.append(title);
      values.forEach((v,i)=>{
        const count=kind==="count",up=kind==="positive";
        const formatted=v==null?"—":count?String(v):(!up&&v>0?"+":"")+
          (opts.absolute&&!up&&v!==0&&Math.abs(v)<.01?v.toExponential(3):v.toFixed(up?1:2))+(up||!opts.absolute?"%":"");
        const td=el("td",formatted);
        td.title=months[i]+" · "+label+" · "+(v==null?"Insufficient complete history":formatted);
        if(colors.checked&&v!=null&&!count&&!up&&v!==0){
          td.className=v>0?"nxSeasonGain":"nxSeasonLoss";
          td.style.setProperty("--strength",String(Math.min(.47,.09+Math.abs(v)*.016)));
        }
        tr.append(td);
      });
      body.append(tr);
    }
    for(const [label,key] of [["Mean","mean"],["Median","median"],["Positive","positive"],["Months","count"]])
      if(key!=="mean"||mean.checked)line(label,stats.map(s=>s[key]),key);
    for(const {year,values} of rows)line(year,values);
    output.append(table);
  }
  function cancel(){
    request?.abort();request=null;
  }
  function controls(){
    earlier.hidden=!daily||!before;
    reset.hidden=!daily&&!request;
    load.disabled=earlier.disabled=!!request;
  }
  async function fetchPage(older){
    if(request||!host.open||!x.live())return;
    const owner=request=new AbortController(),query=new URLSearchParams({venue:c.venue,pair:c.pair,interval:1440});
    if(older){query.set("before",before);query.set("earlier","1");}
    controls();error.textContent="Loading daily candles…";
    try{
      const data=await x.api("/api/candles?"+query,{signal:owner.signal});
      if(owner!==request||!x.live())return;
      const page=older?data.bars:data;
      if(!Array.isArray(page))throw Error("Unexpected daily candle response.");
      if(!page.length){
        if(!older)throw Error("Daily history is unavailable for this market.");
        before=data.nextBefore>0&&data.nextBefore<before?data.nextBefore:null;
        error.textContent=before?"No trades in this window. Earlier history may be available.":"No earlier daily candles available.";
        return;
      }
      if(older&&page.at(-1).time>=before)throw Error("Overlapping daily history. Existing rows were kept.");
      const next=older?[...page,...daily]:page;
      monthlyReturns(next,1440,Math.floor(Date.now()/1000));
      daily=next;before=next[0].time;
      error.textContent="";draw();
    }catch(e){
      if(owner===request&&x.live())error.textContent=e.message;
    }finally{
      if(owner===request){request=null;controls();}
    }
  }
  const load=btn("Load daily history",()=>fetchPage(false)),earlier=btn("Earlier daily bars",()=>fetchPage(true)),
    reset=btn("Use chart bars",()=>{cancel();daily=null;before=null;error.textContent="";controls();draw();});
  scope.onchange=()=>{store("seasonYears",scope.value);draw();};
  colors.onchange=()=>{store("seasonColors",colors.checked);draw();};
  for(const [node,key] of [[chart,"seasonChart"],[mode,"seasonMode"],[start,"seasonFrom"],[end,"seasonTo"],[mean,"seasonMean"]])
    node.onchange=()=>{store(key,node===mean?node.checked:node.value);draw();};
  host.append(el("summary","Seasonality · monthly returns and annual lines"),bar(field("Seasonal view",chart),field("Change units",mode),field("Year range",scope),startField,endField,field("Mean",mean),field("Heatmap",colors),
    load,earlier,reset,info),error,output,
    el("small","Monthly change uses the previous month-end close and complete UTC months. Positive is the share above zero. Annual change uses the previous December 31 close. Missing days are excluded from the mean. Daily history leaves the chart unchanged."));
  host.ontoggle=()=>{
    if(host.open)draw();
    else{cancel();error.textContent="";controls();}
  };
  x.dispose(cancel);
  x.every(1500,()=>{if(host.open&&!daily&&observed!==t.barRevision)draw();});
  controls();
  return host;
}

function studies(x) {
  const {
    t,
    c,
    box,
    chartScripts,
    btn,
    el,
    bar,
    field,
    select,
    input,
    save,
    show,
    notice,
  } = x;
  const before = structuredClone({
    nextStudies: c.nextStudies,
    nextPanes: c.nextPanes,
    nextMaxPane: c.nextMaxPane,
  });
  const list = (c.nextStudies ??= []),
    ids = chartScripts(c),
    settings = c.nextPanes ?? {};
  const kind = select(kinds),
    length = input(14, "number"),
    color = input(
      ["#58d8b2", "#f9be5e", "#889bfd", "#fa7f92", "#c08bff"][list.length % 5],
      "color",
    ),
    overlay = input(false, "checkbox");
  const sources = (t.lastPlots?.series ?? []).map(
    (p) => [plotSource(ids[p.layer],p),ids[p.layer] + " · " + p.name],
  );
  const source = select(
    [...fields, ...sources, ...list.map(s=>{
      const name=isNetwork(s.kind)?dailyLabel(s,networkAsset(c.pair)):isBooker(s.kind)?bookerLabel(s):cciLabel(s);
      const shift=s.plotOffset;
      return [s.id,shift?name+" · plot "+(shift>0?"+":"")+shift+" bars · unshifted values":name];
    })],
    "close",
  );
  const strokeInputs=strokeControls(select,list.find(s=>s.id===x.state.editStudy)??{});
  const strokeBar=bar(field("Line width",strokeInputs.size),field("Line pattern",strokeInputs.dash));
  const variant=el("small");
  const advanced=bar();
  let parameters=[],woodies,options,cloud,histogram,readLevels,offset,fill;
  function bookerControls(k,settings){
    parameters=[];
    advanced.replaceChildren();
    advanced.hidden=!isBooker(k);
    if(advanced.hidden)return;
    for(const [key,[label,value,min,max]] of Object.entries(bookerFields[k])){
      const initial=settings?.[key]??value;
      const node=Array.isArray(min)?select(min,initial):input(initial,
        typeof value==="boolean"?"checkbox":typeof value==="string"?"color":"number");
      if(node.type==="number"){node.min=min;node.max=max;node.step=1;}
      parameters.push([key,()=>node.type==="number"?node.valueAsNumber:node.type==="checkbox"?node.checked:node.value]);
      advanced.append(field(label,node));
    }
  }
  const priceAverage=()=>[...priceAverages,"VWAP","VWAP weekly UTC","VWAP upper","VWAP lower"].includes(kind.value);
  const priceInput=()=>fields.includes(source.value)&&source.value!=="volume";
  let placed=false;
  overlay.onchange=()=>{placed=true;};
  source.onchange=()=>{
    if(!placed&&priceAverage())overlay.checked=priceInput();
  };
  function defaults(edit=false){
    const k=kind.value,s=nativeInventory[k];
    strokeBar.hidden=!supportsStroke(k);
    placed=edit;
    if(!edit){
      length.value=primaryPeriod(k);
      overlay.checked=priceAverage()?priceInput():s?.overlay??false;
    }
    if(!edit&&signedBooker(k))color.value="#58d8b2";
    source.disabled=chartSources.has(k)||k==="ATR";
    if(source.disabled)source.value="close";
    length.disabled=!!s&&s.n===1||k==="VWAP";
    const note=["MACD","PPO","PVO"].some(name=>k.startsWith(name))||["Awesome oscillator","Chaikin oscillator"].includes(k)||k.startsWith("Klinger")?"Length sets the fast period":
      k.startsWith("Bollinger")?"Basis MA sets the center. Sample deviation divides by length minus one. VWMA requires volume.":
      k.startsWith("Donchian ")?"Channel window affects calculations and alerts. Plot offset only moves the drawing.":
      k.startsWith("Keltner")?"ATR length and smoothing apply only to ATR. Range smooths high minus low over Length. True range includes gaps without smoothing.":
      k==="Supertrend"?"Wicks tests the high and low against the bands. Touching a band alone does not reverse the trend.":
      k==="Supertrend direction"?"−1 for uptrend, +1 for downtrend. Use a zero crossing for reversals.":
      k==="ADX"?"Length sets the DI period":
      k==="LSMA"?"Positive offsets evaluate earlier on the fitted line. Negative offsets extrapolate from known prices. This changes alert values.":
      k==="ALMA"?"Floor rounds the Gaussian weight center down to a whole bar.":
      k==="Historical volatility"?"Bars per year 0 uses 365 days at the chart interval. Enter 252 for 252 daily observations. Uneven spacing leaves a gap.":
      k==="TRIX log (bp)"?"Change in triple-smoothed log price × 10,000. A missing or nonpositive input restarts smoothing.":
      k.startsWith("Chandelier ")?"Length sets the ATR and extreme windows. Trailing stops hold on a touch and reset on the bar after a close through the stop.":
      k==="KAMA"?"Length sets the efficiency period":
      k==="Ultimate oscillator"?"Length sets the short period":
      k==="RSI divergence"?"Compare consecutive RSI pivots against the source. Spacing counts bars between pivots. Maximum 0 is unlimited. Signals appear after the right bars close (+1 bullish, −1 bearish).":
      k==="Pivot high"||k==="Pivot low"?"Length sets left bars. The pivot appears after the right bars close.":
      k.startsWith("KST")?"Length sets ROC 1":
      k==="Connors RSI"?"Length sets the percentile rank window":
      k.startsWith("Ichimoku span")?"Displacement moves a completed value forward by this many bars":
      k.startsWith("Stochastic %")?"Length sets the high and low range. K and D default to simple averages. D smooths the selected K output.":
      k.startsWith("Stochastic RSI")?"Length sets the Wilder RSI period. K smooths its position in the RSI range. D smooths K.":
      k==="ATR"?"RMA uses Wilder smoothing. True range includes gaps from the previous close.":
      k.startsWith("VWAP")?"Reset at the selected UTC boundary. Weeks start Monday.":k==="Coppock"?"Length sets the WMA of the two rates of change":"";
    const detail=k==="Lunar illumination %"?"Mean lunar cycle estimate at bar open":
      k==="Chop zone angle"?"EMA slope in degrees, scaled by the high-low range":
      k==="Relative volatility index"?"Each series is smoothed separately before averaging the indices":
      k==="Relative volume"?"Candle volume divided by its moving average":
      s?.reference===118?"Length in UTC hours · Use a chart interval that divides the period":note;
    bookerControls(k,edit?editing?.booker:null);
    const requirement=k==="RSI divergence"||k.startsWith("Donchian ")?el("small"):null;
    function showRequirement(){
      if(k==="Relative volatility index"){
        source.disabled=options.raw(k).volatilityInput==="High and low";
        return;
      }
      if(!requirement)return;
      if(k.startsWith("Donchian ")){
        requirement.textContent=donchianHistory(length.valueAsNumber,options.raw(k).channelWindow);
        return;
      }
      const n=length.valueAsNumber;
      try{
        if(!Number.isInteger(n)||n<1||n>500)throw Error("Choose a whole RSI length from 1 to 500");
        const bars=divergenceHistory(n,options.raw(k));
        requirement.textContent="Two pivots need at least "+bars+" consecutive source bars.";
      }catch(error){requirement.textContent=error.message;}
    }
    options=studyControls(x,advanced,edit&&editing.woodies?[]:[{kind:k,n:+length.value}],{saved:edit?editing.params:undefined,changed:showRequirement});
    if(k==="Relative volatility index")showRequirement();
    length.oninput=requirement?showRequirement:null;
    if(requirement){
      advanced.append(requirement);
      showRequirement();
    }
    cloud=shiftControls(x,advanced,{kind:k,editing:edit?editing:undefined});
    histogram=histogramControls(x,k,advanced,edit?editing.histogramColors:null,"",edit&&editing.volumePreviousClose===true);
    readLevels=k==="CCI"&&editing?.woodies?null:levelControls(x,k,advanced,edit?editing.levels:null);
    offset=null;
    if(supportsOffset(k)){
      offset=input(edit?editing.plotOffset??0:0,"number");
      offset.min=-500;offset.max=500;offset.step=1;
      advanced.append(field("Offset (bars)",offset),el("small","Positive moves right, negative moves left. Linked studies and alerts use the original bars."));
    }
    fill=channelControls(x,k,advanced,edit?editing.channelFill:undefined);
    if(histogram||readLevels||offset||fill)advanced.hidden=false;
    if(options.count){
      advanced.hidden=false;
      advanced.append(btn("Reset inputs",()=>{
        const current=kind.value;
        length.value=primaryPeriod(current);
        options.reset(studyParameters(current,+length.value));
        cloud?.reset();
        showRequirement();
      }));
    }
    woodies=undefined;
    if(k==="CCI"&&editing?.woodies){
      advanced.hidden=editing.woodies.role!=="slow";
      if(!advanced.hidden){
        woodies=woodiesControls(x,advanced,editing.woodies);
        woodies.refresh();
      }
    }
    const convention=variantNote(k);
    variant.textContent=[source.disabled?"Uses chart bars":null,bookerHelp[k]??detail,convention&&"XA variant",convention].filter(Boolean).join(" · ");
    if(k==="CCI"&&editing?.woodies)variant.textContent=cciLabel(editing)+" · Typical price · Histogram and levels appear only in a lower pane";
  }
  kind.onchange=()=>defaults();
  const refresh = () => {
    x.recordChartEdit(t, before);
    save();
    x.renderStyledPlots(t);
    show("Studies");
  };
  const edit = x.state.editStudy;
  delete x.state.editStudy;
  const editing = list.find((s) => s.id === edit);
  const syncAll=input(false,"checkbox");
  if(editing){
    const label=field("Sync matching studies on all charts",syncAll);
    label.title="Update unlocked copies with the same inputs and source. Separate lengths and duplicate lines stay independent.";
    box.append(label);
  }
  function commitSpecial(draft,validate){
    const sync=x.settings.sync["Indicator settings"];
    const targets=[t,...x.tiles().filter(tile=>tile!==t&&(syncAll.checked||sync&&x.sameChartGroup(t.i,tile.i)))];
    const groups=layoutStudies(targets.map(tile=>[tile.i,x.cell(tile.i)]));
    const match=groups.find(g=>g.members.get(t.i)?.id===editing.id);
    if(match?.members.get(t.i)!==editing)throw Error("Chart changed · reopen study settings");
    const plans=[];
    for(const tile of targets){
      const dest=x.cell(tile.i),prior=match.members.get(tile.i);
      if(!prior||lockedItem(dest,"n/"+prior.id))continue;
      try{
        const study={...structuredClone(draft),id:prior.id,hidden:prior.hidden,intervals:prior.intervals};
        validate(dest,tile,study);
        const changed=dest.nextStudies.map(s=>s===prior?study:s);
        studyOrder(changed,(_,ref)=>chartScripts(dest).includes(ref.id));
        plans.push({tile,patch:{nextStudies:changed}});
      }catch(error){throw Error("Chart "+(tile.i+1)+" · "+error.message);}
    }
    applyPlans(x,plans);
    show("Studies");
    notice("Updated "+plans.length+" matching chart"+(plans.length===1?"":"s"));
  }
  if(editing&&isContract(editing.kind)){
    box.append(contractPanel(x,editing,refresh,commitSpecial));
    return;
  }
  if(editing&&isDelta(editing.kind)){
    box.append(deltaPanel(x,editing,refresh,commitSpecial));
    return;
  }
  if(editing && isNetwork(editing.kind)){
    box.append(networkPanel(x,editing,before,commitSpecial));
    return;
  }
  if (editing) {
    kind.value = editing.kind;
    length.value = editing.n;
    color.value = editing.color;
    source.value = sources.find(([,label])=>label===editing.source)?.[0]??editing.source;
    if(!source.value)source.add(new Option("Missing · "+editing.source,editing.source,true,true));
    overlay.checked = editing.overlay;
  }
  defaults(!!editing);
  box.append(variant,advanced,strokeBar,
    bar(
      field("Study", kind),
      field("Length", length),
      field("Source", source),
      field("Color", color),
      field("On price", overlay),
      btn(
        editing ? "Update study" : "Add study",
        () => {
          const n = +length.value;
          if (
            !Number.isInteger(n) ||
            n < 1 ||
            n > 500 ||
            (!editing && list.length >= 32)
          )
            throw Error("Use 1–500 periods and up to 32 studies");
          const draft = {
            kind: kind.value,
            n,
            source: kind.value==="Relative volatility index"&&source.disabled?"close":source.value,
            color: color.value,
            overlay: overlay.checked,
          };
          if(offset){
            const value=averageOffset({kind:draft.kind,plotOffset:offset.valueAsNumber});
            if(value)draft.plotOffset=value;
          }
          const channelFill=fill?.read();
          if(channelFill)draft.channelFill=channelFill;
          const levels=readLevels?.();
          if(levels)draft.levels=levels;
          const histogramColors=histogram?.read();
          if(histogramColors)draft.histogramColors=histogramColors;
          if(histogram?.usePrevious())draft.volumePreviousClose=true;
          const stroke=strokeInputs.read();
          if(!strokeBar.hidden&&stroke)draft.stroke=stroke;
          draft.binding=sourceBinding(draft.source);
          if(options.count)draft.params=options.read(draft.kind,n);
          if(cloud)draft.shiftStyle=cloud.read(draft.kind);
          if(isBooker(draft.kind))draft.booker=bookerOptions(draft.kind,n,Object.fromEntries(parameters.map(([key,get])=>[key,get()])));
          else if(editing?.booker)draft.booker=undefined;
          if(editing?.woodies)draft.woodies=draft.kind==="CCI"?(woodies?.read()??{role:"fast"}):undefined;
          if(editing&&lockedItem(c,"n/"+editing.id))throw Error("Unlock this study before editing");
          const update=(s,source)=>{
            const updated={...s,...structuredClone(draft),source,binding:sourceBinding(source)};
            if(!options.count)delete updated.params;
            if(!cloud)delete updated.shiftStyle;
            if(!draft.levels)delete updated.levels;
            if(!draft.stroke)delete updated.stroke;
            if(!draft.plotOffset)delete updated.plotOffset;
            if(!draft.channelFill)delete updated.channelFill;
            if(!draft.histogramColors)delete updated.histogramColors;
            if(!draft.volumePreviousClose)delete updated.volumePreviousClose;
            return updated;
          };
          const next=editing?list.map(s=>s===editing?update(s,draft.source):s):[...list,{...draft,id:crypto.randomUUID()}];
          studyOrder(next,key=>sources.some(([value,name])=>key===value||key===name));
          if(editing&&(syncAll.checked||x.settings.sync["Indicator settings"])){
            const targets=x.tiles().filter(tile=>tile===t||syncAll.checked||x.sameChartGroup(t.i,tile.i));
            const groups=layoutStudies([t,...targets.filter(tile=>tile!==t)].map(tile=>[tile.i,x.cell(tile.i)]));
            const match=groups.find(g=>g.members.get(t.i)?.id===editing.id);
            if(!match||match.members.get(t.i)!==editing)throw Error("Chart changed · reopen study settings");
            const parent=groups.find(g=>g.members.get(t.i)?.id===draft.source);
            const plans=[];
            for(const tile of targets){
              const dest=x.cell(tile.i),prior=match.members.get(tile.i);
              if(!prior||lockedItem(dest,"n/"+prior.id))continue;
              if(tile===t){plans.push({tile,patch:{nextStudies:next}});continue;}
              try{
                let root=parent;
                while(root?.parent)root=root.parent;
                const ref=sourceBinding(root?.style.source??draft.source);
                const plan=planPineSync(x,t,tile,[],ref.kind==="pine"?[ref.id]:[]);
                let localSource=parent?parent.members.get(tile.i)?.id:draft.source;
                if(parent&&!localSource){
                  const byId=new Map();
                  const added=planStudySelection(dest,tile.i,new Set([parent]),{copy:false,scripts:plan.layers,byId});
                  Object.assign(plan.patch,added);
                  localSource=byId.get(parent.key);
                }
                const changed=(plan.patch.nextStudies??dest.nextStudies).map(s=>s.id===prior.id?update(s,localSource):s);
                studyOrder(changed,(_,ref)=>plan.layers.includes(ref.id));
                plan.patch.nextStudies=changed;
                plans.push(plan);
              }catch(error){throw Error("Chart "+(tile.i+1)+" · "+error.message);}
            }
            applyPlans(x,plans);
            show("Studies");
            notice("Updated "+plans.length+" matching chart"+(plans.length===1?"":"s"));
            return;
          }
          c.nextStudies=next;
          refresh();
        },
        true,
      ),
      btn("Pine library", () => document.getElementById("indicators").click()),
      btn("Pine Studio", () => document.getElementById("pineStudio").click()),
    ),
  );
  if(!editing)box.append(studySets(x),deltaPanel(x,null,refresh),contractPanel(x,null,refresh),seasonality(x),ratingsPanel(x),networkPanel(x,null,before),financialPanel(x));
  const templates=x.read("templates",{}),name=input("My studies"),template=select(Object.keys(templates)),
    mode=select(["Merge","Replace"]),review=el("div","","nxStudyReview");
  const indicators=()=>x.snapshotObjects(t,x.treeItems(t).filter(item=>item.kind==="indicator"));
  const fingerprint=()=>JSON.stringify([c.nextStudies,c.nextPanes,c.treeMeta,indicators()]);
  const preview=async()=>{
    const preset=templates[template.value],method=mode.value,prior=fingerprint();
    if(!preset)throw Error("Choose a saved template");
    const catalog=await dependencies(x.api,preset.items??[]);
    if(!x.live()||prior!==fingerprint()||method!==mode.value||preset!==templates[template.value])return;
    const plan=templateReview(c,preset,method,indicators(),catalog);
    review.replaceChildren(el("p",method+" · "+(preset.list?.length??0)+" studies · "+(preset.items?.length??0)+" indicators"));
    if(plan.issues.length){for(const issue of plan.issues)review.append(el("p",issue,"nxBad"));return;}
    const apply=btn("Apply to chart",async()=>{
      const check=await dependencies(x.api,preset.items??[]);
      if(!x.live())return;
      if(prior!==fingerprint()||method!==mode.value||preset!==templates[template.value])throw Error("Chart changed · preview again");
      const verified=templateReview(c,preset,method,indicators(),check);
      if(verified.issues.length){review.replaceChildren(el("p",verified.issues.join(" · "),"nxBad"));return;}
      applyPlans(x,[{tile:t,patch:verified.changes,items:preset.items}]);
      show("Studies");
    },true);
    review.append(el("p",method==="Replace"?"Replace the current studies, Pine layers and visible range indicators.":"Keep existing layers and add new instances."),apply);
  };
  template.onchange=mode.onchange=()=>review.replaceChildren();
  box.append(bar(field("Template name",name),btn("Save template",async()=>{
      const key=name.value.trim();
      if(!key||Object.hasOwn(Object.prototype,key)||key.length>80)throw Error("Choose a name of 1–80 characters");
      const items=indicators(),prior=fingerprint();
      const {issues,versions}=await dependencies(x.api,items);
      if(!x.live())return;
      if(fingerprint()!==prior)throw Error("Chart changed · save again");
      if(issues.length)throw Error(issues.join(" · "));
      studyOrder(list,(_,ref)=>ids.includes(ref.id));
      templates[key]={version:2,list,settings,items,versions,meta:c.treeMeta};
      x.store("templates",templates);show("Studies");
    }),field("Saved",template),field("Template action",mode),btn("Preview template",preview),
    btn("Sync indicators across all charts",()=>{
      const items=x.treeItems(t).filter(o=>o.kind==="study");
      const required=items.map(o=>sourceBinding(o.style.source)).filter(ref=>ref.kind==="pine").map(ref=>ref.id);
      const plans=x.tiles().filter(tile=>tile!==t).map(tile=>{
        try{
          const plan=planPineSync(x,t,tile,[],required);
          const {changes}=planStudies(x.cell(tile.i),items,{replace:true,scripts:plan.layers});
          Object.assign(plan.patch,changes);
          return plan;
        }catch(error){throw Error("Chart "+(tile.i+1)+" · "+error.message);}
      });
      applyPlans({...x,beginEdit:(targets,ids)=>x.beginEdit(targets,ids,null,undefined,[],t.i)},plans);
      notice("Updated "+plans.length+" other charts");
    })),review);
  if (t.nextError) box.append(el("p", t.nextError));
  if(t.networkNotes?.length)box.append(el("p",t.networkNotes.join(" · "),"nxBad"));
  if (t.axisWarning) box.append(el("p", t.axisWarning));
  const rows = [
    ...ids.map((id) => ({ id, name: id.split("/").at(-1), pine: true })),
    ...list.map((s) => ({ ...s, name: isNetwork(s.kind)?dailyLabel(s,networkAsset(c.pair)):isBooker(s.kind)?bookerLabel(s):cciLabel(s) })),
  ].sort((a,b)=>(settings[a.id]?.rank??100)-(settings[b.id]?.rank??100));
  if (!rows.length) {
    box.append(
      el(
        "p",
        "Add a study to edit its pane, independent axis, height and display precision.",
      ),
    );
    return;
  }
  const alertable=new Set(historicalStudies(list).map(s=>s.id));
  const controls = rows.map((s, i) => {
    const p = settings[s.id] ?? {};
    const locked=lockedItem(c,(s.pine?"i/":"n/")+s.id);
    const pane = select(
      [
        ["", "Default"],
        ["price", "Price"],
        ...Array.from({ length: 12 }, (_, i) => ["p" + i, "Pane " + (i + 1)]),
      ],
      p.pane,
    );
    const side = select(["right", "left"], p.side),
      mode = select(["linear", "log", "percent", "indexed"], p.mode),
      digits = input(p.digits ?? 4, "number"),
      height = input(p.weight ?? 1, "number"),
      rank = input(p.rank ?? i + 1, "number"),
      hideAxis = input(p.hideAxis, "checkbox"),
      inverse = input(p.inverted, "checkbox");
    const action = s.pine
      ? btn("Inputs", () => x.indicatorSettings(t, s.id))
      : btn("Remove", () => {
          if (list.some((v) => v.source === s.id))
            throw Error("Remove dependent studies first");
          c.nextStudies = list.filter((v) => v.id !== s.id);
          delete settings[s.id];
          refresh();
        });
    const hidden = s.pine ? x.plotStyle(s.id, t.i).hidden : s.hidden;
    const hide = btn(hidden ? "Show" : "Hide", () => {
      if (s.pine)
        x.editObjects(
          t,
          x.treeItems(t).filter((o) => o.id === s.id),
          "hidden",
          !hidden,
        );
      else list.find((v) => v.id === s.id).hidden = !hidden;
      refresh();
    });
    const actions = [action, hide];
    if (t.nextPaneSlots?.has(s.id))
      actions.push(
        btn(c.nextMaxPane ? "Restore" : "Maximize", () => {
          c.nextMaxPane = c.nextMaxPane ? undefined : (p.pane ?? s.id);
          refresh();
        }),
      );
    if (!s.pine) {
      actions.unshift(
        btn("Edit", () => {
          x.state.editStudy = s.id;
          show("Studies");
        }),
        ...(alertable.has(s.id)?[btn("Alert", () => {
          x.state.study = s;
          show("Alerts");
        })]:[]),
      );
      if (lockedItem(c,"n/" + s.id))
        actions.forEach((b) => (b.disabled = true));
    }
    if(locked)for(const input of [pane,side,mode,digits,height,rank,inverse,hideAxis,...actions])input.disabled=true;
    return {
      s,
      pane,
      side,
      mode,
      digits,
      height,
      rank,
      inverse,
      hideAxis,
      row: [s.name, pane, side, mode, digits, height, rank, inverse, hideAxis, actions],
    };
  });
  const paneTable = x.table(
    [
      "Series",
      "Pane",
      "Scale",
      "Mode",
      "Decimals",
      "Height ×",
      "Display order",
      "Invert",
      "Hide axis",
      "",
    ],
    controls.map((o) => o.row),
  );
  let drag;
  const ordered = () => [...paneTable.tBodies[0].rows];
  for (const [index, row] of ordered().entries()) {
    const grip = row.cells[0];
    grip.draggable = true;
    grip.style.cursor = "grab";
    grip.prepend("⠿ ");
    row.dataset.index = index;
    grip.tabIndex=0;
    grip.title = "Drag or press Alt + ↑ / ↓ to reorder, then apply pane settings";
    grip.setAttribute("aria-keyshortcuts","Alt+ArrowUp Alt+ArrowDown");
    grip.onkeydown=e=>{
      if(!e.altKey||!["ArrowUp","ArrowDown"].includes(e.key))return;
      e.preventDefault();
      e.stopPropagation();
      const down=e.key==="ArrowDown", sibling=down?row.nextElementSibling:row.previousElementSibling;
      if(!sibling)return;
      if(down)sibling.after(row);else sibling.before(row);
      ordered().forEach((r,i)=>controls[r.dataset.index].rank.value=i+1);
      grip.focus();
    };
    grip.ondragstart = () => (drag = row);
    row.ondragover = (e) => e.preventDefault();
    row.ondrop = (e) => {
      e.preventDefault();
      if (!drag || drag === row) return;
      if (drag.rowIndex < row.rowIndex) row.after(drag);
      else row.before(drag);
      ordered().forEach(
        (r, i) => (controls[r.dataset.index].rank.value = i + 1),
      );
      drag = null;
    };
  }
  box.append(
    paneTable,
    bar(
      btn(
        "Apply pane settings",
        () => {
          const next = {},
            axes = new Map();
          for (const {
            s,
            pane,
            side,
            mode,
            digits,
            height,
            rank,
            inverse,
            hideAxis,
          } of controls) {
            if (
              !Number.isInteger(+digits.value) ||
              +digits.value < 0 ||
              +digits.value > 12 ||
              !(+height.value > 0 && +height.value <= 20) ||
              !(+rank.value >= 0)
            )
              throw Error("Check height, precision and order");
            const key = (pane.value || s.id) + "/" + side.value,
              signature = mode.value + inverse.checked + hideAxis.checked;
            if (
              (pane.value !== "price" || side.value!==t.series.options().priceScaleId) &&
              axes.has(key) &&
              axes.get(key) !== signature
            )
              throw Error(
                "Use the same mode on a shared axis or select the other side",
              );
            axes.set(key, signature);
            if(lockedItem(c,(s.pine?"i/":"n/")+s.id)){if(settings[s.id])next[s.id]=settings[s.id];continue;}
            next[s.id] = {
              pane: pane.value || undefined,
              side: side.value,
              mode: mode.value,
              digits: +digits.value,
              weight: +height.value,
              rank: +rank.value,
              inverted: inverse.checked,
              hideAxis: hideAxis.checked,
            };
          }
          c.nextPanes = next;
          refresh();
        },
        true,
      ),
      btn("Reset panes", () => {
        if(rows.some(s=>lockedItem(c,(s.pine?"i/":"n/")+s.id)))throw Error("Unlock studies before resetting all panes");
        delete c.nextMaxPane;
        delete c.nextPanes;
        refresh();
      }),
    ),
  );
}
function data(x) {
  const { box, t, c, el, bar, btn, fmt } = x;
  let pin = null;
  const rows = el("div"),
    clock = el("b"),
    control = btn("Pin candle", () => {
      pin = pin == null ? cursorTime(t) : null;
      control.textContent = pin == null ? "Pin candle" : "Unpin";
      update();
    });
  box.append(
    bar(
      control,
      clock,
      btn("View studies", () => x.show("Studies")),
    ),
    signalFiles(x),
    rows,
  );
  let last = "";
  function update() {
    const time=pin??cursorTime(t);
    const list=dataRows(t,c,time).map(row=>[row.name,row.source,row.text]);
    const key=JSON.stringify([time,list]);
    if(key===last)return;
    last=key;
    clock.textContent=time!=null?new Date(time*1000).toISOString():"Waiting for candles";
    rows.replaceChildren(x.table(["Field", "Source or pane", "Value"], list));
  }
  update();
  x.every(100, update);
}
function objects(x) {
  const {
    box,
    t,
    el,
    field,
    bar,
    input,
    btn,
    select,
    treeItems,
    drawings,
    editObjects,
    show,
    c,
  } = x;
  const items = treeItems(t),
    selected = new Set();
  const path = input("Levels/Intraday"),
    color = input("#51d899", "color");
  let dragging = null;
  function change(field, value) {
    editObjects(
      t,
      items.filter((o) => selected.has(o.key)),
      field,
      value,
    );
    show();
  }
  box.append(
    bar(
      field("Nested folder", path),
      btn("Group", () => change("folder", path.value.trim())),
      btn("Ungroup", () => change("folder", "")),
      btn("Lock", () => change("locked", true)),
      btn("Unlock", () => change("locked", false)),
      btn("Hide", () => change("hidden", true)),
      btn("Show", () => change("hidden", false)),
      field("Stroke", color),
      btn("Apply stroke", () => {
        drawings.change((rows) =>
          rows.map((d) =>
            selected.has("d/" + d.id) && !d.locked && !t.groupState?.(d).locked
              ? { ...d, style: { ...d.style, lineColor: color.value } }
              : d,
          ),
        );
        show();
      }),
      btn("Undo drawing", () => {
        drawings.rewind(0);
        show();
      }),
      btn("Redo", () => {
        drawings.rewind(1);
        show();
      }),
    ),
  );

  const folders = new Set([""]);
  for (const o of items) {
    let p = "";
    for (const part of o.folder.split("/").filter(Boolean)) {
      p = p ? p + "/" + part : part;
      folders.add(p);
    }
  }
  const checks = new Map(),
    body = el("div");
  let anchor;
  for (const folder of [...folders].sort()) {
    const children = items.filter(
      (o) =>
        !folder || o.folder === folder || o.folder.startsWith(folder + "/"),
    );
    const parent = input(false, "checkbox"),
      title = el("b", folder || "All objects");
    parent.onchange = () => {
      for (const o of children) {
        checks.get(o.key).checked = parent.checked;
        if (parent.checked) selected.add(o.key);
        else selected.delete(o.key);
      }
    };
    const head = bar(parent, title, el("span", String(children.length)));
    head.ondragover = (e) => e.preventDefault();
    head.ondrop = (e) => {
      e.preventDefault();
      if (dragging) {
        selected.add(dragging);
        change("folder", folder);
      }
    };
    body.append(head);
    const own = items.filter((o) => o.folder === folder);
    if (!own.length) continue;
    const rows = own.map((o) => {
      const k = input(false, "checkbox");
      checks.set(o.key, k);
      k.onclick = (e) => {
        const i = items.indexOf(o),
          first = e.shiftKey && anchor != null ? anchor : i;
        for (const item of items.slice(
          Math.min(i, first),
          Math.max(i, first) + 1,
        )) {
          checks.get(item.key).checked = k.checked;
          if (k.checked) selected.add(item.key);
          else selected.delete(item.key);
        }
        anchor = i;
      };
      const actions = [];
      if (o.kind === "drawing") {
        actions.push(
          btn("Edit", () => drawings.context(o.style, 120, 100)),
          btn("Alert", () => {
            x.state.drawing = o.style;
            show("Alerts");
          }),
        );
      }
      const name = el("span", o.name);
      name.draggable = true;
      name.ondragstart = () => {
        dragging = o.key;
      };
      name.ondragover = (e) => e.preventDefault();
      name.ondrop = (e) => {
        e.preventDefault();
        if(dragging&&dragging!==o.key){
          if(!selected.has(dragging)){selected.clear();selected.add(dragging)}
          x.editTree(t,model=>model.move([...selected],model.find(o.key).parentId,o.key));
          show();
        }
      };
      return [
        k,
        name,
        o.kind,
        o.locked ? "Locked" : "",
        o.hidden ? "Hidden" : "Visible",
        actions,
      ];
    });
    body.append(
      x.table(["", "Drag name", "Kind", "Lock", "Visibility", ""], rows),
    );
  }
  box.append(body);
  box.prepend(scopeControls(x));
}
async function layouts(x) {
  const {
    c,
    t,
    box,
    settings,
    btn,
    bar,
    input,
    select,
    field,
    el,
    read,
    store,
    openWorkspace,
    snapshotWorkspace,
    api,
    post,
  } = x;
  localLayouts(x);
  x.preferencesPanel?.(x);
  x.windowPanel?.(x);
  const profileName = input("Default"),
    history = el("div");
  let rev = null, generation = 0;
  function invalidate(){
    generation++;
    rev=null;
    history.replaceChildren();
  }
  const profileUrl=name=>"/api/next/profile?name="+encodeURIComponent(name);
  const load = async () => {
    invalidate();
    const request=generation,name=profileName.value;
    const versions=await api(profileUrl(name));
    if(request!==generation||name!==profileName.value)return;
    rev = versions[0]?.rev ?? 0;
    history.replaceChildren(
      x.table(
        ["Revision", "Saved", ""],
        versions.map((v) => [
          v.rev,
          x.date(v.stamp),
          btn("Restore", () => {
            if(request!==generation||name!==profileName.value)return;
            const suffix=" r"+v.rev+" "+crypto.randomUUID();
            openWorkspace(name.slice(0,60-suffix.length)+suffix,v.body,true);
          }),
        ]),
      ),
    );
  };
  profileName.oninput=invalidate;
  async function update(data){
    const name=profileName.value;
    invalidate();
    const request=generation;
    await post(profileUrl(name),data);
    if(request===generation&&name===profileName.value)await load();
  }
  box.append(
    el("h4", "Local server profiles · last three revisions"),
    bar(
      field("Profile", profileName),
      btn("Load history", load),
      btn("Remove revisions",async()=>{
        if(!rev)throw Error("Load a saved profile first");
        if(!confirm(document.documentElement.lang==="en"?"Remove all local revisions of "+profileName.value+"?":uiText("Remove revisions")+" · "+uiText("Local")+" · "+profileName.value+"?"))return;
        await update({rev,remove:true});
      }),
      btn("Save revision", async () => {
        if (rev === null) throw Error("Load this profile before saving");
        await update({rev,body:snapshotWorkspace()});
      }),
    ),
    history,
  );
  const {entries:previous,warnings}=x.recovery.recent();
  box.append(bar(btn("Create checkpoint",()=>{x.checkpointWorkspace();x.show()}),el("small",warnings.join(" · "))));

  if (previous.length)
    box.append(
      el("h4", "Automatic recovery"),
      x.table(
        ["Saved", "Layout", ""],
        previous.map((r) => [
          x.date(r.time),
          r.body.layout,
          btn("Recover", () =>
            x.openRecoveredWorkspace(r.time, r.body),
          ),
        ]),
      ),
    );
  await load();
}
function preferences(x){controls(x,restoreTheme)}
export function restoreTheme(){
  let saved;
  try{saved=JSON.parse(localStorage.getItem("xa.next.theme")||"{}")}catch{}
  paintTheme(saved);
  const aside = document.querySelector("main aside"),
    width = Number(localStorage.getItem("xa.next.width"));
  if (width > 0) aside.style.width = "min(" + width + "px, 60vw)";
}
export const chartViews = {
  Chart: chart,
  Studies: studies,
  Data: data,
  Objects: objects,
  Layouts: layouts,
  Settings: preferences,
};
