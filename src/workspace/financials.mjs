import {networkLabel,metricDays} from "./network-metrics.mjs";

// Local reports only. Dates are UTC calendar days and publication dates are inclusive at day close.
const day=86400;
function dateTime(date){
  if(typeof date!=="string"||!/^\d{4}-\d\d-\d\d$/.test(date))throw Error("Use dates in YYYY-MM-DD format");
  const time=Date.parse(date+"T00:00:00Z")/1000;
  if(!Number.isSafeInteger(time)||time<0||new Date(time*1000).toISOString().slice(0,10)!==date)
    throw Error("Invalid UTC day");
  return time;
}
const date=time=>new Date(time*1000).toISOString().slice(0,10);
const validName=value=>typeof value==="string"&&value.length<=128&&value.trim()===value&&!!value;
const positive=value=>Number.isFinite(value)&&value>0;

// US spot baskets from the two help articles, independent of tracked-wallet data.
export const fundLists=Object.freeze({
  btc:Object.freeze("IBIT GBTC BTC FBTC ARKB BITB HODL BRRR BTCO EZBC BTCW".split(" ")),
  eth:Object.freeze("ETHA ETHE ETH FETH CETH ETHW ETHV QETH EZET".split(" ")),
});
export const isFundMetric=kind=>/^Network · ETF (balances|flows)( in USD)?$/.test(kind);
export function fundChoices(asset,query){
  if(!fundLists[asset]||!query.trim())return [];
  const words=query.trim().toLowerCase().split(/\s+/);
  const match=fundLists[asset].find(f=>f.toLowerCase()!==asset&&words.includes(f.toLowerCase()));
  if(!match&&!words.some(w=>["fund","etf","etfs","holdings","balance","balances","flow","flows","spot"].includes(w)))return [];
  const ticker=match??"US",symbol=asset.toUpperCase(),title=match??"US spot";
  const choices=[];
  for(const name of ["balances","flows"])for(const suffix of [""," in USD"]){
    const label=title+" "+symbol+" ETF "+name+suffix;
    const search=(label+" XA TradingView crypto ETFs fund "+(name==="balances"?"holdings":"")+ (asset==="btc"?" Bitcoin":" Ethereum")).toLowerCase();
    if(words.every(term=>search.includes(term)))choices.push({label,kind:"Network · ETF "+name+suffix,fund:asset+"/"+ticker});
  }
  return choices;
}
export function fundSpec(kind,fund,asset){
  const [symbol,ticker]=typeof fund==="string"?fund.split("/"):[];
  if(!isFundMetric(kind)||!Object.hasOwn(fundLists,symbol)||fund!==symbol+"/"+ticker||
      !(ticker==="US"||fundLists[symbol].includes(ticker)))throw Error("Invalid ETF selection");
  if(asset!==undefined&&asset!==symbol)throw Error("Open a "+symbol.toUpperCase()+" chart for "+ticker+" holdings");
  const flow=kind.includes("flows"),usd=kind.endsWith("USD"),basket=ticker==="US";
  const title=(basket?"US spot ETFs":ticker)+" · "+(flow?"Net flow":"Holdings");
  return {kind,fund,asset:symbol,threshold:"",local:true,ticker,flow,usd,basket,title,
    unit:usd?"USD":symbol.toUpperCase(),fields:["asset","time","fund","quantity",...(usd?["PriceUSD"]:[])]};
}
export function fundOption(s){
  if(s.network?.mode!=="file")throw Error("ETF holdings require a local file");
  return fundSpec(s.kind,s.fund).fund;
}
export function dailyLabel(s,asset){
  if(s.fund===undefined)return networkLabel(s,asset);
  try{
    const {title,unit,usd,asset:symbol}=fundSpec(s.kind,fundOption(s));
    return title+" · "+symbol.toUpperCase()+(usd?" in "+unit:"")+" · 1D"+(s.n>1?" SMA "+s.n:"");
  }catch{return "Invalid ETF study";}
}

