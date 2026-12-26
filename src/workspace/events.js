import {presetBases,periodBars} from "./chart.mjs";
import { releases } from "./markets.mjs";
import {
  latestKnown,
  sessionView,
  intervalBase,
  sessionAggregate,
  tradingCalendar,
} from "./session-bars.mjs";
import { signal } from "./xa.mjs";
import { requireThat as check, positive, finite } from "./core.mjs";
const stamp = (v) => Number.isSafeInteger(v) && v > 0 && v < 8640000000000000;
const short = (v) =>
  typeof v === "string" && v.trim().length > 0 && v.length < 180;
const optional = (v) => v == null || finite(v) || short(v);

// An overlay uses local bar openings independently of any imported exchange
// calendar. The latter decides which candles are present in the first place.
export const TRADING_SESSIONS="Trading Sessions";
const defaults=[
  ["Tokyo","09:00","15:00","Asia/Tokyo","#5797ff"],
  ["London","08:00","16:30","Europe/London","#ac8aff"],
  ["New York","09:30","16:00","America/New_York","#36d3a2"],
];
const clocks=new Map();
function localMinute(zone){
  if(clocks.has(zone))return clocks.get(zone);
  const fixed=/^(?:GMT|UTC)(?:([+-])(\d{1,2})(?::?(\d{2}))?)?$/i.exec(zone);
  let convert;
  if(fixed){
    const h=Number(fixed[2]??0),m=Number(fixed[3]??0);
    check(h<=14&&m<60&&(h<14||m===0),"Use a UTC offset within 14 hours");
    const offset=(fixed[1]==="-"?-1:1)*(h*60+m);
    convert=time=>Math.floor(time/60)+offset;
  }else{
    let fmt;
    try{
      check(/^[a-z][a-z_0-9.+-]*(?:\/[a-z_0-9.+-]+)+$/i.test(zone),"Invalid time zone");
      fmt=new Intl.DateTimeFormat("en-US",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",
        hourCycle:"h23",hour:"2-digit",minute:"2-digit"});
    }catch{throw Error("Use a region such as Europe/London or an offset such as UTC+05:30");}
    // Keep offsets by UTC hour. When the endpoints differ, resolve each
    // minute individually, including non-hour transitions such as Lord Howe.
    const memo=new Map();
    function offset(minute){
      const parts={};
      for(const {type,value} of fmt.formatToParts(minute*60000))if(type!=="literal")parts[type]=Number(value);
      return Date.UTC(parts.year,parts.month-1,parts.day,parts.hour,parts.minute)/60000-minute;
    }
    convert=time=>{
      const key=Math.floor(time/60),hour=Math.floor(key/60)*60;
      if(!memo.has(hour)){
        const start=offset(hour);
        if(memo.size>=4096)memo.delete(memo.keys().next().value);
        memo.set(hour,start===offset(hour+59)?start:null);
      }
      return key+(memo.get(hour)??offset(key));
    };
  }
  if(clocks.size>=24)clocks.delete(clocks.keys().next().value);
  clocks.set(zone,convert);
  return convert;
}
const hhmm=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
export function sessionOptions(raw){
  const create=raw==null;
  const s=create?{names:true,levels:true,ticks:false,average:false,opacity:12,hidden:false,
    showName:true,hideStatus:false,showInputs:false,showValues:false,
    sessions:defaults.map(([name,start,end,zone,color])=>({enabled:true,name,start,end,zone,color}))}:raw;
  check(Array.isArray(s.sessions)&&s.sessions.length===3&&Number.isInteger(s.opacity)&&
    s.opacity>=0&&s.opacity<=100,"Check session settings and opacity");
  check(s.midpoint===undefined||typeof s.midpoint==="boolean","Check the session midpoint option");
  const out={opacity:s.opacity,midpoint:s.midpoint??false};
  for(const key of ["names","levels","ticks","average","hidden","showName","hideStatus","showInputs","showValues"]){
    check(typeof s[key]==="boolean","Check the session display options");
    out[key]=s[key];
  }
  if(s.intervals!=null){
    check(Array.isArray(s.intervals)&&s.intervals.length<=1440&&s.intervals.every(v=>Number.isInteger(v)&&v>0&&v<=1440),
      "Invalid session intervals");
    out.intervals=[...new Set(s.intervals)];
  }
  out.sessions=s.sessions.map(row=>{
    check(row&&typeof row.enabled==="boolean"&&typeof row.name==="string"&&row.name.length<=48&&
      typeof row.zone==="string"&&row.zone.length<=80&&typeof row.start==="string"&&hhmm(row.start)&&
      typeof row.end==="string"&&hhmm(row.end)&&typeof row.color==="string"&&/^#[0-9a-f]{6}$/i.test(row.color),
      "Check session names, colors and 24-hour times");
    const zone=row.zone.trim();
    if(zone)localMinute(zone);
    return {enabled:row.enabled,name:row.name.trim(),start:row.start,end:row.end,zone,color:row.color};
  });
  return out;
}
function bucket(row,exchange){
  let zone=row.zone||exchange||"UTC",local;
  try{local=localMinute(zone);}catch(error){
    if(row.zone)throw error;
    zone="UTC";local=localMinute(zone);
  }
  const start=minute(row.start),end=minute(row.end);
  const length=(end-start+1440)%1440||1440;
  function dayAt(time){
    const m=local(time)-start,day=Math.floor(m/1440);
    return m-day*1440<length?day:null;
  }
  return {...row,zone,dayAt,boxes:[],inside:false};
}
function appendSession(set,b,tick){
  const day=set.dayAt(b.time);
  if(day==null){set.inside=false;return;}
  const a=set.boxes,last=a.at(-1);
  const prev=set.inside&&last?.day===day?last:null;
  set.inside=true;
  const high=prev?Math.max(prev.high,b.high):b.high,low=prev?Math.min(prev.low,b.low):b.low;
  const count=(prev?.count??0)+1,sum=(prev?.sum??0)+b.close;
  const steps=(high-low)/tick;
  const ticks=Number.isFinite(tick)&&tick>0&&Number.isFinite(steps)?Number(steps.toPrecision(12)):null;
  const box={day,first:prev?.first??b.time,last:b.time,open:prev?.open??b.open,close:b.close,
    high,low,count,sum,average:sum/count,midpoint:(high+low)/2,ticks};
  if(prev)a[a.length-1]=box;
  else a.push(box);
}
function boxAt(set,time){
  if(!Number.isFinite(time)||!set.boxes.length)return;
  const day=set.dayAt(time);
  if(day==null)return;
  let lo=0,hi=set.boxes.length;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(set.boxes[mid].last<time)lo=mid+1;
    else hi=mid;
  }
  const box=set.boxes[lo];
  if(box?.day===day&&box.first<=time)return box;
}
export function sessionSeries(options){
  const cfg=sessionOptions(options);
  let sets=[],bars,revision,tick,zone,base=[],lastPreview;
  function restore(){
    for(const [i,set] of sets.entries()){
      const saved=base[i];
      set.boxes.length=saved.length;
      set.inside=saved.inside;
      if(saved.length)set.boxes[saved.length-1]=saved.last;
    }
  }
  function update(input,version,increment,exchange,preview){
    if(bars!==input||revision!==version||tick!==increment||zone!==exchange){
      // mergeCandlePage shares unchanged bars. Check the entire prefix,
      // then append just newly closed bars. Repairs rebuild every box.
      const reuse=bars&&bars!==input&&zone===exchange&&tick===increment&&bars.length<=input.length&&
        bars.every((bar,i)=>i===bars.length-1||bar===input[i]);
      if(reuse)restore();
      else sets=cfg.sessions.filter(row=>row.enabled).map(row=>bucket(row,exchange));
      for(let i=reuse?Math.max(0,bars.length-1):0;i<input.length-1;i++)
        for(const set of sets)appendSession(set,input[i],increment);
      // Keep the last official candle out of the saved prefix. Replacing or
      // withdrawing a trade preview must restore every high, low and close.
      base=sets.map(set=>({length:set.boxes.length,last:set.boxes.at(-1),inside:set.inside}));
      bars=input;revision=version;tick=increment;zone=exchange;
    }else if(lastPreview===preview)return sets;
    else restore();
    lastPreview=preview;
    const last=bars.at(-1);
    for(const set of sets){
      if(last&&last.time!==preview?.time)appendSession(set,last,tick);
      if(last&&preview?.time>=last.time)appendSession(set,preview,tick);
    }
    return sets;
  }
  return {update,at(time){
    const matches=[];
    for(const set of sets){
      const box=boxAt(set,time);
      if(box)matches.push({name:set.name,zone:set.zone,...box});
    }
    return matches;
  }};
}

