import {volumeProfile} from "./volume-profile.js";

export const synthetic=new Set(["Renko","Line break","Kagi","Point & figure","Range"]);
const layers=new Set([...synthetic,"Volume candles","Volume footprint","Session volume profile","Time price opportunity","HLC area","High-low","Bollinger Bars"]);

// The transparent price series still owns scale, cursor, live previews and times.
// Use its actual logical indices, including holes introduced by comparison data.
export function paintBollingerBars(t,{context:ctx,horizontalPixelRatio:rx,verticalPixelRatio:ry,bitmapSize}){
  const {appearance:a,series}=t,axis=t.chart.timeScale(),range=axis.getVisibleLogicalRange();
  if(!range||!t.bars.length)return;
  const spacing=axis.options().barSpacing*rx;
  const width=Math.max(1,Math.round(spacing*(a.bollingerWidth??76)/100));
  const first=Math.max(0,Math.floor(range.from)-1),last=Math.ceil(range.to)+1;
  const y=price=>series.priceToCoordinate(price);
  let previous;
  ctx.save();
  try{
    ctx.beginPath();ctx.rect(0,0,bitmapSize.width,bitmapSize.height);ctx.clip();
    if(a.previousColor&&first>0)previous=series.dataByIndex(first-1,-1)?.close;
    for(let i=first;i<=last;i++){
      const bar=series.dataByIndex(i);
      if(!bar||![bar.open,bar.high,bar.low,bar.close].every(Number.isFinite))continue;
      const rising=bar.close>=(a.previousColor?previous??bar.open:bar.open);
      previous=bar.close;
      const center=axis.logicalToCoordinate(i),coords=[bar.high,bar.low,bar.open,bar.close].map(y);
      if(!Number.isFinite(center)||!coords.every(Number.isFinite))continue;
      const left=Math.round(center*rx-width/2);
      if(left>=bitmapSize.width||left+width<=0)continue;
      const [h,l,o,c]=coords.map(v=>Math.round(v*ry));
      const top=Math.min(o,c),bottom=Math.max(o,c),bodyHeight=Math.max(1,bottom-top);
      if(a.wick){
        ctx.fillStyle=a.bollingerWick??"#4385f5";
        const upper=Math.min(h,l),lower=Math.max(h,l);
        if(upper<top)ctx.fillRect(left,upper,width,top-upper);
        if(lower>bottom)ctx.fillRect(left,bottom,width,lower-bottom);
      }
      if(a.body){
        ctx.fillStyle=rising?a.up:a.down;
        ctx.fillRect(left,top,width,bodyHeight);
      }
      if(a.border){
        ctx.fillStyle=rising?a.borderUp:a.borderDown;
        ctx.fillRect(left,top,width,1);
        if(bodyHeight>1)ctx.fillRect(left,top+bodyHeight-1,width,1);
        if(bodyHeight>2){
          ctx.fillRect(left,top+1,1,bodyHeight-2);
          if(width>1)ctx.fillRect(left+width-1,top+1,1,bodyHeight-2);
        }
      }
    }
  }finally{ctx.restore();}
}

// Exchange OHLC bars do not encode intrabar order. Preserve their real time axis,
// grouping multiple moves from a single close into that bar's horizontal slot.
export function priceMoves(bars,type,step){
  if(!bars.length||!(step>0))return [];
  const out=[];
  let last=bars[0].open,dir=0,pivot=last,shoulder=last,waist=last,thick=false;
  let low=last,high=last;
  for(const b of bars){
    if(type==="Range"){
      low=Math.min(low,b.low);
      high=Math.max(high,b.high);
      if(high-low>=step || b===bars.at(-1)){
        out.push({time:b.time,open:last,close:b.close,high,low});
        low=high=last=b.close;
      }
      continue;
    }
    const d=b.close-last,side=Math.sign(d);
    if(!side)continue;
    if(type==="Line break"){
      const prior=out.slice(-3);
      if(prior.length&&b.close<=Math.max(...prior.map(p=>Math.max(p.open,p.close)))&&b.close>=Math.min(...prior.map(p=>Math.min(p.open,p.close))))continue;
      const open=dir&&dir!==side?out.at(-1).open:last;
      out.push({time:b.time,open,close:b.close});last=b.close;dir=side;
    }else if(type==="Kagi"){
      if(dir&&dir!==side&&Math.abs(d)<step)continue;
      if(dir!==side){
        if(dir===1)shoulder=last;else if(dir===-1)waist=last;
        pivot=last;
      }
      if(b.close>shoulder)thick=true;
      if(b.close<waist)thick=false;
      out.push({time:b.time,open:last,close:b.close,thick,pivot});
      last=b.close;dir=side;
    }else{
      const boxes=Math.floor(Math.abs(d)/step+1e-8);
      const reversal=dir&&side!==dir;
      const min=reversal&&type==="Point & figure"?3:reversal&&type==="Renko"?2:1;
      if(boxes<min)continue;
      const skip=reversal&&type==="Renko"?1:0;
      const end=last+side*boxes*step;
      out.push({time:b.time,open:last+side*skip*step,close:end,count:boxes-skip,side});
      last=end;dir=side;
    }
  }
  return out;
}

