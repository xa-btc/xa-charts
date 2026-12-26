// Browser-only assets. Scanner rules carry a content ID and a built-in fallback.
const key="xa.next.clipId",changed="xa.next.clipRevision",cache=new Map(),labels=new Map();
let opened;
function database(){
  return opened??=new Promise((resolve,reject)=>{
    const req=indexedDB.open("xa.alertClips",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("clips",{keyPath:"id"});
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
async function transaction(mode,run){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("clips",mode),req=run(tx.objectStore("clips"));
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(tx.error??Error("Audio storage is full"));
  });
}
async function decode(data){
  let clip;
  try{clip=await new OfflineAudioContext(2,1,44100).decodeAudioData(data.slice(0))}
  catch{throw Error("This audio could not be decoded")}
  if(!Number.isFinite(clip.duration)||clip.duration<=0||clip.duration>10||clip.numberOfChannels<1||clip.numberOfChannels>2)
    throw Error("Use a clip up to 10 seconds with one or two channels");
  return clip;
}
async function load(){
  const rows=await transaction("readonly",store=>store.getAll());
  const ids=new Set(rows.map(r=>r.id));
  for(const id of cache.keys())if(!ids.has(id)){cache.delete(id);labels.delete(id)}
  for(const {id,data,name} of rows){
    if(!cache.has(id)){
      try{cache.set(id,await decode(data))}catch{continue}
    }
    labels.set(id,name);
  }
}
export const clipsReady=load().catch(()=>{});
export function clipOptions(select,chosen=""){
  select.replaceChildren(new Option("Browser default",""),new Option("Built-in tone","builtin"));
  for(const [id,name] of labels)select.add(new Option(name,id));
  if(chosen&&!["builtin"].includes(chosen)&&!labels.has(chosen))select.add(new Option("Missing clip · using fallback",chosen));
  select.value=chosen;
}
export const currentClip=()=>localStorage.getItem(key)||"";
export const clipFor=id=>cache.get(id||currentClip());
export function setDefaultClip(id){
  if(id&&!cache.has(id))throw Error("Choose a stored clip");
  if(id)localStorage.setItem(key,id);else localStorage.removeItem(key);
  localStorage.removeItem("xa.next.clip");
}
export async function saveClip(file){
  if(!/^audio\/(x-)?(wav|wave|mpeg|ogg|webm|aac|mp4|flac|m4a|mp3)$/i.test(file?.type)||!file.size||file.size>500000)
    throw Error("Choose an audio file up to 500 KB");
  const data=await file.arrayBuffer();
  const digest=await crypto.subtle.digest("SHA-256",data);
  const id=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,"0")).join("");
  await clipsReady;
  if(!cache.has(id)){
    if(cache.size>=24)throw Error("Remove a clip before adding another (24 maximum)");
    const decoded=await decode(data);
    const name=(file.name||"Imported clip").slice(0,80);
    await transaction("readwrite",store=>store.put({id,name,data}));
    labels.set(id,name);cache.set(id,decoded);
    localStorage.setItem(changed,crypto.randomUUID());
  }
  return id;
}
export async function removeClip(id){
  if(!labels.has(id))throw Error("Choose an imported clip");
  await transaction("readwrite",store=>store.delete(id));
  if(currentClip()===id)setDefaultClip("");
  labels.delete(id);cache.delete(id);
  localStorage.setItem(changed,crypto.randomUUID());
}
window.addEventListener("storage",e=>{if(e.key===changed)load().catch(()=>{})});
const legacy=localStorage.getItem("xa.next.clip");
if(legacy&&!currentClip()&&legacy.startsWith("data:audio/")){
  try{
    const bytes=Uint8Array.from(atob(legacy.split(",")[1]),v=>v.charCodeAt(0));
    saveClip(new File([bytes],"Previous clip",{type:legacy.slice(5,legacy.indexOf(";"))})).then(setDefaultClip).catch(()=>{});
  }catch{}
}