export function attachTradingSessions(t,options){
  const cfg=sessionOptions(options),history=sessionSeries(cfg);
  const {series}=t,axis=t.chart.timeScale();
  let heikin;
  function current(){
    if(t.appearance?.type==="Heikin Ashi"){
      if(heikin?.revision!==t.barRevision)heikin={revision:t.barRevision,bars:series.data()};
      return history.update(heikin.bars,t.barRevision,t.tick,t.exchangeZone);
    }
    return history.update(t.bars,t.barRevision,t.tick,t.exchangeZone,t.tradeBar);
  }
  const view={zOrder:()=>"bottom",renderer:()=>({draw(target){
    const range=axis.getVisibleRange();
    if(!range||!t.bars?.length)return;
    const half=axis.options().barSpacing/2;
    const sets=current();
    target.useMediaCoordinateSpace(({context:g,mediaSize:{width,height}})=>{
      g.save();
      g.lineWidth=1;g.font="11px Segoe UI, sans-serif";g.textBaseline="top";
      const labels=[];
      for(const set of sets){
        g.fillStyle=g.strokeStyle=set.color;
        for(const box of set.boxes){
          if(box.last<range.from)continue;
          if(box.first>range.to)break;
          const first=axis.timeToCoordinate(box.first),last=axis.timeToCoordinate(box.last);
          const a=series.priceToCoordinate(box.high),b=series.priceToCoordinate(box.low);
          if(![first,last,a,b].every(Number.isFinite))continue;
          const left=first-half,right=last+half,top=Math.min(a,b),bottom=Math.max(a,b);
          if(right<0||left>width||bottom<0||top>height)continue;
          const w=Math.max(1,right-left),h=Math.max(1,bottom-top);
          g.globalAlpha=cfg.opacity/100;
          g.fillRect(left,top,w,h);
          g.globalAlpha=.74;g.setLineDash([]);g.strokeRect(left,top,w,h);
          function line(price,pattern){
            const y=series.priceToCoordinate(price);
            if(!Number.isFinite(y))return;
            g.setLineDash(pattern);g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.stroke();
          }
          if(cfg.levels){line(box.open,[5,4]);line(box.close,[5,4]);}
          if(cfg.average)line(box.average,[2,3]);
          if(cfg.midpoint)line(box.midpoint,[8,3,2,3]);
          const parts=[];
          if(cfg.names&&set.name)parts.push(set.name);
          if(cfg.ticks)parts.push((box.ticks??"—")+" ticks");
          if(cfg.average)parts.push("Avg "+(t.quoteFormat?.format(box.average)??box.average.toFixed(4)));
          if(cfg.midpoint)parts.push("Mid "+(t.quoteFormat?.format(box.midpoint)??box.midpoint.toFixed(4)));
          if(parts.length)labels.push({parts,left,right,bottom,color:set.color});
        }
      }
      g.globalAlpha=1;
      const placed=[];
      for(const {parts,left,right,bottom,color} of labels){
        const x=Math.max(2,left+2),w=Math.min(width-2,right)-x;
        if(w<18)continue;
        let y=bottom+4;
        const full=parts.join(" · ");
        const lines=g.measureText(full).width<=w?[full]:parts;
        const h=lines.length*13;
        for(const other of placed)if(other.left<right&&x<other.right&&y<other.bottom&&y+h>other.top)y=other.bottom+2;
        if(y+h>height)continue;
        placed.push({left:x,right,top:y,bottom:y+h});
        g.fillStyle=color;
        for(const text of lines){
          if(g.measureText(text).width<=w*1.4)g.fillText(text,x,y,w);
          y+=13;
        }
      }
      g.restore();
    });
  }})};
  const primitive={paneViews:()=>[view]};
  series.attachPrimitive(primitive);
  return {at(time){current();return history.at(time);},dispose(){series.detachPrimitive(primitive);}};
}

