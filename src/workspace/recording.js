import {DatabaseSync} from "node:sqlite";
import {existsSync,lstatSync} from "node:fs";
import {createHash} from "node:crypto";
import {depth} from "./markets.mjs";
import {bins,flowView} from "./flow-view.mjs";
import {requireThat as check} from "./core.mjs";
const DAY=86400000;
const hash=(market,kind,at,arrived,body)=>createHash("sha256")
  .update(JSON.stringify([market,kind,at,arrived,body])).digest("hex");
const key=(venue,id)=>venue+"/"+id;
function verify(row){
  check(row.digest===hash(row.market,row.kind,row.at,row.arrived,row.body),"Recording integrity check failed");
  return JSON.parse(row.body);
}

// One isolated, local SQLite file. Recording permission is session-only.
// Reads are independent of the public feed and never start a subscription.
export function recordings(path,{days=7,quota=128*1048576,clock=Date.now}={}){
  check(Number.isSafeInteger(days)&&days>=1&&days<=31&&Number.isSafeInteger(quota)&&quota>=131072,"Invalid storage limits");
  let db,write,lastPrune=-1,watermark=null,reason="",timer;
  const active=new Map(),queue=[];
  function prune(){
    const day=Math.floor(clock()/DAY);
    if(lastPrune!==day){
      db.prepare("DELETE FROM flow_records WHERE day<?").run(day-days+1);
      lastPrune=day;
    }
  }
  function open(create=false){
    if(db){prune();return db;}
    if(!path||!create&&!existsSync(path))return;
    if(existsSync(path))check(lstatSync(path).isFile()&&lstatSync(path).nlink===1,"Expected private recording file");
    db=new DatabaseSync(path);
    try{
      db.exec("PRAGMA journal_mode=DELETE;PRAGMA synchronous=FULL;PRAGMA busy_timeout=300");
      const {page_size}=db.prepare("PRAGMA page_size").get();
      db.exec("PRAGMA max_page_count="+Math.floor(quota/page_size));
      db.exec(`CREATE TABLE IF NOT EXISTS flow_records(
        pos INTEGER PRIMARY KEY AUTOINCREMENT,market TEXT NOT NULL,day INTEGER NOT NULL,
        kind TEXT NOT NULL,trade TEXT,seq INTEGER,at INTEGER NOT NULL,arrived INTEGER NOT NULL,
        body TEXT NOT NULL,digest TEXT NOT NULL,UNIQUE(market,trade));
        CREATE INDEX IF NOT EXISTS flow_range ON flow_records(market,kind,at,pos);
        CREATE INDEX IF NOT EXISTS flow_book ON flow_records(market,kind,arrived,pos);
        CREATE INDEX IF NOT EXISTS flow_retention ON flow_records(day);`);
      write=db.prepare("INSERT INTO flow_records(market,day,kind,trade,seq,at,arrived,body,digest) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(market,trade) DO NOTHING");
      prune();
      watermark=db.prepare("SELECT arrived FROM flow_records ORDER BY pos DESC LIMIT 1").get()?.arrived??null;
      return db;
    }catch(e){db.close();db=null;throw e;}
  }
  function size(){
    if(!db)return 0;
    return db.prepare("PRAGMA page_count").get().page_count*db.prepare("PRAGMA page_size").get().page_size;
  }
  function fail(e){
    reason=e.errcode===13||/full|quota/i.test(e.message)?"Storage quota reached":"Storage unavailable";
    queue.length=0;
    active.clear();
  }
  function flush(){
    clearTimeout(timer);timer=null;
    if(!queue.length)return;
    try{
      prune();
      db.exec("BEGIN IMMEDIATE");
      for(const [market,kind,at,arrived,payload] of queue){
        const body=JSON.stringify(payload);
        const day=Math.floor(at/DAY);
        if(day<lastPrune-days+1)continue;
        write.run(market,day,kind,kind==="trade"?payload.id:null,payload.seq??null,at,arrived,body,hash(market,kind,at,arrived,body));
      }
      db.exec("COMMIT");
      watermark=queue.at(-1)[3];
      queue.length=0;
    }catch(e){
      try{db.exec("ROLLBACK");}catch{}
      fail(e);
    }
  }
  function push(market,kind,at,arrived,row){
    if(!active.has(market))return;
    queue.push([market,kind,at,arrived,row]);
    if(queue.length>=256)flush();
    else timer??=setTimeout(flush,500).unref();
  }
  function status(market){
    return {recording:active.has(market),reason,bytes:size(),quota,days,watermark};
  }
  function stop(market,why="Stopped"){
    if(!active.has(market))return;
    const now=clock();
    push(market,"gap",now,now,{why});
    active.delete(market);flush();
  }
  function begin(venue,product){
    const market=key(venue,product.id);
    if(active.has(market))return status(market);
    check(active.size<6&&product.tick>0&&path,"Recording unavailable");
    try{
      open(true);
      reason="";
      active.set(market,product.tick);
      const now=clock();
      push(market,"gap",now,now,{why:"Recording started",tick:product.tick});
      flush();
    }catch(e){fail(e);}
    return status(market);
  }
  function capture(venue,product){
    const market=key(venue,product.id);
    return {
      on:()=>active.has(market),
      status:()=>status(market),
      trade:(print,now)=>push(market,"trade",print.time,now,{...print,tick:product.tick}),
      book:(book,now)=>push(market,book.snapshot?"snapshot":"delta",book.time??now,now,{...book,tick:product.tick}),
      gap:(why,now)=>push(market,"gap",now,now,{why}),
      close:()=>stop(market)
    };
  }
  function read(venue,id,n,width,from,to,options={}){
    flush();
    const market=key(venue,id);
    const end=Math.min(to,clock()+1);
    check(Number.isSafeInteger(from)&&from>=0&&Number.isSafeInteger(end)&&end>from,"Invalid recording window");
    check(open(),"No local recording yet");
    const before=options.before??Number.MAX_SAFE_INTEGER;
    const records=db.prepare("SELECT * FROM flow_records WHERE market=? AND kind='trade' AND at>=? AND at<? AND arrived<? AND pos<? ORDER BY pos DESC LIMIT 25001")
      .all(market,from,end,end,before);
    const more=records.length>25000;
    if(more)records.pop();
    const rows=records.reverse().map(r=>({...verify(r),ordinal:r.pos}));
    const gaps=db.prepare("SELECT * FROM flow_records WHERE market=? AND kind='gap' AND arrived>=? AND arrived<? ORDER BY pos LIMIT 100")
      .all(market,from,end).map(r=>({time:r.arrived,...verify(r)}));
    const first=db.prepare("SELECT * FROM flow_records WHERE market=? AND kind IN ('snapshot','gap') AND arrived<? ORDER BY pos DESC LIMIT 1").get(market,end);
    const issues=[];
    let book,tick=rows[0]?.tick,bookTime;
    if(first?.kind==="snapshot"){
      const updates=db.prepare("SELECT * FROM flow_records WHERE market=? AND kind='delta' AND pos>? AND arrived<? ORDER BY pos LIMIT 2001")
        .all(market,first.pos,end);
      if(updates.length>2000)issues.push("Depth checkpoint too far away");
      else for(const record of [first,...updates]){
        const event=verify(record);
        tick??=event.tick;
        if(tick!==event.tick){book=null;break;}
        book=depth(book,event);
        if(book.stale)break;
        bookTime=record.arrived;
      }
    }
    check(tick&&rows.every(t=>t.tick===tick),"No recorded market data or tick policy changed. Narrow the window.");
    if(options.profileOnly){
      check(!more,"More than 25,000 prints. Zoom in for a measured profile.");
      check(rows.length,"No recorded trades in this window");
      return {tick,gaps:gaps.length,first:rows[0].time,last:rows.at(-1).time,watermark,
        points:rows.map(t=>[t.time,t.ticks,t.size,t.aggressor==="buy"?1:t.aggressor==="sell"?-1:0])};
    }
    if(gaps.length)issues.push("Partial recording · "+gaps.length+" boundaries or gaps");
    if(more)issues.push("Showing 25,000 received prints · narrow the window or load older prints");
    const output={...flowView(rows,n,width,from,end,{...options,tick}),state:"Local recording",issues,
      gaps,depthType:"Recorded depth at cutoff",time:end-1,tick,next:more?records[0].pos:null,storage:status(market)};
    const received=records.slice(-500);
    output.tapeBefore=records.length>500||more?received[0]?.pos:null;
    output.prints=received.map(r=>({...verify(r),ordinal:r.pos})).sort((a,b)=>a.time-b.time||a.seq-b.seq);
    if(book&&!book.stale&&end-1-bookTime<=12000){
      for(const side of ["bid","ask"])output[side]=bins(book[side],side,tick,width);
      output.depthSequence=book.seq;output.bookTime=bookTime;
    }else issues.push("No valid depth at cutoff");
    return output;
  }
  return {capture,begin,read,flush,status,stop,
    stopVenue(venue){for(const market of active.keys())if(market.startsWith(venue+"/"))stop(market,"Source disabled");},
    close(){for(const market of active.keys())stop(market);flush();db?.close();db=null;}
  };
}