// Keep fractional units through aggregation and differencing before rounding for display.
const scale=10n**18n;
function decimal(value,field,grouped=false){
  const raw=typeof value==="string"?value.trim():typeof value==="number"&&Number.isFinite(value)&&
    Math.abs(value)<=Number.MAX_SAFE_INTEGER?String(value):"";
  const text=grouped&&/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)?raw.replaceAll(",",""):raw;
  if(!/^\d{1,16}(\.\d{1,18})?$/.test(text))throw Error("Invalid "+field+". Use nonnegative decimal strings with up to 18 places.");
  const [whole,fraction=""]=text.split(".");
  return BigInt(whole+fraction.padEnd(18,"0"));
}
function csvRow(line){
  if(line.length>4096)throw Error("ETF row too long");
  const fields=[],pattern=/(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y;
  while(fields.length<32){
    const part=pattern.exec(line);
    if(!part)throw Error("Invalid quoted ETF row");
    fields.push((part[1]??part[2]).replaceAll('""','"').trim());
    if(!part[3])return fields;
  }
  throw Error("Too many ETF fields");
}
function issuerRow(lines,asset){
  const btc=asset==="btc",fund=btc?"IBIT":"ETHA",code=asset.toUpperCase();
  const meta=csvRow(lines[1]??"");
  const match=/^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(meta[1]);
  const month="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").indexOf(match?.[1])+1;
  if(meta.length!==2||meta[0]!=="Fund Holdings as of"||!month)throw Error("Invalid issuer report date");
  const time=match[3]+"-"+String(month).padStart(2,"0")+"-"+match[2].padStart(2,"0");
  const start=lines.findIndex(line=>/^"?Ticker"?,/.test(line));
  if(start<2)throw Error("Missing issuer holdings table");
  const keys=csvRow(lines[start]);
  if(new Set(keys).size!==keys.length||!["Ticker","Name","Asset Class","Market Value","Quantity","Market Currency"].every(k=>keys.includes(k)))
    throw Error("Invalid issuer holdings header");
  let holding;
  for(let i=start+1;i<lines.length&&lines[i].trim();i++){
    const data=csvRow(lines[i]),get=key=>data[keys.indexOf(key)];
    if(data.length!==keys.length)throw Error("Invalid issuer holdings row");
    if(get("Ticker")==="USD"&&get("Asset Class")==="Cash"&&get("Market Currency")==="USD")continue;
    if(holding||get("Ticker")!==code||get("Name")!==(btc?"BITCOIN":"ETHER")||get("Asset Class")!=="Alternative"||
        get("Market Currency")!==code)throw Error("Unexpected or duplicate issuer holding");
    const quantity=decimal(get("Quantity"),"quantity",true),value=decimal(get("Market Value"),"market value",true);
    if(!quantity||!value)throw Error("Invalid issuer quantity or value");
    holding={asset,time,fund,quantity,value};
  }
  if(!holding)throw Error("Missing "+code+" holding");
  return holding;
}
function holdings(text){
  const content=text.trim();
  if(content.startsWith("[")||content.startsWith("{")){
    let json;
    try{json=JSON.parse(content);}catch{throw Error("Invalid ETF JSON");}
    const rows=Array.isArray(json)?json:json?.data;
    if(!Array.isArray(rows))throw Error("Use an array of dated ETF holdings");
    return rows;
  }
  const lines=content.split(/\r?\n/);
  if(lines.length>50001)throw Error("Use at most 50,000 holdings");
  const title=csvRow(lines[0]);
  if(title.length===1&&["iShares Bitcoin Trust ETF","iShares Ethereum Trust ETF"].includes(title[0]))
    return [issuerRow(lines,title[0].includes("Bitcoin")?"btc":"eth")];
  if(new Set(title).size!==title.length||!["asset","time","fund","quantity"].every(k=>title.includes(k)))
    throw Error("Use asset,time,fund,quantity and optional PriceUSD");
  return lines.slice(1).map(line=>{
    const fields=csvRow(line);
    if(fields.length!==title.length)throw Error("Unexpected ETF column count");
    return Object.fromEntries(title.map((key,i)=>[key,fields[i]]));
  });
}

