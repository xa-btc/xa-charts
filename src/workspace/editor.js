import {uiText} from "./workspace-controls.js";
import {pineVersion,pineDiagnostics} from "../pine-data.js";
import { completion } from "./indicators.mjs";
const common =
  "close open high low volume time hl2 hlc3 ohlc4 bar_index barstate.islast barstate.isconfirmed barstate.isfirst color.new color.green color.red color.blue color.white plot plotshape plotchar fill hline plotcandle bgcolor barcolor input label.new line.new strategy strategy.entry strategy.exit strategy.close alert alertcondition";
const ta =
  "sma ema rma wma atr rsi highest lowest crossover crossunder change stdev macd roc vwap cum valuewhen barssince";
const words = (text, versions) =>
  text.split(" ").map((name) => ({ name, versions }));
const symbols = [
  ...words(common+" var varip array.new_float array.new_int array.get array.set array.size array.push array.pop barmerge.lookahead_off barmerge.lookahead_on barmerge.gaps_off barmerge.gaps_on", [4, 5, 6]),
  ...words(ta + " study security tostring abs max min", [4]),
  ...words(
    ta
      .split(" ")
      .map((k) => "ta." + k)
      .join(" ") +
      " time_close import export library runtime.error request.security_lower_tf indicator request.security input.int input.float input.bool input.color input.source input.string math.abs math.min math.max str.tostring table.new table.cell",
    [5, 6],
  ),
  ...words("timeframe.main_period bid ask", [6]),
];
export function suggestions(text, offset) {
  const version = Number(text.match(pineVersion)?.[1] ?? 6);
  const names = [
    ...text
      .slice(0, offset)
      .matchAll(
        /^\s*(?:var\s+)?(?:float\s+|int\s+|bool\s+)?([a-zA-Z_]\w*)\s*=(?!=)/gm,
      ),
  ].map((m) => ({ name: m[1], versions: [version] }));
  return completion(text, offset, [...names, ...symbols], version).slice(0, 16);
}
// Review simple function results passed directly to security_lower_tf.
// The runtime can drop a bare clock in this position. Only suggest edits
// the author can inspect, never translate a saved program on execution.
export function timestampEdits(source) {
  if(!["5","6"].includes(source.match(pineVersion)?.[1]) ||
      !source.includes("request.security_lower_tf"))return [];
  const masked=source.replace(/\/\/[^\r\n]*|"(?:\\[^\r\n]|[^"\\\r\n])*"|'(?:\\[^\r\n]|[^'\\\r\n])*'/g,
    s=>s.startsWith("//")?" ".repeat(s.length):"0".padEnd(s.length));
  // Refuse multiline strings, incomplete quotes and ambiguous bindings.
  if(/["']/.test(masked)||source.includes('"""')||source.includes("'''"))return [];
  const requested=new Set();
  for(const m of masked.matchAll(/\brequest\.security_lower_tf\s*\(/g)){
    const args=masked.slice(m.index+m[0].length,m.index+m[0].length+1024);
    const match=/^[^,()]+,[^,()]+,\s*(?:expression\s*=\s*)?([A-Za-z_]\w*)\s*\(/.exec(args);
    if(match)requested.add(match[1]);
  }
  if(!requested.size)return [];
  const shadowed=new Set();
  for(const name of ["time","time_close"]){
    const bind=new RegExp("\\b"+name+"\\s*(?:[:+*/%-]?=(?!=)|\\bin\\b)|\\bas\\s+"+name+"\\b");
    const tuple=new RegExp("\\[[^\\[\\]]*\\b"+name+"\\b[^\\[\\]]*\\]\\s*=(?!=)");
    if(bind.test(masked)||tuple.test(masked))shadowed.add(name);
  }
  const lines=masked.split("\n");
  const functions=new Map();
  let fn=null,offset=0;
  for(const [index,line] of lines.entries()){
    const at=offset;
    offset+=line.length+1;
    const row=line.trimEnd();
    if(!row)continue;
    let start;
    if(/^\S/.test(row)){
      fn=null;
      const head=/^([A-Za-z_]\w*)\s*\(([^()]*)\)\s*=>\s*/.exec(row);
      if(!head||!requested.has(head[1]))continue;
      const name=head[1];
      // Decline overloads. A shadowing parameter also makes this ambiguous.
      if(!functions.has(name)&&!/\b(?:time|time_close)\b/.test(head[2]))fn=[];
      functions.set(name,fn);
      start=head[0].length;
    }else{
      start=row.startsWith("\t")?1:row.startsWith("    ")?4:-1;
    }
    if(!fn)continue;
    // Only the last statement of the function can be its simple return.
    fn.length=0;
    if(start<0||row[start]!=="[")continue;
    const list=row.slice(start);
    if(!/^\[\s*[A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)+\s*\]$/.test(list))continue;
    for(const m of list.matchAll(/\b(?:time_close|time)\b/g)){
      if(!shadowed.has(m[0]))fn.push({at:at+start+m.index,line:index+1,name:m[0]});
    }
  }
  const edits=[...functions.values()].filter(Boolean).flat();
  return edits.length<=100?edits:[];
}

export function editor(source, message) {
  const wrap = document.createElement("div"),
    menu = document.createElement("div"),
    status = document.createElement("small");
  wrap.style.cssText = "display:flex;align-items:center;gap:5px;flex-wrap:wrap";
  menu.style.cssText =
    "position:fixed;z-index:999;display:grid;gap:1px;background:#172432;padding:4px;max-height:220px;overflow:auto;min-width:170px;box-shadow:0 3px 16px #0008";
  menu.style.display = "none";
  function button(parent, label, fn) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = fn;
    b.style.cssText = "font-size:11px;text-align:left;padding:4px";
    parent.append(b);
    return b;
  }
  const review=document.createElement("details"),title=document.createElement("summary");
  const note=document.createElement("small"),rows=document.createElement("div");
  review.append(title,note,rows);
  review.style.cssText="width:100%;font-size:12px;color:#b8d7ed";
  rows.style.cssText="max-height:100px;overflow:auto;margin:4px 0";
  let lastText,issues=[],edits=[],undo;
  function replace(text,selection){
    source.focus();
    // Preserve the native Ctrl+Z history where textarea insertion is supported.
    source.select();
    if(!document.execCommand?.("insertText",false,text)){
      source.value=text;
      source.dispatchEvent(new Event("input",{bubbles:true}));
    }
    source.setSelectionRange(...selection);
    position();
  }
  const apply=button(review,"Apply to draft",()=>{
    if(!edits.length||source.value!==lastText)return;
    let after=lastText;
    for(const {at,name} of edits.slice().reverse()){
      const end=at+name.length;
      after=after.slice(0,end)+"[0]"+after.slice(end);
    }
    undo={before:lastText,after,selection:[source.selectionStart,source.selectionEnd]};
    const first=edits[0];
    replace(after,[first.at,first.at+first.name.length+3]);
  });
  const revert=button(review,"Undo timestamp edit",()=>{
    if(undo&&source.value===undo.after)replace(undo.before,undo.selection);
  });
  function refreshReview(){
    if(undo?.after!==lastText)undo=null;
    edits=undo?[]:timestampEdits(lastText);
    rows.replaceChildren();
    review.hidden=!undo&&!edits.length;
    review.open=!!undo;
    if(review.hidden)return;
    title.textContent=undo?"Timestamps edited in draft":"Review timestamps · "+edits.length;
    note.textContent=undo?"Add to chart to inspect the new layer. Existing layers and saved scripts are unchanged.":
      "Lower timeframe results can lose timestamps. Try [0] for the current bar. Plots and alerts may change. Check the bars before saving.";
    for(const {at,line,name} of edits){
      button(rows,"Line "+line+" · "+name+" → "+name+"[0]",()=>{
        if(source.value!==lastText)return;
        jump(line);
        source.setSelectionRange(at,at+name.length);
        position();
      });
    }
    apply.hidden=!!undo;
    revert.hidden=!undo;
  }
  const position = () => {
    if(source.value!==lastText){
      lastText=source.value;
      issues=pineDiagnostics(lastText).issues;
      refreshReview();
    }
    const lines = source.value.slice(0, source.selectionStart).split("\n");
    status.textContent =
      "v" +
      (source.value.match(pineVersion)?.[1] ?? "?") +
      " · " +
      lines.length +
      ":" +
      (lines.at(-1).length + 1)+(issues.length?" · "+issues.join(" · "):"");
  };
  function jump(n, column = 1) {
    const lines = source.value.split("\n");
    if (n < 1 || n > lines.length || !Number.isInteger(n)) return;
    const start = lines.slice(0, n - 1).reduce((p, l) => p + l.length + 1, 0);
    source.focus();
    source.setSelectionRange(
      start + Math.min(lines[n - 1].length, column - 1),
      start + lines[n - 1].length,
    );
    source.scrollTop = Math.max(
      0,
      (n - 3) * parseFloat(getComputedStyle(source).lineHeight),
    );
    position();
  }
  const close = () => (menu.style.display = "none");
  function open() {
    const rows = suggestions(source.value, source.selectionStart),
      r = source.getBoundingClientRect();
    menu.replaceChildren();
    if (!rows.length) {
      close();
      status.textContent = "No matching names";
      return;
    }
    for (const row of rows)
      button(menu, row.text, () => {
        source.setRangeText(row.text, row.from, row.to, "end");
        close();
        source.focus();
        source.dispatchEvent(new Event("input", { bubbles: true }));
      });
    menu.style.left = Math.max(0, Math.min(innerWidth - 190, r.left)) + "px";
    menu.style.top =
      Math.max(0, Math.min(innerHeight - 235, r.top + 24)) + "px";
    menu.style.display = "grid";
    menu.firstElementChild.focus();
  }
  button(wrap, "Complete · Ctrl+Space", open);
  button(wrap, "Go to line", () => jump(Number(prompt(uiText("Line number")))));
  const error = button(wrap, "Go to error", () => {});
  error.hidden = true;
  wrap.append(status,review);
  source.before(wrap);
  document.body.append(menu);
  new MutationObserver(() => {
    const match = message.textContent.match(
      /(?:line\s+|\()(\d+)(?:\s*(?:[:,]|column)\s*(\d+))?/i,
    );
    error.hidden = !match;
    if (match) error.onclick = () => jump(+match[1], Number(match[2] || 1));
  }).observe(message, { subtree: true, childList: true, characterData: true });
  source.addEventListener("input",()=>{close();error.hidden=true;});
  source.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.code === "Space") {
      e.preventDefault();
      open();
    }
  });
  menu.onkeydown = (e) => {
    if (e.key === "Escape") {
      close();
      source.focus();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      (e.key === "ArrowDown"
        ? (e.target.nextSibling ?? menu.firstChild)
        : (e.target.previousSibling ?? menu.lastChild)
      ).focus();
    }
  };
  document.addEventListener("pointerdown", (e) => {
    if (!menu.contains(e.target)) close();
  });
  for (const name of ["keyup", "click", "input", "focus"])
    source.addEventListener(name, position);
  position();
  return ()=>{undo=null;lastText=undefined;close();error.hidden=true;position();};
}
