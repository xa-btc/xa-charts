// A month contributes only with a prior close and every UTC bar in that month.
// Timestamps are in seconds. The chart and its optional daily page stay separate.
function seasonInputs(bars,minutes,asOf,years,visit){
  const step=minutes*60;
  if(!Number.isFinite(minutes)||!Number.isSafeInteger(step)||step<=0||86400%step||!Number.isSafeInteger(asOf))
    throw Error("Use candles that divide a UTC day evenly.");
  if(!Array.isArray(bars)||!Number.isSafeInteger(years)||years<0)throw Error("Invalid seasonality inputs.");
  let previous=-Infinity,lastYear;
  for(const bar of bars){
    const time=bar?.time;
    if(!Number.isSafeInteger(time)||time<0||time%step||time<=previous||time>253402300799)
      throw Error("Seasonality needs unique candles in UTC order.");
    previous=time;
    if(time+step>asOf)break;
    const date=new Date(time*1000),year=date.getUTCFullYear(),month=date.getUTCMonth(),key=year*12+month;
    lastYear=year;
    if(bar.partial||bar.shortSession||bar.holiday||bar.final===false||bar.formingUntil!=null||
      (bar.closeTime!=null&&bar.closeTime!==(time+step)*1000)||
      !Number.isFinite(bar.close)||bar.close<=0)continue;
    visit({time,year,month,key,step,bar});
  }
  return {step,lastYear};
}
const seasonValue=(value,base,absolute)=>absolute?value-base:100*((value-base)/base);
function selectedYear(year,lastYear,years,from,to){
  return (!years||year>lastYear-years)&&year>=from&&year<=to;
}
export function monthlyReturns(bars,minutes,asOf,years=0,{absolute=false,from=0,to=9999}={}){
  const months=new Map();
  const {step,lastYear}=seasonInputs(bars,minutes,asOf,years,({time,year,month,key,step,bar})=>{
    if(!months.has(key))months.set(key,{year,month,start:Date.UTC(year,month,1)/1000,
      end:Date.UTC(year,month+1,1)/1000,count:0,close:null});
    const period=months.get(key);
    period.count++;
    if(time+step===period.end)period.close=bar.close;
  });
  const grouped=new Map(),columns=Array.from({length:12},()=>[]);
  for(const [key,{year,month,start,end,count,close}] of months){
    if(!selectedYear(year,lastYear,years,from,to)||end>asOf||count!==(end-start)/step)continue;
    const prior=months.get(key-1)?.close;
    if(!prior||!close)continue;
    const value=seasonValue(close,prior,absolute);
    if(!Number.isFinite(value))continue;
    if(!grouped.has(year))grouped.set(year,Array(12).fill(null));
    grouped.get(year)[month]=value;
    columns[month].push(value);
  }
  const stats=columns.map(values=>{
    const count=values.length;
    if(!count)return {count,mean:null,median:null,positive:null};
    const ordered=values.slice().sort((a,b)=>a-b),middle=count>>1;
    return {count,mean:values.reduce((sum,v)=>sum+v/count,0),
      median:count%2?ordered[middle]:ordered[middle-1]/2+ordered[middle]/2,
      positive:100*values.filter(v=>v>0).length/count};
  });
  return {rows:[...grouped].reverse().map(([year,values])=>({year,values})),stats};
}

// Compare the same calendar date across years. Slot 59 belongs only to leap years.
export function annualPaths(bars,minutes,asOf,years=0,{absolute=false,from=0,to=9999}={}){
  const days=new Map(),day=86400;
  const {step,lastYear}=seasonInputs(bars,minutes,asOf,years,({time,year,step,bar})=>{
    const start=time-time%day;
    if(!days.has(start))days.set(start,{year,count:0});
    const row=days.get(start);
    row.count++;
    if(time+step===start+day)row.close=bar.close;
  });
  const lines=new Map(),counts=Array(366).fill(0),average=Array(366).fill(null);
  for(const [start,{count,year,close}] of days){
    if(!selectedYear(year,lastYear,years,from,to)||count*step!==day||close==null)continue;
    const base=days.get(Date.UTC(year,0,1)/1000-day)?.close;
    if(!base)continue;
    const value=seasonValue(close,base,absolute);
    if(!Number.isFinite(value))continue;
    const date=new Date(start*1000);
    const i=(Date.UTC(2000,date.getUTCMonth(),date.getUTCDate())-Date.UTC(2000,0,1))/86400000;
    if(!lines.has(year))lines.set(year,Array(366).fill(null));
    lines.get(year)[i]=value;
    counts[i]++;
    average[i]=(average[i]??0)*((counts[i]-1)/counts[i])+value/counts[i];
  }
  return {rows:[...lines].reverse().map(([year,values])=>({year,values})),counts,average};
}

