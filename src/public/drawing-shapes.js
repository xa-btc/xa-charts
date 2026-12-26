import {gannRay,calibrated,levelAt,fibLevel,waveWarning,harmonicLegs} from "../workspace/drawing-geometry.mjs";
import {chartTick,priceAtTick} from "./market-price.js";
import {volumeProfile} from "./volume-profile.js";
import {uiText} from "../workspace/workspace-controls.js";

export const groups = [
  ["╱","Lines","Trend line|Ray|Info line|Extended line|Trend angle|Horizontal line|Horizontal ray|Vertical line|Cross line"],
  ["⫽","Channels","Parallel channel|Regression trend|Flat top/bottom|Disjoint channel"],
  ["⋔","Pitchforks","Pitchfork|Schiff pitchfork|Modified Schiff pitchfork|Inside pitchfork"],
  ["≡","Fibonacci","Fib retracement|Trend-based fib extension|Fib channel|Fib time zone|Fib speed resistance fan|Trend-based fib time|Fib circles|Fib spiral|Fib speed resistance arcs|Fib wedge|Pitchfan"],
  ["▦","Gann","Gann box|Gann square fixed|Gann square|Gann fan"],
  ["◇","Patterns","XABCD pattern|Cypher pattern|Head and shoulders|ABCD pattern|Triangle pattern|Three drives pattern"],
  ["∿","Elliott waves","Elliott impulse wave|Elliott correction|Elliott triangle|Elliott double combo|Elliott triple combo"],
  ["∩","Cycles","Cyclic lines|Time cycles|Sine line"],
  ["↗","Projection","Long position|Short position|Position forecast|Bars pattern|Ghost feed|Sector"],
  ["▤","Volume","Anchored VWAP|Fixed range volume profile|Anchored volume profile"],
  ["↔","Measure","Price range|Date range|Date and price range"],
  ["✎","Brushes and arrows","Brush|Highlighter|Arrow marker|Arrow|Arrow mark up|Arrow mark down"],
  ["□","Shapes","Rectangle|Rotated rectangle|Path|Circle|Ellipse|Polyline|Triangle|Arc|Curve|Double curve"],
  ["T","Annotations","Text|Note|Price note|Pin|Table|Callout|Comment|Price label|Signpost|Flag mark|Image|Post|Idea"],
  ["☺","Symbols","Emoji|Sticker|Icon"]
].map(([icon,title,names])=>[icon,title,names.split("|")]);
export const names=groups.flatMap(g=>g[2]);
export const shortcuts={t:"Trend line",h:"Horizontal line",j:"Horizontal ray",v:"Vertical line",c:"Cross line",f:"Fib retracement",R:"Rectangle"};
export const title=d=>d.type==="trendline"?"Trend line":d.type;
const labels={
  "XABCD pattern":"X A B C D","Cypher pattern":"X A B C D","Head and shoulders":"Start L Neck H Neck R End",
  "ABCD pattern":"A B C D","Triangle pattern":"A B C D","Three drives pattern":"0 1 A 2 B 3",
  "Elliott impulse wave":"0 1 2 3 4 5","Elliott correction":"0 A B C","Elliott triangle":"0 A B C D E",
  "Elliott double combo":"0 W X Y","Elliott triple combo":"0 W X Y X Z"
};
export function count(n){
  if(Object.hasOwn(labels,n))return labels[n].split(" ").length;
  if(groups[13][2].includes(n)||groups[14][2].includes(n)||/^(Horizontal|Vertical|Cross|Arrow mark |Anchored)/.test(n))return 1;
  if(n==="Disjoint channel"||n==="Double curve")return 4;
  if(groups[2][2].includes(n)||/^(Parallel channel|Flat top|Trend-based|Fib channel|Fib wedge|Pitchfan|Long position|Short position|Bars pattern|Sector|Rotated rectangle|Triangle|Arc|Curve)/.test(n))return 3;
  return 2;
}
export function coordinates(t,interval){
  const bars=t.bars,axis=t.chart.timeScale(),last=bars.length-1,step=interval*60;
  const y=p=>t.series.priceToCoordinate(p);
  function index(time){
    if(time<=bars[0].time)return (time-bars[0].time)/step;
    if(time>=bars[last].time)return last+(time-bars[last].time)/step;
    let l=0,r=last;
    while(r-l>1){const m=(l+r)>>1;if(bars[m].time<=time)l=m;else r=m;}
    return l+(time-bars[l].time)/(bars[r].time-bars[l].time);
  }
  // Secondary series can add time slots before or between the primary candles.
  const logical=i=>{
    const px=axis.timeToCoordinate(bars[i].time);
    return px==null?i:axis.coordinateToLogical(px)??i;
  };
  const first=logical(0),tail=logical(last),contiguous=Math.abs(tail-first-last)<.001;
  // Lightweight Charts maps only integer bar indices reliably. Interpolate adjacent
  // coordinates explicitly so a sub-bar timestamp never falls back to the left edge.
  const project=pos=>{
    const k=Math.floor(pos),a=axis.logicalToCoordinate(k);
    if(pos===k||!Number.isFinite(a))return a;
    const b=axis.logicalToCoordinate(k+1);
    return Number.isFinite(b)?a+(b-a)*(pos-k):null;
  };
  const x=time=>{
    const i=index(time);
    if(contiguous||i<=0)return project(first+i);
    if(i>=last)return project(tail+i-last);
    const k=Math.floor(i),base=logical(k);
    return project(base+(logical(k+1)-base)*(i-k));
  };
  function anchor([px,py],snap,tool){
    const nearestIndex=axis.coordinateToLogical(px),price=t.series.coordinateToPrice(py);
    if(!Number.isFinite(nearestIndex))return;
    const k0=Math.round(nearestIndex),origin=project(k0),next=project(k0+1);
    const pos=Number.isFinite(origin)&&Number.isFinite(next)&&next>origin?k0+(px-origin)/(next-origin):nearestIndex;
    if(!Number.isFinite(pos)||!Number.isFinite(price))return;
    let i=pos-first;
    if(!contiguous&&pos>first){
      if(pos>=tail)i=last+pos-tail;
      else{
        let l=0,r=last;
        while(r-l>1){const mid=(l+r)>>1;if(logical(mid)<=pos)l=mid;else r=mid;}
        i=l+(pos-logical(l))/(logical(r)-logical(l));
      }
    }
    const b=bars[Math.round(i)];
    const fixedTime=["Vertical line","Date range","Cross line"].includes(tool);
    let snapped=null,level=price;
    if(snap&&snap!=="off"&&b){
      let best=snap==="weak"?8:Infinity;
      // Traverse outwards in screen space. Once horizontal distance exceeds the best
      // hit on either side, no more distant candle on that side can beat it.
      for(const direction of [-1,1]){
        const firstIndex=direction<0?Math.round(i):Math.round(i)+1;
        for(let j=firstIndex;j>=0&&j<=last;j+=direction){
          const bar=bars[j];
          if(fixedTime&&bar!==b)break;
          const bx=x(bar.time);
          if(!Number.isFinite(bx)||Math.abs(bx-px)>best)break;
          for(const value of [bar.high,bar.low,bar.open,bar.close]){
            const by=y(value);
            if(!Number.isFinite(value)||!Number.isFinite(by))continue;
            const d=Math.hypot(bx-px,by-py);
            if(d<=best){snapped=bar;best=d;level=value;}
          }
        }
      }
    }
    if(["Horizontal line","Horizontal ray","Vertical line","Cross line","Price range","Date range","Date and price range"].includes(tool)){
      const nearest=Math.round(i);
      const time=snapped?.time??b?.time??(nearest<0?bars[0].time+nearest*step:bars[last].time+(nearest-last)*step);
      return {time:Math.round(time*1000),price:priceAtTick(level,chartTick(t))};
    }
    if(snapped)return {time:snapped.time*1000,price:priceAtTick(level,chartTick(t))};
    const k=Math.max(0,Math.min(last,Math.floor(i)));
    const time=bars[k].time+(i-k)*(i<0||k===last?step:bars[k+1].time-bars[k].time);
    return {time:Math.round(time*1000),price};
  }
  return {x,y,anchor,index,bars,timeAt:px=>anchor([px,0],false)?.time/1000,point:a=>[x(a.time/1000),y(a.price)]};
}