export function attachStyleLayer(t){
  if(t.styleOwner===t.series)return;
  t.styleOwner=t.series;
  if(t.appearance.type==="Bollinger Bars"){
    // Per-bar transparency suppresses the built-in narrow candle. Keep its
    // last price label legible and in step with the displayed body.
    const {series}=t;
    let label;
    series.subscribeDataChanged(()=>{
      if(t.series!==series||!t.bars.length)return;
      const last=series.dataByIndex(Number.MAX_SAFE_INTEGER,-1),a=t.appearance;
      if(!last)return;
      const prior=last.time>t.bars.at(-1).time?t.bars.at(-1):t.bars.at(-2);
      const color=last.close>=(a.previousColor?prior?.close??last.open:last.open)?a.up:a.down;
      if(label!==color){
        label=color;
        series.applyOptions({priceLineColor:color});
      }
    });
  }
  let cached,revision,maximum;
  function draw(ctx,width,height){
    const bars=t.bars,a=t.appearance,type=a.type,axis=t.chart.timeScale();
    const range=axis.getVisibleLogicalRange();
    if(!range||!bars.length||!layers.has(type))return;
    const x=time=>axis.timeToCoordinate(time),y=price=>t.series.priceToCoordinate(price);
    const step=Math.max(t.tick||Math.abs(bars[0].close)*.0001,1e-12)*a.boxSize;
    const w=axis.options().barSpacing;
    const visible=bars.slice(Math.max(0,Math.floor(range.from)-1),Math.max(0,Math.ceil(range.to)+2));
    if(!visible.length)return;
    ctx.save();ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();ctx.font="10px system-ui";
    function segment(i,j,u,v,color,width=1){
      ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(i,j);ctx.lineTo(u,v);ctx.stroke();
    }
    if(synthetic.has(type)){
      const key=[type,step,t.barRevision,bars.length].join("/");
      if(key!==revision){cached=priceMoves(bars,type,step);revision=key;}
      let before=0;
      for(const move of cached){
        const i=x(move.time),top=y(move.open),bottom=y(move.close),color=move.close>move.open?a.up:a.down;
        if(i<0){before=i;continue;}if(i>width+w)break;
        if(type==="Range"){
          segment(i,y(move.low),i,y(move.high),color);
          ctx.fillStyle=color;
          ctx.fillRect(i-w*.38,top,Math.max(1,w*.76),bottom-top||1);
        }else if(type==="Kagi"){
          segment(before,top,i,top,color,move.thick?3:1);
          segment(i,top,i,bottom,color,move.thick?3:1);before=i;
        }else if(type==="Point & figure"){
          const size=Math.min(w*.38,Math.abs(top-bottom)/(2*move.count));
          if(size<1||move.count>150){segment(i,top,i,bottom,color,Math.max(1,w*.3));continue;}
          for(let j=0;j<move.count;j++){
            const h=top+(bottom-top)*(j+.5)/move.count;
            if(move.side>0){segment(i-size,h-size,i+size,h+size,color);segment(i-size,h+size,i+size,h-size,color);}
            else{ctx.strokeStyle=color;ctx.beginPath();ctx.arc(i,h,size,0,Math.PI*2);ctx.stroke();}
          }
        }else{
          ctx.fillStyle=color;
          ctx.fillRect(i-w*.41,top,Math.max(1,w*.82),bottom-top);
          const size=Math.abs(top-bottom)/move.count;
          if(size>=3)for(let j=1;j<Math.min(1000,move.count);j++){
            const h=top+(bottom-top)*j/move.count;
            segment(i-w*.41,h,i+w*.41,h,a.background);
          }
        }
      }
      ctx.fillStyle=a.text;ctx.fillText(type+" · close-based · "+(type==="Line break"?"3 lines":Number(step.toPrecision(6))+" step"),8,32);
    }else if(type==="HLC area"){
      for(const [key,color] of [["high",a.up],["low",a.down]]){
        ctx.beginPath();ctx.moveTo(x(visible[0].time),y(visible[0][key]));
        for(const b of visible)ctx.lineTo(x(b.time),y(b[key]));
        ctx.strokeStyle=color;ctx.stroke();
        for(let k=visible.length-1;k>=0;k--)ctx.lineTo(x(visible[k].time),y(visible[k].close));
        ctx.fillStyle=color+"38";ctx.fill();
      }
    }else if(type==="Volume candles"||type==="High-low"){
      maximum=visible.reduce((m,b)=>Math.max(m,b.volume||0),1e-12);
      for(const b of visible){
        const i=x(b.time),color=b.close>=b.open?a.up:a.down;
        if(type==="High-low"){
          segment(i,y(b.low),i,y(b.high),color,Math.max(1,w*.4));
          if(w>52){ctx.textAlign="center";ctx.fillStyle=a.text;ctx.fillText(t.quoteFormat.format(b.high),i,y(b.high)-3);ctx.fillText(t.quoteFormat.format(b.low),i,y(b.low)+12);}
        }else{
          const size=Math.max(1,w*(.1+.8*Math.sqrt(b.volume/maximum)));
          if(a.wick)segment(i,y(b.low),i,y(b.high),color);
          ctx.fillStyle=color;
          if(a.body)ctx.fillRect(i-size/2,y(b.open),size,y(b.open)===y(b.close)?1:y(b.close)-y(b.open));
          if(a.border){ctx.strokeStyle=color;ctx.strokeRect(i-size/2,y(b.open),size,y(b.close)-y(b.open));}
        }
      }
    }else if(type==="Volume footprint"){
      let available=false;
      for(const b of visible){
        if(!b.footprint?.length)continue;
        available=true;
        const i=x(b.time),max=b.footprint.reduce((m,l)=>Math.max(m,l.buyVolume,l.sellVolume),1e-12);
        for(const l of b.footprint){
          const j=y(l.price);
          for(const side of [-1,1]){
            const amount=side===1?l.buyVolume:l.sellVolume;
            ctx.fillStyle=side===1?a.up:a.down;ctx.fillRect(i,j-1,side*w*.46*amount/max,2);
            if(w>75){ctx.textAlign=side===1?"left":"right";ctx.fillText(String(+amount.toPrecision(3)),i+side*3,j);}
          }
        }
      }
      if(!available){ctx.fillStyle=a.text;ctx.fillText("Footprint requires trade-side volume at each price",8,32);}
    }else{
      const sessions=new Map(),timeProfile=type==="Time price opportunity";
      for(const b of visible){const day=Math.floor(b.time/86400);if(!sessions.has(day))sessions.set(day,[]);sessions.get(day).push(b);}
      for(const rows of sessions.values()){
        const left=x(rows[0].time),span=Math.max(w,x(rows.at(-1).time)-left);
        const profile=volumeProfile(timeProfile?rows.map(b=>({...b,volume:1})):rows,{rows:28,area:70});
        if(!profile)continue;
        const {low,step,sizes}=profile;
        if(timeProfile){
          sizes.fill(0);
          for(const b of rows)for(let i=0;i<sizes.length;i++)
            if(b.high>=low+i*step&&b.low<low+(i+1)*step)sizes[i]++;
        }
        const peak=Math.max(...sizes,1e-12);
        for(let i=0;i<sizes.length;i++){
          ctx.fillStyle=sizes[i]===peak?a.up+"bb":a.text+"66";
          const h=y(low+i*step),k=y(low+(i+1)*step);
          ctx.fillRect(left,k,span*.65*sizes[i]/peak,Math.max(1,h-k-1));
          if(timeProfile&&h-k>11&&span>45){ctx.fillStyle=a.text;ctx.fillText(String(sizes[i]),left,h-1);}
        }
      }
      ctx.fillStyle=a.text;ctx.fillText((timeProfile?"Bar visits":"Estimated volume")+" · visible UTC sessions",8,32);
    }
    ctx.restore();
  }
  const view={zOrder:()=>"normal",renderer:()=>({draw:target=>t.appearance.type==="Bollinger Bars"
    ?target.useBitmapCoordinateSpace(scope=>paintBollingerBars(t,scope))
    :target.useMediaCoordinateSpace(({context,mediaSize})=>draw(context,mediaSize.width,mediaSize.height))})};
  t.series.attachPrimitive({paneViews:()=>layers.has(t.appearance.type)?[view]:[]});
}

