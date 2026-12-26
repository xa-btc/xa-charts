import {requireThat as check} from "./core.mjs";
const own=(o,k)=>Object.hasOwn(o,k);
const sounds=["sound","soundLevel","soundPitch","soundPattern","soundDuration","soundClip","soundGroup"];
const allowed=new Set([...sounds,"cooldown","threshold","enabled","scope"]);
const strip=["id","historyKey","enabled","created","activeFrom","destinations","watchlistId","venue","pair","expiresAt"];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

function bindScope(rule,scope){
  check(scope&&typeof scope==="object","Choose a destination");
  if(scope.watchlistId){
    rule.watchlistId=scope.watchlistId;rule.venue="Any";rule.pair="*";
  }else{
    check(typeof scope.venue==="string"&&typeof scope.pair==="string"&&scope.pair,"Choose a market");
    rule.venue=scope.venue;rule.pair=scope.pair;delete rule.watchlistId;
  }
}
export function planRulePatch(scanner,ids,patch,now=Date.now()){
  check(Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length,"Choose unique rules");
  check(patch&&typeof patch==="object"&&Object.keys(patch).length&&Object.keys(patch).every(k=>allowed.has(k)),"Select editable fields");
  if(own(patch,"enabled"))check(typeof patch.enabled==="boolean","Invalid enabled state");
  for(const k of ["soundLevel","soundPitch","cooldown","threshold","soundDuration"]){
    if(own(patch,k))check(Number.isFinite(patch[k]),"Enter a number for "+k);
  }
  return ids.map(id=>{
    const rule=scanner.rules.find(r=>r.id===id);
    check(rule,"Rule no longer exists");
    const {id:ignore,...before}=rule;
    const next=structuredClone(before);
    const expired=rule.expiresAt!=null&&rule.expiresAt<=now;
    if(expired)return {id,skip:"Expired",diff:[]};
    if(own(patch,"threshold"))check(rule.kind==="volatility","Only volatility alerts have percentage severity · #"+id);
    if(own(patch,"scope")){
      check(["volatility","price above","price below","price crossing","price enters range","price exits range"].includes(rule.kind),"Choose price or volatility rules for scope changes");
      bindScope(next,patch.scope);
    }
    for(const [k,v] of Object.entries(patch)){
      if(k==="scope")continue;
      if(k==="soundPattern")delete next.soundDuration;
      if(k==="soundDuration")delete next.soundPattern;
      if(v==="")delete next[k];else next[k]=v;
    }
    const checked=scanner.validateStoredRule(next);
    for(const key of [...sounds,"cooldown","threshold"]){
      if(!own(patch,key))continue;
      if(checked[key]==null)delete next[key];else next[key]=checked[key];
    }
    const diff=[];
    for(const key of new Set([...Object.keys(before),...Object.keys(next)])){
      if(!equal(before[key],next[key]))diff.push({key,before:before[key],after:next[key]});
    }
    return {id,before,next,diff,reset:diff.some(d=>["threshold","watchlistId","venue","pair"].includes(d.key))};
  });
}
export function applyRulePatch(scanner,rows,now=Date.now()){
  const save=scanner.db.prepare("UPDATE rules SET body=? WHERE id=? AND body=?");
  for(const row of rows){
    if(!row.diff.length)continue;
    const {id,before,next}=row;
    const stored=scanner.ruleRows.get(id);
    check(stored&&equal(JSON.parse(stored.body),before),"Rule changed · #"+id);
    const toggled=(before.enabled!==false)!==(next.enabled!==false);
    const body={...next};
    if(toggled)body.enabled=before.enabled;
    if(row.reset)body.activeFrom=now;
    check(save.run(JSON.stringify(body),id,stored.body).changes===1,"Rule changed · #"+id);
    if(row.reset)scanner.clearState(id);
    if(toggled)scanner.applyRuleState([{...body,id}],next.enabled,now);
  }
}
export async function ruleTemplate(scanner,id,pineVersion,now=Date.now()){
  const rule=scanner.rules.find(r=>r.id===id);
  check(rule&&!(rule.expiresAt!=null&&rule.expiresAt<=now),"Choose a current rule");
  const body=scanner.validateStoredRule(rule);
  for(const key of strip)delete body[key];
  const source=body.kind==="Pine signal"?await pineVersion(body.script):undefined;
  return {version:1,body,source,validUntil:rule.expiresAt??null};
}
export async function bindTemplate(scanner,data,pineVersion,verifyPine,now=Date.now()){
  const {template,scope,timezone,notifications}=data;
  check(template?.version===1&&template.body&&strip.every(k=>!own(template.body,k)),"Invalid rule template");
  check(template.validUntil==null||Number.isSafeInteger(template.validUntil)&&template.validUntil>now,"Template expired");
  check(typeof timezone==="string"&&timezone.length>0,"Choose a timezone");
  try{new Intl.DateTimeFormat("en",{timeZone:timezone})}catch{throw Error("Unknown timezone")}
  const body=structuredClone(template.body);
  bindScope(body,scope);
  body.destinations=notifications===null?null:notifications??[];
  if(template.validUntil!=null)body.expiresAt=template.validUntil;
  const checked=scanner.validateStoredRule(body);
  if(checked.kind==="Pine signal"){
    check(template.source&&template.source===await pineVersion(checked.script),"Pine source changed. Review the rule first.");
    await verifyPine(checked);
  }
  return checked;
}