const indexed=new WeakMap();
function at(points,revision,time){
  let cache=indexed.get(points);
  if(!cache||cache.revision!==revision||cache.count!==points.length){
    cache={revision,count:points.length,items:new Map(points.map(p=>[p.time,p]))};
    indexed.set(points,cache);
  }
  return cache.items.get(time);
}
export const cursorTime=t=>Number.isFinite(t.hoverTime)?t.hoverTime:
  t.tradeBar&&t.tradeBar.time>=(t.bars.at(-1)?.time??0)?t.tradeBar.time:t.bars.at(-1)?.time;
const fmt=new Intl.NumberFormat("en-US",{maximumFractionDigits:10});
export function dataRows(t,c,time){
  const rows=[],bar=at(t.bars,t.barRevision,time);
  const b=t.tradeBar&&t.tradeBar.time===time?{...t.tradeBar,volume:bar?.volume}:bar;
  const [base,quote]=c.pair.split("-");
  function add(name,source,unit,value,show,reason){
    const valid=Number.isFinite(value);
    rows.push({name,source,unit,value:valid?value:null,text:valid?show(value):"—",
      reason:valid?"":reason??(b?"No observation":"No candle at this time")});
  }
  const price=n=>t.quoteFormat?.format(n)??fmt.format(n);
  for(const key of ["open","high","low","close","volume"])
    add(key,c.venue,key==="volume"?base:quote,b?.[key],key==="volume"?v=>fmt.format(v):price);
  add("Change",c.pair,"%",b?.open?100*(b.close-b.open)/Math.abs(b.open):null,v=>v.toFixed(3)+"%",b?.open===0?"Open is zero":undefined);
  if(t.average){
    const current=t.average.current;
    add("Visible Average Price",c.visibleAverage.source+" · "+(current?.count??0)+" visible bars",quote,current?.price,price,"No visible prices");
  }
  const sessions=b?t.tradingSessions?.at(time):null;
  for(const s of sessions??[]){
    const source=(s.name||"Session")+" · "+s.zone+" · "+s.count+" loaded bars";
    for(const key of ["open","high","low","close","average","midpoint"])add("Session "+key,source,quote,s[key],price);
    add("Session range",source,"ticks",s.ticks,v=>fmt.format(v),"Tick size unavailable");
  }
  for(const s of t.nextSeries??[]){
    const shifted=s.offsetLabel&&s.readOriginal;
    add(s.name,shifted?s.pane+" · Plot "+s.offsetLabel:s.pane,s.unit??"",
      time==null?null:s.read(time),s.format,shifted?"Outside shifted plot, gap or warm-up":"Gap or warm-up");
    if(shifted)add(s.name+" · Unshifted",s.pane+" · Alerts and linked studies",s.unit??"",
      time==null?null:s.readOriginal(time),s.format,"Gap or warm-up");
  }
  for(const [key,line] of t.comparisons??[]){
    const point=at(line.points??line.series.data(),line.version,time);
    add(key,"Comparison","USD",point?.value??point?.close,n=>fmt.format(n),"Missing price or conversion");
  }
  return rows;
}
export function dataWindow({current,cell,el,active}){
  let host,pin,identity,lastHover,last,frame;
  function paint(){
    frame=null;
    if(!active()||!host?.box.isConnected)return;
    const t=current();
    if(!t)return;
    const c=cell(t.i),key=[t.i,c.venue,c.pair,c.interval].join("/");
    if(key!==identity){pin=lastHover=last=undefined;identity=key;}
    if(Number.isFinite(t.hoverTime))lastHover=t.hoverTime;
    const time=pin??cursorTime(t);
    const rows=dataRows(t,c,time);
    const signature=JSON.stringify([time,pin,lastHover,rows,host.filter]);
    if(last===signature)return;
    last=signature;
    const {heading,date,control,table,filter}=host;
    heading.textContent=c.pair+" · "+c.venue+" · "+c.interval+"m";
    date.textContent=time==null?"Waiting for candles":new Date(time*1000).toISOString().slice(0,19).replace("T"," ")+" UTC";
    control.textContent=pin!=null?"Unpin":lastHover!=null?"Pin last hovered bar":"Pin latest";
    control.disabled=time==null;
    control.setAttribute("aria-pressed",String(pin!=null));
    table.replaceChildren();
    for(const field of rows){
      const {name,unit,text,source,reason}=field;
      if(filter&&![name,unit,source].join(" ").toLowerCase().includes(filter))continue;
      const row=el("div","","dataSample"),label=el("div"),value=el("b",text);
      label.append(el("strong",name),el("small",[source,unit].filter(Boolean).join(" · ")));
      row.dataset.key=name;
      row.append(label,value);
      if(reason){row.classList.add("missing");row.append(el("small",reason));}
      table.append(row);
    }
  }
  function schedule(){
    if(active()&&host&&!frame)frame=requestAnimationFrame(paint);
  }
  function open(box,filter=""){
    const heading=el("b"),date=el("time"),control=el("button"),table=el("section"),top=el("div","","dataTop");
    host={box,filter,heading,date,control,table};
    control.onclick=()=>{
      const tile=current();
      if(!tile)return;
      if(pin!=null)pin=lastHover=undefined;
      else pin=lastHover??cursorTime(tile);
      paint();
    };
    top.append(heading,control,date);box.append(top,table);last=undefined;paint();
  }
  return {open,schedule};
}

