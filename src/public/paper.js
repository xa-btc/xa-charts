// Browser-local simulator. No account credentials or order transport.
import {play} from "./chart-tools.js";
const books=new Map();
function book(key){
  if(!books.has(key)){
    let data;
    try{data=JSON.parse(localStorage.getItem(key));}catch{}
    books.set(key,data||{qty:0,entry:0,fills:[],orders:[]});
  }
  return books.get(key);
}
export function paperPanel(t,market,el,modal,uiText=s=>s){
  const controls=el("div","","paperControls"),actions=el("div","","paperActions"),notice=el("span","","paperNotice");
  const layer=el("div","","paperLayer");
  t.host.append(controls,actions,notice,layer);
  const symbol=()=>market().venue+" · "+market().pair;
  const key=()=>"xa.paper/"+symbol();
  const current=()=>book(key());
  const quote=()=>t.lastQuote&&Date.now()-t.lastQuote.time<60000?t.lastQuote.price:null;
  const fmt=n=>t.quoteFormat?.format(n)??String(n);
  let timer,drag,projection;
  function message(text,rejected=false){
    if(!rejected&&t.appearance.rejectOnly)return;
    notice.textContent="Paper · "+text;
    clearTimeout(timer);timer=setTimeout(()=>notice.textContent="",4000);
  }
  function save(){
    localStorage.setItem(key(),JSON.stringify(current()));refresh();
  }
  function button(group,name,fn){
    const b=el("button",name);b.type="button";b.onclick=fn;group.append(b);return b;
  }
  const linked=()=>localStorage.getItem("xa.next.ticket")==="true";
  function execute(qty,price){
    if(linked())return;
    if(!(price>0)||!Number.isFinite(qty)||!qty)return message("A fresh price and quantity are required",true);
    const state=current(),next=state.qty+qty;
    if(Math.sign(next)!==Math.sign(state.qty))state.entry=price;
    else if(qty*state.qty>0)state.entry=(state.entry*state.qty+qty*price)/next;
    state.qty=next;
    state.fills.push({time:Date.now(),qty,price});
    state.fills=state.fills.slice(-60);
    if(!next)state.entry=0;
    state.orders=state.orders.filter(o=>!o.bracket);
    if(t.appearance.executionSound)play({sound:t.appearance.executionTone,level:t.appearance.executionLevel});
    message((qty>0?"Bought ":"Sold ")+Math.abs(qty)+" @ "+fmt(price));
    save();
  }
  function ticket(side){
    if(localStorage.getItem("xa.next.ticket")==="true"){
      window.dispatchEvent(new CustomEvent("xa-next",{detail:{view:"Paper",side:side>0?"buy":"sell"}}));return;
    }
    const price=quote(),originalKey=key();if(!price)return message("Waiting for fresh quote",true);
    if(t.appearance.instant)return execute(side,price);
    const box=modal("Paper "+(side>0?"buy":"sell")+" · "+symbol()+" · Browser simulation");
    box.append(el("p","Local simulation only. Pending orders are evaluated while this market is open in XA Charts."));
    const amount=el("input"),limit=el("input"),type=el("select");
    type.setAttribute("data-order-kind","");
    for(const name of ["Market","Limit","Stop","Take profit","Stop loss"])type.add(new Option(name,name));
    for(const input of [amount,limit]){input.type="number";input.step="any";input.min=0;}
    amount.value=1;limit.value=price;
    for(const [title,node] of [["Order",type],["Quantity",amount],["Price",limit]]){
      const row=el("label",title);row.append(node);box.append(row);
    }
    type.onchange=()=>{limit.parentElement.hidden=type.value==="Market";amount.disabled=["Take profit","Stop loss"].includes(type.value);};
    type.onchange();
    const error=el("p","","negative");box.append(error);
    if(t.appearance.projectOrder){projection={price,side};refresh();}
    document.getElementById("modal").addEventListener("close",()=>{projection=null;if(t.alive)refresh();},{once:true});
    button(box,"Place paper order",()=>{
      if(key()!==originalKey||!t.alive){error.textContent="Market changed. Reopen the ticket.";return;}
      const p=quote(),state=current(),bracket=amount.disabled;
      if(!p||!(+amount.value>0)||!(+limit.value>0)){error.textContent="Enter positive values with a fresh price.";return;}
      if(bracket&&!state.qty){error.textContent="Open a paper position before adding a bracket.";return;}
      if(type.value==="Market")execute(side*Number(amount.value),p);
      else{
        state.orders.push({qty:bracket?-state.qty:side*Number(amount.value),price:Number(limit.value),type:type.value,bracket});
        save();
      }
      document.getElementById("modal").close();
    });
  }
  function confirmAction(text,fn){
    const action=text==="Reverse position"?uiText("Reverse")+" · "+uiText("Position"):
      text.startsWith("Move order to ")?uiText("Move")+" · "+uiText("Order")+" → "+text.slice(14):uiText(text);
    if(t.appearance.instant||confirm(document.documentElement.lang==="en"?text+" · Paper simulation":action+" · "+uiText("Paper trading")))fn();
  }
  const buy=button(controls,"Paper Buy",()=>ticket(1)),sell=button(controls,"Sell",()=>ticket(-1));
  const reverse=button(actions,"Reverse",()=>confirmAction("Reverse position",()=>execute(-2*current().qty,quote())));
  button(actions,"Close",()=>confirmAction("Close position",()=>execute(-current().qty,quote())));
  function pnl(at,unit){
    const {qty,entry}=current(),diff=(at-entry)*Math.sign(qty);
    if(!qty||!at)return "";
    const val=unit==="Ticks"?diff/(t.tick||1):unit==="Percent"?diff/entry*100:diff*Math.abs(qty);
    return " · "+(val>=0?"+":"")+Number(val.toPrecision(5))+(unit==="Ticks"?" ticks":unit==="Percent"?"%":" "+market().pair.split("-").at(-1));
  }
  function refresh(){
    if(!t.alive||!t.appearance||drag)return;
    const a=t.appearance,s=current();
    controls.hidden=!a.tradeButtons;
    const isLinked=linked();
    buy.dataset.linked=String(isLinked);
    if(isLinked){
      let name="Select account";try{name=JSON.parse(localStorage.getItem("xa.next.accountName"))||name}catch{}
      buy.textContent="Paper Buy · "+name;buy.title=sell.title="Desktop simulation · "+name;
      actions.hidden=true;layer.replaceChildren();return;
    }
    buy.textContent="Paper Buy";buy.title=sell.title="Browser simulation · local to this market";
    actions.hidden=!a.positions||!s.qty||a.tradeControls==="Hidden";
    actions.classList.toggle("hoverOnly",a.tradeControls==="Visible on mouse over");
    reverse.hidden=!a.reverseButton;
    layer.replaceChildren();
    if(!t.bars.length)return;
    const size=t.chart.paneSize(0);
    function line(price,text,order){
      const y=t.series.priceToCoordinate(price);if(y==null||y<0||y>size.height)return;
      const node=el("div","","paperLine"),tag=el("span",text+" @ "+fmt(price));
      node.style.top=y+"px";node.style.width=size.width+"px";
      node.style.textAlign=a.orderAlign.toLowerCase();
      if(!a.extendOrders)node.style.border="none";
      node.append(tag);layer.append(node);
      if(!order)return;
      const close=button(node,"×",()=>confirmAction("Cancel order",()=>{s.orders=s.orders.filter(o=>o!==order);save();}));
      close.hidden=a.tradeControls==="Hidden";close.classList.toggle("hoverOnly",a.tradeControls==="Visible on mouse over");
      tag.style.pointerEvents="auto";tag.style.cursor="ns-resize";
      tag.onpointerdown=e=>{
        e.preventDefault();drag=order;tag.setPointerCapture(e.pointerId);
        tag.onpointermove=ev=>{node.style.top=ev.clientY-t.host.getBoundingClientRect().top+"px";};
        tag.onpointerup=ev=>{
          drag=null;tag.onpointermove=null;
          const price=t.series.coordinateToPrice(ev.clientY-t.host.getBoundingClientRect().top);
          if(price>0)confirmAction("Move order to "+fmt(price),()=>{
            order.price=price;
            if(a.switchOrder&&!order.bracket&&quote())order.type=(price-quote())*order.qty>0?"Stop":"Limit";
            save();
          });
          refresh();
        };
        tag.onpointercancel=()=>{drag=null;refresh();};
      };
    }
    if(a.positions){
      if(s.qty)line(s.entry,"Paper "+s.qty+(a.profit&&a.positionProfit?pnl(quote(),a.positionUnit):""));
      for(const o of s.orders)line(o.price,o.type+" "+o.qty+(o.bracket&&a.profit&&a.bracketProfit?pnl(o.price,a.bracketUnit):""),o);
    }
    if(projection)line(projection.price,projection.side>0?"Projected buy":"Projected sell");
    if(a.executionMarks)for(const f of s.fills){
      const b=t.bars.findLast(b=>b.time*1000<=f.time);
      if(!b)continue;
      const x=t.chart.timeScale().timeToCoordinate(b.time),y=t.series.priceToCoordinate(f.price);
      if(x==null||y==null||x<0||x>size.width)continue;
      const mark=el("span",(f.qty>0?"▲":"▼")+(a.executionLabels?" "+fmt(f.price):""),f.qty>0?"positive":"negative");
      mark.style.cssText="position:absolute;left:"+x+"px;top:"+y+"px";layer.append(mark);
    }
  }
  function tick(){
    if(linked()){if(!actions.hidden||layer.childElementCount||buy.dataset.linked!=="true")refresh();return;}
    const p=quote(),s=current();
    if(!p||drag)return;
    for(const o of [...s.orders]){
      if(!s.orders.includes(o))continue;
      const stop=o.type==="Stop"||o.type==="Stop loss";
      if((p-o.price)*o.qty*(stop?1:-1)>=0){
        s.orders=s.orders.filter(order=>order!==o);execute(o.qty,p);
      }
    }
    if(s.qty||s.orders.length||s.fills.length)refresh();
  }
  function snapshot(ctx,x,y,w,h){
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle="#f6bc6b";
    const rect=t.host.getBoundingClientRect();
    for(const node of layer.querySelectorAll("span")){
      const pos=node.getBoundingClientRect();ctx.fillText(node.textContent,x+pos.x-rect.x,y+pos.y-rect.y+10);
    }
    ctx.restore();
  }
  t.chart.timeScale().subscribeVisibleLogicalRangeChange(refresh);
  return {tick,refresh,snapshot};
}
