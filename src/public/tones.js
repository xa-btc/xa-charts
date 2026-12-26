export const groups={
  Classic:{Chime:[660,990],Bell:[880],Pulse:[440,440,550],Thin:[1450],"3 Notes Reverb":[523,659,784],
    "Alarm Clock":[990,780,990,780],"Beep-beep":[720,720],Calling:[510,640,510,640],Chirpy:[950,1350,1640],Fault:[330,220],"Hand Bell":[1175,1760]},
  Soft:{Banjo:[392,587,784],Droplet:[1200,680],Flickering:[330,495,660,495],Hoarse:[155,130],
    "Knock-knock":[180,180],Promise:[392,494,659],Trumpets:[440,587,740,880],"You win":[523,659,784,1047]},
  Nature:{Birdsong:[1760,2093,1568,1976],Rain:[880,564,746,820,430]},
  Voices:{"Ah-ah":[294,440,392],"Oh-oh":[350,262]},
  Funny:{Boing:[165,330,660,330,165],Arcade:[880,440,220,110]}
};
export const tones=Object.assign({},...Object.values(groups));
export const durations={"0":"Once","3":"3 seconds","5":"5 seconds","10":"10 seconds","30":"30 seconds","60":"Minute"};
export function toneOptions(select){
  for(const [title,items] of Object.entries(groups)){
    const group=document.createElement("optgroup");group.label=title;
    for(const name of Object.keys(items))group.append(new Option(name,name));
    select.append(group);
  }
}
export function durationOptions(select){
  for(const [seconds,title] of Object.entries(durations))select.add(new Option(title,seconds));
}

const fastest=count=>({count,period:.36,label:count+" repeats · fastest"});
export const patterns={
  triple:fastest(3),
  rapid:fastest(5),
  urgent:fastest(8)
};
export const tierNames=["Normal","Elevated","High","Extreme"];
export const defaultBands=[1,5,10,25];
export const defaultColors=["#32cabb","#efc445","#ff932d","#e27aff"];
export function validBands(values){
  return Array.isArray(values)&&values.length===4&&values.every((v,i)=>Number.isFinite(v)&&v>0&&(!i||v>values[i-1]));
}
export function bands(){
  try{
    const values=JSON.parse(localStorage.getItem("xa.next.bands"));
    if(validBands(values))return values;
  }catch{}
  return defaultBands;
}
export function palette(){
  try{
    const values=JSON.parse(localStorage.getItem("xa.next.colors"));
    if(Array.isArray(values)&&values.length===4&&values.every(v=>/^#[a-f0-9]{6}$/i.test(v)))return values;
  }catch{}
  return defaultColors;
}
export function tierIndex(change,limits=bands()){
  const size=Math.abs(parseFloat(change));
  return Number.isFinite(size)?limits.findLastIndex(v=>size>=v):-1;
}
export function severity(change){return tierNames[tierIndex(change)]??""}
export function tierPreset(i,up=true){
  return {sound:up?"Chime":"Fault",soundLevel:[10,20,75,100][i],soundPattern:["","triple","rapid","urgent"][i],soundPitch:up?1.1:.9};
}
export function dominant(events){
  const score=e=>[tierIndex(e.soundThreshold),Math.abs(Number(e.soundThreshold)||0),patterns[e.soundPattern]?.count??1];
  return events.reduce((best,e)=>{
    if(!best)return e;
    const left=score(e),right=score(best);
    for(let i=0;i<left.length;i++)if(left[i]!==right[i])return left[i]>right[i]?e:best;
    return best;
  },null);
}
