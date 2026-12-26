import {runtimeSource} from "./pine-data.js";
import {isRealtimeDrawing, isRealtimePoint} from "./pine-realtime-drawings.js";
import {checkRealtimeVaripType, pineCode, realtimeLibraries} from "./pine-realtime-libraries.js";

export function usesRealtimeSecurity(source,libraries) {
  const hasRequest = text => /\brequest\s*\.\s*security\s*\(/.test(pineCode(text));
  return hasRequest(runtimeSource(source)) || libraries !== undefined && [...realtimeLibraries(source,libraries).values()].some(hasRequest);
}

// PineTS 0.13.1 discards the varip flag on type fields. Match a local type's
// complete ordered field list against the factory the runtime actually built.
// Identical layouts with different persistence rules cannot be identified.
export function realtimeTypes(source,libraries) {
  realtimeLibraries(source,libraries);
  const code = pineCode(source);
  if (/\b(?:strategy|library)\s*\(|\brequest\s*\.(?!\s*security\s*\()|\b(?:map|log)\s*\./m.test(code))
    throw Error("Realtime Pine supports chart-symbol indicators without strategies, other request methods, maps or logs");
  for (const match of code.matchAll(/\bvarip\s+((?:array\s*<\s*)?(?:chart\s*\.\s*point|linefill|line|box|label|table|polyline)\b)/g))
    checkRealtimeVaripType(match[1]);
  const layouts = new Map();
  extractLayouts(code,layouts);
  return layouts;
}

// Prefix generation follows PineTS's library linker. Distinct authors whose
// names normalize to the same identifier receive a numeric disambiguator.
export function linkedRealtimeTypes(source,libraries,linkedTypes,layouts) {
  const prefixes = new Set();
  for (const [key,text] of realtimeLibraries(source,libraries)) {
    const [author,name,version] = key.split("/");
    const base = (author.replace(/[^A-Za-z0-9_]/g,"_")+"$"+name+"$"+Number(version)+"$").replace(/^(?=\d)/,"_");
    let prefix = base;
    for (let n=2;prefixes.has(prefix);n++) prefix = base+n+"$";
    prefixes.add(prefix);
    extractLayouts(pineCode(text),layouts,name => linkedTypes.has(prefix+name));
  }
}

function extractLayouts(code,layouts,include = () => true) {
  const lines = code.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const type = /^(?:export\s+)?type\s+([A-Za-z_]\w*)\s*$/.exec(lines[i]);
    if (!type || !include(type[1])) continue;
    const fields = [], persistent = [];
    for (i++; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      if (!/^\s/.test(lines[i])) break;
      const field = /^\s*(?:(varip)\s+)?(?:([\w.]+(?:\s*<[^>]+>|\[\])?)\s+)?([A-Za-z_]\w*)\s*(?:=.*)?$/.exec(lines[i]);
      if (!field) throw Error("Unsupported realtime Pine type field declaration");
      fields.push(field[3]);
      if (field[1]) {
        checkRealtimeVaripType(field[2] ?? "");
        persistent.push(field[3]);
      }
    }
    i--;
    const key = JSON.stringify(fields);
    if (layouts.has(key) && JSON.stringify([...layouts.get(key)]) !== JSON.stringify(persistent))
      throw Error("Ambiguous realtime Pine type layouts with different varip fields");
    layouts.set(key, new Set(persistent));
  }
}

const kinds = ["var", "let", "const", "params"];
const scopes = ctx => [ctx, ...ctx.lctx.values()];
const object = v => v !== null && typeof v === "object";
const scalar = v => !object(v) && typeof v !== "function";

// PineTS writes the current series slot and appends a copy at bar commit.
// Prior slots retain their references. The objects they refer to can still be
// mutated through history, so collect those roots once and snapshot their
// current contents on every opening. Never cache the writable tail slot.
function historicalObjects(ctx, data, cache) {
  let index = cache.get(data);
  const end = Math.max(0,data.length-1);
  if (!index || index.end > end) {
    index = {end:0,roots:new Set()};
    cache.set(data,index);
  }
  while (index.end < end) {
    const value = data[index.end++];
    if (object(value) && (Array.isArray(value.array) || Array.isArray(value.matrix) || Array.isArray(value._udt?._definitionKeys) || isRealtimePoint(ctx,value)))
      index.roots.add(value);
  }
  return index.roots;
}

// PineTS TA caches contain ordinary records plus its own window classes,
// typed numeric buffers and maps. Preserve window methods and reference
// aliases. Pure carry/fill functions can be shared across executions.
function copyTaValue(value, copies) {
  if (!object(value)) return value;
  if (copies.has(value)) return copies.get(value);
  if (ArrayBuffer.isView(value)) {
    const result = value.slice();
    copies.set(value,result);
    return result;
  }
  if (value instanceof Map) {
    const result = new Map();
    copies.set(value,result);
    for (const [key,item] of value) result.set(copyTaValue(key,copies),copyTaValue(item,copies));
    return result;
  }
  const result = Array.isArray(value) ? new Array(value.length) : Object.create(Object.getPrototypeOf(value));
  copies.set(value,result);
  for (const key of Object.keys(value)) result[key] = copyTaValue(value[key],copies);
  return result;
}

// Only closing executions commit TA state. A TA call may happen on a
// transient branch and disappear by the close. Reusing that branch's
// tentative value on the next bar would poison cumulative/window results.
export function provisionalTaState(committed) {
  const state = {...committed}, pending = new Set(Object.keys(state)), copies = new Map();
  return new Proxy(state,{
    get(target,key) {
      if (pending.delete(key)) target[key] = copyTaValue(target[key],copies);
      return target[key];
    },
    set(target,key,value) {
      pending.delete(key);
      target[key] = value;
      return true;
    },
  });
}

// The upstream snapshot saves series lengths and pointers only. Save the
// contents separately and restore each existing object in place so aliases
// retain identity. Deliberately exclude collections with mixed var/varip
// ownership, and reference-valued varip fields whose mutation policy differs
// between object types. A session that hits either case cannot emit a result.
export function checkpoint(ctx, types, inspectOnly = false, historyIndex = new WeakMap(), legacyParameterHistory = false) {
  const keys = new Map(), objects = new Map(), ownership = new Map(), neutral = new Set(), retainedObjects = new Set();
  const rawSeries = new Map();
  let visited = 0;
  function capture(value, owner) {
    if (!object(value)) return;
    if (++visited > 1000000) throw Error("Realtime Pine state exceeds the snapshot limit");
    if (value.new && value.copy && Array.isArray(value._definitionKeys)) return; // immutable factory
    if (isRealtimePoint(ctx,value)) {
      if (owner === "varip") throw Error("Realtime Pine does not support varip chart points");
      if (!objects.has(value)) {
        const {time,index,price} = value;
        if ([time,index,price].some(n => n != null && typeof n !== "number"))
          throw Error("Realtime Pine chart points require numeric coordinates");
        objects.set(value,{point:{time,index,price}});
      }
      return;
    }
    if (isRealtimeDrawing(ctx,value)) {
      if (owner === "varip") throw Error("Realtime Pine varip declarations cannot retain drawing handles");
      return; // The owning helper snapshots every live drawing in registry order.
    }
    if(Array.isArray(value.matrix)){
      if(owner==="varip")throw Error("Realtime Pine varip matrices are not supported");
      if(objects.has(value))return;
      if(typeof value.rows!=="function"||typeof value.columns!=="function"||value.matrix.length>100000)
        throw Error("Unknown realtime matrix type");
      const rows=[];
      for(const row of value.matrix){
        if(!Array.isArray(row)||!row.every(scalar))throw Error("Realtime Pine matrix cells must be scalar");
        visited+=row.length+1;
        if(visited>1000000)throw Error("Realtime Pine matrix exceeds the snapshot limit");
        if(!inspectOnly)rows.push(row.slice());
      }
      objects.set(value,{matrix:rows,columns:value._xaColumns});
      return;
    }
    const array = Array.isArray(value.array);
    const udt = Array.isArray(value._udt?._definitionKeys);
    if (!array && !udt) {
      if (owner) throw Error("Unsupported object in persistent realtime Pine state");
      return; // Named arguments, tuples and other internal compiler metadata.
    }
    if (udt && owner === "varip") retainedObjects.add(value);
    if (array && owner) {
      const prior = ownership.get(value);
      if (prior && prior !== owner) throw Error("A realtime Pine array is shared by var and varip state");
      ownership.set(value, owner);
    }
    if (objects.has(value)) {
      if (owner === "varip" && objects.get(value).hasReferences)
        throw Error("Realtime Pine varip arrays require primitive elements");
      return;
    }
    if (array) {
      if (value.array.length + visited > 1000000) throw Error("Realtime Pine array exceeds the snapshot limit");
      visited += value.array.length;
      // Register before descending. A record can retain another reference to this collection.
      const state={items:inspectOnly ? [] : value.array.slice(),hasReferences:false};
      objects.set(value,state);
      for (const item of value.array) {
        if (scalar(item)) continue;
        if (isRealtimePoint(ctx,item)) {
          capture(item,owner);
          state.hasReferences=true;
          continue;
        }
        if (owner === "varip") throw Error("Realtime Pine varip arrays require primitive elements");
        if(Array.isArray(item?._udt?._definitionKeys)){
          state.hasReferences=true;
          capture(item,"var");
          continue;
        }
        if (!isRealtimeDrawing(ctx,item)) throw Error("Realtime Pine arrays require primitive elements, recognized records or supported drawing handles");
        state.hasReferences=true;
      }
      return;
    }
    const fields = value._udt._definitionKeys;
    const persistent = types.get(JSON.stringify(fields));
    if (!persistent) throw Error("Unrecognized realtime Pine object fields");
    const values = new Map();
    objects.set(value, {fields, persistent, values});
    for (const field of fields) {
      if (persistent.has(field)) {
        if (!scalar(value[field])) throw Error("Realtime Pine varip fields require primitive values");
        continue;
      }
      if (Object.hasOwn(value,field)) values.set(field,value[field]);
      capture(value[field], "var");
    }
  }
  for (const scope of scopes(ctx)) {
    const scopeKeys = {};
    keys.set(scope, scopeKeys);
    for (const kind of kinds) {
      const entries = Object.entries(scope[kind] || {});
      scopeKeys[kind] = new Set(entries.map(([key]) => key));
      for (const [,series] of entries) {
        const raw = Array.isArray(series);
        if (raw && legacyParameterHistory) continue;
        const data = raw ? series : series?.data;
        if (!Array.isArray(data)) continue;
        const head = data.at(-1);
        // Context.param stores computed scalar histories in ordinary arrays.
        // PineTS appends to them every execution but its rollback only restores
        // Series instances. Keep the original array so existing views still work.
        if (raw && !inspectOnly) rawSeries.set(data,{length:data.length,head});
        if (kind === "var") capture(head, series.varip ? "varip" : "var");
        // Prior bars can still be reached through a history reference.
        if (object(head)) neutral.add(head);
        if (!inspectOnly)
          for (const value of historicalObjects(ctx,data,historyIndex)) neutral.add(value);
      }
    }
  }
  for (const value of neutral) capture(value);
  return {keys, objects, ownership, retainedObjects,rawSeries,
    plots:new Map(Object.entries(ctx.plots).map(([k,p]) => [k,p.data?.length || 0]))};
}

export function restoreCheckpoint(ctx, snapshot) {
  for (const [data,{length,head}] of snapshot.rawSeries) {
    data.length = length;
    if (length) data[length-1] = head;
  }
  // Variables (including entire local call scopes) can be first encountered
  // on an open-bar branch, after the original snapshot was taken.
  for (const scope of scopes(ctx)) {
    const existing = snapshot.keys.get(scope);
    for (const kind of kinds) {
      for (const [key, series] of Object.entries(scope[kind] || {})) {
        if (existing?.[kind].has(key)) continue;
        if (!series?.varip) delete scope[kind][key];
        else if (series.data.length > 1) series.data.splice(0, series.data.length - 1);
      }
    }
  }
  for (const [value, state] of snapshot.objects) {
    if(state.matrix){
      value.matrix=state.matrix.map(row=>row.slice());
      value._xaColumns=state.columns;
    } else if (state.point) {
      Object.assign(value,state.point);
    } else if (state.items) {
      if (snapshot.ownership.get(value) !== "varip") value.array = state.items.slice();
    } else {
      for (const field of state.fields) {
        if (state.persistent.has(field)) continue;
        if (state.values.has(field)) value[field] = state.values.get(field);
        else delete value[field];
      }
    }
  }
  for (const [name, plot] of Object.entries(ctx.plots))
    if (Array.isArray(plot.data) && !name.startsWith("__")) plot.data.length = snapshot.plots.get(name) || 0;
}