export function fundExample(spec){
  const names=spec.basket?fundLists[spec.asset]:[spec.ticker];
  return {source:"Synthetic example",data:["2025-01-02","2025-01-03"].flatMap((time,i)=>
    names.map((fund,j)=>({asset:spec.asset,time,fund,quantity:String(10+j+i),PriceUSD:String(100+i)})))};
}
export function fundSeries(spec,files,now){
  if(!Array.isArray(files)||!files.length||files.length>500||files.some(f=>typeof f!=="string")||
      files.reduce((n,s)=>n+s.length,0)>8*1024*1024)throw Error("Choose up to 500 files and 8 MiB in total");
  if(!Number.isSafeInteger(now))throw Error("Invalid ETF cutoff");
  const {asset,basket,ticker,flow,usd}=spec,names=fundLists[asset],days=new Map();
  let count=0;
  for(const file of files)for(const row of holdings(file)){
    if(++count>50000)throw Error("Use at most 50,000 holdings");
    if(row?.asset!==asset||!names.includes(row.fund))throw Error("Use "+asset+" and a listed ETF ticker");
    const time=dateTime(row.time);
    if(!days.has(time))days.set(time,new Map());
    const set=days.get(time);
    if(set.has(row.fund))throw Error("Duplicate "+row.fund+" on "+row.time);
    const issuer=typeof row.quantity==="bigint";
    const quantity=issuer?row.quantity:decimal(row.quantity,"quantity");
    const price=row.PriceUSD==null||row.PriceUSD===""?null:decimal(row.PriceUSD,"PriceUSD");
    if(price===0n)throw Error("Use a positive PriceUSD");
    set.set(row.fund,{quantity,price,value:issuer?row.value:null});
  }
  const values=[],required=basket?names:[ticker];
  let prior,missing=0,unfinished=0,incomplete=0,gaps=0,lastProblem="";
  for(const [time,set] of [...days].sort(([a],[b])=>a-b)){
    if(time+day>now){unfinished++;continue;}
    const absent=required.filter(key=>!set.has(key));
    if(absent.length){
      incomplete++;missing++;prior=undefined;
      lastProblem=date(time)+" missing "+absent.join(", ");
      continue;
    }
    const rows=required.map(key=>set.get(key)),quantity=rows.reduce((a,r)=>a+r.quantity,0n);
    const amount=flow?(prior!==undefined?quantity-prior.quantity:null):quantity;
    if(flow&&prior&&time-prior.time>day)gaps++;
    prior={time,quantity};
    if(amount===null){missing++;continue;}
    let value=Number(amount+"e-18");
    if(usd){
      const prices=new Set(rows.map(r=>r.price).filter(p=>p!==null));
      if(prices.size>1)throw Error("Use one "+asset.toUpperCase()+" PriceUSD on "+date(time));
      if(prices.size)value=Number(amount*[...prices][0]+"e-36");
      else if(!basket&&rows[0].value!==null)
        value=flow?Number(amount*rows[0].value)/Number(quantity*scale):Number(rows[0].value+"e-18");
      else throw Error("Missing PriceUSD on "+date(time));
    }
    values.push({time,value,segment:incomplete});
  }
  if(!values.length)throw Error((lastProblem?lastProblem+". ":"")+(flow?"Need two complete dated holdings reports":"Need a complete dated holdings report"));
  const summary=required.length+" fund"+(basket?"s":"")+" · "+incomplete+" incomplete dates"+
    (incomplete?" · "+lastProblem:"")+(flow?" · "+gaps+" multi-day changes":"");
  return {values,missing,unfinished,incomplete,summary};
}

