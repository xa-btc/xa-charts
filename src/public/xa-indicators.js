const premium="XA/Premiums.pine",volume="XA/24hr volume.pine";
const exchanges=["Binance","Binance.US","Bitfinex","Bitget","Bitstamp","Bybit","Coinbase","CoinEx","Gate.io","Kraken","KuCoin","OKX","Upbit"];
export const isChartTable=id=>id===premium||id===volume;
const node=(parent,tag,text)=>{
  const n=document.createElement(tag);
  if(text!=null)n.textContent=text;
  parent.append(n);
  return n;
};
export function xaControls(id,root,draft,fields,c){
  if(id==="XA/Candle Percentage Range.pine"){
    const wrap=node(root,"div");
    wrap.className="rangeBounds";
    const output=node(wrap,"output");
    const track=node(wrap,"div");
    const handles=["in_0","in_1"].map((key,i)=>{
      const input=node(track,"input");
      input.type="range";input.min=1;input.max=100;input.step=1;
      input.setAttribute("aria-label",i?"Maximum range (%)":"Minimum range (%)");
      input.value=typeof draft[key]==="number"?draft[key]:i?100:1;
      input.oninput=()=>update(i);
      return input;
    });
    function update(i){
      if(+handles[0].value>+handles[1].value)handles[i].value=handles[1-i].value;
      const [low,high]=handles.map(h=>Number(h.value));
      draft.in_0=low;draft.in_1=high;
      track.style.setProperty("--lo",(low-1)/99*100+"%");
      track.style.setProperty("--hi",(high-1)/99*100+"%");
      handles[0].style.zIndex=low===100?"2":"1";
      const upper=high===100?"100%+":high+"%";
      handles[1].setAttribute("aria-valuetext",high===100?"100% and above":upper);
      output.textContent=low===100?"Wick range  100%+":"Wick range  "+low+"% \u2013 "+upper;
    }
    update(0);
    node(wrap,"small","Green candles measure from low to high. Red candles measure from high to low. Set the maximum to 100%+ for no upper limit.");
    return fields.filter(f=>!["minRange","maxRange"].includes(f.varId));
  }
  if(!isChartTable(id))return fields;
  const isVol=id===volume;
  const select=node(node(root,"label",isVol?"Volume source":"Compare against"),"select");
  select.setAttribute("aria-label",isVol?"Volume source":"Compare against");
  if(isVol){
    select.add(new Option("Chart exchange","Chart"));
    select.add(new Option("All exchanges","All"));
    select.add(new Option("Selected exchanges","Selected"));
  }
  for(const venue of exchanges)select.add(new Option(venue,venue));
  select.value=draft.exchange||(isVol?"Chart":c.venue==="Bitfinex"?"Coinbase":"Bitfinex");
  const group=node(root,"fieldset");
  group.hidden=select.value!=="Selected";
  if(isVol){
    node(group,"legend","Include exchanges");
    const selected=new Set(draft.venues??[c.venue]);
    for(const venue of exchanges){
      const label=node(group,"label",venue),box=node(label,"input");
      box.type="checkbox";box.checked=selected.has(venue);
      box.onchange=()=>{
        if(box.checked)selected.add(venue);else selected.delete(venue);
        draft.venues=[...selected];
      };
    }
    if(!draft.venues)draft.venues=[...selected];
  }
  select.onchange=()=>{draft.exchange=select.value;group.hidden=select.value!=="Selected"};
  if(isVol){
    node(root,"small","Rolling USD estimates from five-minute candles. All exchanges uses one pair per venue and excludes missing prices or FX rates.");
  }else{
    node(root,"small","Selected exchange price minus the active chart price, in USD.");
    return fields.filter(f=>f.id!=="in_1").map(f=>f.id==="in_0"?{...f,title:"Show exchange label"}:f);
  }
  return fields;
}
export function rollingVolume(rows,rates,now){
  const end=Math.floor(now/300000)*300;
  return [3,12,48,288].map(count=>{
    let value=0,venues=0;
    const included=new Set();
    for(const {venue,pair,bars} of rows){
      if(venue&&included.has(venue))continue;
      const rate=rates[pair.split("-")[1]];
      if(!(rate>0)||!bars?.length)continue;
      const start=end-(count-1)*300;
      if(bars[0].time>start||bars.at(-1).time<end-300)continue;
      const seen=new Set();
      let sum=0;
      for(const b of bars){
        if(b.time<start||b.time>end||seen.has(b.time)||!Number.isFinite(b.volume)||b.volume<0||!(b.close>0))continue;
        seen.add(b.time);
        sum+=b.volume*b.close*rate;
      }
      if(seen.size){venues++;value+=sum;if(venue)included.add(venue);}
    }
    return {venues,value};
  });
}
export function premiumText(delta){
  const digits=Math.abs(delta)<.01&&delta!==0?8:2;
  return (delta>0?"+":delta<0?"−":"")+"$"+Math.abs(delta).toLocaleString("en-US",{maximumFractionDigits:digits});
}
const compact=new Intl.NumberFormat("en-US",{notation:"compact",maximumFractionDigits:2});
const requests=new Map();
function snapshot(api,url,age){
  const now=Date.now();
  for(const [key,r] of requests)if(r.until<=now)requests.delete(key);
  if(!requests.has(url))requests.set(url,{until:now+age,promise:api(url)});
  return requests.get(url).promise;
}
export function chartTables(t,api,market){
  const entries=new Map();
  function clear(){
    for(const e of entries.values())e.box.remove();
    entries.clear();
  }
  function paint(e){
    const {inputs:v,id,box,data}=e,isVol=id===volume,c=market();
    const rows=[];
    if(!data)return;
    const {rates,targets}=data;
    if(isVol){
      const enabled=e.totals.filter((_,i)=>v["in_"+(4+i)]!==false);
      const valid=enabled.filter(x=>x.venues);
      const average=valid.reduce((a,b)=>a+b.value,0)/valid.length;
      const opacity=Math.round(255*(1-(v.in_10??80)/100)).toString(16).padStart(2,"0");
      box.style.backgroundColor=v.in_11||"transparent";
      e.totals.forEach(({venues,value},i)=>{
        if(v["in_"+(4+i)]===false)return;
        const high=(v.in_13?average:value)>=(v.in_2??500000);
        const color=high?v.in_8||"#4caf50":v.in_9||"#f23645";
        const src=["All","Selected"].includes(e.exchange)?" · "+venues+"/"+targets.length:"";
        rows.push([["15m","1hr","4hr","24hr"][i]+": "+(venues?"$"+compact.format(value):"—")+src,venues?color.slice(0,7)+opacity:"transparent"]);
      });
    }else{
      const current=t.lastQuote;
      const basePrice=current&&Date.now()-current.time<30000?current.price:null;
      const other=data.rows[0],rate=rates[c.pair.split("-")[1]],fx=other&&rates[other.pair.split("-")[1]];
      const delta=basePrice&&rate&&fx?other.price*fx-basePrice*rate:NaN;
      const name=v.in_0!==false?e.exchange+" ":"";
      rows.push([name+(Number.isFinite(delta)?premiumText(delta):"—"),Number.isFinite(delta)?delta>=0?"#166c55b0":"#8d3544b0":"#202932c0"]);
    }
    const signature=JSON.stringify(rows);
    if(signature===e.signature)return;
    e.signature=signature;
    box.replaceChildren();
    for(const [text,color] of rows)node(box,"div",text).style.backgroundColor=color;
    layout();
  }
  async function refreshEntry(e){
    if(e.busy||!t.alive)return;
    if(e.next>Date.now()){if(e.id===premium)paint(e);return;}
    const c=market(),[base,unit]=c.pair.split("-"),isVol=e.id===volume;
    const params=new URLSearchParams({base,unit,exchange:e.exchange,volume:isVol?"1":"0"});
    if(isVol&&e.exchange==="Selected"){
      for(const venue of e.inputs.venues??[c.venue])params.append("venue",venue);
    }
    const age=isVol?30000:3000;
    e.busy=true;
    try{
      e.data=await snapshot(api,"/api/xa-spot?"+params,age);
      if(isVol)e.totals=rollingVolume(e.data.rows,e.data.rates,Date.now());
      if(entries.get(e.id)===e&&t.alive)paint(e);
    }catch{
      e.signature=null;e.data=null;e.box.textContent=e.exchange+" · unavailable";
    }finally{e.busy=false;e.next=Date.now()+age;}
  }
  function layout(){
    const {height}=t.chart.paneSize(0);
    const occupied=new Map();
    for(const {box,inputs:v,id} of entries.values()){
      const {side,vertical}=box.dataset;
      const slot=vertical+" "+side;
      const gap=6+(v[id===volume?"in_3":"in_2"]??2)*9;
      const corner=side==="Right"&&vertical==="Top"&&t.lastPlots?.drawings?.some(d=>d.kind==="table"&&d.position==="top_right");
      if(side==="Center")box.style.left="50%";
      else box.style[side.toLowerCase()]=(side==="Left"?t.chart.priceScale("left").width()+6:
        t.chart.priceScale("right").width()+gap+(corner?92:0))+"px";
      const offset=occupied.get(slot)||0;
      const top=vertical==="Top"?(t.info.offsetHeight+5+offset):vertical==="Middle"?height/2+offset:
        height*(t.appearance.volume||t.lastPlots?.series.some(s=>s.volumeOverlay) ?0.83:1)-box.offsetHeight-5-offset;
      box.style.top=Math.max(0,top)+"px";
      occupied.set(slot,offset+box.offsetHeight+4);
    }
  }
  function refresh(){
    if(!entries.size)return;
    for(const e of entries.values())refreshEntry(e);
    layout();
  }
  function configure(tables){
    for(const [id,e] of entries)if(!tables.some(x=>x.id===id)){e.box.remove();entries.delete(id);}
    for(const {id,inputs:v} of tables){
      const c=market(),key=JSON.stringify([c.venue,c.pair,v]);
      if(entries.get(id)?.key===key)continue;
      entries.get(id)?.box.remove();
      const isVol=id===volume;
      const box=node(t.host,"div");
      box.className="xaTable";
      box.dataset.indicator=id;
      const [vert,side]=(isVol?v.in_0||"Bottom Left":v.in_3||"Top Right").split(" ");
      const size=isVol?v.in_1:v.in_4;
      box.style.fontSize=({Tiny:9,Small:11,Normal:13,Large:16,Huge:20}[size]||13)+"px";
      box.style.transform="translate("+(side==="Center"?"-50%":"0")+","+(vert==="Middle"?"-50%":"0")+")";
      box.dataset.side=side;
      box.dataset.vertical=vert;
      const selected=v.exchange||(isVol?"Chart":c.venue==="Bitfinex"?"Coinbase":"Bitfinex");
      const exchange=selected==="Chart"?c.venue:selected;
      entries.set(id,{id,key,box,exchange,inputs:v,next:0});
    }
    refresh();
  }
  return {configure,clear,refresh};
}
