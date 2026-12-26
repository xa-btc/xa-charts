import {liquidationMap} from "./workspace/liquidation-map.js";
import {liquidationCoverage} from "./markets.js";
import {marketWatch} from "./workspace/market-watch.js";
import {validateRadar} from "./workspace/market-signals.mjs";
import {venueAnalysis} from "./workspace/venue-analysis.js";
import {preferenceStorage} from "./workspace/pref-sync.mjs";
import {conditionEngine} from "./workspace/condition-engine.js";
import {closedSamples,endOf} from "./workspace/conditions.mjs";
import {planRulePatch,applyRulePatch,ruleTemplate,bindTemplate} from "./workspace/rule-management.mjs";
import { createHash, randomUUID } from "node:crypto";
import {contractHistory,supportedSeries} from "./workspace/contracts.js";
import {contractSource} from "./workspace/contract-source.js";
import {networkSource} from "./workspace/network-source.js";
import {isBooker,bookerOptions} from "./workspace/booker.mjs";
import {recordings} from "./workspace/recording.js";
import {flowMode} from "./workspace/capabilities.mjs";
import { streams } from "./workspace/streams.js";
import { ledger } from "./workspace/ledger.js";
import { flows, comparison } from "./workspace/flows.js";
import {
  finite,
  positive,
  requireThat as check,
  unique,
} from "./workspace/core.mjs";
import { lineValue } from "./workspace/drawings.mjs";
import { evaluate } from "./workspace/screens.mjs";
import { study, kinds, layers, validateAlertSource } from "./workspace/studies.js";
import {parameters} from "./workspace/native-studies.mjs";