export function sessionEditor({panel,el,checkbox,config,intervals,current,apply}){
  const draft=sessionOptions(config);
  const form=el("form","","sessionEditor"),tabs=el("div","","sessionTabs"),footer=el("div","","sessionActions");
  const inputs=el("section"),style=el("section"),visibility=el("section");
  const areas=[inputs,style,visibility],feedback=el("small","","error");
  feedback.setAttribute("role","alert");
  const button=(text,action)=>{
    const b=el("button",text);b.type="button";b.onclick=action;return b;
  };
  for(const [i,title] of ["Inputs","Style","Visibility"].entries()){
    const tab=button(title,()=>{
      areas.forEach((area,n)=>{area.hidden=n!==i;tabs.children[n].setAttribute("aria-pressed",String(n===i));});
    });
    tabs.append(tab);
  }
  const flags=[];
  function toggle(host,key,text){
    const node=checkbox(host,text,draft[key]);
    flags.push(()=>draft[key]=node.checked);
  }
  const switches=el("div","","sessionFlags");
  inputs.append(switches);
  toggle(switches,"names","Show session names");
  toggle(switches,"levels","Open and close lines");
  toggle(switches,"ticks","Tick range");
  toggle(switches,"average","Average close");
  toggle(switches,"midpoint","High-low midpoint");
  inputs.append(el("small","The XA midpoint is halfway between the session high and low. Average close uses every loaded candle in the session."));
  const zones=el("datalist"),times=el("datalist");
  zones.id="sessionZones";times.id="sessionTimes";
  for(const zone of ["UTC",...(Intl.supportedValuesOf?.("timeZone")??[])])zones.append(new Option(zone,zone));
  for(let i=0;i<96;i++){
    const time=String(i>>2).padStart(2,"0")+":"+String(i%4*15).padStart(2,"0");
    times.append(new Option(time,time));
  }
  function field(host,title,type,value,key=title){
    const label=el("label",title),node=el("input");
    node.type=type;node.value=value;node.setAttribute("aria-label",key);
    label.append(node);host.append(label);
    return node;
  }
  const controls=draft.sessions.map((row,i)=>{
    const host=el("div","","sessionRow");
    const prefix="Session "+(i+1)+" ";
    const enabled=checkbox(host,String(i+1),row.enabled);
    enabled.setAttribute("aria-label",prefix+"enabled");
    const name=field(host,"Name","text",row.name,prefix+"name");
    name.maxLength=48;
    const start=field(host,"Start","time",row.start,prefix+"start");
    const end=field(host,"End","time",row.end,prefix+"end");
    for(const input of [start,end]){
      input.setAttribute("list",times.id);input.required=true;input.step="60";
    }
    const zone=field(host,"Time zone","text",row.zone,prefix+"time zone");
    zone.placeholder="Exchange";zone.maxLength=80;zone.setAttribute("list",zones.id);
    const color=field(host,"Color","color",row.color,prefix+"color");
    enabled.onchange=()=>host.classList.toggle("isOff",!enabled.checked);
    enabled.onchange();
    inputs.append(host);
    return {zone,read:()=>({enabled:enabled.checked,name:name.value,start:start.value,end:end.value,
      zone:zone.value.trim(),color:color.value})};
  });
  inputs.append(el("small","Intraday bars use their opening time. An earlier end crosses midnight. Equal times cover 24 hours. Use a region for daylight saving, a fixed offset such as UTC+05:30, or leave blank for the exchange time zone (UTC if unavailable)."));
  if(current>=1440)inputs.prepend(el("p","Switch to an intraday interval to see the boxes.","error"));
  const opacity=field(style,"Box fill (%)","number",draft.opacity);
  opacity.min=0;opacity.max=100;opacity.step=1;opacity.required=true;
  toggle(style,"showName","Show indicator name on chart");
  toggle(style,"showInputs","Session names in status line");
  toggle(style,"showValues","Tick ranges in status line");
  const status=checkbox(style,"Show indicator status",!draft.hideStatus);
  const presets=el("div","","sessionTabs"),choices=el("div","","sessionFlags");
  visibility.append(presets,choices);
  const minutes=[...new Set([...intervals,current,...draft.intervals??[]])].filter(n=>n>0&&n<1440).sort((a,b)=>a-b);
  const checks=minutes.map(n=>[n,checkbox(choices,n%60===0?n/60+"h":n+"m",!draft.intervals||draft.intervals.includes(n))]);
  let unrestricted=!draft.intervals;
  for(const [title,fn] of [["All intraday",()=>true],["Current only",n=>n===current],["None",()=>false]]){
    const b=button(title,()=>{
      unrestricted=title==="All intraday";
      checks.forEach(([n,c])=>c.checked=fn(n));
    });
    b.disabled=title==="Current only"&&current>=1440;presets.append(b);
  }
  const sync=checkbox(footer,"Sync settings to every chart using this indicator");
  const reset=button("Defaults",()=>sessionEditor({panel,el,checkbox,intervals,current,apply}));
  const cancel=button("Cancel",()=>panel.closest("dialog").close());
  footer.append(reset,cancel,el("button","Apply","accent"));
  form.oninput=()=>{feedback.textContent="";};
  form.onsubmit=e=>{
    e.preventDefault();
    try{
      draft.sessions=controls.map(({read,zone},i)=>{
        const row=read();
        if(row.zone)try{localMinute(row.zone);}catch(error){
          tabs.firstChild.click();zone.focus();throw Error("Session "+(i+1)+" · "+error.message);
        }
        return row;
      });
      flags.forEach(fn=>fn());
      draft.hideStatus=!status.checked;draft.opacity=opacity.valueAsNumber;
      draft.intervals=unrestricted&&checks.every(([,c])=>c.checked)?null:checks.filter(([,c])=>c.checked).map(([n])=>n);
      apply(sessionOptions(draft),sync.checked);
    }catch(error){feedback.textContent=error.message;}
  };
  form.addEventListener("invalid",e=>tabs.children[areas.findIndex(a=>a.contains(e.target))]?.click(),true);
  form.append(tabs,inputs,style,visibility,zones,times,feedback,footer);
  panel.replaceChildren(form);
  tabs.firstChild.click();
}