// Reports span weekends. Smooth consecutive observations within each complete
// segment, then restore their dates without filling non-reporting days.
export function fundAverages(values,n){
  if(n===1)return new Map(values.map(r=>[r.time,r.value]));
  const index=values.map(({segment,value},i)=>({time:(i+segment)*day,value}));
  const means=metricDays(index,n),result=new Map();
  index.forEach(({time},i)=>{if(means.has(time))result.set(values[i].time,means.get(time));});
  return result;
}

function table(rows,label){
  if(!Array.isArray(rows)||rows.length>5000)throw Error("Use at most 5,000 "+label+" rows");
  return rows;
}
function unique(set,id){
  if(set.has(id))throw Error("Duplicate dated report");
  set.add(id);
}
export function financialReport(input,market,now,asOf="",due=""){
  const priceUnit=market.split("/").at(-1).split("-");
  if(!validName(input?.source)||input.market!==market||!/^[A-Z0-9]{2,12}$/.test(input.currency??"")||
    typeof input.currency!=="string"||priceUnit.length>1&&input.currency!==priceUnit.at(-1))
    throw Error("Use a named source, the selected market and matching quote currency");
  if(!Number.isSafeInteger(now))throw Error("Invalid cutoff");
  const latest=Math.floor(now/day)*day-day;
  const cutoff=asOf?dateTime(asOf):latest;
  if(cutoff>latest)throw Error("Select a completed UTC day");
  let previous=-1;
  const history=table(input.closes,"close").map(r=>{
    const time=dateTime(r?.date);
    if(time<=previous||!positive(r.close))throw Error("Use increasing dates with positive daily prices");
    previous=time;
    return {time,value:r.close};
  }).filter(p=>p.time<=cutoff);
  const last=history.at(-1);
  if(!last)throw Error("No complete close before this cutoff");
  const start=new Date(last.time*1000);
  start.setUTCFullYear(start.getUTCFullYear()-2);
  const prices=history.filter(p=>p.time>=start.getTime()/1000);
  const seen=new Set(),forecasts=new Map(),reports=[];
  for(const r of table(input.targets??[],"target")){
    const published=dateTime(r?.date),end=dateTime(r.due);
    if(!validName(r.analyst)||end<=published||end-published>732*day||!positive(r.value))
      throw Error("Supply a named analyst, positive price and a future target date within two years");
    unique(seen,JSON.stringify(["target",r.analyst,published,end]));
    if(published>last.time||end<=last.time)continue;
    if(!forecasts.has(r.due))forecasts.set(r.due,new Map());
    const group=forecasts.get(r.due);
    if(!group.has(r.analyst)||group.get(r.analyst).date<r.date)group.set(r.analyst,r);
  }
  for(const r of table(input.dividends??[],"dividend")){
    const published=dateTime(r?.date),end=dateTime(r.yearEnd);
    if(end>published||!Number.isFinite(r.perShare)||r.perShare<0)
      throw Error("Use a published annual dividend per share for a completed fiscal year");
    unique(seen,JSON.stringify(["annual",published,end]));
    reports.push({published,end,amount:r.perShare});
  }
  reports.sort((a,b)=>a.published-b.published||a.end-b.end);
  let annual,cursor=0;
  const yields=prices.map(p=>{
    while(cursor<reports.length&&reports[cursor].published<=p.time){
      const report=reports[cursor++];
      if(!annual||report.end>=annual.end)annual=report;
    }
    if(!annual)return {time:p.time};
    const value=100*(annual.amount/p.value);
    if(!Number.isFinite(value))throw Error("Invalid dividend yield");
    return {time:p.time,value};
  });
  const dates=[...forecasts.keys()].sort();
  const target=dates.includes(due)?due:dates.slice().sort((a,b)=>
    Math.abs(dateTime(a)-last.time-365*day)-Math.abs(dateTime(b)-last.time-365*day))[0];
  const values=target?Array.from(forecasts.get(target).values(),r=>r.value):[];
  const levels=[];
  if(values.length){
    const average=values.reduce((s,v)=>s+v/values.length,0);
    for(const [label,value] of [["Maximum",Math.max(...values)],["Average",average],["Minimum",Math.min(...values)]]){
      const change=100*(value/last.value-1);
      if(!Number.isFinite(change))throw Error("Invalid target price");
      levels.push({label,value,change,time:dateTime(target)});
    }
  }
  if(!levels.length&&!annual)throw Error("No published targets or annual dividends available at this close");
  return {source:input.source,currency:input.currency,prices,last,dates,target,levels,count:values.length,annual,yields};
}

