import { AsyncLocalStorage } from "node:async_hooks";
import {sourceMeter} from "./source-metrics.js";

const scope = new AsyncLocalStorage();
export const meterForRequest = () => scope.getStore()?.meter;
export async function sourceRequest(url, options = {}) {
  const ctx=scope.getStore();
  const {signal,meter} = ctx ?? {};
  signal?.throwIfAborted();
  const finish = meter?.request();
  try {
    const res = await fetch(url, signal ? {...options, signal: options.signal ?
      AbortSignal.any([signal, options.signal]) : signal} : options);
    finish?.(res.ok,res.headers?.get("content-length"));
    if (signal && !res.ok) {
      const raw=res.headers?.get("retry-after");
      const wait=raw ? (Number.isFinite(+raw) ? +raw*1000 : Date.parse(raw)-Date.now()) : 0;
      if ([403,408,429,451].includes(res.status)||res.status>=500) ctx.failedRequest=true;
      ctx.blockUntil=Math.max(ctx.blockUntil||0, Date.now()+Math.max(wait||0,[403,451].includes(res.status)?3600000:0));
    }
    return res;
  } catch(error) {if(ctx)ctx.failedRequest=true; finish?.(); throw error;}
}
export function sourceError(error) {
  if (error?.name === "TimeoutError") return "Request timed out";
  const code = error?.cause?.code;
  if (code === "ENOTFOUND" || code === "EAI_AGAIN") return "DNS lookup failed · " + code;
  return String(error?.message || "Request failed").replace(/https?:\/\/\S+/gi, "[endpoint]")
    .replace(/(token|api_key|authorization)[=: ]+\S+/gi, "$1 [hidden]").slice(0, 160) +
    (typeof code === "string" && /^[A-Z0-9_]+$/.test(code) ? " · " + code : "");
}
// An absent Retry-After on a rate limit must not cause continuous retries.
function retryDeadline(detail,ctx,failures) {
  const denied=/HTTP (403|451)\b/.test(detail);
  const limited=/HTTP 429\b/.test(detail);
  const fallback=limited&&!(ctx.blockUntil>Date.now())?300000:0;
  const repeated=limited&&failures>1?Math.min(3600000,300000*2**Math.min(4,failures-1)):0;
  const delay=denied?3600000:Math.max(fallback,repeated);
  return Math.max(ctx.blockUntil||0,delay?Date.now()+delay:0);
}
const defaults={revision:0,limit:0,failures:0,passes:0,suspended:false,suspendedAt:0,reason:"",retryAt:0,
  autoResume:false,probeMinutes:0,probeAt:0,metrics:true,lastGood:0};