export function validateEvents(data) {
  check(
    data.version === 1 && short(data.source),
    "Include a version 1 file with a named source",
  );
  const { events = [], sessions = [], actions = [], supplies = [] } = data;
  check(
    data.revision == null || short(data.revision),
    "Use a provider revision ID",
  );
  check(
    data.published == null || stamp(data.published),
    "Invalid provider timestamp",
  );
  for (const rows of [events, sessions, actions, supplies])
    check(
      Array.isArray(rows) && rows.length <= 5000,
      "Expected up to 5,000 entries per field",
    );
  const identities = new Set(),
    zones = new Set();
  for (const row of events) {
    const key = JSON.stringify([row.id, row.available]);
    check(!identities.has(key), "Duplicate release revision");
    identities.add(key);
    check(
      (row.revision == null || short(row.revision)) &&
        (row.zone == null || short(row.zone)),
      "Invalid revision or timezone",
    );
    if (row.zone && !zones.has(row.zone)) {
      check(zones.size < 100, "Too many event timezones");
      new Intl.DateTimeFormat("en", { timeZone: row.zone });
      zones.add(row.zone);
    }
  }
  for (const r of events)
    check(
      short(r.id) &&
        short(r.title) &&
        short(r.region) &&
        stamp(r.time) &&
        stamp(r.available) &&
        ["Low", "Medium", "High"].includes(r.impact) &&
        [r.actual, r.forecast, r.previous].every(optional),
      "Check event source IDs, UTC milliseconds and impact",
    );
  for (const r of sessions)
    check(
      short(r.market) &&
        stamp(r.open) &&
        stamp(r.close) &&
        r.close > r.open &&
        (r.extended == null || typeof r.extended === "boolean") &&
        (r.available == null || stamp(r.available)) &&
        (r.id == null || short(r.id)),
      "Check session times",
    );
  for (const r of actions)
    check(
      short(r.market) &&
        stamp(r.time) &&
        stamp(r.available) &&
        (r.id == null || short(r.id)) &&
        ((r.type === "split" && positive(r.ratio)) ||
          (r.type === "dividend" && positive(r.amount) && short(r.currency))),
      "Check split ratio or dividend amount",
    );
  for (const r of supplies)
    check(
      short(r.asset) && positive(r.supply) && stamp(r.available),
      "Supply needs a positive amount and availability time",
    );
  return {
    version: 1,
    source: data.source,
    ...(data.revision ? { revision: data.revision } : {}),
    ...(data.published ? { published: data.published } : {}),
    events,
    sessions,
    actions,
    supplies,
  };
}
export function providerUpdate(previous, input, now = Date.now()) {
  const feed = validateEvents(input);
  check(
    feed.revision && feed.published && feed.published <= now,
    "Live files require revision and published UTC milliseconds",
  );
  check(
    feed.events.every(
      (r) => r.zone && r.revision && r.available <= feed.published,
    ),
    "Use a timezone, revision and publication time for each release",
  );
  check(
    feed.sessions
      .concat(feed.actions)
      .every(
        (r) => r.id && stamp(r.available) && r.available <= feed.published,
      ),
    "Provide dated session and action IDs",
  );
  if (!previous || previous.source !== feed.source) return feed;
  check(
    !previous.published || previous.published <= feed.published,
    "Old calendar revision",
  );
  for (const name of ["sessions", "actions", "events", "supplies"]) {
    const keyed = new Map();
    for (const row of [...previous[name], ...feed[name]]) {
      const key = JSON.stringify([
        row.market,
        row.id ?? row.asset ?? row.time ?? row.open,
        row.available,
      ]);
      if (keyed.has(key))
        check(
          JSON.stringify(keyed.get(key)) === JSON.stringify(row),
          "Conflicting revision. Use a new publication timestamp.",
        );
      keyed.set(key, row);
    }
    feed[name] = [...keyed.values()];
  }
  return validateEvents(feed);
}
export function calendarMarkers(feed, bars, interval, cutoff, policy) {
  if (!policy || !feed || feed.source !== policy.source || !bars.length)
    return [];
  const out = [];
  for (const event of releases(feed.events, cutoff)) {
    if (
      event.time > cutoff ||
      !event.region.toLowerCase().includes(policy.region.toLowerCase()) ||
      (policy.impact !== "All" && event.impact !== policy.impact)
    )
      continue;
    let a = 0,
      b = bars.length;
    while (a < b) {
      const m = (a + b) >> 1;
      if (bars[m].time * 1000 <= event.time) a = m + 1;
      else b = m;
    }
    const candle = bars[a - 1];
    if (
      !candle ||
      event.time >= (candle.closeTime ?? candle.time * 1000 + interval * 60000)
    )
      continue;
    out.push({
      id: "calendar/" + event.id,
      time: candle.time,
      position: "belowBar",
      shape: "circle",
      color: event.impact === "High" ? "#ff9763" : "#6cbbec",
      text:
        event.title.slice(0, 32) +
        (event.actual == null ? "" : " · " + event.actual),
    });
  }
  return out.sort((a, b) => a.time - b.time);
}
export function calendar(x) {
  const {
    box,
    el,
    field,
    input,
    bar,
    btn,
    select,
    table,
    fmt,
    read,
    store,
    download,
    t,
    c,
    market,
  } = x;
  const file = input("", "file");
  file.accept = ".json";
  const now = Date.now(),
    utc = new Date(now).toISOString().slice(0, 19),
    cutoff = input(utc, "datetime-local"),
    list = el("div"),
    region = input(""),
    impact = select(["All", "High", "Medium", "Low"]),
    extended = input(!!c.sessionPolicy?.extended, "checkbox"),
    mode = select(
      [
        ["raw", "Sessions only"],
        ["split", "Split-adjusted"],
        ["total", "Splits and dividends"],
      ],
      c.sessionPolicy?.mode ?? "raw",
    );
  cutoff.step = 1;
  const saved = read("events", null);
  let feed = saved,
    handle = null,
    reading = false;
  const monitor = el("small"),
    markers = input(!!c.releaseMarkers, "checkbox");
  const age = () =>
    feed?.published
      ? " · published " +
        new Date(feed.published).toISOString() +
        " · " +
        Math.max(0, Math.floor((Date.now() - feed.published) / 60000)) +
        "m ago"
      : "";
  let activity = "Manual import";
  function report() {
    monitor.textContent = activity + age();
  }
  function stop() {
    handle = null;
    activity = "Monitoring off · last valid import kept";
    report();
  }
  async function refresh() {
    if (!handle || reading) return;
    const owner = handle;
    reading = true;
    try {
      const f = await owner.getFile();
      check(f.size <= 2000000, "Calendar exceeds 2 MB");
      const raw = JSON.parse(await f.text());
      if (!x.live() || owner !== handle) return;
      const next = providerUpdate(feed, raw);
      check(
        !feed ||
          feed.source === next.source ||
          !x.tiles().some((t) => x.cell(t.i).sessionPolicy),
        "Remove active session policies before changing provider",
      );
      if (JSON.stringify(next) !== JSON.stringify(read("events",null))) {
        store("events", next);
        feed = next;
        for (const tile of x.tiles()) {
          if (x.cell(tile.i).sessionPolicy?.source === feed.source)
            x.reset(tile);
          else x.refreshEventMarkers(tile);
        }
      }
      cutoff.value = new Date().toISOString().slice(0, 19);
      activity =
        "Watching local file · revision " +
        feed.revision +
        " · checked " +
        new Date().toLocaleTimeString();
      paint();
    } catch (e) {
      if (owner === handle) {
        handle = null;
        activity = "Paused · " + e.message + " · last valid import kept";
      }
    } finally {
      reading = false;
      report();
    }
  }
  x.dispose(() => {
    handle = null;
  });
  x.every(15000, refresh);
  x.every(60000, report);
  const example = {
    version: 1,
    source: "Example only",
    revision: "1",
    published: now,
    events: [
      {
        id: "sample",
        revision: "1",
        zone: "America/New_York",
        title: "Example release",
        time: now + 3600000,
        available: now - 1000,
        region: "US",
        impact: "High",
        previous: 1,
        forecast: 2,
        actual: null,
      },
    ],
    sessions: [
      { id: "day", available: now, market, open: now - 86400000, close: now },
    ],
    actions: [],
    supplies: [],
  };
  function paint() {
    report();
    const time = Date.parse(cutoff.value + "Z");
    check(stamp(time), "Choose a UTC date");
    if (!feed) {
      list.replaceChildren(
        el(
          "p",
          "Import a calendar from your data provider. The file stays in this browser. Times are UTC milliseconds. Each revision reuses its event ID and records its availability time.",
        ),
      );
      return;
    }
    const events = releases(feed.events, time)
      .filter(
        (r) =>
          (impact.value === "All" || impact.value === r.impact) &&
          r.region.toLowerCase().includes(region.value.toLowerCase()),
      )
      .sort((a, b) => a.time - b.time);
    const stampText = (ms) =>
      new Date(ms).toISOString().slice(0, 19).replace("T", " ");
    list.replaceChildren(
      el(
        "h4",
        feed.source +
          " · " +
          events.length +
          " events · as known " +
          stampText(time) +
          " UTC",
      ),
      table(
        [
          "UTC date",
          "Region",
          "Impact",
          "Release",
          "Previous",
          "Forecast",
          "Actual",
          "Event zone",
          "Revision",
          "Published UTC",
        ],
        events
          .slice(0, 500)
          .map((e) => [
            stampText(e.time),
            e.region,
            e.impact,
            e.title,
            e.previous,
            e.forecast,
            e.actual,
            e.zone ?? "UTC",
            e.revision ?? String(e.available),
            stampText(e.available),
          ]),
      ),
    );
    const sessions = latestKnown(
        feed.sessions.filter((s) => s.market === market),
        time,
      ).filter((s) => !s.extended || extended.checked),
      actions = latestKnown(
        feed.actions.filter((a) => a.market === market),
        time,
      );
    list.append(
      el("h4", market + " · corporate actions"),
      table(
        ["Effective UTC", "Event", "Amount", "Known UTC"],
        actions.map((a) => [
          stampText(a.time),
          a.type,
          a.type === "split" ? a.ratio + " : 1" : a.amount + " " + a.currency,
          stampText(a.available),
        ]),
      ),
    );
    if (!sessions.length) {
      list.append(
        el(
          "p",
          "No matching sessions supplied. Original candles remain unchanged.",
        ),
      );
      return;
    }
    const base = presetBases.get(c.interval)??(t.sessionAt
      ? (intervalBase(c.venue, c.interval) ?? c.interval)
      : c.interval);
    const policy = { market, extended: extended.checked, mode: mode.value };
    const bars = (t.sourceBars ?? t.bars).map((b) => ({ ...b, raw: b.close }));
    let shown = sessionView(bars, base, feed, policy, time);
    if (base !== c.interval) {
      const cal = tradingCalendar(feed, market, policy.extended, time);
      const aggregate=c.interval>1440?periodBars:sessionAggregate;
      const raw = new Map(
        aggregate(
          sessionView(bars, base, feed, { ...policy, mode: "raw" }, time),
          c.interval,
          base,
          cal,
        ).map((b) => [b.time, b.close]),
      );
      shown = aggregate(shown, c.interval, base, cal).map((b) => ({
        ...b,
        raw: raw.get(b.time),
      }));
    }
    const adjusted = shown
      .filter((b) => b.closeTime <= time && !b.partial)
      .map((b) => ({ ...b, time: b.time * 1000 }));
    list.append(
      el(
        "h4",
        mode.selectedOptions[0].textContent +
          " · " +
          adjusted.length +
          " closed bars",
      ),
      btn("Export adjusted OHLCV", () => download("sessions.json", adjusted)),
      table(
        ["Bar open time (UTC)", "Raw close", "Adjusted close", "Adjusted volume"],
        adjusted
          .slice(-100)
          .reverse()
          .map((b) => [
            stampText(b.time),
            fmt(b.raw, 9),
            fmt(b.close, 9),
            fmt(b.volume),
          ]),
      ),
    );
  }
  mode.onchange = x.safe(paint);
  const commit = btn("Save preview", () => {
    check(feed, "Preview a file first");
    store("events", feed);
    x.notice("Saved in this browser");
  });
  box.append(
    bar(
      field("Provider JSON", file),
      btn("Preview", async () => {
        stop();
        const f = file.files[0];
        check(f && f.size <= 2000000, "Choose a JSON file under 2 MB");
        feed = validateEvents(JSON.parse(await f.text()));
        paint();
      }),
      commit,
      btn("Download format", () => download("calendar-format.json", example)),
      btn("Clear", () => {
        stop();
        store("events", null);
        for (const tile of x.tiles()) {
          const profile = x.cell(tile.i);
          delete profile.releaseMarkers;
          if (profile.sessionPolicy) {
            delete profile.sessionPolicy;
            x.reset(tile);
          } else x.refreshEventMarkers(tile);
        }
        x.save();
        feed = null;
        paint();
      }),
    ),
    bar(
      btn("Watch provider file", async () => {
        check(
          window.showOpenFilePicker,
          "Use a browser with local file access or preview a JSON file",
        );
        const [picked] = await window.showOpenFilePicker({
          types: [
            {
              description: "Calendar",
              accept: { "application/json": [".json"] },
            },
          ],
        });
        if (!x.live()) return;
        handle = picked;
        await refresh();
      }),
      btn("Refresh file", refresh),
      btn("Stop monitoring", stop),
      monitor,
    ),
    el(
      "small",
      "Selected local JSON only · checks every 15 seconds while this panel is visible. Closing Calendar stops monitoring. Use a provider you have permission to read.",
    ),
    bar(
      field("Show releases on chart", markers),
      btn("Apply markers", () => {
        if (markers.checked) {
          check(feed, "Select a calendar");
          store("events", feed);
          c.releaseMarkers = {
            source: feed.source,
            region: region.value,
            impact: impact.value,
          };
        } else delete c.releaseMarkers;
        x.save();
        x.refreshEventMarkers(t);
      }),
    ),
    bar(
      field("As of UTC", cutoff),
      field("Region", region),
      field("Importance", impact),
      field("Extended hours", extended),
      btn("Apply filters", paint, true),
    ),
    bar(
      field("Chart history", mode),
      btn(
        "Apply to chart",
        () => {
          check(
            feed?.sessions.some(
              (s) => s.market === market && (!s.extended || extended.checked),
            ),
            "Supply sessions for " + market + " in UTC milliseconds",
          );
          const policy = {
            source: feed.source,
            market,
            extended: extended.checked,
            mode: mode.value,
          };
          x.applySessions(t, feed, policy);
          x.notice(
            "Chart and local studies use " +
              feed.source +
              " · orders and engine rules use raw prices",
          );
        },
        true,
      ),
      btn("Restore original candles", () => x.applySessions(t, null, null)),
    ),
    el(
      "small",
      "Apply only to unadjusted source prices. The chart follows the session file. Orders, quotes and server alerts keep their original market prices.",
    ),
    list,
  );
  paint();
}
export function signalFiles(x) {
  const { el, btn, bar, field, input, fmt, download } = x;
  const seen = new Set(),
    list = el("div"),
    file = input("", "file");
  file.accept = ".json,application/json";
  const section = el("details");
  async function load() {
    const f = file.files[0];
    check(f && f.size < 16000, "Choose a JSON signal file under 16 KB");
    const item = JSON.parse(await f.text());
    if (!x.live()) return;
    check(item && typeof item === "object", "Invalid signal file");
    const s = signal(
      item,
      Date.now(),
      Math.min(86400000, item.interval * 60000),
      seen,
    );
    if (!s) return x.notice("This signal is already shown");
    x.notice("");
    list.prepend(
      bar(
        el("b", s.venue + " · " + s.symbol),
        el("span", s.interval + "m · " + new Date(s.time).toISOString()),
        el("b", fmt(s.value, 10)),
        btn("Export signal", () => download("XA-signal.json", s)),
        btn("Show on chart", () => {
          signal(s,Date.now(),Math.min(86400000,s.interval*60000),new Set());
          const { catalogs, intervals } = x.app();
          check(
            Object.hasOwn(catalogs, s.venue) &&
              catalogs[s.venue].some((m) => m.pair === s.symbol) &&
              intervals.includes(s.interval),
            "Unavailable market or interval",
          );
          x.applyMarket(x.t.i, s.venue, s.symbol, false);
          x.applyInterval(x.t.i, s.interval, false);
        }),
      ),
    );
  }
  section.append(
    el("summary", "Signal files"),
    bar(field("Version 1 signal", file), btn("Import signal", load)),
    list,
  );
  return section;
}
