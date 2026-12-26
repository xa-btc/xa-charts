import { theme } from "./interface.mjs";

export const presets = {
  Dark: {
    bg: "#0e151d",
    ink: "#e2eaf3",
    accent: "#72deb1",
    surface: "#172534",
    grid: "#243444",
    muted: "#a1b3c6",
    line: "#394959",
    chart: "#0b121b",
  },
  Light: {
    bg: "#f6f8fc",
    ink: "#12243a",
    accent: "#076145",
    surface: "#e3ebf4",
    grid: "#e0e7ef",
    muted: "#475d72",
    line: "#b4c4d4",
    chart: "#ffffff",
  },
};
for (const [name, hue, accent] of [
  ["Ocean",207,"#5bcaff"], ["Forest",148,"#7ee3a0"],
  ["Violet",270,"#ca9aff"], ["Rose",337,"#ff92bf"],
  ["Ember",15,"#ff9970"], ["Honey",43,"#ffce66"],
  ["Lagoon",179,"#48e3dc"], ["Indigo",235,"#a7aeff"],
]) {
  const shade = light => {
    const f = n => {
      const k=(n+hue/30)%12;
      return Math.round(255*light*(1-.39*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,"0");
    };
    return "#"+f(0)+f(8)+f(4);
  };
  presets[name]={...presets.Dark,accent,bg:shade(.09),surface:shade(.15),
    chart:shade(.065),grid:shade(.135),line:shade(.25)};
}
export function themePicker(node, store) {
  node.add(new Option("Default",""));
  for(const [name,colors] of Object.entries(presets)){
    const option=new Option(name,name);
    option.style.backgroundColor=colors.bg;
    option.style.color=colors.accent;
    node.add(option);
  }
  node.add(new Option("Custom","custom",false,false));
  node.lastChild.disabled=true;
  node.onchange=()=>{
    const colors=presets[node.value]??{};
    store("theme",colors);
    paintTheme(colors);
  };
}
function brightness(hex) {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function valid(input) {
  if (!input || Array.isArray(input) || typeof input !== "object")
    throw Error("Choose a theme object");
  const v = theme(presets.Dark, input);
  for (const name of ["bg", "surface", "chart"]) {
    const a = brightness(v[name]),
      b = brightness(v.ink);
    if ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5)
      throw Error("Increase text contrast against " + name);
  }
  return v;
}
export function paintTheme(input) {
  const node = document.documentElement;
  let colors;
  try {
    if (input && Object.keys(input).length) colors = valid(input);
  } catch {}
  const light = colors && brightness(colors.bg) > 0.4;
  if (colors) node.dataset.xaTheme = light ? "light" : "dark";
  else delete node.dataset.xaTheme;
  for (const key in presets.Dark)
    node.style.setProperty("--nx-" + key, colors?.[key] ?? "");
  for (const key of ["line", "muted", "green"])
    node.style.setProperty(
      "--" + key,
      colors?.[key === "green" ? "accent" : key] ?? "",
    );
  const picker=document.getElementById("quickTheme");
  if(picker) picker.value=colors ? (Object.keys(presets).find(name=>
    Object.entries(presets[name]).every(([key,value])=>colors[key]===value))??"custom") : "";
  window.dispatchEvent(new Event("xa-theme"));
}
export const defaultKeys = {
  "Alt+Shift+D": "Data",
  "Alt+Shift+P": "Paper",
  "Alt+B": "Replay",
};
export const shortcuts = {
  "Chart · Undo": "undo",
  "Chart · Redo": "redo",
  "Chart · Reset view": "#resetChart",
  "Chart · Maximize": "#focusChart",
  "Chart · Indicators": "#indicators",
  "Chart · Compare": "#compareMarkets",
  "Chart · Status line": "#toggleStatus",
  "Chart · Appearance": "#chartSettings",
  "Drawing · Toolbar": "#toggleDrawings",
  "Drawing · Trend line": "Trend line",
  "Drawing · Horizontal line": "Horizontal line",
  "Drawing · Vertical line": "Vertical line",
  "Drawing · Rectangle": "Rectangle",
  "Watchlist · Pairs": "[data-tab=markets]",
  "Alert · Log": "[data-tab=log]",
  "Alert · Rules": "[data-tab=rules]",
  "Alert · Create": "#create",
  "Chart · Object tree": "[data-tab=objects]",
  "Editor · Pine Studio": "studio",
};
const reserved = new Set([
  "Alt+D",
  "Alt+P",
  "Alt+R",
  "Alt+F",
  "Alt+G",
  "Alt+T",
  "Alt+H",
  "Alt+J",
  "Alt+V",
  "Alt+C",
  "Alt+I",
  "Alt+L",
  "Alt+N",
  "Alt+A",
  "Alt+Shift+R",
  "Ctrl+Alt+H",
  "Ctrl+Alt+S",
]);
function checkKey(combo) {
  if (!/^(Ctrl\+)?Alt\+(Shift\+)?[A-Z0-9]$/.test(combo) || reserved.has(combo))
    throw Error("Reserved key. Choose an unused Alt combination.");
}
export function runShortcut(e, ctx, read, buttons, show) {
  if (
    e.repeat ||
    e.metaKey ||
    e.isComposing ||
    e.defaultPrevented ||
    e.target.closest(
      "input,select,textarea,[contenteditable],dialog,.cm-editor,.monaco-editor",
    ) ||
    document.querySelector("dialog[open]")
  )
    return;
  const combo = [
    e.ctrlKey && "Ctrl",
    e.altKey && "Alt",
    e.shiftKey && "Shift",
    e.key.toUpperCase(),
  ]
    .filter(Boolean)
    .join("+");
  try {
    checkKey(combo);
  } catch {
    return;
  }
  const action = read("shortcuts", defaultKeys)?.[combo];
  if (!buttons.has(action) && !Object.hasOwn(shortcuts, action)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (buttons.has(action)) return show(action);
  const key = shortcuts[action];
  if (key === "undo" || key === "redo") return ctx.drawings.rewind(key === "redo");
  if (key === "studio") ctx.studio.click();
  else if (key.startsWith("#") || key.startsWith("["))
    document.querySelector(key)?.click();
  else ctx.drawings.choose(key);
}
export function controls(x, restore) {
  const { box, bar, field, input, btn, el, select, read, store, notice } = x;
  const controls = {},
    base = read("theme", {}) ?? {};
  for (const [name, v] of Object.entries(presets.Dark))
    controls[name] = input(base[name] ?? v, "color");
  const width = input(read("width", 330), "number"),
    file = input("", "file");
  file.accept = ".json";
  let preview = false;
  const current = () =>
    valid(
      Object.fromEntries(
        Object.entries(controls).map(([k, v]) => [k, v.value]),
      ),
    );
  function paint(colors) {
    const checked = valid(colors);
    for (const [name, node] of Object.entries(controls))
      node.value = checked[name];
    preview = true;
    paintTheme(checked);
  }
  x.dispose(() => {
    if (preview) restore();
  });
  box.append(
    el("h4", "Workspace colors and sizing"),
    bar(
      ...Object.entries(controls).map(([k, v]) =>
        field(
          { accent: "Accent", ink: "Text", bg: "Panel" }[k] ??
            k[0].toUpperCase() + k.slice(1),
          v,
        ),
      ),
      field("Sidebar px", width),
    ),
    bar(
      ...Object.entries(presets).map(([k, v]) =>
        btn(k + " preset", () => paint(v)),
      ),
      btn("Preview", () => paint(current())),
      btn(
        "Apply",
        () => {
          store("theme", current());
          store("width", Math.min(700, Math.max(200, +width.value)));
          preview = false;
          restore();
          notice("Preferences saved");
        },
        true,
      ),
      btn("Cancel preview", () => x.show()),
      btn("Reset", () => {
        store("theme", {});
        store("width", 330);
        preview = false;
        restore();
        x.show();
      }),
      btn("Export theme", () => x.download("XA-theme.json", current())),
      field("Theme JSON", file),
      btn("Import preview", async () => {
        const source = file.files[0];
        if (!source || source.size > 4096)
          throw Error("Select a theme JSON under 4 KB");
        const value = JSON.parse(await source.text());
        if (!x.live()) return;
        if (!Object.keys(value ?? {}).length) throw Error("Empty theme");
        paint(value);
      }),
    ),
  );
  // Shortcut values must match the panel registry in every language.
  const actions = [...x.panelNames, ...Object.keys(shortcuts)];
  const saved = read("shortcuts", defaultKeys);
  const bindings = Object.fromEntries(
    Object.entries(saved ?? {}).filter(([k, v]) => {
      try {
        checkKey(k);
        return actions.includes(v);
      } catch {
        return false;
      }
    }),
  );
  const key = input("Alt+Q"),
    action = select(actions);
  key.onkeydown = (e) => {
    if (["Tab", "Escape"].includes(e.key)) return;
    e.preventDefault();
    if (e.key.length === 1)
      key.value = [
        e.ctrlKey && "Ctrl",
        e.altKey && "Alt",
        e.shiftKey && "Shift",
        e.key.toUpperCase(),
      ]
        .filter(Boolean)
        .join("+");
  };
  box.append(
    el("h4", "Keyboard shortcuts"),
    bar(
      field("Press shortcut", key),
      field("Action", action),
      btn("Bind", () => {
        checkKey(key.value);
        if (bindings[key.value] && bindings[key.value] !== action.value)
          throw Error(
            key.value +
              " already runs " +
              bindings[key.value] +
              ". Remove it before binding " + action.value + ".",
          );
        bindings[key.value] = action.value;
        store("shortcuts", bindings);
        x.show();
      }),
      btn("Reset shortcuts", () => {
        store("shortcuts", defaultKeys);
        x.show();
      }),
    ),
    x.table(
      ["Keys", "Action", ""],
      Object.entries(bindings).map(([k, v]) => [
        k,
        v,
        btn("Remove", () => {
          delete bindings[k];
          store("shortcuts", bindings);
          x.show();
        }),
      ]),
    ),
  );
  const ratio = select([1, 2], 2);
  box.append(
    el("h4", "Private snapshots"),
    bar(
      field("Image scale", ratio),
      btn("Export focused chart PNG", () =>
        snapshot(x,[x.t], +ratio.value, false),
      ),
      btn("Export grid PNG", () => snapshot(x,x.tiles(), +ratio.value, false)),
      btn("Copy focused PNG", () => snapshot(x,[x.t], +ratio.value, true, notice)),
      el(
        "small",
        "Includes visible chart drawings and text. Review annotations before sharing. Account panels, alerts inbox and floating controls are excluded.",
      ),
    ),
  );
}
async function snapshot(x,tiles, scale, copy, notice) {
  const png=x.captureCharts(tiles.filter(t=>t.host.offsetWidth&&t.host.offsetHeight),scale);
  const blob=await png;
  if (copy) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      return;
    } catch {
      notice("Clipboard unavailable. Saving a local PNG instead.");
    }
  }
  const a = document.createElement("a");
  a.download = "XA-Charts.png";
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

// Only translate registered UI labels. Market data and user content stay opaque.
let {catalogs,pack}=globalThis.xaLanguage??{catalogs:[["en","English"]],pack:{code:"en"}};
let activeLocale=catalogs.find(([code])=>code===pack.code)??catalogs[0];
export function snapshotText(key){
  return Object.hasOwn(pack.snapshot??{},key)?pack.snapshot[key]:uiText(key);
}
export function exportPalette(){
  const root=document.documentElement;
  const token=(k,fallback)=>root.style.getPropertyValue("--nx-"+k)||fallback;
  const light=root.dataset.xaTheme==="light";
  return {bg:token("bg","#0b121b"),strip:token("surface","#182330"),frame:token("line","#687381"),
    ink:token("ink","#f1f5fb"),muted:token("muted","#acbbce"),accent:token("accent","#72deb1"),
    grid:token("grid","#243444"),up:light?"#096342":"#57e4ad",down:light?"#a3283b":"#ff808c"};
}
// Existing catalogs keep their stable keys as the English wording evolves.
const fieldAliases=new Map([
  ["Time format", "Time hours format"],
  ["Price scale position", "Scales placement"],
  ["Price units per bar", "Price per bar"],
  ["Keep the leftmost bar in view when changing intervals", "Save chart left edge when changing interval"],
  ["Show pop-up alerts", "Show alert toasts"],
  ["Hide pop-up alerts automatically", "Automatically hide toasts"],
  ["Prevent labels from overlapping", "No overlapping labels"],
  ["24-hour price change", "Last day change values"],
  ["Scale buttons (A and L)", "Scale modes (A and L)"],
  ["Execution sound volume (%)", "Execution volume (%)"],
  ["Default candle count on reload or Alt+R (0 shows all)", "Default candles (reload / Alt+R, 0 = fit all)"],
  ["Enter a positive price ratio and a positive whole number of ticks.", "Use a positive price ratio and whole tick step"],
  ["Enter a whole number of candles or 0 to show all history.", "Enter a whole candle count or 0 to fit all history"],
  ["Check enabled sources", "Check enabled"],
  ["Pause after this many consecutive failures", "Pause after failures"],
  ["Resume after two successful checks", "Resume after two passes"],
  ["Recovery check interval (minutes)", "Recovery check (min)"],
  ["Browser pop-up", "Browser toast"],
  ["Sound volume (% of master)", "Volume (% of master)"],
  ["Arbitrage opportunity · market median", "Arbitrage Opportunity · market median"],
  ["Percentage increase at candle close", "Moving up % at candle close"],
  ["Percentage decrease at candle close", "Moving down % at candle close"],
  ["Maximum fill per tick", "Max fill / tick"],
  ["Move to the previous or next watchlist pair or alert", "Previous or next watchlist pair or selected alert"],
  ["Copy selected objects / paste into the active chart", "Copy selected objects / paste to focused chart"],
  ["Select individual objects / select a range", "Select individual objects / a range"],
  ["Group or ungroup selected objects", "Group / ungroup selected objects"],
  ["The selected condition was missing from this preview.", "Selected condition was absent from this preview."],
  ["Select the star beside a tool or command to pin it to the favorites bar.", "Star tools and commands to pin them to the short bar."],
  ["Row layout", "Rows layout"],
  ["Pin last hovered bar", "Pin last hover"],
]);
export function uiText(key) {
  if(activeLocale[0]==="en")return Object.hasOwn(pack.labels??{},key)?pack.labels[key]:key;
  key=fieldAliases.get(key)??key;
  return Object.hasOwn(pack.labels,key)?pack.labels[key]:key;
}
// Insert values once, after translation. A user-provided name may itself contain
// braces, dollar signs or words that are also UI labels.
export function uiMessage(key,values){
  return uiText(key).replace(/{{(\w+)}}/g,(token,name)=>Object.hasOwn(values,name)?String(values[name]):token);
}
function followLanguageChanges(){
  window.addEventListener("storage",e=>{
    if(e.key==="xa.next.language"&&(e.newValue||"en")!==pack.code)location.reload();
  });
}
export function followWorkspaceLanguage(){
  // Preserve unsaved Pine source when the main window changes language.
  const sync=translateChrome();
  sync();
  let revision=0;
  window.addEventListener("storage",async e=>{
    if(e.key!=="xa.next.language")return;
    const change=++revision;
    try{
      const next=await window.xaLanguage.read(e.newValue||"en");
      if(change!==revision)return;
      pack=window.xaLanguage.pack=next;
      activeLocale=catalogs.find(([code])=>code===pack.code);
      document.documentElement.lang=pack.code;
      document.documentElement.dir=["ar","he","fa","ps","ur"].includes(pack.code)?"rtl":"ltr";
      sync();
    }catch(error){ console.error(error); }
  });
}
export function languagePicker(fitToolbar) {
  const picker=document.getElementById("uiLanguage");
  const syncChrome=translateChrome();
  for(const [code,name] of [catalogs[0],...catalogs.slice(1).sort((a,b)=>a[1].localeCompare(b[1],"en"))]){
    const opt=new Option(name,code);
    opt.lang=code;opt.dir="auto";
    picker.add(opt);
  }
  picker.value=pack.code;
  picker.onchange=async()=>{
    const code=picker.value;
    if(code===pack.code)return;
    picker.disabled=true;
    try{
      await window.xaLanguage.select(code);
      location.reload();
    }catch(error){
      picker.value=pack.code;
      picker.disabled=false;
      console.error(error);
      window.alert(uiText("Error")+" · "+uiText("Language"));
    }
  };
  followLanguageChanges();
  window.dispatchEvent(new Event("xa-language"));
  syncChrome();
  fitToolbar();
}
function updateAffiliation(compact){
  const notice=document.querySelector("footer .tvDisclaimer");
  const link=notice?.querySelector("a");
  if(!link)return;
  const lines=pack.notice;
  const version=notice.dataset.version;
  const label=version?"XA Charts v"+version:"XA Charts";
  const text=compact?lines[1]:lines[0].replace("XA Charts",label);
  const [before,after]=text.split("@");
  notice.title=lines[0].replace("XA Charts",label).replace("@","TradingView");
  notice.replaceChildren(before,link,after);
  link.dir="ltr";
}
// Retain the IANA identifier to distinguish cities with the same localized zone name.
const zoneNames=new Map();
function timeZoneLabel(zone){
  if(zone==="UTC"||!zone.includes("/"))return zone;
  const code=activeLocale[0];
  if(!zoneNames.has(code)){
    if(zoneNames.size>=3)zoneNames.delete(zoneNames.keys().next().value);
    zoneNames.set(code,new Map());
  }
  const names=zoneNames.get(code);
  if(!names.has(zone)){
    let name;
    try{
      const format=new Intl.DateTimeFormat(code,{timeZone:zone,timeZoneName:"longGeneric"});
      name=format.formatToParts().find(p=>p.type==="timeZoneName")?.value;
    }catch{}
    names.set(zone,name?name+" · "+zone:zone);
  }
  return names.get(zone);
}
// Drawing names also occur in market filters, trading controls and watchlists.
const drawingFields=new Map([
  ["Sector","Circular sector"],["Pin","Drawing pin"],["Symbols","Drawing symbols"],["Place","Place annotation"],
  ["weak magnet","Weak magnet"],["strong magnet","Strong magnet"],["local annotation","Annotations"],
]);
function drawingLabel(key){
  const tr=uiText;
  const exact=tr(drawingFields.get(key)??key);
  if(exact!==key)return exact;
  if(key.startsWith("Favorite "))return tr("Favorite")+" · "+drawingLabel(key.slice(9));
  if(key.startsWith("Styles · "))return tr("Style")+" · "+drawingLabel(key.slice(9));
  if(key.startsWith("🔒 "))return "🔒 "+drawingLabel(key.slice(3));
  if(key==="Esc to cancel")return "Esc · "+tr("Cancel");
  if(key==="Enter a style name")return localizedLabel("Enter a new style name");
  if(key==="Drawing changed · reopen properties")return tr("Drawing changed · reopen it before editing");
  if(key==="Enter up to 24 ratios between −100 and 100")return tr("Ratio")+" × 1–24 · −100 … 100";
  if(key==="Set positive price units and seconds per bar")return tr("Price per unit")+" > 0 · "+tr("Seconds per bar")+" > 0";
  const wave=key.match(/^Enter (\d+) short labels separated by spaces$/);
  if(wave)return tr("Label")+" × "+wave[1]+" · "+tr("Separate with spaces")+" · "+tr("Max")+" 16";
  const legs=key.match(/^Enter (\d+) positive ratios and a tolerance of 0–10$/);
  if(legs)return tr("Ratio targets")+" × "+legs[1]+" · "+tr("Ratio")+" > 0 · "+tr("Tolerance ±")+" 0–10";
  if(/^Check point \d+$/.test(key))return tr("Check")+" · "+tr("Point")+" "+key.split(" ")[2];
  if(key.startsWith("Check ")&&tr(key)===key)return tr("Check")+" · "+key.slice(6);
  const point=key.match(/^Point (\d+) of (\d+)$/);
  if(point)return tr("Point")+" "+point[1]+" / "+point[2];
  const remove=key.match(/^Remove (\d+) (drawings|indicators)(?: & (\d+) indicators)?$/);
  if(remove)return tr("Remove")+" · "+tr(remove[2]==="drawings"?"Drawings":"Indicators")+" × "+remove[1]+(remove[3]?" + "+tr("Indicators")+" × "+remove[3]:"");
  if(key.includes(" · "))return key.split(" · ").map(drawingLabel).join(" · ");
  return key;
}
// Some labels have different meanings in a price field and a dialog.
function fieldText(key,node,field){
  const element=node.nodeType===3?node.parentElement:node;
  const tr=uiText;
  if(activeLocale[0]==="en")return key;
  if(element?.closest(".drawRail,.drawMenu,.drawHint,.drawSettings")){
    const drawing=drawingLabel(key);
    if(drawing!==key)return drawing;
  }
  if(key.startsWith("Technical Ratings for "))return tr("Technical Ratings")+" · "+key.slice(22);
  if(element?.closest(".treeRow,.treeFolder")){
    const group=key.match(/^(Toggle|Select|Dissolve) group (.+)$/);
    if(group)return (group[1]==="Toggle"?tr("Expand")+" / "+tr("Collapse"):tr(group[1]==="Select"?"Select":"Ungroup"))+" · "+group[2];
    const status=key.match(/^(Show|Hide) name and status for (.+)$/);
    if(status)return [tr(status[1]),tr("Name"),tr("Status"),status[2]].join(" · ");
    const treeAction=key.match(/^(Show|Hide|Remove|Settings for) (.+)$/);
    const name=treeAction?.[2]??key;
    const row=element.closest(".treeRow");
    if(row?.dataset.drawingType){
      const tool=row.dataset.drawingType;
      if(name===tool||name.startsWith(tool+" · ")){
        const action=treeAction?tr(treeAction[1]==="Settings for"?"Settings":treeAction[1])+" · ":"";
        return action+drawingLabel(tool)+name.slice(tool.length);
      }
    }
    if(treeAction)return tr(treeAction[1]==="Settings for"?"Settings":treeAction[1])+" · "+name;
  }
  if(key==="Magnet · weak"||key==="Magnet · strong")return tr(key.endsWith("weak")?"Weak magnet":"Strong magnet");
  if(key==="Magnet · off")return tr("Magnet to OHLC")+" · "+tr("Off");
  if(element?.closest(".catalogHead,.watchOptions")){
    const last=key.match(/^Last( [↑↓])?$/);
    if(last)return tr("Last price")+(last[1]??"");
  }
  if(key.endsWith(" · unsaved draft"))return key.slice(0,-16)+" · ✎ "+tr("Save watchlist");
  const skipped=key.match(/^Skipped (\d+) charts? without quote-alert support\.$/);
  if(skipped)return tr("Chart")+" × "+skipped[1]+" · "+tr("Quotes")+" · "+tr("Alerts")+" · "+tr("Unavailable");
  // Button prefixes are icons. Keep the original label available across language changes.
  if(/^[ƒ+] /.test(key))return key.slice(0,2)+tr(key.slice(2));
  if(key==="Volume opacity (%)"||key==="Indicator plot opacity (%)")
    return tr(key==="Volume opacity (%)"?"Volume":"Indicators")+" · "+tr("Opacity (%)");
  if(element?.matches("option")&&element.closest("select")?.dataset.setting==="zone")
    return timeZoneLabel(key);
  if(element?.closest(".sourcePanel")){
    const action=key.match(/^(Check|Policy for|Turn on|Turn off|Resume) (.+) (Markets|News|Reference)$/);
    if(action)return [localizedLabel(action[1]==="Policy for"?"Policy":action[1]),localizedLabel(action[2]),localizedLabel(action[3])].join(" · ");
    const test=key.match(/^Test (\S+) once without changing this setting$/);
    if(test)return tr("Check once without changing settings")+" · "+test[1];
    const summary=key.match(/^(\d+) enabled\s+·\s+(\d+) issues?\s+·\s+(\d+) off\s+·\s+([\d.]+) MiB engine$/);
    if(summary)return [tr("Enabled")+" "+summary[1],tr("Issues")+" "+summary[2],tr("Off")+" "+summary[3],"XA Charts "+summary[4]+" MiB"].join(" · ");
  }
  if(field==="aria-label"||field==="title"){
    if(/^(?:Remove|Edit|Test sound for|Favorite built-in|Select built-in|Settings for|Create alert for|Flag) /.test(key)){
      const exact=tr(key);
      if(exact!==key)return exact;
    }
    const session=key.match(/^Session (\d+) (enabled|name|start|end|time zone|color)$/);
    if(session)return tr("Session")+" "+session[1]+" · "+tr({"time zone":"Time zone"}[session[2]]??session[2][0].toUpperCase()+session[2].slice(1));
    const series=key.match(/^(\d+(?:\.\d+)*) (left|right) (series|candle source)$/);
    if(series)return [tr("Condition")+" "+series[1],tr(series[2]==="left"?"Left":"Right"),tr(series[3]==="series"?"Series":"Candle source")].join(" · ");
    if(key.endsWith(" opacity"))return tr(key.slice(0,-8))+" · "+tr("Opacity");
    if(/^(?:POC|VAH|VAL) color$/.test(key))return key.slice(0,3)+" · "+tr("Color");
    const edit=key.match(/^(Settings for|Select built-in|Favorite built-in|Create alert for) (.+)$/);
    if(edit)return tr({"Settings for":"Settings","Select built-in":"Select","Favorite built-in":"Favorite","Create alert for":"Create alert"}[edit[1]])+" · "+tr(edit[2]);
    const remove=key.match(/^Remove (.+) from chart (\d+)$/);
    if(remove)return tr("Remove")+" · "+tr(remove[1])+" · "+tr("Chart")+" "+remove[2];
    const open=key.match(/^Open (.+) in selected chart$/);
    if(open)return tr("Open dialog")+" · "+open[1]+" · "+tr("Selected chart");
    const openMarket=key.match(/^Open (\S+-\S+) on (.+)$/);
    if(openMarket)return tr("Open chart")+" · "+openMarket[2]+" · "+openMarket[1];
    if(key.startsWith("Watch for new pairs on ")&&tr(key)===key)
      return [tr("Alert"),tr("New listings"),key.slice("Watch for new pairs on ".length)].join(" · ");
    const flag=key.match(/^Flag (.+)$/);
    if(flag)return tr("Flag")+" · "+flag[1];
  }
  if(key==="Watchlist · Pairs"&&element?.closest("#nextDesk")&&element.matches("option,td"))return tr("Watchlist")+" · "+tr("Trading pair");
  if(key==="Chart · Appearance")return tr("Chart settings");
  if(key==="Alert · Create")return tr("Create alert");
  if(key==="Alert · Log")return tr("Alert log");
  if(key==="Rating · All"||key==="Rating · Oscillators")return tr("Technical Ratings")+" · "+tr(key.split(" · ")[1]);
  if(key==="Awesome Oscillator"&&tr(key)===key)return tr("Awesome oscillator");
  if(key==="Pine Studio"||key==="Pine studio")return tr("Pine editor");
  if(key==="Pine studio · XA Charts")return tr("Pine editor")+" · XA Charts";
  if(key==="Editor · Pine Studio")return tr("Pine editor");
  if(key==="Opacity %")return tr("Opacity (%)");
  if(key==="Ratios")return tr("Ratio");
  if(key.startsWith("Styles · "))return tr("Style")+" · "+tr(key.slice(9));
  const styleAction=key.match(/^(Save|Load|Export|Delete|Rename) style$/);
  if(styleAction)return tr(styleAction[1])+" · "+tr("Style");
  const point=key.match(/^Point (\d+) UTC$/);
  if(point)return tr("Point")+" "+point[1]+" · UTC";
  if(/^Price \d+$/.test(key))return tr("Price")+" "+key.slice(6);
  if(/^\d+ drawings$/.test(key))return tr("Drawings")+" · "+key.split(" ")[0];
  if(key==="Tick")return tr("tick");
  if(key==="Assets")return tr("Asset");
  if(key==="Advancing")return tr("Up");
  if(key==="Declining")return tr("Down");
  if(key==="Unchanged")return tr("Flat");
  if(key==="Available")return tr("Free");
  if(key.startsWith("Watchlist · "))return tr("Watchlist")+" · "+watchlistName(key.slice(12));
  if(element?.matches("option")&&/ · \d+ markets?$/.test(key))return watchlistName(key);
  if(key.startsWith("Test sound for "))return tr("Preview sound")+" · "+tr(key.slice(15));
  if(key.startsWith("Remove ")&&(field==="aria-label"||/^Remove \d+(?:\.\d+)*$/.test(key)))return tr("Remove")+" · "+key.slice(7);
  if(key.startsWith("Edit ")&&key.endsWith(" mapping"))return tr("Edit")+" · "+tr("Pine ticker")+" · "+key.slice(5,-8);
  // A stop entry is different from a protective stop loss. Keep option values stable.
  if(element?.matches("option")&&element.closest("[data-order-kind]")){
    const orderKind={Market:"Market order",Limit:"Limit order",Stop:"Stop order"}[key];
    if(orderKind)return tr(orderKind);
  }
  if(key==="Open"&&element?.closest("button,[role=button]"))return tr("Open dialog");
  if((key==="Open"||key==="open")&&element?.matches("option,th"))return tr("Opening price");
  if(key==="close"&&element?.matches("option,th"))return tr("Closing price");
  if(key==="Close"){
    if(element?.closest(".paperActions"))return tr("Close position");
    if(element?.closest("button,[role=button]"))return tr("Dismiss dialog");
    if(element?.matches("option,optgroup,th,td,label"))return tr("Closing price");
  }
  if(key==="Market, BASE-*, *-QUOTE or *")return tr("Market")+", BTC-*, *-USD "+tr("or")+" *";
  if(key==="Market, *-QUOTE or *")return tr("Market")+", *-USD "+tr("or")+" *";
  if(key==="TF"&&element?.matches("button"))return tr("Timeframe");
  if(key==="Price · close")return tr("Closing price");
  if(key==="Previous"&&element?.matches("th"))return ({"zh-Hans":"前值","zh-Hant":"前值",ja:"前回値",ko:"이전 값"})[activeLocale[0]]??tr(key);
  if(key==="1 second")return "1 s";
  if(key==="Log levels need positive prices")return tr("Log scale")+" · "+tr("Price")+" > 0";
  if(key==="Legacy · set units in Settings")return tr("Settings")+" · "+tr("Change units");
  if(key==="No bars")return tr("Candle data")+" · "+tr("Unavailable");
  if(key==="No volume")return tr("Volume")+" · "+tr("Unavailable");
  if(key==="Buy ↓ / Sell →")return tr("Buy")+" ↓ / "+tr("Sell")+" →";
  if(key==="Exchange / pair")return tr("Exchange")+" / "+tr("Pair");
  if(key==="Mean MAE %"||key==="Mean MFE %")return tr("Average")+" · "+key.slice(5);
  if(key==="Signed deviation from median")return "± "+tr("Deviation")+" · "+tr("Median");
  if(key==="Value low"||key==="Value high")return tr("Value area (%)").replace(/\s*\(%\)\s*$/,"")+" · "+tr(key==="Value low"?"Low":"High");
  if(key==="Missing clip · using fallback")return tr("Audio clip")+" · "+tr("Unavailable")+" → "+tr("Default");
  if(key==="Replay cash"||key==="Replay equity")return tr("Replay")+" · "+tr(key==="Replay cash"?"Cash":"Equity");
  if(key==="Update perpetual study")return tr("Update")+" · "+tr("Perpetual study");
  if(key==="Update delta")return tr("Update")+" · "+tr("Volume Delta");
  if(key==="Update network study")return tr("Update")+" · "+tr("Network data");
  if(key==="Update study")return tr("Update")+" · "+tr("Indicator");
  if(key==="Basis %"||key==="Latest %")return tr(key.slice(0,-2))+" %";
  if(key==="UTC session ×")return tr("Session")+" UTC ×";
  if(key==="Event ID")return tr("Event")+" · ID";
  if(key==="Next funding UTC")return tr("Funding")+" · "+tr("Next")+" UTC";
  if(["Price USD","Bid USD","Ask USD"].includes(key))return tr(key.slice(0,-4))+" · USD";
  if(key==="UTC date")return tr("Date")+" UTC";
  const utc=key.match(/^(Published|Updated) UTC$/);
  if(utc)return tr(utc[1]==="Published"?"Published":"Last update")+" UTC";
  const direct=tr(key);
  if(direct!==key && key!=="Bars" && field!=="placeholder")return direct;
  if(key==="Bars"&&activeLocale[0]==="zh-Hans"&&element?.tagName==="TH")return "K 线数";
  if(field==="placeholder"){
    if(key==="Set")return direct===key?tr("Value"):direct;
    if(key==="Mixed")return tr("Mixed values");
    if(key==="Space separated")return tr("Separate with spaces");
    if(key==="Use | between cells and Enter between rows")return direct===key?"A | B ↵ C | D":direct;
    if(key==="{{ticker}} on {{exchange}} · {{condition}}")return "{{ticker}} · {{exchange}} · {{condition}}";
    if(key==="BASE-QUOTE")return "BTC-USD";
    if(/^(?:SOL|BTC-USD).* or \*/.test(key))return key.replace(" or "," "+tr("or")+" ");
  }
  if(key==="XA Charts | Market workspace")return "XA Charts | "+tr("Market workspace");
  if(key==="Price bars")return tr("Price")+" · "+tr("Bars");
  if(key==="Profiles")return tr("Volume profile");
  if(key==="Bollinger wick color")return "Bollinger · "+tr("Wicks")+" · "+tr("Color");
  if(key==="Bollinger bar width (%)")return "Bollinger · "+tr("Width (%)");
  if(key.startsWith("Wick range  "))return tr("Wicks")+" · "+tr("Range")+"  "+key.slice(12);
  if(key==="100% and above")return "≥ 100%";
  if(key.startsWith("Dissolve group "))return tr("Ungroup")+" · "+key.slice(15);
  if(key==="Toggle visibility")return tr("Show")+" / "+tr("Hide");
  if(key==="Toggle lock")return tr("Lock")+" / "+tr("Unlock");
  if(element?.classList.contains("nxOrderHandle")){
    const name=element.dataset.orderField;
    const label=tr(name==="Trigger"?"Stop price":name);
    if(key==="Drag "+name)return tr("Move")+" · "+label;
    if(key.startsWith(name+" "))return label+key.slice(name.length);
  }
  if(key.startsWith("About ")&&key.endsWith(" sync"))return [tr("Help"),tr("Sync"),tr(key.slice(6,-5))].join(" · ");
  if(key.startsWith("Change ")&&field==="aria-label"&&tr(key)===key)return tr("Edit")+" · "+tr(key.slice(7));
  if(key.startsWith("Select ")&&field==="aria-label"&&tr(key)===key)return tr("Select")+" · "+tr(key.slice(7));
  if(key.startsWith("Set ")&&tr(key)===key)return tr("Edit")+" · "+fieldText(key.slice(4),node,field);
  if(key.startsWith("Paper Buy · "))return tr("Paper Buy")+" · "+key.slice(12);

  if(key.startsWith("Desktop simulation · "))return tr("Paper")+" · "+key.slice(21);
  if(key==="Base asset, trading pair or *")return tr("Base asset")+", "+tr("Trading pair")+" "+tr("or")+" *";
  if(key==="Minimum notional in quote currency")return tr("Min. quote value")+" · "+tr("Quote currency");
  if(key==="Upper price must be greater than lower price.")return tr("Upper price")+" > "+tr("Lower price");
  if(key==="Filter assets or markets")return tr("Filter")+" · "+tr("Asset")+" "+tr("or")+" "+tr("Market");
  if(key==="Resize workspace panel")return "↕ "+tr("Tools panel");
  if(key==="Resize sidebar")return "↔ "+tr("Workspace panels");
  if(key==="Absolute move (%)")return "|"+tr("Change")+"| (%)";
  if(key==="1 year active supply")return [tr("Supply"),tr("Active"),"1 "+tr("Year")].join(" · ");
  if(key==="USD cash")return "USD · "+tr("Money");
  if(key==="Advance/decline bars")return tr("Bars")+" · "+tr("Up")+" / "+tr("Down");
  if(key==="1 chart")return "1 "+tr("Chart");
  if(key.startsWith("Choose markets from group "))return tr("Select market")+" · "+tr("Group")+" "+key.slice(26);
  let m=key.match(/^(\d+) rows? × (\d+) columns?$/);
  if(m)return tr("Rows")+" "+m[1]+" × "+tr("Columns")+" "+m[2];
  m=key.match(/^(\d+) · (focus|stack|split) (left|right|top|bottom)$/);
  if(m)return m[1]+" · "+(m[2]==="stack"?tr("Stack"):m[2]==="focus"?tr("focused"):tr("Layout"))+" · "+tr(m[3][0].toUpperCase()+m[3].slice(1));
  m=key.match(/^(\d+) · (\d+) over (\d+)$/);
  if(m)return m[1]+" · "+tr("Top")+" "+m[2]+" / "+tr("Bottom")+" "+m[3];
  m=key.match(/^(\d+)m (price movers|totals)$/);
  if(m)return m[1]+"m · "+tr(m[2]==="totals"?"Total":"Price change");
  m=key.match(/^(\d+) repeats · fastest$/);
  if(m)return tr("Repeat")+" × "+m[1]+" · "+(tr("fastest")==="fastest"?tr("Max")+" "+tr("Fast"):tr("fastest"));
  if(/^\d+m · chart$/.test(key))return key.slice(0,-5)+tr("Chart");
  m=key.match(/^(\d+) (seconds|years|minutes|min)$/);
  if(m)return m[1]+" "+tr(m[2]==="years"?"Year":m[2].startsWith("min")?"Minutes":"seconds");
  m=key.match(/^(\d+) suspended · Review drawing alerts$/);
  if(m)return tr("Drawings")+" · "+tr("Review suspended alerts")+" ("+m[1]+")";
  m=key.match(/^(Positive|Negative) (rising|falling)$/);
  if(m)return tr(m[1])+" "+(m[2]==="rising"?"↑":"↓");
  if(key.endsWith(" · file required"))return fieldText(key.slice(0,-16),node,field)+" · "+tr("Choose file");
  if(key.endsWith(" in USD")&&tr(key)===key)return tr(key.slice(0,-7))+" · USD";
  if(key.endsWith("…")&&tr(key)===key)return tr(key.slice(0,-1))+"…";
  if(key.startsWith("▶ "))return "▶ "+tr(key.slice(2));
  return localizedLabel(key);
}

function watchlistName(label){
  return label.replace(/ · (\d+) markets?$/,(_,count)=>" · "+count+" "+uiText(count==="1"?"Market":"markets"));
}
const pairedLabels = new Map([
  ["Label on price scale",["Labels on price scale"]],
  ["Value area volume (%)",["Value area (%)"]],
  ["Inputs in status line",["Status line","Inputs"]],
  ["Impact",["Importance"]],
  ["Release",["Event"]],
  ["Event zone",["Event","Time zone"]],
  ["Amount",["amount"]],
  ["Trade volume",["Volume"]],
  ["Index",["Index price"]],
  ["Mark",["Mark price"]],
  ["Choose",["Select"]],
  ["Resolve",["Resolve changes"]],
  ["buy",["Buy"]],["sell",["Sell"]],["close position",["Close position"]],
  ["market",["Market order"]],["limit",["Limit order"]],["stop",["Stop order"]],
  ["Focused chart",["Selected chart"]],
  ["A/D line",["Advance/Decline Line"]],
  ["bracket",["Brackets"]],["stop-limit",["Stop order","Limit order"]],
  ["cancel",["Cancel"]],["convert",["Convert funds"]],["expired",["Expired"]],
  ["As of",["Time"]],["Qty",["Quantity"]],["Trigger",["trigger"]],
  ["Use candle data",["Use chart bars"]],["Sources",["Data sources"]],
  ["right",["Right"]],["left",["Left"]],["linear",["Linear"]],
  ["log",["Logarithmic"]],["percent",["Percent"]],["indexed",["Indexed to 100"]],
  ["Maximize",["Expand"]],["Mode",["Price scale mode"]],
  ["New watchlist",["Watchlist","New"]],
  ["Saved watchlists",["Watchlists","Saved"]],
  ["Watchlist name",["Watchlist","Name"]],
  ["Watchlist unavailable",["Watchlist","Unavailable"]],
  ["Select account",["Select","Account"]],
  ["Preferences saved",["Settings","Saved"]],
  ["Create rolling alert",["Add alert","Liquidations","Total"]],
  ["Compare charts",["Compare","Chart"]],
  ["Compare with conversion chart",["Compare","Currency conversion","Chart"]],
  ["On chart",["Chart"]],
  ["Lower pane",["Pane","Bottom"]],
  ["New built-in",["New","Built-in"]],
  ["New from library",["New","Indicator library"]],
  ["Edit Pine ticker mapping",["Edit","Pine ticker"]],
  ["Choose one indicator alert",["Select","Indicator alert"]],
  ["This indicator declares no inputs.",["Indicator","Inputs","None"]],
  ["This script declares no inputs.",["Pine","Inputs","None"]],
  ["Intrabar evaluation unavailable",["Intrabar updates","Unavailable"]],
  ["Intrabar evaluation is unavailable on this installation.",["Intrabar updates","Disabled on this installation"]],
  ["Strategies use closed candles.",["Strategy","Closed candles"]],
  ["No fresh conversion rate",["Currency conversion","Unavailable"]],
  ["Choose a loaded bar",["Select","Candle data"]],
  ["Waiting for first asset listings.",["New listings","Waiting for data"]],
  ["Waiting for new exchange listings.",["Listing announcements","Waiting for data"]],
  ["Waiting for exchange feeds.",["Exchange","Waiting for data"]],
  ["Paper buy",["Paper","Buy"]],
  ["Paper sell",["Paper","Sell"]],
  ["Browser simulation",["Paper trading"]],
  ["Waiting for fresh quote",["Quotes","Waiting for data"]],
  ["Live depth",["Depth","Live"]],
  ["Snapshot depth",["Depth","Recent snapshot"]],
  ["Volatility inputs",["Volatility","Inputs"]],
  ["Bars per year",["bars","/","Year"]],
  ["Pivot source",["Pivot points","Source"]],
  ["Input price",["Input","Price"]],
  ["Missing prior close",["Previous day close","Unavailable"]],
  ["Labels only",["Label"]],
  ["Edit network data",["Edit","Network data"]],
  ["Price bars",["Price","Bars"]],
  ["Market deviation",["Deviation %","Market median"]],
  ["market deviation",["Deviation %","Market median"]],
  ["first base-asset listing",["First listing of a base asset"]],
  ["first trading-pair observation",["First observation of a trading pair"]],
  ["once, then pause",["Once, then pause"]],
  ["either direction",["Either direction"]],
  ["up only",["Upward only"]],
  ["down only",["Downward only"]],
  ["upward only",["Upward only"]],
  ["downward only",["Downward only"]],
  ["sell bid / buy ask",["Sell bid / buy ask"]],
  ["USD median",["USD","Median"]],
  ["Intrabar trades",["Intrabar updates","Trades"]],
  ["Intrabar webhook candle updates",["Intrabar updates","Webhook candle updates"]],
  ["Suspended",["Paused"]],
  ["Reference",["Reference data"]],
  ["Unknown market",["Unknown","Market"]],
  ["Check provider settings in Data sources",["Data sources","Settings"]],
  ["Check provider access in Data sources",["Data sources","Access required"]],
  ["Choose a listed pair or check the selected venue",["Choose a market listed on this exchange."]],
  ["Unsupported",["Timeframe","Unavailable"]],
  ["Check the venue and choose a native interval",["Unsupported source granularity · choose a native interval"]],
  ["Try a native interval or check the available dates",["No history available · choose a native interval","Date"]],
  ["Waiting for webhook",["Webhook","Waiting for data"]],
  ["Check the sender and the selected market mapping",["Check","Webhook venue","Webhook pair"]],
  ["Feed error",["Data source","Error"]],
  ["Latest quote",["Last quote"]],
  ["Stale quote",["Quotes","Stale"]],
  ["Next legal tick",["tick"]],
  ["24h turnover",["24h volume"]],
  ["Yahoo Finance reference candle",["Yahoo Finance","Reference data","Candle data"]],
  ["Report price",["Price"]],
  ["24h reference unavailable",["24h %","Reference price","Unavailable"]],
  ["Minimum premium (%)",["Min premium %"]],
  ["Maximum range (%)",["Range","Max","%"]],
  ["Minimum range (%)",["Range","Min","%"]],
  ["Volume source",["Volume","Source"]],
  ["Compare against",["Compare"]],
  ["Extended session",["Extended hours"]],
  ["No separate extended trading session",["Extended hours","Unavailable"]],
  ["Create drawing alert",["Add alert","Drawings"]],
  ["Jump to event",["Jump","Event"]],
  ["Event details",["Event","Details"]],
  ["No matching listings.",["No matches"]],
  ["No matching new assets.",["Asset","No matches"]],
  ["Create liquidation alert",["Add alert","Liquidations"]],
  ["Watchlist saved.",["Watchlist","Saved"]],
  ["Style name",["Style","Name"]],
  ["New style name",["New","Style","Name"]],
  ["Save style as default",["Style","Save as default"]],
  ["Choose a saved style",["Select","Saved","Style"]],
  ["Enter a new style name",["Style","New","Name"]],
  ["Export JSON",["Export","JSON"]],
  ["Labels",["Label"]],
  ["stale",["Stale"]],
  ["live",["Live"]],
  ["retrying",["Retrying"]],
  ["solid",["Solid"]],
  ["dashed",["Dashed"]],
  ["dotted",["Dotted"]],
  ["Filter price movers",["Filter","Price change"]],
  ["Go",["Jump"]],
  ["Apply sound preset…",["Apply sound preset"]],
  ["Chart update delayed",["Chart","Delayed"]],
  ["Waiting for chart data",["Chart","Waiting for data"]],
  ["No drawings",["Drawings","None"]],
  ["Select a line",["Select","Line"]],
  ["Positive falling",["Positive","↓"]],
  ["Positive rising",["Positive","↑"]],
  ["Negative falling",["Negative","↓"]],
  ["Negative rising",["Negative","↑"]],
  ["Extended trading session",["Extended hours"]],
  ["Turn off",["Off"]],
  ["Filter listings",["Filter","Listing announcements"]],
  ["No matching indicators.",["Indicators","No matches"]],
  ["No rules match these filters.",["Rules","No matches"]],
  ["Duplicate alert",["Copy","Alert"]],
  ["Price or tick unavailable",["Price","tick","Unavailable"]],
  ["Show exchange label",["Show labels","Exchange"]],
  ["Turn on",["Enable"]],
  ["Daily USD price",["Daily","Price","USD"]],
  ["Long / short",["Long","Short"]],
  ["24h change in either direction",["24h change","Both"]],
  ["Change Tone",["Edit","Tone"]],
  ["Financial report",["Report"]],
  ["Box fill (%)",["Area","Opacity (%)"]],
]);
export function localizedLabel(key){
  const code=activeLocale[0];
  if(code==="en")return key;
  const tr=uiText;
  // Some rule summaries combine a data-source note with a script-frequency note.
  const frequency="Each alert() call uses its script frequency.";
  if(key.endsWith(" "+frequency))return localizedLabel(key.slice(0,-frequency.length-1))+" "+tr(frequency);
  const tradeSource=key.match(/^Uses (native|webhook) (.+) trades to update the current candle\.$/);
  if(tradeSource)return [tradeSource[2],tradeSource[1]==="webhook"?"Webhook":tr("Exchange"),tr("Uses incoming trades to update each chart’s current candle.")].join(" · ");
  if(key==="Gate.io and Bitget")return "Gate.io "+tr("and")+" Bitget";
  if(key==="Bitfinex spot"||key==="CoinEx spot")return key.slice(0,-4)+tr("Spot");
  if(key==="Deribit volatility")return "Deribit "+tr("Volatility");
  if(key==="candle close moves up")return tr("Moving up % at candle close");
  if(key==="candle close moves down")return tr("Moving down % at candle close");
  if(/^max quote age [\d.]+s$/.test(key))return tr("Maximum quote age")+" "+key.slice(14);
  if(/^(Bought|Sold) [\d.,]+ @ /.test(key))return key.replace(/^(Bought|Sold)/,word=>tr(word==="Bought"?"Buy":"Sell"));
  if(/^rolling \d+m total (across exchanges|per exchange)$/.test(key))
    return tr(key.endsWith("across exchanges")?"Rolling total across exchanges":"Rolling total per exchange")+" · "+key.match(/\d+m/)[0];
  const rule=key.match(/^(price (?:above|below|crossing|enters range|exits range)|candle close (?:above|below|crosses above|crosses below|moves up|moves down)|arbitrage|volatility|liquidation|market deviation) ([-+\d.e]+)(.*)$/);
  if(rule&&!key.includes(" · ")){
    const label=localizedLabel(rule[1]);
    const detail=rule[3].replace(/^ to /," – ").replace(" vs "," ↔ ")
      .replace(/% over (\d+) candles?$/,(_,n)=>" · "+tr("Candle count")+" "+n)
      .replace(" from high or low"," · "+tr("High or low within the window"));
    return label+" "+rule[2]+detail;
  }
  const timed=!key.includes(" · ")&&key.match(/^(Retry|Last quote|Last pull|Opened|starting price|Separate session change|Available after|Event time|Last delivered) (.+)$/);
  if(timed){
    const name={"Last pull":"Last update","Opened":"Time","starting price":"Opening price","Separate session change":"Price change","Available after":"Retry","Event time":"Time","Last delivered":"Delivery"}[timed[1]]??timed[1];
    return tr(name)+" "+timed[2];
  }
  const request=!key.includes(" · ")&&key.match(/^Create (price crossing|candle close above) alert for (.+?)(?: at (.+))?$/);
  if(request)return [tr("Create alert"),tr(request[1]),request[2],request[3]].filter(Boolean).join(" · ");
  const webhook=!key.includes(" · ")&&key.match(/^(\d+)m webhook candle closed at (.+)$/);
  if(webhook)return webhook[1]+"m · Webhook · "+tr("Closing price")+" · "+webhook[2];
  if(key.startsWith("Exchange-reported "))return tr("Exchange")+" · "+localizedLabel(key.slice(18));
  if(key==="Approximate rolling 24h change")return "≈ "+tr("24h change");
  if(key.startsWith("local sample "))return tr("Time")+" "+key.slice(13);
  if(key==="Estimated 24h turnover")return "≈ "+tr("24h volume");
  if(key.endsWith(" is turned off"))return key.slice(0,-14)+" · "+tr("Off");
  if(/^Retrying .+ candles$/.test(key))return tr("Retrying")+" · "+key.slice(9,-8)+" · "+tr("Candle data");
  if(/^Show more scripts \(\d+ of \d+\)$/.test(key))return tr("Show more scripts")+" ("+key.match(/\d+/g).join(" / ")+")";
  if(/^Stop checks \(\d+\)$/.test(key))return tr("Cancel")+" · "+tr("Check")+" "+key.match(/\d+/)[0];
  if(/^(\d+) (enabled|off|failures|queued|retrying)$/.test(key)){
    const [count,word]=key.split(" ");
    return count+" "+tr({enabled:"Enabled",off:"Off",failures:"Failed",queued:"Waiting",retrying:"Retrying"}[word]);
  }
  if(key.endsWith(" notifications"))return key.slice(0,-14)+" · "+tr("Notifications");
  if(/^Check every \d+ min$/.test(key))return tr("Recovery check (min)")+" "+key.match(/\d+/)[0];
  if(key.startsWith("Favorite ")&&tr(key)===key)return tr("Favorite")+" "+tr(key.slice(9));
  if(key==="Stale"||key==="Delayed")return tr(key);
  if(/^Waiting for .+ candles$/.test(key)&&tr(key)===key)return tr("Waiting for candles")+" · "+key.slice(12,-8);
  if(key==="Alerts and delivery stay active"&&tr(key)===key)return [tr("Alerts"),tr("Delivery")].join(" + ")+" · "+tr("Active");
  if(/^\d+% (Normal|Elevated|High|Extreme)$/.test(key))return key.replace(/[A-Za-z]+$/,tr);
  if(/^Master [\d.]+% · Output [\d.]+%$/.test(key))
    return key.replace(/^Master/,()=>tr("Master")).replace("Output",()=>tr("Output"));
  if(/^[\d.]+% of master$/.test(key))return tr("Master")+" × "+key.split(" ")[0];
  if(/^[\d.]+% output$/.test(key))return tr("Output")+" "+key.split(" ")[0];
  if(/^\d+ plays?$/.test(key))return tr("Play count")+" "+key.split(" ")[0];
  if(/^Show more results \(\d+ of \d+\)$/.test(key))return tr("Show more results")+" ("+key.match(/\d+/g).join(" / ")+")";
  if(/^\d+ of \d+$/.test(key))return key.replace(" of "," / ");
  if(/^\d+ hidden$/.test(key))return key.split(" ")[0]+" "+tr("Hidden");
  if(key==="snapshot")return tr("Recent snapshot");
  if(key==="chart")return tr("Chart");
  if(key==="Chg")return tr("Change");
  if(key==="Ext")return tr("Extended hours");
  if(key==="Vol")return tr("Volume");
  if(key==="24h %")return code==="ko"?"24시간 %":code==="zh-Hans"?"24小时 %":tr(key);
  if(key.startsWith("Group ")&&key.length===7)return tr("Group")+" "+key.at(-1);
  const direct=tr(key);
  if(direct!==key)return direct;
  const terms=pairedLabels.get(key);
  if(terms)return terms.map(tr).join(" · ");
  const match=key.match(/^(.*?)(\s+[↑↓×])$/);
  if(match)return localizedLabel(match[1])+match[2];
  if(code==="zh-Hans"){
    const label=zhLabel(key);
    if(label!==key)return label;
  }
  if(/^Chart \d+ group$/.test(key))return tr("Chart group")+" "+key.match(/\d+/)[0];
  if(/^\d+ exchange catalogs · \d+ rules · \d+ indicators$/.test(key)){
    const [a,b,c]=key.match(/\d+/g);
    return [a+" "+tr("exchange catalogs"),b+" "+tr("rules"),c+" "+tr("indicators")].join(" · ");
  }
  if(key.includes("Spreads are estimates.")){
    return key.replaceAll("spot median",tr("spot median")).replaceAll("reference",tr("reference"))
      .replace("Spreads are estimates. Verify depth and transfers.",tr("Spreads are estimates. Verify depth and transfers."));
  }
  if(/^Mute for \d+ hours?$/.test(key))return tr("Mute for")+" "+key.match(/\d+/)[0]+" "+tr("hours");
  if(/^Quotes within \d+s$/.test(key))return tr("Quotes within")+" "+key.match(/\d+/)[0]+" s";
  if(/^Area · /.test(key))return key.replace(/^Area · (\w+)\s+\/\s+Color · (\w+)$/,(_,a,b)=>tr("Area")+" · "+tr(a)+" / "+tr("Color")+" · "+tr(b));
  if(key.startsWith("USDT perpetuals for "))return tr("USDT perpetuals for")+" "+key.slice("USDT perpetuals for ".length);
  if(code==="ko"&&key.endsWith(" bps"))return key.slice(0,-4)+" (베이시스 포인트)";
  if(key.includes(" · "))return key.split(" · ").map(part=>localizedLabel(part.trim())).join(" · ");
  return key.replace(/^(Chart|Swap with chart|Show more results|Compare exchanges|Indicator settings|Mute for) (?=\d|\()/,(_,k)=>tr(k)+" ")
    .replace(/^(\d+) (reports|unpriced|charts|selected|slots free|samples|events|unread in view|plays?)$/,(_,n,k)=>n+" "+tr(k))
    .replace(/^(\S+) size$/,(_,asset)=>asset+" "+tr("size"))
    .replace(/^(.*) \(unconfigured\)$/,(_,name)=>name+" ("+tr("unconfigured")+")")
    .replace(/^([+-]?\d+(?:\.\d+)?%) Range$/,(_,n)=>n+" "+tr("Range"))
    .replace(/^No enabled (\S+) perpetual available for this study. Check Data sources\.$/,(_,asset)=>asset+" · "+tr("No enabled perpetual available for this study. Check Data sources."));
}
const originalText=new WeakMap();
function zhLabel(key){
  if(activeLocale[0]!=="zh-Hans")return key;
  const label=uiText(key);
  if(label!==key)return label;
  return key
    .replace(/^Chart (\d+) · (.+) · focused$/,"图表 $1 · $2 · 当前")
    .replace(/^Chart (\d+) · (.+)$/,"图表 $1 · $2")
    .replace(/^Show more results \((\d+) of (\d+)\)$/,"显示更多结果（$1 / $2）")
    .replace(/^Active across layout · (\d+)$/,"布局中已启用 · $1")
    .replace(/^(\d+) selected · (\d+) charts$/,"已选 $1 项 · $2 张图表")
    .replace(/^Master (.+) · Output (.+)$/,"主音量 $1 · 输出 $2")
    .replace(/^(.+) \(unconfigured\)$/,"$1（未配置）")
    .replace(/^Compare exchanges · (.+) in (.+)$/,"对比交易所 · $1 以 $2 计价")
    .replace(/^Indicator settings · Chart (\d+)$/,"指标设置 · 图表 $1")
    .replace(/^Swap with chart (\d+)$/,"与图表 $1 交换")
    .replace(/^Area · (\w+)\s+\/\s+Color · (\w+)$/,(_,size,color)=>"面积 · "+uiText(size)+" / 颜色 · "+uiText(color))
    .replace(/^Chart (\d+) group$/,"图表 $1 分组")
    .replace(/^(\d+) exchange catalogs · (\d+) rules · (\d+) indicators$/,"$1 个交易所目录 · $2 条规则 · $3 个指标")
    .replace(/^(.+) · Market catalog unavailable$/,"$1 · 交易目录不可用")
    .replace(/^Quotes within (\d+)s$/,"$1 秒内报价")
    .replace(/^Mute for (\d+) hours?$/,"静音 $1 小时")
    .replace(/^One new pane · (\d+) selected · (\d+) slots free$/,"新窗格 · 已选 $1 项 · 剩余 $2 个位置")
    .replace(/^(\d+) reports · (\d+) unpriced · Capture off$/,"$1 条报告 · $2 条无价格 · 采集关闭")
    .replace(/^Saved dislocations · (\d+) samples$/,"已保存价差 · $1 个样本")
    .replace(/^(\d+) events · (\d+) unread in view$/,"$1 个事件 · 当前 $2 个未读")
    .replace(/^([\d.]+)% of master · (\d+) plays? · ([\d.]+)% output$/,"主音量的 $1% · 播放 $2 次 · 输出 $3%")
    .replace(/^No enabled (\S+) perpetual available for this study. Check Data sources.$/,"此指标没有已启用的 $1 永续合约。请检查数据源。")
    .replace(/^(.+) · USDT perpetuals for (\S+) · choose a study to read reports$/,(_,venues,asset)=>localizedLabel(venues)+" · "+asset+" 的 USDT 永续合约 · 请选择指标查看报告")
    .replace(/^(.+) · Import authorized daily closes and reports in one currency on the same split basis\..+$/,"$1 · 请导入已获授权、使用相同币种和拆股基准的日收盘价与报告。最多使用两年历史，离开指标页时清除数据。")
    .replace(/^(\S+) · Blocks mined · blocks · Daily UTC$/,"$1 · 已挖区块 · 区块数 · UTC 日线")
    .replace(/^Fields · (.+) · Requests share a 15 minute cache\.$/,"字段 · $1 · 请求共享 15 分钟缓存。")
    .replace(/^(\S+) bps$/,"$1 基点")
    .replace(/^(\S+) size$/,"$1 数量");
}
// Track only application chrome. Keep source identifiers, input values and option values intact.
function translateChrome(){
  const attrs=["title","placeholder","aria-label","aria-description","aria-valuetext","aria-placeholder","alt"];
  const chrome="head title,#sideRail,.xaSideGrip,[role=separator],.chartNav,.chartModes,.chartPaneButtons,.candleCountdown,.paperControls,.paperActions,.paperNotice,.nxOrderHandle,.chartToast,.swapTarget,.drawHint,header,footer,aside,dialog,#nextDesk,.nxContext,.nxInspector,.drawRail,.drawMenu,.drawDock,.drawSettings,.toolbar,.tile .quote,.chartConnection,.chartInfo .status,.legendTools";
  const skip=".tvDisclaimer,[data-user-text],#library option,#savedLibrary option,#missingImport option,.scriptChoice button[title$=\".pine\"],script,style,pre,code,kbd:not(.keyLine kbd),canvas,svg,[contenteditable],#uiLanguage option,#chartNotice,.tv-lightweight-charts,.nxTitle,.legendCaption,.treeName,.market,.price,.info";
  const saved=new WeakMap();
  function update(node,field,raw,write){
    if(raw==null)return;
    const prev=saved.get(node)?.[field];
    const source=prev?.translated===raw?prev.source:raw;
    const key=source.trim();
    if(!key||!/[A-Za-z]/.test(key))return;
    const normalized=field==="text"&&/\s{2,}/.test(key)?key.replace(/\s+/g," "):key;
    const label=normalized!==key&&uiText(normalized)!==normalized?uiText(normalized):fieldText(key,node,field);
    const translated=source.replace(key,()=>label);
    if(translated===raw)return;
    const record=saved.get(node)??{};
    record[field]={source,translated};
    saved.set(node,record);
    write(translated);
  }
  function visit(node){
    if(node.nodeType===3){
      if(node.parentElement?.closest(".catalogRow"))return;
      update(node,"text",node.data,v=>node.data=v);
      return;
    }
    if(node.nodeType!==1||node.matches(skip))return;
    if(node.matches('input[type="file"]:not([hidden])')&&node.parentElement?.matches("label")&&!node.dataset.fileCaption){
      const caption=document.createElement("span");
      caption.className="fileCaption";
      caption.dataset.userText="";
      const refresh=()=>{
        caption.textContent=uiText("Choose file")+" · "+(node.files?.[0]?.name||uiText("No file selected"));
        caption.title=caption.textContent;
      };
      node.dataset.fileCaption="true";
      node.addEventListener("change",refresh);
      node.after(caption);
      refresh();
    }
    if(node.dataset.fileCaption&&node.nextElementSibling?.classList.contains("fileCaption")){
      const caption=node.nextElementSibling;
      caption.textContent=uiText("Choose file")+" · "+(node.files?.[0]?.name||uiText("No file selected"));
      caption.title=caption.textContent;
    }
    for(const attr of attrs)update(node,attr,node.getAttribute(attr),v=>node.setAttribute(attr,v));
    if(node.tagName==="TEXTAREA")return; // Only translate metadata, never the editor contents.
    if(node.tagName==="OPTGROUP")update(node,"label",node.label,v=>node.label=v);
    if(node.tagName==="OPTION"){
      if(node.closest("select")?.multiple||node.closest("[data-user-text]"))return;
      const source=originalText.has(node)?originalText.get(node):node.getAttribute("label");
      if(!originalText.has(node))originalText.set(node,source);
      const key=source??node.textContent;
      const translated=fieldText(key,node,"label");
      const target=translated===key?source:translated;
      if(target==null)node.removeAttribute("label");
      else if(node.getAttribute("label")!==target)node.label=target;
      return;
    }
    for(const child of node.childNodes)visit(child);
  }
  const observer=new MutationObserver(records=>{
    for(const r of records){
      const parent=r.target.nodeType===3?r.target.parentElement:r.target;
      if(!parent?.isConnected||parent.closest(skip))continue;
      // Updating the text child of an option without a value changes its submitted value.
      if(parent.matches("textarea")) {
        if(r.type==="attributes")visit(parent);
        continue;
      }
      if(parent.matches("option")){visit(parent);continue;}
      if(r.type==="attributes"&&parent.matches("#grid,.tile,.chart")){
        update(parent,r.attributeName,parent.getAttribute(r.attributeName),v=>parent.setAttribute(r.attributeName,v));
        continue;
      }
      if(!parent.closest(chrome)){
        for(const child of r.addedNodes)if(child.nodeType===1){
          if(child.matches(chrome))visit(child);
          else if(parent===document.body||parent.id==="grid")child.querySelectorAll(chrome).forEach(visit);
        }
        continue;
      }
      if(r.type==="attributes")update(parent,r.attributeName,parent.getAttribute(r.attributeName),v=>parent.setAttribute(r.attributeName,v));
      else if(r.type==="characterData")visit(r.target);
      else for(const child of r.addedNodes)visit(child);
    }
  });
  const compactFooter=matchMedia("(max-width: 540px)");
  compactFooter.addEventListener("change",()=>updateAffiliation(compactFooter.matches));
  let enabled=false;
  return ()=>{
    observer.disconnect();
    updateAffiliation(compactFooter.matches);
    const localized=activeLocale[0]!=="en";
    if(enabled||localized){
      document.querySelectorAll(chrome).forEach(visit);
      document.querySelectorAll("#grid,.tile,.chart").forEach(node=>{
        for(const attr of attrs)update(node,attr,node.getAttribute(attr),v=>node.setAttribute(attr,v));
      });
    }
    enabled=localized;
    if(enabled){
      observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
      const title=document.querySelector("head title");
      if(title)observer.observe(title,{subtree:true,childList:true,characterData:true});
    }
  };
}