const digest = (value) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
const expressionFields = ["price", "bid", "ask", "spread", "previous"];
const parse = (r) => ({ ...r, body: JSON.parse(r.body) });
export function workspaceEngine({
  scanner,
  body,
  json,
  products,
  feeds,
  recordingPath,conversion,sourceEnabled=()=>true,
  sourceRead = (_, fn) => fn(),
  bars,
  ruleChange,pineVersion,verifyPine,inspectPine,
}) {
  const ruleRevision = () => digest(scanner.rules);
  const db = scanner.db,
    accounts = ledger(db, scanner,Date.now,conversion,products),
    marketFlows = flows(json),
    derivatives=contractHistory(db,json,conversion),
    contractCharts=contractSource(json),
    network=networkSource(),
    archive = recordings(recordingPath),
    liveFlows = streams(archive);
  const liquidationHistory=liquidationMap({db,conversion,connections:liquidationCoverage});
  scanner.captureLiquidation=liquidationHistory.append;
  const analysis=venueAnalysis({scanner,products,sourceRead,active:venue=>!feeds||sourceEnabled(venue),liveFlows,marketFlows,allowBooks:feeds});
  const owners=new Map();
  function renew(id,token){
    const old=owners.get(id);
    if(old)clearTimeout(old.timeout);
    const timeout=setTimeout(()=>{
      owners.delete(id);
      archive.stop(id,"Recording view closed");
    },9000).unref();
    owners.set(id,{timeout,token});
  }
  db.exec(`CREATE TABLE IF NOT EXISTS next_docs(name TEXT,rev INTEGER,body TEXT,stamp INTEGER,PRIMARY KEY(name,rev));
 CREATE TABLE IF NOT EXISTS next_alerts(id TEXT PRIMARY KEY,market TEXT,rev INTEGER,body TEXT,tracking TEXT);`);
  const lookup = db.prepare("SELECT * FROM next_alerts WHERE id=?");
  const all = db.prepare(
    "SELECT id,market,rev,body,tracking FROM next_alerts ORDER BY rowid",
  );
  const watches = new Map(), issues = new Map(), activeVersions = new Map();
  const engineRevision = rows => digest(rows.map(r=>[r.id,r.rev]));
  function reload() {
    watches.clear();
    const enabled = new Map();
    for (const r of all.all().map(parse)) {
      if (!r.body.enabled || r.body.suspended) continue;
      enabled.set(r.id,r.rev);
      if (!watches.has(r.market)) watches.set(r.market, []);
      watches.get(r.market).push(r);
    }
    for (const [id,rev] of activeVersions) if(enabled.get(id)!==rev)issues.delete(id);
    activeVersions.clear();
    for (const [id,rev] of enabled)activeVersions.set(id,rev);
  }
  reload();
  function atomic(fn) {
    db.exec("SAVEPOINT next_write");
    try {
      const result = fn();
      db.exec("RELEASE next_write");
      return result;
    } catch (e) {
      db.exec("ROLLBACK TO next_write;RELEASE next_write");
      throw e;
    }
  }
  const preferences=preferenceStorage(db,atomic);
  function linkDrawing(data) {
    check(
      typeof data.key === "string" &&
        data.key.length <= 500 &&
        Array.isArray(data.changes) &&
        data.changes.length <= 10000,
      "Invalid workspace update",
    );
    const changes = new Map(data.changes.map((row) => [row.id, row.anchors]));
    atomic(() => {
      for (const row of all.all().map(parse)) {
        const { shape } = row.body;
        if (
          row.body.type !== "drawing" ||
          row.body.link !== data.key ||
          !changes.has(shape.id)
        )
          continue;
        const anchors = changes.get(shape.id);
        if (
          JSON.stringify(anchors) === JSON.stringify(shape.anchors) &&
          !row.body.suspended
        )
          continue;
        const valid =
          Array.isArray(anchors) &&
          anchors.length === shape.anchors.length &&
          anchors.every((p) => finite(p.time) && positive(p.price)) &&
          finite(lineValue({ ...shape, anchors }, anchors[0].time));
        const body = {
          ...row.body,
          suspended: valid
            ? null
            : anchors
              ? "Invalid drawing coordinates"
              : "Drawing deleted. Restore or remove this alert.",
        };
        if (valid) body.shape = { ...shape, anchors,revision:(shape.revision??1)+1 };
        if (JSON.stringify(body) !== JSON.stringify(row.body))
          db.prepare(
            "UPDATE next_alerts SET body=?,rev=rev+1,tracking=NULL WHERE id=? AND rev=?",
          ).run(JSON.stringify(body), row.id, row.rev);
      }
    });
    reload();
    return { ok: true };
  }
  const updateEnabled=db.prepare("UPDATE next_alerts SET body=?,rev=rev+1,tracking=NULL WHERE id=? AND rev=?");
  function setEnabled(row,enabled,now) {
    const rule=JSON.parse(row.body);
    if(rule.enabled===enabled || (enabled && rule.suspended))return 0;
    rule.enabled=enabled;
    // Keep the last pre-activation close as a baseline, never replay the paused interval.
    if(enabled)rule.created=now;
    check(updateEnabled.run(JSON.stringify(rule),row.id,row.rev).changes===1,"Alert changed in another tab");
    return 1;
  }
  function toggleEngineAlerts(data) {
    check(["pauseAll","resumeAll"].includes(data.action)&&Object.keys(data).every(k=>["action","engineRevision"].includes(k)),"Invalid engine alert action");
    const changed=atomic(()=>{
      const rows=all.all(),now=Date.now();
      check(engineRevision(rows)===data.engineRevision,"Engine alerts changed. Refresh before trying again.");
      return rows.reduce((total,row)=>total+setEnabled(row,data.action==="resumeAll",now),0);
    });
    if(changed)reload();
    return changed;
  }
  function writeAlert(data) {
    const { market, spec, revision, id } = data;
    if (id) {
      const row = lookup.get(id);
      check(row && row.rev === revision, "Alert changed in another tab");
      if (data.remove) db.prepare("DELETE FROM next_alerts WHERE id=?").run(id);
      else if(data.freeze===true){
        const old=JSON.parse(row.body);
        check(old.type==="drawing"&&old.link,"Choose a linked drawing");
        const frozen={...old,suspended:null,enabled:false};
        delete frozen.link;
        db.prepare("UPDATE next_alerts SET body=?,rev=rev+1,tracking=NULL WHERE id=?").run(JSON.stringify(frozen),id);
      }else {
        check(typeof data.enabled === "boolean", "Invalid state");
        setEnabled(row,data.enabled,Date.now());
      }
    } else {
      check(
        typeof market === "string" &&
          market.split("/").length === 2 &&
          market.length <= 160 &&
          spec,
        "Invalid market",
      );
      check(
        all.all().length < 250 &&
          ["drawing", "condition", "study", "conditions","radar"].includes(spec.type) &&
          ["either", "up", "down"].includes(spec.direction),
        "Invalid rule or 250 rule limit",
      );
      check(
        finite(spec.cooldown) &&
          spec.cooldown >= 0 &&
          spec.cooldown <= 86400 &&
          positive(spec.interval),
        "Invalid time",
      );
      if(spec.type==="radar"){
        validateRadar(spec);
        check(/^[A-Za-z0-9._-]+\/[A-Z0-9.]+-[A-Z0-9.]+$/.test(market),"Use an exchange and pair");
        check(all.all().filter(row=>JSON.parse(row.body).type==="radar").length<20,"Up to 20 market monitors");
        if(spec.mode==="peg")check(["USDT","USDC","DAI","FDUSD","TUSD","PYUSD","USDP","USDS"].includes(market.split("/")[1].split("-")[0])&&market.endsWith("-USD"),"Choose a direct stablecoin USD pair");
      }
      if (spec.type === "condition")
        evaluate(spec.expression, {}, expressionFields, "boolean");
      if (spec.type === "study") {
        check(
          kinds.includes(spec.kind) &&
            Number.isInteger(spec.n) &&
            spec.n >= 1 &&
            spec.n <= 500 &&
            finite(spec.threshold),
          "Invalid study",
        );
        validateAlertSource(spec);
        if (spec.chain) {
          check(spec.params===undefined,"Use the frozen chart settings");
          check(
            Array.isArray(spec.chain) &&
              spec.chain.length > 0 &&
              spec.chain.length <= 32,
            "Invalid study chain",
          );
          check(spec.chain.at(-1)?.kind===spec.kind&&spec.chain.at(-1).n===spec.n,"Selected study changed");
          layers(spec.chain, []);
        }else{
          parameters(spec.kind,spec.n,spec.params);
          if(isBooker(spec.kind))bookerOptions(spec.kind,spec.n);
        }
      }
      if (spec.type === "drawing") {
        const s = spec.shape;
        check(s&&Array.isArray(s.anchors)&&["log","linear","percent","indexed"].includes(s.scale??"linear"),"Invalid drawing scale");
        check(!spec.link||typeof spec.link==="string"&&spec.link.length<=500&&typeof s.id==="string"&&s.id.length>0&&s.id.length<=256,"Invalid drawing link");
        check(spec.tolerance==null||finite(spec.tolerance)&&spec.tolerance>=0&&spec.tolerance<=100,"Use a tolerance from 0 to 100 percent");
        s.revision=1;
        check(
          ["horizontal", "ray", "segment", "infinite"].includes(s.type) &&
            s.anchors.length === (s.type === "horizontal" ? 1 : 2) &&
            s.anchors.every((p) => finite(p.time) && positive(p.price)),
          "Invalid drawing",
        );
        check(finite(lineValue(s, s.anchors[0].time)), "Invalid line");
      }
      db.prepare("INSERT INTO next_alerts VALUES(?,?,1,?,NULL)").run(
        randomUUID(),
        market,
        JSON.stringify({ ...spec, enabled: true, created: Date.now() }),
      );
    }
    reload();
    return { ok: true };
  }
  const checkpoint = db.prepare(
    "UPDATE next_alerts SET tracking=? WHERE id=? AND rev=?",
  );
  function track(r, q, reference) {
    const rule = r.body;
    const row = lookup.get(r.id);
    if (!row || row.rev !== r.rev || !finite(q.price) || !finite(q.time))
      return;
    const last = JSON.parse(row.tracking || "{}");
    if (last.time > q.time || (last.time === q.time && last.price === q.price))
      return;
    const [venue, pair] = r.market.split("/");
    let hit,
      side,
      fire = false;
    if (rule.type === "condition") {
      const b = scanner.books.get(r.market);
      const book = b && q.time >= b.time && q.time - b.time <= 15000 ? b : null;
      hit = evaluate(
        rule.expression,
        {
          price: q.price,
          previous: last.price,
          bid: book?.bid,
          ask: book?.ask,
          spread: book ? book.ask - book.bid : null,
        },
        expressionFields,
        "boolean",
      );
      fire = last.hit === false && hit === true;
      if (hit === null) hit = last.hit;
    } else {
      const level =
        rule.type === "drawing" ? lineValue(rule.shape, q.time) : reference;
      const band=rule.type==="drawing"?Math.abs(level)*(rule.tolerance??0)/100:0;
      side=finite(level)?(q.price>level+band?1:q.price<level-band?-1:rule.type==="study"?0:last.side):undefined;
      const continuous =
        rule.type !== "study" || q.time - last.time === rule.interval * 60000;
      fire =
        continuous &&
        finite(last.side) &&
        finite(side) &&
        side !== 0 &&
        side !== last.side &&
        (rule.direction === "either" ||
          rule.direction === (side > 0 ? "up" : "down"));
    }
    const state = {
      time: q.time,
      price: q.price,
      hit,
      side,
      until: last.until,
      ...(rule.type==="drawing"?{level:lineValue(rule.shape,q.time),geometry:rule.shape.revision??1}:{}) ,
    };
    atomic(() => {
      if (
        fire &&
        !scanner.blockedPairs.has(pair) &&
        q.time >= (last.until ?? 0)
      ) {
        const message =
          String(rule.title || rule.kind || rule.type).slice(0, 100) +
          " · " +
          (rule.type === "condition"
            ? "Condition met"
            : side > 0
              ? "Crossed above"
              : "Crossed below") +
          " · " +
          q.price +
          (rule.type === "drawing" ? " · geometry r" + (rule.shape.revision??1) : "");
        if (
          scanner.log(
            "Next " + rule.type,
            venue,
            pair,
            message,
            "next/" + r.id + "/" + r.rev + "/" + q.time,
            q.time,
            [],
            null,
            rule.interval,
          )
        ) {
          state.until = q.time + rule.cooldown * 1000;
          if (rule.once) {
            db.prepare(
              "UPDATE next_alerts SET body=json_set(body,'$.enabled',json('false')),rev=rev+1,tracking=? WHERE id=? AND rev=?",
            ).run(JSON.stringify(state),r.id,r.rev);
            reload();
            return;
          }
        }
      }
      checkpoint.run(JSON.stringify(state), r.id, r.rev);
    });
  }
  const radar=marketWatch({scanner,all,lookup,atomic,issues,products,active:v=>feeds&&sourceEnabled(v),sourceRead,conversion,liveFlows,bars,derivatives,feeds});
  const conditions=conditionEngine({db,scanner,lookup,checkpoint,atomic,reload,issues,bars,pineVersion,inspectPine});
  function observe(market, q) {
    if (!q) return;
    if (accounts.pending.has(market)) accounts.observe(market, q);
    for (const row of watches.get(market) ?? []) {
      if (["study","conditions","radar"].includes(row.body.type) || q.time < row.body.created) continue;
      try {
        track(row, q);
        issues.delete(row.id);
      } catch (e) {
        if(activeVersions.get(row.id)===row.rev)issues.set(row.id,e.message);
      }
    }
  }
  let busy = false;
  async function scan() {
    if (busy) return;
    busy = true;
    try {
      const pages = new Map(),plots=new Map(),cutoff=Date.now();
      // A one-shot rule can reload all watches while the calculation is pending.
      for (const [market, rows] of [...watches])
        for (const r of rows) {
          if(activeVersions.get(r.id)!==r.rev)continue;
          const spec = r.body;
          if(spec.type==="conditions"){
            await conditions.scan(r,cutoff,pages,plots);
            continue;
          }
          if (spec.type !== "study") continue;
          try {
            const key = market + "/" + spec.interval;
            if (!pages.has(key))
              pages.set(key, bars(...market.split("/"), spec.interval));
            // Direct and nested rules must see the same confirmed candle snapshot.
            const history = closedSamples(await pages.get(key),spec,cutoff);
            if(activeVersions.get(r.id)!==r.rev)continue;
            const values = spec.chain
              ? layers(spec.chain, history,{},null,{seconds:spec.interval*60}).at(-1).values
              : study(spec.kind, history, spec.n,"close",{seconds:spec.interval*60,params:spec.params});
            check(
              values.some(finite),
              "Insufficient closed bars for this study",
            );
            const last = JSON.parse(lookup.get(r.id)?.tracking || "{}");
            const seed = history.findLastIndex(
              (b, i) =>
                finite(values[i]) &&
                endOf(b,spec) < spec.created,
            );
            for (let i = 0; i < history.length; i++) {
              const time = endOf(history[i],spec);
              if (
                !finite(values[i]) ||
                time <= (last.time ?? 0) ||
                (time < spec.created && i !== seed)
              )
                continue;
              track(r, { price: values[i], time }, spec.threshold);
            }
            issues.delete(r.id);
          } catch (e) {
            if(activeVersions.get(r.id)===r.rev)issues.set(r.id, e.message);
          }
        }
    } finally {
      busy = false;
    }
  }
  const docs = db.prepare(
    "SELECT * FROM next_docs WHERE name=? ORDER BY rev DESC LIMIT 3",
  );
  function doc(name, data) {
    check(
      typeof name === "string" && /^[a-z0-9_. -]{1,90}$/i.test(name),
      "Invalid profile name",
    );
    if (data)
      atomic(() => {
        const rev = docs.get(name)?.rev ?? 0;
        if (data.rev !== rev)
          throw Object.assign(
            Error("Another tab saved this profile. Reload or save a copy."),
            { status: 409 },
          );
        check(data.body && typeof data.body === "object", "Missing profile");
        db.prepare("INSERT INTO next_docs VALUES(?,?,?,?)").run(
          name,
          rev + 1,
          JSON.stringify(data.body),
          Date.now(),
        );
        db.prepare("DELETE FROM next_docs WHERE name=? AND rev<=?").run(
          name,
          rev - 2,
        );
      });
    return docs.all(name).map(parse);
  }
  async function route(req, path, q) {
    const method = req.method;
    check(["GET", "POST"].includes(method), "Unsupported method");
    const data = method === "POST" ? await body(req, 2000000) : null;
    const market = q.get("market") ?? "",
      [venue, pair] = market.split("/");
    if(path==="network" && method==="GET"){
      check(feeds,"Public feeds disabled");
      return sourceRead("CoinMetrics",()=>network(q));
    }
    if(path==="liquidation-map"&&data)return liquidationHistory.route(market,data);
    if(path==="radar"&&!data)return radar.view();
    if(path==="matrix")return analysis.run(market,data);
    if(path==="paper-export"&&data)return accounts.exportJournal(data);
    if (path === "performance") return accounts.performance(q.get("account"));
    if (path === "paper")
      return data
        ? accounts.command(data)
        : accounts.view(q.get("account"), Number(q.get("before")) || undefined);
    if (path === "drawings" && data) return linkDrawing(data);
    if(path==="simulation"&&data)return conditions.snapshot(data);
    if(path==="condition-plots"&&data)return conditions.inspect(data);
    if(path==="condition-preview"&&data)return conditions.preview(data.recipe);
    if (path === "alerts") {
      const bulk=data && Object.hasOwn(data,"action");
      const changed=bulk ? toggleEngineAlerts(data) : undefined;
      if(data?.spec?.type==="conditions"){
        check(!data.id&&typeof data.spec.title==="string"&&data.spec.title.length<=100&&typeof data.spec.once==="boolean","Invalid condition settings");
        await conditions.verify(data.spec.recipe);
      }
      if (data && !bulk) writeAlert(data);
      const rows=all.all();
      return {
        engineRevision:engineRevision(rows),
        ...(bulk?{changed}:{}),
        alerts: rows.map(row=>{
          const {tracking,...alert}=parse(row);
          return {...alert,last:tracking?JSON.parse(tracking):null};
        }),
        issues: Object.fromEntries(issues),
        revision: ruleRevision(),
      };
    }
    if(path==="templates"&&data){
      check(data.revision===ruleRevision(),"Rules changed. Refresh before trying again.");
      if(data.action==="save")return await ruleTemplate(scanner,data.id,pineVersion);
      check(["preview","create"].includes(data.action),"Choose a template action");
      const bound=await bindTemplate(scanner,data,pineVersion,verifyPine);
      check(data.revision===ruleRevision(),"Rules changed. Refresh before trying again.");
      if(data.action==="preview")return {rule:bound};
      scanner.add(bound);ruleChange();return {ok:true};
    }
    if (path === "batch" && data) {
      check(
        ruleRevision() === data.revision,
        "Rules changed. Refresh before trying again.",
      );
      if(["preview","patch"].includes(data.action)){
        const plan=planRulePatch(scanner,data.ids,data.patch);
        const rows=plan.map(({id,diff,skip})=>({id,diff,skip})),token=digest([data.revision,rows]);
        if(data.action==="preview")return {rows,token};
        check(data.token===token,"The preview changed. Preview again.");
        try{atomic(()=>applyRulePatch(scanner,plan))}finally{scanner.reload()}
        ruleChange();
        return {ok:true,changed:rows.filter(r=>r.diff.length).length};
      }
      if (data.action === "resumeAll" || data.action === "pauseAll") {
        check(data.ids === undefined, "All rules actions cannot specify IDs");
        const changed = scanner.toggleAll(data.action === "resumeAll");
        if (changed) ruleChange();
        return { ok: true, changed };
      }
      check(
        ["resume", "pause", "delete"].includes(data.action) &&
          Array.isArray(data.ids) && data.ids.length > 0,
        "Choose rules",
      );
      try {
        atomic(() => {
          for (const id of unique(data.ids, (x) => x)) {
            check(
              scanner.rules.some((r) => r.id === id),
              "Rule no longer exists",
            );
            const rule=scanner.rules.find(r=>r.id===id);
            if (data.action === "delete") scanner.remove(id);
            else if((rule.expiresAt==null||rule.expiresAt>Date.now())&&(rule.enabled!==false)!==(data.action==="resume"))scanner.toggle(id,data.action==="resume");
          }
        });
      } finally {
        scanner.reload();
      }
      ruleChange();
      return { ok: true };
    }
    if (path === "transfer" && data) {
      const lists = scanner.watchlists;
      const a = lists.lists.get(data.from),
        b = lists.lists.get(data.to);
      check(
        a &&
          b &&
          a !== b &&
          a.revision === data.sourceRev &&
          b.revision === data.targetRev,
        "Choose two current lists",
      );
      check(Array.isArray(data.keys) && data.keys.length > 0, "Select markets");
      const keys = new Set(data.keys),
        match = (m) => keys.has(m.venue + "/" + m.pair),
        selected = a.markets.filter(match);
      check(keys.size === selected.length, "Selection changed");
      try {
        atomic(() => {
          lists.update(b.id, { ...b, markets: b.markets.concat(selected) });
          if (data.move === true)
            lists.update(a.id, {
              ...a,
              markets: a.markets.filter((m) => !match(m)),
            });
        });
      } finally {
        lists.reload();
      }
      return lists.list();
    }
    if(path==="preferences"&&data)return preferences(data);
    if (path === "profile") {
      const name=q.get("name");
      if(data?.remove===true)return atomic(()=>{
        const versions=doc(name);
        check(versions[0]?.rev===data.rev,"Reload before deleting revisions");
        db.prepare("DELETE FROM next_docs WHERE name=?").run(name);
        return [];
      });
      return doc(name,data);
    }
    if (path === "compare") {
      const fee = Number(q.get("fee")),
        transfer = Number(q.get("transfer"));
      check(
        pair &&
          finite(fee) &&
          fee >= 0 &&
          fee < 10000 &&
          finite(transfer) &&
          transfer >= 0,
        "Invalid costs",
      );
      return comparison(scanner, venue, pair, Date.now(), fee, transfer);
    }
    if(path==="contract-chart"){
      check(method==="GET"&&q.get("read")==="1"&&feeds,"Choose a provider read with public feeds enabled");
      const series=q.get("series"),raw=q.get("minutes");
      check(["Gate.io-Perp","Bitget-Perp"].includes(venue)&&market===venue+"/"+pair&&/^\d{1,3}$/.test(raw),
        "Choose a supported perpetual market and source interval");
      const product=products(venue)?.find(p=>p.pair===pair);
      const allowed=()=>!!product&&sourceEnabled(venue)&&products(venue)?.some(p=>p.pair===pair&&p.id===product.id);
      check(allowed(),"Contract source is unavailable or disabled");
      return sourceRead(venue,()=>contractCharts.get(venue,product,series,Number(raw),allowed));
    }
    if(path==="contracts"){
      const from=Number(q.get("from")||0);
      const cutoff=q.has("until")?Number(q.get("until")):null;
      const series=q.get("series");
      check(!data&&["Binance-Perp","Binance-Inverse"].includes(venue)&&market===venue+"/"+pair&&pair&&
        (series==null||supportedSeries(venue,series))&&Number.isSafeInteger(from)&&from>=0&&
        (cutoff==null||Number.isSafeInteger(cutoff)&&cutoff>=from&&cutoff<=Date.now()),
        "Choose a perpetual market and a valid historical cutoff");
      let snapshot;
      if(cutoff==null&&q.get("read")==="1"){
        check(feeds,"Public feeds disabled");
        const product=products(venue)?.find(p=>p.pair===pair);
        const permitted=()=>sourceEnabled(venue)&&product&&products(venue)?.some(p=>p.id===product.id&&p.pair===pair);
        if(series)await sourceRead(venue,()=>derivatives.collect(venue,product,series,permitted));
        else snapshot=await sourceRead(venue,()=>derivatives.sample(venue,product,permitted));
      }
      const asOf=cutoff??Date.now();
      if(series)return {asOf,series,rows:derivatives.list(market,series,from,asOf)};
      return {...snapshot,asOf,paid:derivatives.list(market,"paid",from,asOf),
        estimates:derivatives.list(market,"indicative",from,asOf)};
    }
    if(path==="flow"){
      const n=Number(q.get("n")),width=Number(q.get("width"));
      const from=Number(q.get("from")||0),to=Number(q.get("to")||Infinity);
      const options={min:Number(q.get("min")??70)/100,ratio:Number(q.get("ratio")??3),
        stack:Number(q.get("stack")??3),percent:Number(q.get("percent")??70),
        minutes:Number(q.get("minutes")??0),byBar:q.get("byBar")==="1",
        before:Number(q.get("before")||Number.MAX_SAFE_INTEGER),profileOnly:q.get("profile")==="1"};
      check([n,width].every(v=>Number.isSafeInteger(v)&&v>0&&v<=1000000)&&
        Number.isSafeInteger(from)&&from>=0&&(to===Infinity||Number.isSafeInteger(to))&&from<to&&
        options.min>=0&&options.min<=1&&options.ratio>=1&&options.ratio<=100&&
        Number.isInteger(options.stack)&&options.stack>=1&&options.stack<=50&&
        options.percent>0&&options.percent<=100&&Number.isSafeInteger(options.minutes)&&
        options.minutes>=0&&options.minutes<=1440&&Number.isSafeInteger(options.before)&&options.before>0,
        "Check UTC range, ticks, coverage, imbalance and value area");
      const product=products(venue)?.find(p=>p.pair===pair);
      const native=product?.id??(venue==="Coinbase"?pair:pair?.replace("-",""));
      const id=venue+"/"+native;
      if(data?.record===false){
        const owner=owners.get(id);
        if(owner?.token===data.owner&&owner){
          clearTimeout(owner.timeout);owners.delete(id);archive.stop(id);
        }
        return archive.status(id);
      }
      if(!data&&q.get("archive")==="1"){
        check(flowMode(venue)==="live","No recording adapter for this venue");
        return archive.read(venue,native,n,width,from,to,options);
      }
      check(feeds,"Public feeds disabled");
      check(flowMode(venue),"No Flow adapter for this exchange");
      check(product&&!product.reference,"Choose an active native market");
      return sourceRead(venue,()=>{
        const args=[venue,product,n,width,from,to,options];
        if(data){
          check(data.record===true&&data.permitted===true&&flowMode(venue)==="live","Recording requires a supported feed and permission");
          check(!archive.status(id).recording,"Already recording in another view");
          liveFlows.restart(id);
          const owner=randomUUID();
          const info=archive.begin(venue,product);
          check(info.recording,info.reason||"Recording unavailable");
          try{liveFlows(...args);renew(id,owner);}
          catch(error){archive.stop(id);throw error;}
          return {...info,owner};
        }
        if(q.get("live")!=="1")return marketFlows(...args);
        const token=req.headers?.["x-flow-owner"];
        if(token&&owners.get(id)?.token===token&&archive.status(id).recording)renew(id,token);
        return liveFlows(...args);
      });
    }
    throw Error("Unknown Next endpoint");
  }
  return {
    route,
    ruleRevision,
    signalScan(){radar.schedule();accounts.service()},
    stopFlows(venue){
      for(const [key,item] of owners)if(key.startsWith(venue+"/")){
        clearTimeout(item.timeout);owners.delete(key);
      }
      derivatives.clear(venue);
      contractCharts.clear(venue);
      marketFlows.clear(venue);
      liveFlows.stop(venue);
    },
    observe,
    scan,
    recover() {
      accounts.refresh();
      reload();
    },
  };
}