// Calendar entries use the same UTC completeness rules as Seasonality.
export function calendarWindow(asOf, frequency, months) {
  const day=86400, today=Math.floor(asOf/day)*day;
  const date=new Date(today*1000);
  const month = offset => Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+offset,1)/1000;
  if (frequency==="Monthly") return {start:month(1-months),end:today+day};
  const end=frequency==="Weekly" ? today-((date.getUTCDay()+6)%7)*day : today;
  const anchor=new Date(end*1000);
  const y=anchor.getUTCFullYear(), m=anchor.getUTCMonth()-months;
  const d=Math.min(anchor.getUTCDate(),new Date(Date.UTC(y,m+1,0)).getUTCDate());
  let start=Date.UTC(y,m,d)/1000;
  if (frequency==="Weekly") start+=((end-start)/day%7)*day;
  return {start,end};
}

export function returnCalendar(bars, asOf, frequency, months) {
  let {start,end}=calendarWindow(asOf,frequency,months);
  const names="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const monthly=frequency==="Monthly", weekly=frequency==="Weekly";
  const headings=monthly ? names : Array.from({length:weekly?5:31},(_,i)=>weekly?"Mon "+(i+1):String(i+1));
  const closes=new Map(), groups=new Map(), day=86400;
  seasonInputs(bars,1440,asOf,0,({time,bar})=>closes.set(time,bar.close));
  // Only the month-to-date cell may use a forming daily candle.
  const today=Math.floor(asOf/day)*day;
  const currentMonth=monthly?calendarWindow(asOf,"Monthly",1).start:null;
  if(monthly){
    const live=bars.find(b=>b.time===today);
    if(Number.isFinite(live?.close) && live.close>0)closes.set(today,live.close);
    else if(today>currentMonth)end=today;
  }
  let count=0,positive=0,negative=0;
  for(let t=start;t<end;) {
    const date=new Date(t*1000), y=date.getUTCFullYear(), m=date.getUTCMonth(), d=date.getUTCDate();
    const next=monthly ? Math.min(end,Date.UTC(y,m+1,1)/1000) : t+day*(weekly?7:1);
    const label=monthly?String(y):names[m]+" "+y;
    if(!groups.has(label))groups.set(label,Array(headings.length).fill(null));
    const index=monthly?m:weekly?Math.floor((d-1)/7):d-1;
    let complete=closes.has(t-day);
    for(let cursor=t;complete && cursor<next;cursor+=day)complete=closes.has(cursor);
    const value=complete?seasonValue(closes.get(next-day),closes.get(t-day),false):null;
    if(Number.isFinite(value)){
      count++;
      if(value>0)positive++;
      if(value<0)negative++;
    }
    groups.get(label)[index]={start:t,end:next,mtd:t===currentMonth,value:Number.isFinite(value)?value:null};
    t=next;
  }
  return {headings,rows:[...groups].reverse(),start,end,count,positive,negative};
}
