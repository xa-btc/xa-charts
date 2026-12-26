// Keep this entry point dependency-free. Older services can serve it even when
// they don't recognize the current chart modules or market endpoints.
const studio = location.pathname === "/studio";
const status = document.getElementById(studio ? "candleStatus" : "summary");
// Keep the last startup messages available even if the engine is offline.
const languageKey="xa.next.language";
let language,cache;
try {
  language=localStorage.getItem(languageKey);
  cache=JSON.parse(localStorage.getItem(languageKey+".startup"));
} catch {}
const localized=cache?.code===language&&Array.isArray(cache?.startup)?cache.startup:null;
async function loadLanguage(){
  const response=await fetch("/api/language",{cache:"no-store",signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw Error("Language index unavailable");
  const {catalogs,selected,configured}=await response.json();
  const valid=code=>catalogs.some(([id])=>id===code);
  // Only migrate a browser-only preference before the first shared choice.
  const code=!configured&&valid(language)?language:selected;
  async function read(code){
    if(!valid(code))throw Error("Unknown language");
    const result=await fetch("/workspace/lang/"+code+".json",{cache:"no-store",signal:AbortSignal.timeout(5000)});
    if(!result.ok)throw Error("Language file unavailable");
    const pack=await result.json();
    if(pack.code!==code||!pack.labels||!pack.notice)throw Error("Invalid language file");
    return pack;
  }
  const pack=await read(code);
  async function save(id){
    const reply=await fetch("/api/language",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({code:id}),signal:AbortSignal.timeout(5000)});
    if(!reply.ok)throw Error("Cannot save language");
  }
  window.xaLanguage={catalogs,pack,read,async select(id){
    if(!valid(id))throw Error("Unknown language");
    await save(id);
    try{localStorage.setItem(languageKey,id)}catch{}
  }};
  document.documentElement.lang=code;
  document.documentElement.dir=["ar","he","fa","ps","ur"].includes(code)?"rtl":"ltr";
  if(!studio&&!configured&&language===code&&selected!==code){
    try{await save(code)}catch(error){console.warn(error)}
  }
  try{
    localStorage.setItem(languageKey,code);
    localStorage.setItem(languageKey+".startup",JSON.stringify({code,startup:pack.startup}));
  }catch{}
}
const [waitingText,wrongService,olderService,startFailed,retryText]=localized??[
  "Waiting for XA Charts to respond. This page will reconnect.",
  "Another service is responding at this address.",
  "An older XA Charts service is running. Reopen XA Charts to use the updated engine. This page will reconnect.",
  (studio ? "Pine Studio" : "Market workspace")+" could not start.",
  "Retry"
];
let waiting = false;
let failedVersion;

function showStartupIssue(message) {
  if(localized){
    status.lang=language;
    status.dir=["ar","he","fa","ps","ur"].includes(language)?"rtl":"ltr";
  }
  status.classList.add("startupIssue");
  if (status.textContent !== message) status.textContent = message;
  for (const section of document.querySelectorAll("main, nav")) section.inert = true;
}

async function startPage() {
  let state;
  try {
    const response = await fetch("/api/state?version=1", {
      cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw Error("Service unavailable");
    state = await response.json();
  } catch {
    waiting = true;
    showStartupIssue(waitingText);
    setTimeout(startPage, 3000);
    return;
  }
  if (state?.application !== "XA Charts" || state.edition !== "future") {
    showStartupIssue(wrongService);
    return;
  }
  if (state.restartRequired !== false || !state.serviceVersion) {
    waiting = true;
    showStartupIssue(olderService);
  } else if (waiting || (failedVersion && failedVersion !== state.serviceVersion)) {
    location.reload();
    return;
  } else if (!failedVersion) {
    try {
      await loadLanguage();
      if (studio) await import("/studio.js");
      else await import("/workspace.js");
      return;
    } catch (error) {
      failedVersion = state.serviceVersion;
      showStartupIssue(startFailed + " " + error.message + " ");
      const retry = document.createElement("button");
      retry.textContent = retryText;
      retry.onclick = () => location.reload();
      status.append(retry);
    }
  }
  setTimeout(startPage, 3000);
}

await startPage();