const tau=2*Math.PI, add=([x,y],[u,v],k=1)=>[x+k*u,y+k*v],sub=(a,b)=>add(a,b,-1);
const defaultFib=[0,.236,.382,.5,.618,.786,1,1.618];
const images=new Map();
function paint(ctx,d,p,m,w,h,refresh){
  const n=title(d),s=d.style||{},[a,b=a,c=b,e=c]=p,[x,y]=a,[u,v]=b,[dx,dy]=sub(b,a),r=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
  const fib=Array.isArray(s.ratios)&&s.ratios.length&&s.ratios.length<=24&&s.ratios.every(k=>Number.isFinite(k)&&Math.abs(k)<=100)?s.ratios:defaultFib;
  const noVolume=()=>document.documentElement.lang==="en"?"No volume":uiText("Volume")+" · "+uiText("Unavailable");
  const legacyUnits=()=>document.documentElement.lang==="en"?"Legacy · set units in Settings":uiText("Settings")+" · "+uiText("Change units");
  const paths=[],color=/^#[0-9a-f]{6}$/i.test(s.lineColor)?s.lineColor:"#36baff";
  ctx.strokeStyle=ctx.fillStyle=color;
  ctx.lineWidth=n==="Highlighter"?18:Math.max(1,Math.min(12,+s.lineWidth||2));
  ctx.lineJoin=ctx.lineCap="round";
  ctx.globalAlpha=(n==="Highlighter"?.32:1)*Math.max(.05,Math.min(1,+s.opacity||1));
  ctx.setLineDash(s.lineStyle==="dashed"?[7,4]:s.lineStyle==="dotted"?[2,4]:[]);
  function stroke(path,fill=0,ink=color){
    ctx.strokeStyle=ctx.fillStyle=ink;
    if(fill){ctx.save();
      if(/^#[0-9a-f]{6}$/i.test(s.fillColor))ctx.fillStyle=s.fillColor;
      ctx.globalAlpha*=Number.isFinite(s.fillOpacity)?Math.max(0,Math.min(1,s.fillOpacity)):fill;
      ctx.fill(path);ctx.restore();}
    ctx.stroke(path);paths.push([path,fill>=.5]);
  }
  function line(points,fill=0,ink){
    const q=new Path2D();points.forEach(([i,j],k)=>k?q.lineTo(i,j):q.moveTo(i,j));
    if(fill)q.closePath();stroke(q,fill,ink);
  }
  function box([i,j],[k,l],fill=.1,ink){const q=new Path2D();q.rect(i,j,k-i,l-j);stroke(q,fill,ink);}
  function arc(o,r,start=0,end=tau,fill=0){
    const q=new Path2D();if(fill)q.moveTo(...o);q.arc(...o,Math.abs(r),start,end);if(fill)q.closePath();stroke(q,fill);
  }
  function label(str,[i,j],size=12,ink=color){
    if(Number.isFinite(s.fontSize))size=Math.max(8,Math.min(48,s.fontSize));
    ctx.font="600 "+size+"px system-ui";ctx.fillStyle=/^#[0-9a-f]{6}$/i.test(s.textColor)?s.textColor:ink;
    const text=String(str).slice(0,256),width=ctx.measureText(text).width;
    ctx.fillText(text,i+4,j-5);const q=new Path2D();q.rect(i,j-size-6,width+7,size+6);paths.push([q,true]);
  }
  function ray(o,z,both=false){
    const dir=sub(z,o),k=(Math.hypot(...o)+w+h+1)/Math.max(.001,Math.hypot(...dir));
    line([both?add(o,dir,-k):o,add(o,dir,k)]);
  }
  function arrow(o,z,size=12){
    const t=Math.atan2(z[1]-o[1],z[0]-o[0]);
    line([o,z]);line([z,...[-.45,.45].map(f=>add(z,[Math.cos(t+f),Math.sin(t+f)],-size))],1);
  }
  const [A,B=A,C=B]=d.anchors,delta=B.price-A.price;
  const fmt=z=>Number(z.toPrecision(7)).toString(),pct=fmt(delta*100/A.price)+"%";
  const time=fmt((B.time-A.time)/60000)+" "+(document.documentElement.lang==="en"?"min":uiText("Minutes"))+" · "+Math.round(Math.abs(m.index(B.time/1000)-m.index(A.time/1000)))+" "+uiText("bars");
  if(Object.hasOwn(labels,n)){
    line(p);if(/XABCD|Cypher/.test(n)&&p.length===5){line(p.slice(0,3),.12);line(p.slice(2),.12);}
    const numbering=Array.isArray(d.waveLabels)&&d.waveLabels.length===count(n)?d.waveLabels:labels[n].split(" ");
    numbering.slice(0,p.length).forEach((l,i)=>label(l,p[i]));
    const prices=d.anchors.map(a=>a.price);
    const warning=waveWarning(n,prices);
    if(warning)label(document.documentElement.lang==="en"?warning:uiText("Warning")+" · "+uiText(n==="Elliott impulse wave"?"Impulse · no overlap, wave 3 cannot be shortest":"Zigzag · B within A, C beyond A"),add(p.at(-1),[0,22]),12,"#ffb354");
    if(/XABCD|Cypher|ABCD|Three drives/.test(n)){
      harmonicLegs(prices,d.legTargets,d.legTolerance).forEach(({ratio,ok},i)=>{
        const mid=add(p[i+1],sub(p[i+2],p[i+1]),.5);
        label((ratio==null?"—":ratio.toFixed(3))+(ok?"":" !"),mid,10,ok?color:"#ffb354");
      });
    }
  }else if(groups[2][2].includes(n)){
    const mid=add(b,sub(c,b),.5);
    const start=n==="Pitchfork"?a:n==="Schiff pitchfork"?[x,(y+v)/2]:n==="Modified Schiff pitchfork"?add(a,sub(b,a),.5):add(a,sub(c,a),.5);
    const dir=sub(mid,start);line([a,b,c]);ray(start,mid);
    for(const o of [b,c])ray(o,add(o,dir));
  }else if(groups[13][2].includes(n)||groups[14][2].includes(n)){
    const text=String(d.text||n).slice(0,512);
    if(n==="Image"&&typeof d.image==="string"&&/^data:image\/(png|jpeg|webp);base64,/.test(d.image)&&d.image.length<300000){
      let img=images.get(d.image);
      if(!img){img=new Image();img.onload=refresh;img.src=d.image;if(images.size>64)images.delete(images.keys().next().value);images.set(d.image,img);}
      if(img.naturalWidth){const k=Math.min(1,180/img.width);ctx.drawImage(img,x,y,img.width*k,img.height*k);box(a,[x+img.width*k,y+img.height*k],0);}
    }else if(n==="Table"){
      text.split("\n").slice(0,12).forEach((row,j)=>row.split("|").slice(0,8).forEach((val,i)=>{
        const o=add(a,[i*94,j*24]);box(o,add(o,[94,24]));label(val.slice(0,11),add(o,[0,22]));
      }));
    }else if(groups[14][2].includes(n))label(text,a,n==="Sticker"?40:25);
    else if(n==="Text")text.split("\n").forEach((l,i)=>label(l,add(a,[0,18*i]),15));
    else{
      const o=add(a,[16,-32]);line([a,o]);arc(a,3,0,tau,1);
      const rows=(n==="Price label"?fmt(A.price):n==="Price note"?fmt(A.price)+" "+text:n==="Flag mark"?"⚑ "+text:n==="Pin"?"● "+text:text).split("\n");
      rows.forEach((l,i)=>{const z=add(o,[0,20*i]);ctx.font="600 12px system-ui";box(add(z,[0,-20]),add(z,[ctx.measureText(l).width+10,0]),.85);label(l,z,12,"#101821");});
    }
  }else switch(n){
    case "Ray":case "Extended line":ray(a,b,n==="Extended line");break;
    case "Info line":line(p);label(fmt(delta)+" · "+pct+" · "+time,b);break;
    case "Trend angle":line([b,a,[x+44,y]]);arc(a,24,Math.min(0,angle),Math.max(0,angle));label((-angle*360/tau).toFixed(1)+"°",b);break;
    case "Cross line":case "Horizontal line":case "Horizontal ray":case "Vertical line":
      if(n!=="Vertical line")line([[n==="Horizontal ray"?x:0,y],[w,y]]);
      if(n==="Cross line"||n==="Vertical line")line([[x,0],[x,h]]);break;
    case "Parallel channel":case "Flat top/bottom":case "Disjoint channel":case "Fib channel":{
      const z=n==="Flat top/bottom"?[u,c[1]]:n==="Disjoint channel"?e:add(c,[dx,dy]);
      line([a,b,z,c],.07);
      for(const k of n==="Fib channel"?fib:[.5])line([add(a,sub(c,a),k),add(b,sub(z,b),k)]);
      break;
    }
    case "Fib retracement":case "Trend-based fib extension":
      line(p);
      for(const k of fib){
        const value=fibLevel(d,k);
        if(value==null){if(s.logLevels&&k===fib[0])label(document.documentElement.lang==="en"?"Log levels need positive prices":uiText("Log scale")+" · "+uiText("Price")+" > 0",a);continue}
        const j=m.y(value);if(!Number.isFinite(j))continue;
        const end=n==="Fib retracement"?u:c[0]+Math.abs(dx);
        line([[n==="Fib retracement"?x:c[0],j],[end,j]]);label(k,[end,j]);
      }break;
    case "Fib time zone":case "Trend-based fib time":
      line(p);for(const k of n==="Fib time zone"?[0,1,2,3,5,8,13,21,34,55,89]:fib){
        const i=(n==="Fib time zone"?x:c[0])+dx*k;line([[i,0],[i,h]]);label(k,[i,25]);
      }break;
    case "Fib circles":case "Fib speed resistance arcs":
      line(p);for(const k of fib.slice(1))n==="Fib circles"?arc(a,r*k):arc(a,r*k,angle-Math.PI/2,angle+Math.PI/2);break;
    case "Fib spiral":
      line(Array.from({length:361},(_,i)=>{const t=(i-300)*tau/60;return add(a,[Math.cos(t+angle),Math.sin(t+angle)],r*1.618**(t*4/tau));}));break;
    case "Fib wedge":case "Pitchfan":
      for(const k of fib)ray(a,add(b,sub(c,b),k));
      if(n==="Fib wedge")for(const k of fib.slice(1))arc(a,r*k,angle,Math.atan2(c[1]-y,c[0]-x));else line([b,c]);break;
    case "Gann fan":
      if(calibrated(d)&&d.anchors.length>=2){
        for(const k of [1/8,1/4,1/3,1/2,1,2,3,4,8]){
          const points=gannRay(d,m,w,k);
          if(points.length>1){
            line(points);
            const marker=points[Math.floor(points.length*.72)];
            label(k<1?"1×"+Math.round(1/k):k+"×1",marker,10);
          }
        }
        line([a,b]);break;
      }
      if(!calibrated(d))label(legacyUnits(),a);
      // Fall through for an uncalibrated legacy fan.
    case "Fib speed resistance fan":
      for(const k of n==="Gann fan"?[1,.5,.333,.25,.125]:fib){ray(a,[u,y+dy*k]);if(k!==1)ray(a,[x+dx*k,v]);}break;
    case "Gann box":case "Gann square":case "Gann square fixed":{
      const units=calibrated(d)&&d.anchors.length>=2;
      if(!calibrated(d))label(legacyUnits(),a);
      const end=n==="Gann square fixed"?[u,units?m.y(levelAt(d,B.time)):y+Math.sign(dy||1)*Math.abs(dx)]:b;
      if(!end.every(Number.isFinite))break;
      box(a,end);for(let i=1;i<8;i++){const [l,j]=add(a,sub(end,a),i/8);line([[l,y],[l,end[1]]]);line([[x,j],[u,j]]);}
      if(n!=="Gann box")for(const k of [.25,.5,1]){
        if(units){
          const start={time:A.time,price:n==="Gann square fixed"?levelAt(d,B.time):B.price};
          line(gannRay(d,m,w,k));line(gannRay({...d,anchors:[start,{price:A.price,time:B.time}]},m,w,k));
        }else for(const o of [a,[x,end[1]]])ray(o,[u,o[1]+(o===a?1:-1)*(end[1]-y)*k]);
      }break;
    }
    case "Cyclic lines":case "Time cycles":case "Sine line":{
      const step=Math.max(5,Math.abs(dx)),start=x-Math.ceil(x/step)*step;
      if(n==="Sine line")line(Array.from({length:Math.ceil(w/2)+1},(_,i)=>[2*i,y+dy*Math.sin((2*i-x)*tau/(4*(dx||step)))]));
      else for(let i=0;i<=Math.ceil(w/step)+1;i++){
        const j=start+i*step;
        if(n==="Cyclic lines")line([[j,0],[j,h]]);else arc([j+step/2,y],step/2,Math.PI,tau);
      }break;
    }
    case "Long position":case "Short position":{
      const sign=n==="Long position"?1:-1,target=A.price+sign*Math.abs(delta),stop=A.price-sign*Math.abs(C.price-A.price);
      box(a,[u,m.y(target)],.26,"#22c69b");box(a,[u,m.y(stop)],.26,"#f45966");
      label(uiText("Target")+" "+fmt(target),[x,m.y(target)]);label(uiText("Stop loss")+" "+fmt(stop),[x,m.y(stop)]);
      label((document.documentElement.lang==="en"?"Reward/risk":uiText("Reward")+"/"+uiText("Risk"))+" "+(stop===A.price?"—":Math.abs(delta/(stop-A.price)).toFixed(2)),a);break;
    }
    case "Position forecast":arrow(a,b);label(fmt(B.price)+" · "+pct,b);break;
    case "Ghost feed":
      p.slice(1).forEach(([i,j],k)=>{const prev=p[k][1],ink=prev>j?"#22c69b":"#f45966";line([[i,Math.min(j,prev)-5],[i,Math.max(j,prev)+5]],0,ink);box([i-3,prev],[i+3,j],.7,ink);});break;
    case "Sector":arc(a,r,angle,Math.atan2(c[1]-y,c[0]-x),.15);break;
    case "Bars pattern":case "Regression trend":case "Anchored VWAP":case "Fixed range volume profile":case "Anchored volume profile":{
      const start=Math.min(A.time,B.time)/1000,end=n.startsWith("Anchored")?Infinity:Math.max(A.time,B.time)/1000;
      const bars=m.bars.filter(o=>o.time>=start&&o.time<=end);
      if(!bars.length){label(document.documentElement.lang==="en"?"No bars":uiText("Candle data")+" · "+uiText("Unavailable"),a);break;}
      const xy=(o,price)=>[m.x(o.time),m.y(price)];
      if(n==="Bars pattern"){
        for(const o of bars){
          const dp=k=>add(c,sub(xy(o,o[k]),xy(bars[0],bars[0].open)));
          line([dp("low"),dp("high")]);box(add(dp("open"),[-2,0]),add(dp("close"),[2,0]),.6);
        }
      }else if(n==="Regression trend"){
        const mid=(bars.length-1)/2,mean=bars.reduce((s,o)=>s+o.close,0)/bars.length;
        const slope=bars.reduce((s,o,i)=>s+(i-mid)*(o.close-mean),0)/(bars.length*(bars.length**2-1)/12||1);
        const error=Math.sqrt(bars.reduce((s,o,i)=>s+(o.close-mean-(i-mid)*slope)**2,0)/bars.length);
        for(const j of [-2,0,2])line([xy(bars[0],mean-mid*slope+j*error),xy(bars.at(-1),mean+mid*slope+j*error)]);
      }else if(n==="Anchored VWAP"){
        let sum=0,vol=0;const pts=[];
        for(const o of bars)if(o.volume>0){vol+=o.volume;sum+=(o.low+o.high+o.close)*o.volume/3;pts.push(xy(o,sum/vol));}
        if(pts.length>1)line(pts);else label(vol?"VWAP "+fmt(sum/vol):noVolume(),a);
      }else{
        const profile=volumeProfile(bars,{rows:32,area:70});
        if(!profile){label(noVolume(),a);break;}
        const {low,step,sizes,peak,poc}=profile,l=m.x(bars[0].time),right=m.x(bars.at(-1).time);
        sizes.forEach((size,i)=>box([l,m.y(low+step*i)],[l+Math.max(30,(right-l)*.35)*size/peak,m.y(low+step*(i+1))],.35));
        line([[l,m.y(poc)],[right,m.y(poc)]],0,"#ef8656");
      }break;
    }
    case "Date range":case "Price range":case "Date and price range":
      box(a,b);label([n!=="Date range"&&fmt(delta)+" · "+pct,n!=="Price range"&&time].filter(Boolean).join(" · "),a);break;
    case "Arrow":case "Arrow marker":arrow(a,b,n==="Arrow"?12:24);break;
    case "Arrow mark up":case "Arrow mark down":arrow(add(a,[0,n.endsWith("up")?25:-25]),a,16);break;
    case "Rectangle":box(a,b);break;
    case "Rotated rectangle":{
      const dir=[-dy/(r||1),dx/(r||1)],height=(c[0]-x)*dir[0]+(c[1]-y)*dir[1];
      line([a,b,add(b,dir,height),add(a,dir,height)],.12);break;
    }
    case "Circle":arc(a,r,0,tau,.1);break;
    case "Ellipse":{const q=new Path2D();q.ellipse((x+u)/2,(y+v)/2,Math.abs(dx)/2,Math.abs(dy)/2,0,0,tau);stroke(q,.1);break;}
    case "Triangle":line(p,.12);break;
    case "Arc":{
      const [i,j]=sub(c,a),den=2*(dx*j-dy*i);
      if(Math.abs(den)<.001){line(p);break;}
      const o=add(a,[(r*r*j-(i*i+j*j)*dy)/den,((i*i+j*j)*dx-r*r*i)/den]);
      const theta=z=>Math.atan2(z[1]-o[1],z[0]-o[0]),q=new Path2D();
      q.arc(...o,Math.hypot(...sub(o,a)),theta(a),theta(b),den>0);stroke(q);break;
    }
    case "Curve":case "Double curve":{
      const q=new Path2D();q.moveTo(...a);if(n==="Curve")q.quadraticCurveTo(...c,...b);else q.bezierCurveTo(...c,...e,...b);stroke(q);break;
    }
    case "Path":line(p);if(p.length>1)arrow(p.at(-2),p.at(-1));break;
    default:line(p);
  }
  return paths;
}

export function drawingLayer(t,interval){
  let rows=[],hits=[],redraw=()=>{},preview,selected,hidden=false;
  const probe=document.createElement("canvas").getContext("2d");
  const map=()=>coordinates(t,interval());
  const view={zOrder:()=>"top",renderer:()=>({draw(target){
    target.useMediaCoordinateSpace(({context:ctx,mediaSize:{width,height}})=>{
      hits=[];
      if(!t.bars.length||hidden)return;
      const m=map();
      const local=Array.isArray(preview)?rows.map(row=>preview.find(o=>o.id===row.id)??row):
        preview?[...rows.filter(o=>o.id!==preview.id),preview]:rows;
      const others=t.otherIdeas||[];
      for(const d of others.length?[...others,...local]:local){
        if(t.groupState&&!t.groupState(d).shown)continue;
        if(title(d)==="Idea"&&t.appearance?.ideas===false)continue;
        if(d.visible===false||(Array.isArray(d.intervals)&&!d.intervals.includes(Number(interval())))||!names.includes(title(d))||!Array.isArray(d.anchors)||d.anchors.length>4096||
          d.anchors.length<(d===preview?1:count(title(d)))||!d.anchors.every(a=>Number.isFinite(a?.time)&&Number.isFinite(a.price)))continue;
        const p=d.anchors.map(m.point);
        if(!p.flat().every(Number.isFinite))continue;
        ctx.save();
        const paths=paint(ctx,d,p,m,width,height,redraw);
        ctx.restore();
        if(others.includes(d))continue;
        hits.push({d,p,paths});
        if(d.id===selected||d===preview){
          ctx.save();ctx.fillStyle="#101923";ctx.strokeStyle=d.locked||t.groupState?.(d).locked?"#ffc65a":"#66d4ff";ctx.lineWidth=2;
          for(const o of p.length>30?[p[0],p.at(-1)]:p){
            ctx.beginPath();ctx.arc(...o,4,0,tau);ctx.fill();ctx.stroke();
          }ctx.restore();
        }
      }
    });
  }})};
  t.series.attachPrimitive({attached({requestUpdate}){redraw=requestUpdate;},paneViews:()=>[view]});
  return {map,redraw:()=>redraw(),load(doc){rows=doc?.drawings?.filter(Boolean)||[];redraw();},
    show(id,draft,hide=false){
      if(!draft&&!preview&&selected===id&&hidden===hide)return;
      selected=id;preview=draft;hidden=hide;redraw();
    },
    hit([x,y]){
      if(hidden)return;
      probe.lineWidth=12;
      for(let i=hits.length-1;i>=0;i--){
        const {d,p,paths}=hits[i],handle=p.findIndex(([u,v])=>Math.hypot(u-x,v-y)<8);
        if(handle>=0||paths.some(([q,fill])=>probe.isPointInStroke(q,x,y)||(fill&&probe.isPointInPath(q,x,y))))return {d,handle};
      }
    }};
}