export function financialPanel(x){
  const {el,field,select,bar,input,btn,market,fmt,table}=x;
  const host=el("details","","nxFinancial"),output=el("div"),note=el("p"),file=input("","file");
  file.accept=".json";file.setAttribute("aria-label","Financial report");
  note.setAttribute("role","status");
  const mode=select(["Price targets","Dividend yield"]),asOf=input("","date"),due=select([]);
  const color=input("#52d5aa","color"),projection=input(true,"checkbox");
  const onChart=input(false,"checkbox"),labels=input(true,"checkbox"),weight=input(1,"number");
  weight.min=1;weight.max=4;weight.step=1;
  const colors=["#50daae","#f5c66b","#fc708c"].map(value=>input(value,"color"));
  const tools=bar(field("Show targets on chart",onChart),field("Level labels",labels),field("Level width",weight),
    ...colors.map((node,i)=>field(["Maximum","Average","Minimum"][i]+" color",node)));
  const levels=[];
  function clearLevels(){
    for(const {series,line} of levels.splice(0)){
      try{series.removePriceLine(line);}catch{/* The chart may have already disposed this series. */}
    }
  }
  let chart,data,revision=0;
  function clear(){
    clearLevels();
    revision++;chart?.remove();chart=null;output.replaceChildren();note.textContent="";
  }
  x.dispose(()=>{clear();data=null;});
  async function draw(){
    clear();
    tools.hidden=mode.value!=="Price targets";
    if(!data)return;
    const token=revision;
    try{
      const r=financialReport(data,market,Math.floor(Date.now()/1000),asOf.value,due.value);
      const forecast=mode.value==="Price targets";
      due.replaceChildren(...r.dates.map(v=>new Option(v,v)));due.value=r.target??"";
      due.disabled=projection.disabled=!forecast;
      note.textContent=r.source+" · "+r.currency+" · "+date(r.last.time)+" closed at "+fmt(r.last.value,8);
      if(forecast&&!r.count)throw Error("No available future target. Select Dividend yield.");
      if(!forecast&&!r.annual)throw Error("No published annual dividend. Select Price targets.");
      const {createChart,LineSeries,ColorType}=await import("/charts.js");
      if(!x.live()||revision!==token)return;
      const canvas=el("div","","nxPreview");
      output.append(canvas);
      chart=createChart(canvas,{autoSize:true,layout:{attributionLogo:false,background:{type:ColorType.Solid,color:"#0b131c"},textColor:"#a3b6c6"},
        grid:{vertLines:{color:"#172332"},horzLines:{color:"#172332"}}});
      const line=(series,ink,pattern=0,show=true,title="")=>{
        const plot=chart.addSeries(LineSeries,{color:ink,lineWidth:2,lineStyle:pattern,lineVisible:show,
          title,priceLineVisible:false,lastValueVisible:!!title,pointMarkersVisible:!show||series.filter(p=>p.value!=null).length===1,
          priceFormat:{type:"custom",minMove:1e-8,formatter:v=>fmt(v,8)+(forecast?"":"%")}});
        plot.setData(series);
      };
      if(forecast){
        const width=weight.valueAsNumber;
        if(!Number.isInteger(width)||width<1||width>4)throw Error("Use a level width of 1 to 4");
        const eligible=r.levels[0].time+day>Date.now()/1000;
        onChart.disabled=!eligible;
        if(!eligible)note.textContent+=" · Historical target date, report only";
        line(r.prices,color.value);
        // Keep the projection on a calendar axis even when the file contains only one closing price.
        const axis=[];
        for(let time=r.last.time+day;time<r.levels[0].time;time+=day)axis.push({time});
        line(axis,"transparent");
        r.levels.forEach((level,i)=>{
          const end={time:level.time,value:level.value};
          const ink=colors[i].value,title=level.label.slice(0,3)+" "+(level.change>0?"+":"")+fmt(level.change,2)+"%";
          line(projection.checked?[r.last,end]:[end],ink,2,projection.checked,labels.checked?title:"");
          if(i&&level.value===r.levels[i-1].value)return;
          if(eligible&&onChart.checked&&x.t.series){
            const series=x.t.series;
            const priceLine=series.createPriceLine({
              price:level.value,color:ink,lineWidth:width,lineStyle:2,axisLabelVisible:labels.checked,
              title:labels.checked?title+" · "+r.target:"",
            });
            levels.push({series,line:priceLine});
          }
        });
        if(levels.length)output.append(el("small","Showing "+levels.length+" distinct target "+(levels.length===1?"level":"levels")+" on "+market+
          ". Percentages use the report close. Zoom out for targets outside the price scale. Leaving Studies removes the levels.","nxFlowNote"));
        output.append(el("p",r.count+" analyst "+(r.count===1?"estimate":"estimates")+" for "+r.target+" · Latest per analyst"),
          table(["Level","Target "+r.currency,"Change"],r.levels.map(l=>[l.label,fmt(l.value,8),(l.change>0?"+":"")+fmt(l.change,3)+"%"])));
      }else{
        line(r.yields,color.value);
        output.append(table(["Fiscal year end","Published","Per share","Yield"],[[date(r.annual.end),date(r.annual.published),fmt(r.annual.amount,8),fmt(r.yields.at(-1).value,4)+"%"]]));
      }
      chart.timeScale().fitContent();
    }catch(error){if(x.live()&&revision===token){clear();note.textContent=error.message;}}
  }
  function reset(){
    clear();data=null;due.replaceChildren();onChart.checked=onChart.disabled=false;
  }
  file.onchange=x.safe(async()=>{
    reset();
    const picked=file.files[0],token=revision;
    if(!picked)return;
    if(picked.size>2*1024*1024){note.textContent="Choose a JSON file up to 2 MiB";return;}
    const text=await picked.text();
    if(!x.live()||revision!==token)return;
    try{data=JSON.parse(text);if(!data)throw Error();}
    catch{note.textContent="Invalid financial report JSON";return;}
    await draw();
  });
  mode.onchange=asOf.onchange=due.onchange=projection.onchange=color.onchange=draw;
  for(const option of [onChart,labels,weight,...colors])option.onchange=draw;
  const example=()=>x.download("financial-example.json",{market,currency:market.includes("-")?market.split("-").at(-1):"USD",
    source:"Synthetic example",closes:[{date:"2025-01-02",close:98},{date:"2025-01-03",close:100}],
    targets:[{date:"2025-01-03",analyst:"Example A",due:"2026-01-03",value:110},{date:"2025-01-03",analyst:"Example B",due:"2026-01-03",value:95}],
    dividends:[{date:"2025-01-02",yearEnd:"2024-12-31",perShare:2}]});
  host.append(el("summary","Analyst targets & dividend yield"),el("p",market+" · Import authorized daily closes and reports in one currency on the same split basis. Uses up to two years of file history. Data is cleared when you leave Studies."),
    bar(file,btn("Example JSON",example),btn("Clear report",()=>{reset();file.value="";})),
    bar(field("Financial study",mode),field("Through UTC",asOf),field("Target date",due),field("Projection lines",projection),field("History color",color)),tools,note,output);
  return host;
}