export function sourceControls(db, online, health, changed = ()=>{}) {
  db.exec("CREATE TABLE IF NOT EXISTS disabled_sources(id TEXT PRIMARY KEY);"+
    "CREATE TABLE IF NOT EXISTS source_policy(id TEXT PRIMARY KEY,body TEXT NOT NULL)");
  const disabled = new Set(db.prepare("SELECT id FROM disabled_sources").all().map(row => row.id));
  const saved = new Map(db.prepare("SELECT * FROM source_policy").all().map(row=>[row.id,JSON.parse(row.body)]));
  const save=db.prepare("INSERT INTO source_policy(id,body) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body");
  const entries = new Map();
  let started = false, running = 0;
  function add(id, group, label, host, probe, options = {}) {
    if (entries.has(id)) throw Error("Duplicate data source");
    const p={...defaults,...saved.get(id)};
    const manual=disabled.has(id);
    if(manual){p.suspended=false;p.autoResume=false;}
    entries.set(id,{id,group,label,host,probe,...options,jobs:[],manual,p,meter:sourceMeter(p.metrics)});
  }
  function get(id) {
    const entry = entries.get(id);
    if (!entry) throw Error("Unknown data source");
    return entry;
  }
  function enabled(id) {
    const e=get(id);
    return online && !e.manual && !e.p.suspended;
  }
  function persist(e) { save.run(e.id,JSON.stringify(e.p)); }
  function every(id, interval, fn, key) { get(id).jobs.push({interval,fn,key}); }
  function defer(deadline,fn) {
    return setTimeout(()=>Date.now()<deadline ? fn(true) : fn(false),
      Math.min(2147483647,Math.max(0,deadline-Date.now()))).unref();
  }
  function stop(e) {
    e.controller?.abort();
    e.checkController?.abort();
    clearTimeout(e.probeTimer);
    for (const job of e.jobs) {
      clearTimeout(job.timer);
      job.next = job.result = null;
      if (job.key) health[job.key] = e.manual ? "Disabled" : e.p.suspended ? "Suspended" : "Stopped";
    }
    e.stop?.();
    e.meter.clearQuotes();
  }
  function scheduleProbe(e) {
    clearTimeout(e.probeTimer);
    const p=e.p;
    if (!started || !online || enabled(e.id) || !p.probeMinutes) return;
    const interval=p.probeMinutes*60000;
    if(!p.probeAt){
      // Stable per-feed skew for larger schedules avoids simultaneous restart bursts.
      const skew=interval<=60000?0:[...e.id].reduce((n,c)=>(n*33+c.charCodeAt(0))%30000,0);
      p.probeAt=Date.now()+interval+skew;
      persist(e);
    }
    const revision=p.revision;
    const deadline=Math.max(p.retryAt,p.probeAt);
    e.probeTimer=defer(deadline,async early=>{
      if(early)return scheduleProbe(e);
      if(!started || revision!==p.revision || enabled(e.id))return;
      if(e.pending || running>=4){
        p.probeAt=Date.now()+5000;
        return scheduleProbe(e);
      }
      const result=await check(e.id,true);
      if(!started || revision!==p.revision || !result || enabled(e.id))return;
      p.passes=result.ok?p.passes+1:0;
      p.probeAt=0;
      if(result.ok)p.lastGood=result.time;
      if(!e.manual && p.suspended && p.autoResume && p.passes>=2){
        Object.assign(p,{suspended:false,suspendedAt:0,failures:0,passes:0,reason:"",retryAt:0,revision:p.revision+1});
        persist(e);
        start(e);
        changed(e.id);
      }else{
        scheduleProbe(e);
        persist(e);
      }
    });
  }
  function observe(e,ok,detail,ctx) {
    const p=e.p;
    if(ok) {
      p.lastGood=Date.now();
      if(!p.failures && !p.retryAt){persist(e);return;}
      p.failures=0;
      p.reason="";
      if(p.retryAt<=Date.now())p.retryAt=0;
    } else {
      p.reason=detail;
      p.failures++;
      p.retryAt=Math.max(p.retryAt,retryDeadline(detail,ctx,p.failures));
      if(p.limit && p.failures>=p.limit) {
        Object.assign(p,{suspended:true,suspendedAt:Date.now(),revision:p.revision+1,passes:0,probeAt:0});
        persist(e);
        stop(e);
        scheduleProbe(e);
        changed(e.id);
      }
    }
    persist(e);
  }
  function start(e) {
    const {signal} = e.controller = new AbortController();
    const {meter}=e;
    scope.run({signal,meter},()=>e.start?.());
    for (const job of e.jobs) {
      function schedule(deadline) {
        job.next=deadline;
        job.timer=defer(deadline,run);
      }
      async function run() {
        if (signal.aborted) return;
        if(e.p.retryAt>Date.now()) {
          if(job.key)health[job.key]="Retry delayed · "+e.p.reason;
          job.result={ok:false,detail:e.p.reason,time:Date.now()};
          return schedule(e.p.retryAt);
        }
        const ctx={signal,meter};
        let ok=false,detail;
        try {
          detail=await scope.run(ctx,()=>job.fn(signal));
          ok=true;
        } catch(error) { detail=sourceError(error); }
        if(signal.aborted)return;
        job.result={ok,detail,time:Date.now()};
        if(job.key)health[job.key]=detail;
        observe(e,ok,detail,ctx);
        if(!signal.aborted)schedule(Math.max(Date.now()+job.interval,e.p.retryAt));
      }
      run();
    }
  }
  function begin() {
    if(started)return;
    started=true;
    if(online)for(const e of entries.values()){
      if(enabled(e.id))start(e);
      else {stop(e);scheduleProbe(e);}
    }
  }
  function close(){
    started=false;
    for(const e of entries.values())stop(e);
  }
  function configure(id,settings,revision) {
    const e=get(id),p=e.p;
    if(!online)throw Error("Public feeds are off on this installation");
    if(revision!==p.revision)throw Error("Settings changed. Refresh and try again.");
    const {limit,probeMinutes,autoResume,metrics}=settings||{};
    if(!Number.isInteger(limit)||limit<0||limit>100||!Number.isInteger(probeMinutes)||
       probeMinutes<0||probeMinutes>10080||typeof autoResume!=="boolean"||typeof metrics!=="boolean"||
       (autoResume && (!probeMinutes||!limit||e.manual)) ||
       Object.keys(settings).some(k=>!["limit","probeMinutes","autoResume","metrics"].includes(k)))
      throw Error("Invalid recovery policy");
    const next={...p,limit,probeMinutes,autoResume,metrics,revision:p.revision+1,passes:0,probeAt:0};
    if(p.limit!==limit)next.failures=0;
    save.run(e.id,JSON.stringify(next));
    Object.assign(p,next);
    e.meter.enable(metrics);
    e.checkController?.abort();
    scheduleProbe(e);
  }
  function set(id,value) {
    const e=get(id);
    if(!online)throw Error("Public feeds are off on this installation");
    if(typeof value!=="boolean")throw Error("Choose on or off");
    if(value && enabled(id))return;
    const next={...e.p,suspended:false,suspendedAt:0,revision:e.p.revision+1,failures:0,passes:0,probeAt:0,
      probeMinutes:0,autoResume:false,retryAt:0,reason:""};
    db.exec("SAVEPOINT source_switch");
    try {
      db.prepare(value ? "DELETE FROM disabled_sources WHERE id=?" :
        "INSERT OR IGNORE INTO disabled_sources(id) VALUES(?)").run(id);
      save.run(id,JSON.stringify(next));
      db.exec("RELEASE source_switch");
    }catch(error){db.exec("ROLLBACK TO source_switch;RELEASE source_switch");throw error;}
    e.manual=!value;
    Object.assign(e.p,next);
    e.test=e.latestRead=null;
    clearTimeout(e.probeTimer);
    e.checkController?.abort();
    if(started) value?start(e):stop(e);
    changed(id);
  }
  const onDemand=e=>e.group==="Reference"&&!e.jobs.length&&!e.start;
  function read(id,fn) {
    const e=get(id);
    if(!enabled(id))throw Error(e.label+" data source disabled");
    if(onDemand(e)&&e.p.retryAt>Date.now())
      throw Error(e.label+" · "+e.p.reason+" · Retry after "+new Date(e.p.retryAt).toISOString());
    const ctx={signal:e.controller?.signal,meter:e.meter};
    const result=scope.run(ctx,fn);
    if(result?.then && !e.jobs.length)return result.then(value=>{
      if(ctx.signal?.aborted||e.p.retryAt>Date.now())return value;
      e.latestRead={ok:true,detail:"Data received",time:Date.now()};
      if(onDemand(e)&&(e.p.failures||e.p.retryAt))observe(e,true,"",ctx);
      return value;
    },error=>{
      if(ctx.signal?.aborted)throw error;
      const detail=sourceError(error);
      e.latestRead={ok:false,detail,time:Date.now()};
      // Bad symbols and invalid study parameters are not site failures.
      if(onDemand(e)&&ctx.failedRequest&&e.p.retryAt<=Date.now())observe(e,false,detail,ctx);
      throw error;
    });
    return result;
  }
  async function check(id,automatic=false) {
    const e=get(id);
    if(!online)throw Error("Public feeds are off on this installation");
    if(e.pending)return e.pending;
    if(running>=4)throw Error("Four checks are already running. Try again shortly.");
    const begin=performance.now(),controller=e.checkController=new AbortController();
    const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(20000)]);
    const ctx={signal,meter:e.meter};
    running++;
    e.pending=Promise.resolve().then(async()=>{
      let ok=false,detail;
      try {
        detail=await scope.run(ctx,e.probe);
        signal.throwIfAborted();
        ok=true;
      }catch(error){detail=sourceError(signal.aborted?signal.reason:error);}
      finally{e.pending=e.checkController=null;running--;}
      if(controller.signal.aborted)return null;
      if(automatic && !ok)e.p.retryAt=Math.max(e.p.retryAt,retryDeadline(detail,ctx,e.p.failures));
      e.test={ok,detail,time:Date.now(),ms:Math.round(performance.now()-begin),automatic};
      return e.test;
    });
    return e.pending;
  }
  function snapshot() {
    return {online,sources:[...entries.values()].map(e=>{
      const {id,group,host,label,test}=e;
      const jobs=e.jobs.filter(j=>j.result);
      const job=jobs.find(j=>!j.result.ok)||jobs[0];
      const active=enabled(id);
      const live=active&&e.live?.();
      return {id,group,label,host,enabled:!e.manual&&!e.p.suspended,test,checking:!!e.pending,
        suspended:e.p.suspended,manual:e.manual,policy:{...e.p},metrics:e.meter.snapshot(),
        onDemand:onDemand(e),
        status:!active?null:live||(job && {...job.result,next:job.next})||
          (onDemand(e)&&e.p.retryAt>Date.now()?{ok:false,detail:e.p.reason,next:e.p.retryAt}:e.latestRead)||null,
        interval:e.jobs.length?Math.min(...e.jobs.map(j=>j.interval)):null,scheduled:e.jobs.length>0};
    })};
  }
  return {add,every,begin,close,enabled,set,configure,read,check,snapshot,meter:id=>entries.get(id)?.meter};
}
