import { resolvePineOverloads } from "./pine-overloads.js";
import { bindFillMessages } from "./pine-fill-message.js";
import { pineQualified } from "./pine-qualified.js";
import { pineBuilds, pineInputDirectory, readPinnedPineInput } from "./check-install.js";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readFile, rename, unlink, writeFile } from "node:fs/promises";

// PineTS 0.13.1 removes exchange prefixes before handing a secondary request to
// its provider. Preserve both sides of its chart-symbol comparison and the lower
// timeframe request so distinct venues can serve the same ticker correctly.
// Continuous crypto sessions have a known boundary even when the history
// window starts at midday, ends on the live bar, or contains a data gap.
function cryptoSessionFlag(context, closing) {
  const info = context.pine?.syminfo;
  if (info?.type !== "crypto" || info.sessionHours !== "24x7" ||
      !["UTC","Etc/UTC"].includes(info.timezone) || !context.pine?.timeframe?.isintraday) return;
  const bar = context.marketData?.[context.idx];
  if (!bar) return false;
  const offset = info.prefix === "DERIBIT" && info.ticker?.endsWith(".P") ? 8 * 3600000 : 0;
  const day = 86400000;
  if (closing) {
    const end = bar.closeTime - offset;
    return end % day === 0 || (end + 1) % day === 0;
  }
  const start = bar.openTime - offset;
  if (start % day === 0) return true;
  const previous = context.marketData[context.idx - 1];
  return Boolean(previous && Math.floor((previous.openTime - offset) / day) < Math.floor(start / day));
}
// Pine barmerge.gaps_off carries the latest confirmed observation over a
// session break. Search only bars whose close is at or before the chart close.
function lastAtOrBefore(times, cutoff) {
  let left = 0,
    right = times.length;
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (times[mid] <= cutoff) left = mid + 1;
    else right = mid;
  }
  return left - 1;
}

// A requested daily session can open and close entirely inside a 24-hour
// chart candle. Merge actual exchange timestamps even when their opens differ.
function sessionIndex(chartOpen, chartClose, opens, closes, lookahead, live, gaps, previous) {
  const now = live ? Math.min(Date.now(), chartClose) : chartClose;
  if (live && !gaps) return lastAtOrBefore(opens, Math.min(now, chartClose - 1));
  if (!live && lookahead) {
    const atOpen = (start, end) => {
      const active = lastAtOrBefore(opens, start);
      return closes[active] > start ? active : lastAtOrBefore(opens, end - 1);
    };
    const index = atOpen(chartOpen, chartClose);
    if (!gaps || opens[index] >= chartOpen) return index;
    return closes[index] > chartOpen && previous && atOpen(previous.openTime, previous.closeTime) !== index ? index : -1;
  }
  const index = lastAtOrBefore(closes, now);
  return gaps && !(closes[index] > chartOpen) ? -1 : index;
}
function inlineRequestParameter(call) {
  const param = call?.arguments?.[2];
  if (param?.type !== "CallExpression" || param.callee.type !== "MemberExpression" ||
      param.callee.computed || param.callee.object.name !== "request" || param.callee.property.name !== "param") return;
  const key = param.arguments[2];
  if (key?.type === "Literal" && /^p[0-9]+$/.test(key.value)) return key.value;
  if (key?.type === "Identifier" && key.name.charCodeAt(0) === 39 && key.name.charCodeAt(key.name.length - 1) === 39) {
    const name = key.name.slice(1,-1);
    if (/^p[0-9]+$/.test(name)) return name;
  }
}

// A Pine var (including varip) evaluates its initializer only the first time
// control reaches that declaration in its call scope. The compiler hoists
// argument and temporary declarations, so guard those with the assignment.
function guardPersistentInitializer(statement, hoisted, start) {
  const assignment = statement.expression;
  if (assignment?.right?.callee?.property?.name !== "initVar") return statement;
  return {
    type:"IfStatement",
    test:{type:"UnaryExpression",operator:"!",prefix:true,argument:assignment.left},
    consequent:{type:"BlockStatement",body:[...(hoisted?.splice(start) ?? []),statement]},
    alternate:null,
  };
}

// The compiler already recognizes a direct UDT constructor. Carry that type
// through an array initialized with that constructor and its element accessors.
// Its UDT registry is keyed by name, so omit any name with multiple bindings.
function registerArrayElements(ast, scope, walk, infer) {
  const bindings = new Map(), declarations = [];
  function bind(node) {
    if (!node) return;
    if (node.type === "Identifier") bindings.set(node.name,(bindings.get(node.name) ?? 0)+1);
    else if (node.type === "ArrayPattern") node.elements.forEach(bind);
    else if (node.type === "ObjectPattern") node.properties.forEach(prop=>bind(prop.value ?? prop.argument));
    else if (node.type === "AssignmentPattern") bind(node.left);
    else if (node.type === "RestElement") bind(node.argument);
  }
  function parameters(node) {
    bind(node.id);
    node.params.forEach(bind);
  }
  walk(ast,{
    VariableDeclarator(node) { bind(node.id); if (node.id.type === "Identifier") declarations.push(node); },
    FunctionDeclaration:parameters, FunctionExpression:parameters, ArrowFunctionExpression:parameters,
    CatchClause(node) { bind(node.param); },
  });
  const elements = new Map();
  for (const {id,init} of declarations) {
    if (bindings.get(id.name) !== 1 || init?.type !== "CallExpression") continue;
    const method = init.callee;
    if (method.type !== "MemberExpression" || method.computed || method.object.type !== "Identifier") continue;
    const receiver = method.object.name, op = method.property.name;
    if (receiver === "array" && op === "new" && init.arguments.length === 2) {
      const element = infer(init.arguments[1],scope);
      if (element) elements.set(id.name,element);
      continue;
    }
    const args = init.arguments, qualified = receiver === "array";
    const owner = qualified && args[0]?.type === "Identifier" ? args[0].name : receiver;
    const arity = args.length - Number(qualified);
    if ((op === "get" && arity === 1) || (["first","last","pop","shift"].includes(op) && arity === 0)) {
      const element = elements.get(owner);
      if (element) {
        scope.markVariableAsUdtInstance(id.name,element);
        (scope._xiewArrayElements ??= new Set()).add(id.name);
      }
    }
  }
}

// A nested request for market fields can read each value on its own candles.
// Match the compiled declaration and confirm the identity of unindexed series.
// Returning a direct evaluator also prevents re-entering the enclosing request.
function marketFieldExpression(parent, name) {
  if (typeof name !== "string") return;
  const cached = parent._xiewFieldEvaluators ??= new Map();
  if (cached.has(name)) return cached.get(name);
  const param = name.slice(name.lastIndexOf("p"));
  const body = String(parent._ltfTruncatedBodies?.[param] ?? parent.transpiledFn);
  const quote = String.fromCharCode(39);
  const start = "const " + param + " = request.param(";
  const end = ", undefined, " + (param === name ? "" : "$$.id + ") + quote + param + quote + ");";
  const line = body.split(String.fromCharCode(10)).map(s => s.trim()).find(s => s.startsWith(start) && s.endsWith(end));
  let evaluate;
  if (line) {
    const expression = line.slice(start.length, -end.length);
    const tuple = expression.startsWith("[") && expression.endsWith("]");
    let remaining = tuple ? expression.slice(1,-1) : expression;
    const raw = parent._requestParamSources?.[name];
    const sources = tuple && Array.isArray(raw) ? raw : [raw];
    const fields = [];
    const operand = /^(?:[$][.]get[(](open|high|low|close|volume|hl2|hlc3|ohlc4|hlcc4), ([0-9]+)[)]|(open|high|low|close|volume|hl2|hlc3|ohlc4|hlcc4|time[.]__value|time_close[.]__value))(, |$)/;
    while (remaining) {
      const match = operand.exec(remaining);
      if (!match) break;
      const current = match[3];
      const field = current === "time.__value" ? "openTime" : current === "time_close.__value" ? "closeTime" : current || match[1];
      const offset = Number(match[2] ?? 0);
      if (!Number.isSafeInteger(offset) || (current && sources[fields.length] !== parent.data[field])) break;
      fields.push({field,offset});
      remaining = remaining.slice(match[0].length);
    }
    if (!remaining && fields.length && fields.length === sources.length) {
      evaluate = ctx => {
        const values = fields.map(({field,offset}) => ctx.get(ctx.data[field],offset));
        ctx.pine.request.param(tuple ? values : values[0],undefined,name);
      };
    }
  }
  cached.set(name,evaluate);
  return evaluate;
}
// Request slices include earlier chart-level statements. A standalone validation
// runtime.error at the end of a guard has no value consumed by the request.
// Keep the main script and function bodies (which may implement the expression)
// intact. Copy touched nodes because the compiler reuses them between slices.
function secondaryStatement(node) {
  if (node.type === "IfStatement") return {
    ...node, consequent: secondaryStatement(node.consequent),
    alternate: node.alternate && secondaryStatement(node.alternate),
  };
  if (node.type !== "BlockStatement") return node;
  const [error, result] = node.body.slice(-2);
  const declaration = stmt => stmt?.type === "VariableDeclaration" && stmt.declarations.length === 1 && stmt.declarations[0];
  const failure = declaration(error);
  const method = call => call?.type === "CallExpression" && call.callee.type === "MemberExpression" &&
    !call.callee.computed && call.callee.object.name === "runtime" && call.callee.property.name;
  if (method(failure?.init) === "error" && result?.type === "ExpressionStatement" &&
      result.expression.type === "Identifier" && result.expression.name === failure.id.name)
    return { ...node, body: node.body.slice(0, -2).map(secondaryStatement) };
  return { ...node, body: node.body.map(secondaryStatement) };
}

// Follow callers through Pine function declarations to the chart statement
// that executes them. A declaration by itself never records a request value.
function lastRequestInvocation(body, name, containsCall, selected) {
  const statements = body.body;
  const callers = new Set([name]);
  for (const target of callers) {
    for (const stmt of statements) {
      if (stmt.type === "FunctionDeclaration" && !callers.has(stmt.id.name) && containsCall(stmt,target))
        callers.add(stmt.id.name);
    }
  }
  const invokes = stmt => [...callers].some(target => containsCall(stmt,target));
  /* The primary chart already entered this caller. Its timeframe guard may
     be false on the requested chart. Match the selected syntactic call path
     so independent calls with different arguments keep their own branches. */
  function callerGuards(stmt) {
    if (stmt.type === "BlockStatement") return {...stmt,body:stmt.body.map(callerGuards)};
    if (stmt.type !== "IfStatement") return stmt;
    function branchTest(branch, original, alternate) {
      const sites = new Set();
      function visit(node) {
        if (!node || typeof node !== "object") return;
        if (node.type === "CallExpression" && node.callee?.object?.name === "$" &&
            node.callee.property?.name === "call" && typeof node.arguments[1]?.value === "string") {
          const target = node.arguments[0];
          const value = target?.type === "CallExpression" && target.callee?.object?.name === "$" &&
            target.callee.property?.name === "get" ? target.arguments[0] : target;
          if (callers.has(value?.name)) sites.add(node.arguments[1].value);
        }
        for (const [key,value] of Object.entries(node)) {
          if (["parent","loc","range"].includes(key) || key.startsWith("_")) continue;
          if (Array.isArray(value)) value.forEach(visit); else visit(value);
        }
      }
      visit(branch);
      let test = original;
      for (const site of sites) {
        const matches = {type:"CallExpression",callee:{type:"MemberExpression",computed:false,
          object:{type:"Identifier",name:"$"},property:{type:"Identifier",name:"_xiewRequestThrough"}},
          arguments:[{type:"Literal",value:site}]};
        test = alternate
          ? {type:"LogicalExpression", operator:"&&", left:{type:"UnaryExpression",operator:"!",prefix:true,argument:matches},right:test}
          : {type:"LogicalExpression", operator:"||", left:matches,right:test};
      }
      return test;
    }
    const test = branchTest(stmt.alternate,branchTest(stmt.consequent,stmt.test,false),true);
    return {...stmt,test,consequent:callerGuards(stmt.consequent),alternate:stmt.alternate && callerGuards(stmt.alternate)};
  }
  selected.caller = stmt => stmt.type === "FunctionDeclaration" && callers.has(stmt.id.name)
    ? {...stmt,body:callerGuards(stmt.body)} : callerGuards(stmt);
  function throughInvocation(stmt) {
    if (stmt.type === "IfStatement") return {
      ...stmt, consequent: throughInvocation(stmt.consequent),
      alternate: stmt.alternate && throughInvocation(stmt.alternate),
    };
    if (stmt.type !== "BlockStatement") return stmt;
    const end = stmt.body.findLastIndex(invokes);
    if (end < 0) return stmt;
    return {...stmt, body:[...stmt.body.slice(0,end), throughInvocation(stmt.body[end])]};
  }
  for (let i = statements.length-1; i >= 0; i--) {
    if (statements[i].type === "FunctionDeclaration") continue;
    if (invokes(statements[i])) {
      selected.statement = callerGuards(throughInvocation(statements[i]));
      return i;
    }
  }
  return -1;
}

// A request slice retains earlier statements in source order. When its result
// depends only on candles and numeric constants, earlier requests in that
// slice cannot contribute to it. Inspect bindings across the entire function
// so a conditional reassignment is never mistaken for a constant.
function independentMarketCalculation(wrapper, parameter) {
  const slot = node => {
    if (node?.type === "Identifier") return node.name;
    if (node?.type !== "MemberExpression" || node.computed || node.object?.computed) return;
    if (node.object?.object?.name === "$" && ["let","var","const"].includes(node.object.property?.name))
      return node.object.property.name + "." + node.property.name;
  };
  if (!wrapper._xiewCalculationBindings) {
    const bindings = new Map(), visited = new WeakSet();
    function record(name,value) {
      if (name) bindings.set(name,bindings.has(name) ? null : value);
    }
    function visit(node,conditional = false) {
      if (!node || typeof node !== "object" || visited.has(node)) return;
      visited.add(node);
      if (node.type === "VariableDeclarator") record(slot(node.id),conditional ? null : node.init);
      if (node.type === "AssignmentExpression") record(slot(node.left),!conditional && node.operator === "=" ? node.right : null);
      if (node.type === "UpdateExpression") record(slot(node.argument),null);
      const guarded = conditional || ["IfStatement","ConditionalExpression","LogicalExpression","SwitchStatement",
        "ForStatement","ForOfStatement","ForInStatement","DoWhileStatement","WhileStatement","TryStatement",
        "FunctionDeclaration","FunctionExpression","ArrowFunctionExpression"].includes(node.type);
      for (const key of Object.keys(node)) {
        if (["parent","loc","range","start","end"].includes(key) || key.startsWith("_")) continue;
        const child = node[key];
        if (Array.isArray(child)) child.forEach(item=>visit(item,guarded)); else visit(child,guarded);
      }
    }
    visit(wrapper.body);
    Object.defineProperty(wrapper,"_xiewCalculationBindings",{value:bindings});
  }
  const bindings = wrapper._xiewCalculationBindings, active = new Set();
  function independent(node) {
    if (!node) return false;
    if (node.type === "Literal") return true;
    const name = slot(node);
    if (name) {
      if (["open","high","low","close","volume","hl2","hlc3","ohlc4","hlcc4"].includes(name)) return true;
      if (active.has(name) || !bindings.has(name)) return false;
      active.add(name);
      const result = independent(bindings.get(name));
      active.delete(name);
      return result;
    }
    if (node.type === "ArrayExpression") return node.elements.every(independent);
    if (node.type !== "CallExpression" || node.callee?.type !== "MemberExpression" || node.callee.computed) return false;
    const ns = node.callee.object.name, method = node.callee.property.name, args = node.arguments;
    if (ns === "$" && method === "init" && args.length === 2) return independent(args[1]);
    if (["ta","request","$"].includes(ns) && method === "param" && args[1]?.name === "undefined") return independent(args[0]);
    if (ns === "$" && method === "get") return args.every(independent);
    return ns === "ta" && ["sma","ema","rma","wma","stdev","highest","lowest"].includes(method) && args.every(independent);
  }
  return independent(bindings.get(parameter));
}
// These hooks observe the position delta after the pinned broker accepts a fill.
// A reversal includes the quantity closed and the quantity opened in one transaction.
function recordXiewFill(ctx, order, before, price, time, leg, comment) {
  const after = ctx.strategy.position_size;
  if (order.disable_alert || before === after || !Number.isFinite(price)) return;
  const specific = { profit: order.alert_profit, loss: order.alert_loss, trailing: order.alert_trailing };
  const key = specific[leg] == null ? "alert_message" : "alert_" + leg;
  const expression = order["_xiew_" + key];
  function field(name, offset) {
    if (!Number.isSafeInteger(offset) || offset < 0) return NaN;
    const index = ctx.idx - offset, bar = ctx.marketData[index];
    if (!bar) return NaN;
    if (name === "bar_index") return index;
    if (name === "time") return bar.openTime;
    if (name === "time_close") return bar.closeTime;
    if (name === "open" || offset > 0 && ["high","low","close","volume"].includes(name)) return bar[name];
    return NaN;
  }
  ctx.alerts.push({
    type: "fill", id: "fill:" + order.id, time,
    orderId: order.id, action: after > before ? "buy" : "sell",
    contracts: Math.abs(after - before), price, before, after,
    comment: comment ?? order.comment ?? order.id,
    orderMessage: typeof expression === "function" ? expression(field) : specific[leg] ?? order.alert_message ?? "",
  });
}
// PineTS eagerly creates 43 closures on every Pine array, including the arrays
// produced on each intrabar in a nested request. The pinned factories only
// capture the context. Keep each closure on its original array, on first use.
function lazyArrayMethods(source, expected) {
  let classes = 0;
  const initializer = /(constructor\([\w$,]+\)\{this\.array=[\w$]+,this\.type=[\w$]+,this\.context=[\w$]+),([^}]+)\}(?=get length\(\)\{return this\.array\.length\})/g;
  const output = source.replace(initializer, (_, fields, setup) => {
    const operations = [...setup.matchAll(/this\.(_\w+)=([\w$]+)\(this\.context\)/g)];
    const declarations = [...setup.matchAll(/[\w$]+\(this,"(_\w+)"\)/g)];
    if (operations.length !== 43 || declarations.length !== 43 ||
        operations.some((operation,i) => operation[1] !== declarations[i][1]))
      throw Error("Unexpected PineTS array initialization");
    const getters = operations.map(([,name,factory]) =>
      "get " + name + "(){const fn=" + factory + "(this.context);Object.defineProperty(this," +
      JSON.stringify(name) + ",{value:fn,writable:true,configurable:true,enumerable:true});return fn}");
    classes++;
    return fields + "}" + getters.join("");
  });
  if (classes !== expected) throw Error("Unexpected PineTS array constructor count");
  return output;
}
// A matrix declared with zero rows still has a width. The first add_row()
// without an explicit array otherwise allocates an empty row and all column
// reads fail. Change only the pinned constructor, accessor and insertion path.
function preserveMatrixWidth(text,copies){
  const replace=(pattern,substitute)=>{
    let count=0;
    text=text.replace(pattern,(...args)=>{count++;return substitute(...args);});
    if(count!==copies)throw Error("Unexpected PineTS matrix width implementation");
  };
  replace(/this\.matrix=\[\],e>0&&(\w+)>0\)for\(let/g,(_,width)=>
    "this.matrix=[],this._xaColumns=Number.isSafeInteger("+width+")&&"+width+">0&&"+width+"<=100000?"+width+":0,e>0&&"+width+">0)for(let");
  replace(/e\.matrix\.length===0\?0:e\.matrix\[0\]\.length/g,()=>
    "e.matrix.length===0?e._xaColumns:e.matrix[0].length");
  replace(/(\w+)>0\?e\.matrix\[0\]\.length:s\.length,o=(\w+)!==void 0/g,(_,rows,index)=>
    rows+">0?e.matrix[0].length:(e._xaColumns||s.length),o="+index+"!==void 0");
  replace(/e\.matrix\.splice\(o,0,l\)/g,()=>"e._xaColumns=l.length,e.matrix.splice(o,0,l)");
  return text;
}
const repairs = [];
for (const [file, target, expected] of pineBuilds) {
  const count = 3;
  const original = await readPinnedPineInput(file, expected);
  let replacements = 0;
  let updated = preserveMatrixWidth(lazyArrayMethods(original, count / 3),count / 3).replace(
    /typeof ([\w.]+)=="string"&&\1\.includes\(":"\)\?\1\.split\(":"\)\[1\]:\1/g,
    (_, ticker) => {
      replacements++;
      return ticker;
    },
  );
  if (replacements !== count)
    throw Error("Unexpected PineTS symbol resolution paths");
  // Only ordinary dictionaries carry trailing named arguments. A Pine array,
  // matrix, map or user-defined object is itself a positional argument.
  const options = 'remaining_options:t=>t!==null&&typeof t=="object"';
  if (updated.split(options).length !== 1 + count / 3)
    throw Error("Unexpected PineTS named-options predicate");
  updated = updated.replaceAll(options, options +
    "&&(Object.getPrototypeOf(t)===Object.prototype||Object.getPrototypeOf(t)===null)");
  const declarationStart = /(?:const|let) a=t\.kind,o=e\.hideCurrentScopeVariable\(/g;
  const declarationEnd = /e\.popScope\(\)\),Object\.assign\(t,p\)(?=;?\})/g;
  if ([...updated.matchAll(declarationStart)].length !== count / 3 ||
      [...updated.matchAll(declarationEnd)].length !== count / 3)
    throw Error("Unexpected PineTS persistent variable declaration paths");
  updated = updated.replace(declarationStart, "const xiewHoistStart=e.getCurrentHoistingScope()?.length??0;$&");
  updated = updated.replace(declarationEnd, () => "e.popScope()),Object.assign(t,(" +
    guardPersistentInitializer.toString().replace(/\s+/g," ") + ")(p,e.getCurrentHoistingScope(),xiewHoistStart))");
  // Until a secondary collection's first confirmed bar, request.security
  // returns the runtime's NaN sentinel. Both loop forms have zero elements.
  for (const method of ["iter","entries"]) {
    const site = method + "(e){return e==null?[]";
    if (updated.split(site).length !== count / 3 + 1)
      throw Error("Unexpected PineTS collection loop path: " + method);
    updated = updated.replaceAll(site, method + "(e){return e==null||Number.isNaN(e)?[]");
  }
  // Equal intervals may still request a different market. Keep the shortcut
  // for the primary ticker and use the normal intrabar provider otherwise.
  // The shipped lower-timeframe method reads ignore_invalid_symbol and drops it.
  const lowerInit = /(\w+\(\w+\.ignore_invalid_symbol\));((?:const|let) \w+=\w+\(\w+\.ignore_invalid_timeframe\).{0,1800}?if\()(\w+\(\w+\)===\w+\(\w+\))(\)return Array\.isArray\((\w+)\).{0,240}?=\x60\$\{(\w+)\}[^\x60]+_lower\x60,.{0,140}?;)(if\(!t\.cache\[(\w+)\]\)if\(.{0,1200}?)(?=(?:const|let) \w+=t\.cache\[\8\];)/g;
  let lowerInits = 0;
  updated = updated.replace(lowerInit, (_, ignore, validation, sameTf, shortcut, expression, symbol, initialize, key) => {
    lowerInits++;
    const missing = "Array.isArray(" + expression + ")?[" + expression + ".map(()=>NaN)]:NaN";
    return "const xiewIgnore=" + ignore + ";" + validation + sameTf + "&&" + symbol + "===t.tickerId" + shortcut +
      "if(t.cache[" + key + "]?.xiewMissing){if(!xiewIgnore)throw t.cache[" + key + "].xiewMissing;return " + missing + ";}try{" + initialize +
      '}catch(error){if(!xiewIgnore||!String(error?.message??error).startsWith("Market unavailable:"))throw error;' +
      "t.cache[" + key + "]={xiewMissing:error};return " + missing + ";}";
  });
  if (lowerInits !== count / 3) throw Error("Unexpected PineTS lower-timeframe request initialization");
  // request.security must preserve tuple arity on missing symbols. A feed
  // outage or an error evaluating the expression must still reach the scanner.
  let optionalSites = 0;
  const optionalSecurity = /(if\(t\.isSecondaryContext\)\{(?:const|let) [\w$]+=[\w$]+\(([\w$]+)\);return Array\.isArray\([^}]+\}).{0,4000}?if\(([\w$]+)\.failed\)return NaN;.{0,2500}?catch\(([\w$]+)\)\{if\(!([\w$]+)\)throw \4;return t\.cache\[([\w$]+)\]=\{failed:(?:true|!0)\},t\.warn\(.{0,250}?,"request\.security"\),NaN\}/g;
  updated = updated.replace(optionalSecurity, (body, head, expr, cached, error, ignore) => {
    optionalSites++;
    const missing = "Array.isArray(" + expr + ")?[" + expr + ".map(()=>NaN)]:NaN";
    return body.replace("if(!" + ignore + ")throw", () =>
        "if(!" + ignore + "||!String(" + error + '?.message??' + error + ').startsWith("Market unavailable:"))throw')
      .replace("if(" + cached + ".failed)return NaN;", () =>
        "if(" + cached + ".failed){if(!" + ignore + ")throw " + cached + ".failed;return " + missing + ";}")
      .replace(/\{failed:(?:true|!0)\}/, () => "{failed:" + error + "}")
      .replace(/,NaN\}$/, () => "," + missing + "}");
  });
  if (optionalSites !== count / 3) throw Error("Unexpected PineTS optional security request paths");
  // Request slices can iterate over drawings created by earlier chart logic.
  // Keep the handles in their own execution context so getters and setters work.
  const decoratorGuard = "this&&this.context&&this.context.isSecondaryContext?null:";
  if (updated.split(decoratorGuard).length !== 1 + count / 3)
    throw Error("Unexpected PineTS secondary drawing guards");
  updated = updated.replaceAll(decoratorGuard,
    "this&&this.context&&this.context.isSecondaryContext&&!(this._boxes||this._lines||this._labels)?null:");
  let drawingSyncs = 0;
  const drawingSync = /syncToPlot\(\)\{(?=this\._ensurePlotsEntry\(\);(?:const|let) \w+=this\.context\.marketData\[0\]\?\.openTime\|\|0;this\.(_boxes|_lines|_labels)=)/g;
  updated = updated.replace(drawingSync, (head, collection) => {
    drawingSyncs++;
    return head + "if(this.context.isSecondaryContext){this." + collection + "=this." +
      collection + ".filter(object=>!object._deleted);return}";
  });
  if (drawingSyncs !== count) throw Error("Unexpected PineTS drawing synchronization paths");
  // The namespace delete functions already tolerate a missing drawing. Method
  // syntax can receive the same na handle from a typed variable or array.
  const emitCall = /CallExpression\(t,e\)\{(?=(?:const|let) \w+=e\.expressionsPrecedence\[t\.callee\.type\])/g;
  // Array accessors can also return na before a session creates its first line.
  // Evaluate the receiver and arguments once, including when the handle is absent.
  let drawingEmitters = 0;
  updated = updated.replace(emitCall, head => {
    drawingEmitters++;
    return head + `if(t.callee.type==="MemberExpression"&&!t.callee.computed&&t.callee.property.name==="delete"&&t.arguments.length===0){
      const receiver=t.callee.object;
      e.write("((handle) => handle == null || handle !== handle ? undefined : handle.delete())(");
      this[receiver.type](receiver,e);e.write(")");return;
    }
    if(t.callee.type==="MemberExpression"&&!t.callee.computed&&t.callee.object.type==="CallExpression"&&
       /^(get_(x1|x2|y1|y2|price)|set_(x1|x2|y1|y2|xy1|xy2|color|extend|style|width))$/.test(t.callee.property.name)){
      const method=t.callee.property.name,receiver=t.callee.object;
      e.write("((handle,...args) => handle == null || handle !== handle ? NaN : handle."+method+"(...args))(");
      this[receiver.type](receiver,e);
      for(const arg of t.arguments){e.write(",(");this[arg.type](arg,e);e.write(")")}
      e.write(")");return;
    }`.replace(/\s+/g," ");
  });
  if (drawingEmitters !== count / 3) throw Error("Unexpected PineTS drawing method emitters");
  // A tuple slot and an unrelated bar-history declaration in another scope can
  // share a Pine name. Only the compiler-generated declaration indexes a tuple.
  const tupleDeclaration = /\.id\.elements\.map\(\((\w+),(\w+)\)=>\(\{type:"VariableDeclaration",kind:\w+\.kind,declarations:\[\{type:"VariableDeclarator",id:\1,init:\{type:"MemberExpression"/g;
  const tupleLookup = /\w+\.isArrayPatternElement\((\w+)\.id\.name\)&&\1\.init&&\1\.init\.type==="MemberExpression"&&\1\.init\.computed/g;
  if ([...updated.matchAll(tupleDeclaration)].length !== count / 3 || [...updated.matchAll(tupleLookup)].length !== count / 3)
    throw Error("Unexpected PineTS tuple declaration paths");
  updated = updated.replace(tupleDeclaration, site => site.replace('type:"VariableDeclarator",id:', 'type:"VariableDeclarator",_xiewTupleSlot:true,id:'))
    .replace(tupleLookup, (_, decl) => decl + "._xiewTupleSlot");
  const elementPass = /([\w$]+)\(t,\{VariableDeclaration\(\w+\)\{for\((?:const|let) s of \w+\.declarations\)if\(s\.init\)\{if\(s\.id\?\.type==="Identifier"\)\{(?:const|let) a=([\w$]+)\(s\.init,e\);if\(a\)\{e\.markVariableAsUdtInstance/g;
  if ([...updated.matchAll(elementPass)].length !== count / 3) throw Error("Unexpected PineTS array element analysis paths");
  updated = updated.replace(elementPass,(site,walk,infer) =>
    "(" + registerArrayElements.toString().replace(/\s+/g," ") + ")(t,e," + walk + "," + infer + ");" + site);
  // An element fetched on consecutive bars can be the same mutable object.
  // Record its field series with the same mechanism used for persistent UDTs.
  const fieldSnapshot = /(\w+)\.isLocalSeriesVar\(e\),\[o,l\]=\1\.getVariable\(e\);if\(!a&&l!=="var"&&l!=="varip"\)(?=return s\.object=\w+\.createGetCall)/g;
  if ([...updated.matchAll(fieldSnapshot)].length !== count / 3) throw Error("Unexpected PineTS UDT field snapshot paths");
  updated = updated.replace(fieldSnapshot,(site,scope) =>
    site.replace("if(!a","if(!" + scope + "._xiewArrayElements?.has(e)&&!a"));
  // A computed identifier operand (for example, "ready and level[1]") must
  // read the Series through the same history accessor as a direct argument.
  const seriesOperand = /(return ([\w$]+)\.createGetCall\(\w+,([\w$]+)\(t\.property,e\)\)\})(?=if\(t\.computed&&[\w$]+\(t\.object,e\)\)[\s\S]{0,600}?t\.object\.type==="Identifier"&&!\w+\?([\w$]+)\(t\.object,e\):t\.object)/g;
  if ([...updated.matchAll(seriesOperand)].length !== count / 3)
    throw Error("Unexpected PineTS series operand paths");
  updated = updated.replace(seriesOperand, (_,head,factory,offset,reference) =>
    head + 'if(t.computed&&t.object.type==="Identifier"&&!e.isLoopVariable(t.object.name)&&' +
    '(e.getVariable(t.object.name)[0]!==t.object.name||["open","high","low","close","volume"].includes(t.object.name)))' +
    'return ' + factory + '.createGetCall(' + reference + '(t.object,e),' + offset + '(t.property,e));');
  // Logical and arithmetic operands need the same historical UDT field series
  // as a direct function argument. Let the existing field-history transformer
  // snapshot mutable objects and resolve the prior bar before testing a condition.
  const historyOperand = /if\(t\.computed&&([\w$]+)\(t\.object,e\)\)return ([\w$]+)\(t,"",e\),t;(?=!t\.computed&&t\.object\.type==="CallExpression")/g;
  if ([...updated.matchAll(historyOperand)].length !== count / 3)
    throw Error("Unexpected PineTS history operand paths");
  updated = updated.replace(historyOperand, (_,namespace,transform) =>
    'if(t.computed&&(' + namespace + '(t.object,e)||((field)=>{' +
    'if(field.type!=="MemberExpression")return false;' +
    'while(field.type==="MemberExpression"&&!field.computed)field=field.object;' +
    'return field.type==="Identifier"&&e.isUdtInstance(field.name)})(t.object)))return ' + transform + '(t,"",e),t;');
  // Pine permits a local value named nz alongside calls to the built-in nz().
  // Use the compiler's existing identifier renaming pass to keep both bindings.
  const collisionNames = '"fill","plot","hline","label","line","size","extend"';
  if (updated.split(collisionNames).length !== 1 + count / 3)
    throw Error("Unexpected PineTS collision names table");
  updated = updated.replaceAll(collisionNames, '"nz",' + collisionNames);
  // Pine type constructors and function values have separate names. A local
  // parameter may share a declared type's name and still call Type.new().
  const collectTypes = "this.renameFunctionsSharingTypeNames(e),this.collectFunctionParams(e)";
  if (updated.split(collectTypes).length !== 1 + count / 3) throw Error("Unexpected PineTS declared type collection");
  // Reuse each embedded compiler's own primitive and qualifier inference.
  const primitiveInference = /function ([\w$]+)\(t,e\)\{if\(t\)switch\(t\.type\)\{case\s*"Literal":return typeof t\.value=="boolean"\?\{qual:"const",type:"bool"/g;
  const inferrers = [...updated.matchAll(primitiveInference)].map(match => match[1]);
  if (inferrers.length !== count / 3) throw Error("Unexpected PineTS primitive type inference paths");
  // Keep the generic constructor types the Pine parser normally discards.
  const nativeRegistry = /(?:const|let) (\w+)=e\.property\.name;return ([\w$]+)\.has\(\1\)\|\|e\.object\?\.type==="Identifier"&&[\w$]+\.has\(e\.object\.name\)\?null:this\.methodParams/g;
  const natives = [...updated.matchAll(nativeRegistry)].map(match => match[2]);
  if (natives.length !== count / 3) throw Error("Unexpected PineTS native method registries");
  const generic = /e=this\.parseCallExpression\(e\),(\w+)&&(\w+)\.split\(","\)\[1\]==="string"/g;
  if ([...updated.matchAll(generic)].length !== count / 3) throw Error("Unexpected PineTS generic constructor paths");
  updated = updated.replace(generic, (site,_guard,args) => site.replace("),","),e._xiewTypeArgs=" + args + ","));
  const linkedTypes = /renameTypes\(e,(\w+)\)\{typeof e\.varType/g;
  if ([...updated.matchAll(linkedTypes)].length !== count / 3) throw Error("Unexpected PineTS linked annotation paths");
  updated = updated.replace(linkedTypes, (site,scope) => site.replace("{","{if(e._xiewTypeArgs)e._xiewTypeArgs=this.renameTypeString(e._xiewTypeArgs,"+scope+");"));
  const inlineCompiler = fn => fn.toString().split(/\r?\n/).filter(line => !line.trimStart().startsWith("//")).join(" ");
  updated = updated.replaceAll(collectTypes, () => {
    const compiler = "(" + inlineCompiler(resolvePineOverloads) + ")(e,this," + inferrers[0] + ",(" + inlineCompiler(pineQualified) + ")," + natives[0] + ")";
    return 'this._xiewTypes=new Set(e.body.filter(n=>n.type==="TypeDefinition").map(n=>n.name)),' +
      "this.renameFunctionsSharingTypeNames(e)," + compiler + ",this.collectFunctionParams(e)";
  });
  const paramCollision = /(\.type==="AssignmentPattern"\?\w+\.left\.name:\w+\.name;if\()([\w$]+)&&([\w$]+\.has\(\2\))(?=\)\{(?:const|let) \w+=`\$\{)/g;
  if ([...updated.matchAll(paramCollision)].length !== count / 3) throw Error("Unexpected PineTS parameter name collisions");
  updated = updated.replace(paramCollision, '$1$2&&($3||this._xiewTypes.has($2))');
  // Type.copy(object) names the type. The zero-argument object.copy()
  // names the instance, including when its parameter has the type's name.
  const calleeRename = /e\.callee\?\.type==="Identifier"&&(\w+)\.has\(e\.callee\.name\)\|\|this\.renameParamRefsInBody\(e\.callee,\1\)/g;
  if ([...updated.matchAll(calleeRename)].length !== count / 3) throw Error("Unexpected PineTS parameter call paths");
  updated = updated.replace(calleeRename, site =>
    'e.callee?.property?.name==="copy"&&!e.callee.computed&&e.arguments?.length===1&&this._xiewTypes.has(e.callee.object?.name)||' + site);
  const memberParam = /if\(!e\.computed&&e\.object\?\.type==="Identifier"&&(\w+)\.has\(e\.object\.name\)\)return;this\.renameParamRefsInBody/g;
  if ([...updated.matchAll(memberParam)].length !== count / 3) throw Error("Unexpected PineTS parameter member paths");
  updated = updated.replace(memberParam, (_,names) => 'if(!e.computed&&e.object?.type==="Identifier"&&' + names +
    '.has(e.object.name)&&(!this._xiewTypes.has(e.object.name)||e.property?.name==="new"))return;this.renameParamRefsInBody');
  // A user type named session owns session.new(), while session flags and
  // session names still refer to Pine's built-in namespace.
  const typeCollision = /(\.type==="TypeDefinition"&&typeof (\w+)\.name=="string"&&)(\w+\.has\(\2\.name\))(?=&&\()/g;
  if ([...updated.matchAll(typeCollision)].length !== count / 3)
    throw Error("Unexpected PineTS type name collision paths");
  updated = updated.replace(typeCollision, '$1($3||$2.name==="session")');
  // Pine's fill() is a function. When a variable is named fill, its member
  // accesses belong to that variable, while calls to fill() remain built-ins.
  const reservedMember = /if\(!e\.computed&&e\.object\?\.type==="Identifier"&&\w+\.has\(e\.object\.name\)&&\w+\.has\(e\.object\.name\)\)return;/g;
  if ([...updated.matchAll(reservedMember)].length !== count / 3)
    throw Error("Unexpected PineTS reserved member guards");
  const sessionConstructor = 'e.object?.name==="session"&&this.renamedTypeNames.has("session")&&["new","copy"].includes(e.property?.name)';
  updated = updated.replace(reservedMember, guard =>
    guard.replace("if(", "if(!(" + sessionConstructor + ')&&e.object?.name!=="fill"&&'));
  // The primary chart already selected the branch containing this request.
  // A request nested in nz() can have an inline expression parameter instead
  // of a hoisted identifier. Register it and evaluate it in the secondary
  // slice, without re-testing the wrapping ternary on the requested timeframe.
  const inline = "(" + inlineRequestParameter.toString().replace(/\s+/g, " ") + ")";
  const sliceKey = /(?:const|let) (\w+)=(\w+)\((\w+)\);if\(!\1\|\|\1 in (\w+)\)continue;(?:const|let) (\w+)=(\w+)\.some/g;
  if ([...updated.matchAll(sliceKey)].length !== count / 3) throw Error("Unexpected PineTS request slice keys");
  updated = updated.replace(sliceKey, (_, id, keyOf, call, output, nested, path) =>
    "const " + id + "=" + keyOf + "(" + call + ")??" + inline + "(" + call + ");if(!" + id +
    "||" + id + " in " + output + ")continue;let " + nested + "=" + path + ".some");
  const sliceSwitch = /if\((\w+)>=(\w+)\.length-1\)return (\w+);(?:const|let) (\w+)=\2\[\1\+1\];switch\(\3\.type\)\{case\s*"BlockStatement":/g;
  if ([...updated.matchAll(sliceSwitch)].length !== count / 3) throw Error("Unexpected PineTS request slice statements");
  updated = updated.replace(sliceSwitch, (match, index, path, node) =>
    match.replace("switch(", "if((" + node + '.type==="ExpressionStatement"||' + node +
      '.type==="VariableDeclaration")&&' + inline + "(" + path + ".at(-1)))return {type:" +
      '"ExpressionStatement",expression:' + path + ".at(-1).arguments[2]};switch("));
  // A secondary replay needs its expression even when that chart would select
  // a different branch. Only unwrap ancestors on the path truncated at the
  // request; conditionals computing the expression itself keep their tests.
  const branchPath = /(\w+)===t\.consequent\?\{\.\.\.t,consequent:(\w+\(\w+,\w+,\w+\+1\)),alternate:null\}:\1===t\.alternate\?\{\.\.\.t,alternate:\2\}:t/g;
  if ([...updated.matchAll(branchPath)].length !== count / 3)
    throw Error("Unexpected PineTS conditional request slice paths");
  updated = updated.replace(branchPath, (_, branch, truncate) =>
    "(" + branch + "===t.consequent||" + branch + "===t.alternate)?" + truncate + ":t");
  const sliceBody = /(sourceType:"module",body:\[\{type:"ExpressionStatement",expression:\{type:"ArrowFunctionExpression",async:!!\w+\.async,params:\w+\.params,body:\{type:"BlockStatement",body:)(\w+)(?=\}\}\}\])/g;
  const invocation = /function ([\w$]+)\(t,e,\w+\)\{(?:const|let) \w+=t\.body\|\|\[\];for\(let (\w+)=\w+\.length-1;\2>=0;\2--\)\{(?:const|let) s=\w+\[\2\];if\(s!==\w+&&([\w$]+)\(s,e\)\)return \2\}return\s*-1\}/g;
  if ([...updated.matchAll(invocation)].length !== count / 3) throw Error("Unexpected PineTS request call graph paths");
  const callTarget = /((?:const|let) (\w+)=t\.arguments\?\.\[0\];)return \2\?\.type==="Identifier"&&typeof \2\.name={2,3}"string"\?\2\.name:null/g;
  if ([...updated.matchAll(callTarget)].length !== count / 3) throw Error("Unexpected PineTS function target paths");
  updated = updated.replace(callTarget, (site,head,arg) => head + "if(" + arg + '?.type==="CallExpression"&&' +
    arg + '.callee?.object?.name==="$"&&' + arg + '.callee?.property?.name==="get"&&' +
    arg + '.arguments[0]?.type==="Identifier"&&' + arg + '.arguments[1]?.value===0)return ' +
    arg + '.arguments[0].name;' + site.slice(head.length));
  updated = updated.replace(invocation, (_, fn, index, contains) =>
    "function " + fn + "(t,e,decl,selected){return (" + lastRequestInvocation.toString().replace(/\s+/g," ") + ")(t,e," + contains + ",selected)}");
  const invocationSlice = /(,)(\w+)=([\w$]+)\(t,(\w+),(\w+)\);if\(\2<0\)return null;([^}]+?\.push\()(\w+)===\5\?(\w+):\7\)/g;
  if ([...updated.matchAll(invocationSlice)].length !== count / 3) throw Error("Unexpected PineTS invocation slice assembly");
  updated = updated.replace(invocationSlice, '$1selected={},$2=$3(t,$4,$5,selected);if($2<0)return null;$6$7===$5?$8:$7===t.body[$2]?selected.statement:selected.caller($7))');
  let sliceBuilders = 0;
  updated = updated.replace(sliceBody, (_, prefix, statements) => {
    sliceBuilders++;
    return prefix + statements + ".map(" + secondaryStatement.toString().replace(/\s+/g, " ") + ")";
  });
  if (sliceBuilders !== count / 3) throw Error("Unexpected PineTS request slice builders");
  const saveSlice = /((?:const|let) (\w+)=[\w$]+\((\w+),\w+\);)(\w+)\[(\w+)\]=\2(?=;?\}return \4\})/g;
  if ([...updated.matchAll(saveSlice)].length !== count / 3) throw Error("Unexpected PineTS slice metadata paths");
  updated = updated.replace(saveSlice,(site,build,slice,wrapper,output,key) => build + slice + "._xiewIndependent=(" +
    independentMarketCalculation.toString().replace(/\s+/g," ") + ")(" + wrapper + "," + key + ");" + output + "[" + key + "]=" + slice);
  // A secondary slice may retain nested function declarations but omit the
  // outer call that records the expression. Evaluate function-scoped calls with
  // their parent script so the same function-scoped parameter path exists.
  let secondarySites = 0;
  const fieldEvaluator = "(" + marketFieldExpression.toString().replace(/\s+/g, " ") + ")";
  updated = updated.replace(
    /(\w+)=(\w+)\.match\(\/p[^/]+\/\)\?\.\[0\]\?\?\2,(\w+)=(\w+)\._ltfTruncatedBodies\?\.\[\1\];return (\w+)\.runPretranspiled\(\3\?\?\4\.transpiledFn,\4\.inputs\)/g,
    (match, key, expression, slice, context, engine) => {
      secondarySites++;
      const run = body => engine + ".runPretranspiled(" + body + "," + context + ".inputs)";
      const direct = fieldEvaluator + "(" + context + "," + expression + ")";
      return match.replace(";return", () => ";if(" + slice + "?._xiewIndependent)" + engine + "._xiewDynamic=false;const direct=" + direct + ";if(direct)return " + run("direct") + ";if(" + slice + "&&" + expression + "!==" + key + "){" + engine + "._xiewRequestPath=" + expression + ".slice(0,-" + key + ".length);const scoped=await " + run(slice) + ";if(scoped.params[" + expression + "])return scoped;return " + run(context + ".transpiledFn") + "}return");
    },
  );
  if (secondarySites !== count / 3)
    throw Error("Unexpected PineTS secondary execution paths");
  let nestedHistory = 0;
  const dynamicDefault = /dynamic_requests:(?:!1|false)(?=,behind_chart:)/g;
  if ([...updated.matchAll(dynamicDefault)].length !== count / 3) throw Error("Unexpected PineTS dynamic request defaults");
  updated = updated.replace(dynamicDefault, "dynamic_requests:this.context.pineVersion>=6");
  const inheritRequests = "markAsSecondary(e){";
  if (updated.split(inheritRequests).length !== count / 3 + 1) throw Error("Unexpected PineTS secondary engine initialization");
  updated = updated.replaceAll(inheritRequests, inheritRequests +
    "this._xiewDynamic=e?.indicator?.dynamic_requests??e?._xiewDynamic??(e?.pineVersion>=6);");
  let inheritedContexts = 0;
  updated = updated.replace(/(\w+)\.isSecondaryContext=(\w+),(?=\1\.data\.close=)/g, (site,context) => {
    inheritedContexts++;
    return site + context + "._xiewDynamic=this._xiewDynamic," + context + "._xiewRequestThrough=site=>{const prefix=" + context + ".peekId();const path=(prefix?prefix+\"|\":\"\")+site;return this._xiewRequestPath===path||this._xiewRequestPath?.startsWith(path+\"|\")},";
  });
  if (inheritedContexts !== count / 3) throw Error("Unexpected PineTS secondary context initialization");
  updated = updated.replace(/(,(\w+)=[\w$]+\("expression",.{0,350}?)(if\(t\.isSecondaryContext\))(?=\{(?:const|let) \w+=[\w$]+\(\w+\);return Array\.isArray)/g,
    (_, prefix, name) => {
      nestedHistory++;
      return prefix + "if(t.isSecondaryContext&&!(t._xiewDynamic&&" +
        fieldEvaluator + "(t," + name + ")))";
    });
  if (nestedHistory !== count / 3) throw Error("Unexpected PineTS nested security paths");
  let secondaryReads = 0;
  updated = updated.replace(
    /(\w+)\.params\[(\w+)\]\[(\w+)\](?=;(?:if\(!|return\s*!)\w+&&)/g,
    (_, secondary, name, index) => {
      secondaryReads++;
      return "(" + secondary + ".params[" + name + "]??(()=>{throw Error(\"Secondary request expression was not evaluated: \"+" + name + ")})())[" + index + "]";
    },
  );
  if (secondaryReads !== count * 2 / 3)
    throw Error("Unexpected PineTS secondary request value paths");
  // Keep every declaration in the async analysis. Imported overloads can
  // share a name, and each body that awaits a request needs the async flag.
  let asyncCollectors = 0;
  updated = updated.replace(
    /((?:let|const) (\w+)=)new Map;(\w+\(\w+,\{FunctionDeclaration\((\w+)\)\{\4\.id\?\.name&&)\2\.set\(\4\.id\.name,\4\)/g,
    (_, declaration, collection, visit, fn) => {
      asyncCollectors++;
      return declaration + "[];" + visit + collection + ".push([" + fn + ".id.name," + fn + "])";
    },
  );
  if (asyncCollectors !== count / 3) throw Error("Unexpected PineTS async declaration collectors");
  // Pine evaluates function calls sequentially. An async function that calls
  // request.security still owns its call frame when execution resumes.
  let callFrames = 0;
  updated = updated.replace(
    /this\.pushId\((\w+)\);try\{(?:const|let) (\w+)=(\w+)\(\.\.\.(\w+)\);return \2===void 0\?NaN:\2\}finally\{this\.popId\(\);?\}/g,
    (_, id, result, fn, args) => {
      callFrames++;
      return "this.pushId(" + id + ");let " + result + ";try{" + result + "=" + fn + "(..." + args +
        ")}catch(error){this.popId();throw error}if(" + result + " instanceof Promise)return " + result +
        ".finally(()=>this.popId());this.popId();return " + result + "===void 0?NaN:" + result;
    },
  );
  if (callFrames !== count / 3)
    throw Error("Unexpected PineTS function call frame paths");
  // security_lower_tf already constructs typed empty columns for a missing
  // secondary expression. Return that same shape when the expression exists
  // but none of its intrabars overlap this chart candle.
  let tupleSites = 0;
  const lowerTuple =
    /(if\(!\w+\)return (Array\.isArray\((\w+)\)\?\[\3\.map\(\(\)=>new \w+\(\[\],\w+\.float,\w+\)\)\]:new \w+\(\[\],\w+\.float,\w+\));(?:const|let) (\w+)=\[\];[^;]{0,30};.{0,230}?)(if\(\4\.length>0&&Array\.isArray\(\4\[0\]\)\))/g;
  updated = updated.replace(
    lowerTuple,
    (_, scan, empty, expression, rows, checkTuple) => {
      tupleSites++;
      return (
        scan + "if(!" + rows + ".length)return " + empty + ";" + checkTuple
      );
    },
  );
  if (tupleSites !== count / 3)
    throw Error("Unexpected PineTS lower-timeframe tuple paths");
  // Both cached and initial request.security alignment use the same pair of
  // lower/higher-timeframe lookups. The published package hashes above pin
  // these call sites across the Node and browser builds.
  let alignments = 0;
  const alignment =
    /(\w+)\?([\w$]+\((\w+),(\w+),(\w+\.data\.openTime\.data),(\w+\.data\.closeTime\.data),(\w+),t\.eDate,(\w+)\)):[\w$]+\(\3,\4,\5,\6,\7,([\w$]+)\)/g;
  const last = lastAtOrBefore.toString().replace(/\s+/g, " ");
  const merge = sessionIndex.toString().replace(/\s+/g, " ").replace("{", "{ " + last);
  updated = updated.replace(alignment, (_, lower, lowerCall, open, close, opens, closes, lookahead, gaps, live) => {
    alignments++;
    const lowerIndex = "((i)=>i>=0||" + gaps + "?i:(" + last + ")(" + closes + "," + close + "))(" + lowerCall + ")";
    return lower + "?" + lowerIndex + ":(" + merge + ")(" + [open,close,opens,closes,lookahead,live,gaps,"t.marketData[t.idx-1]"].join(",") + ")";
  });
  if (alignments !== (2 * count) / 3)
    throw Error("Unexpected PineTS bar merge paths");
  // Session timestamps already determine the complete gaps_on result. The
  // upstream previous-index cache drops the first matching bar and also
  // suppresses an already confirmed observation when the live bar updates.
  const cachedGap = /if\(!\w+&&\w+\)\{(?:const|let) (\w+)=t\.cache\[(\w+)\];return \1!==void 0&&\1===(\w+)\?NaN:\(t\.cache\[\2\]=\3,Array\.isArray\((\w+)\)\?\[\4\]:\4\)\}/g;
  const firstGap = /return\s*!\w+&&\w+\?\(t\.cache\[\w+\]=\w+,NaN\):(?=Array\.isArray)/g;
  if ([...updated.matchAll(cachedGap)].length !== count / 3 || [...updated.matchAll(firstGap)].length !== count / 3)
    throw Error("Unexpected PineTS gaps_on return paths");
  updated = updated.replace(cachedGap, "").replace(firstGap, "return ");
  // The built-in 30-calendar-day minimum leaves daily SMA(50) without
  // enough sessions on an intraday chart. Allow the provider's full 300-bar
  // window plus weekends and closed hours. Explicit calc_bars_count wins.
  let buffers = 0;
  updated = updated.replace(
    /Math\.max\(1e3\*60\*60\*24\*30,2\*(\w+)\*1e3\)/g,
    (_, seconds) => {
      buffers++;
      return "Math.max(1e3*60*60*24*30,2400*" + seconds + "*1e3)";
    },
  );
  if (buffers !== count / 3)
    throw Error("Unexpected PineTS secondary lookback paths");
  // An omitted numeric UDT field holds Pine na. Preserve the upstream default
  // and argument mapping, then initialize only fields absent from that map.
  let numericDefaults = 0;
  updated = updated.replace(
    /,((\/\(\^\|\\+s\))string\$\/\.test\((\w+)\[p\]\?\?""\)\))/g,
    (site, stringCheck, typePrefix, types) => {
      numericDefaults++;
      return ",!(p in c)&&" + typePrefix + "(?:int|float)$/.test(" + types +
        '[p]??"")&&(c[p]=NaN),' + stringCheck;
    },
  );
  if (numericDefaults !== count / 3)
    throw Error("Unexpected PineTS numeric UDT default paths");
  // Pine exposes a session name to scripts. time() and timeframe.change()
  // still need the provider's trading hours to locate daily and overnight opens.
  const sessionClock = /,([\w$]+)\?\.session\)/g;
  if ([...updated.matchAll(sessionClock)].length !== count)
    throw Error("Unexpected PineTS trading-session clock paths");
  updated = updated.replace(sessionClock, ",($1?.sessionHours??$1?.session))");
  // A scoped request can first run late in the secondary series. Its lookup
  // indexes the secondary market's time array, so earlier slots must be na.
  const lateRequestParam = /return (\w+)\.params\[(\w+)\]\.length===0\?(?=\1\.params\[\2\]\.push\(\w+\):\1\.params\[\2\]\[\1\.params\[\2\]\.length-1\]=\w+,\1\._requestParamSources)/g;
  if ([...updated.matchAll(lateRequestParam)].length !== count / 3)
    throw Error("Unexpected PineTS request parameter history");
  updated = updated.replace(lateRequestParam,(site,ctx,key) =>
    "if(" + ctx + ".isSecondaryContext){const history=" + ctx + ".params[" + key +
    "],length=" + ctx + ".data.openTime.data.length;if(history.length<length){const start=history.length;" +
    "history.length=length;history.fill(NaN,start)}}"+site);
  // A table may evaluate the same symbol and timeframe at separate Pine
  // function call sites, each of which owns an independent series history.
  const requestLimit = /(\b(?:const|var|let) (\w+)=)40(?=;function \w+\(t,e\)\{if\(t\.secondaryContextCount=\(t\.secondaryContextCount\|\|0\)\+1,t\.secondaryContextCount>\2\))/g;
  if ([...updated.matchAll(requestLimit)].length !== count / 3)
    throw Error("Unexpected PineTS request context limit");
  updated = updated.replace(requestLimit, (_, declaration) => declaration + "128");
  updated = updated.replaceAll("The script executes too many request.*() function calls.", "The script exceeds the limit of 128 secondary Pine request contexts.");
  const sessionFlag = /get (isfirstbar|islastbar)\(\)\{/g;
  if ([...updated.matchAll(sessionFlag)].length !== 2 * count / 3)
    throw Error("Unexpected PineTS session flag paths");
  updated = updated.replace(sessionFlag, (site, flag) => site + "const boundary=(" +
    cryptoSessionFlag.toString().replace(/\s+/g," ") + ")(this.context," + (flag === "islastbar") +
    ");if(boundary!==undefined)return boundary;");
  // Session checks reuse identical Intl options on every bar. Cache the formatter
  // by timezone, and still format the actual timestamp for every DST transition.
  const sessionFormatter = /(function ([\w$]+)\(t,e\)\{(?:const|let) \w+=e\.trim\(\);.{0,900}?try\{)((?:const|let) \w+=)(new Intl\.DateTimeFormat\("en-US",\{timeZone:e,year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric",weekday:"short",hour12:(?:!1|false)\}\))(?=\.formatToParts)/g;
  let formatters = 0;
  updated = updated.replace(sessionFormatter, (_, head, owner, declaration, construct) => {
    formatters++;
    return head + "const cache=" + owner + ".sessionFormatters??=new Map();let formatter=cache.get(e);" +
      "if(!formatter){formatter=" + construct + ";if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(e,formatter)}" +
      declaration + "formatter";
  });
  if (formatters !== count / 3) throw Error("Unexpected PineTS session formatter paths");
  // Loop values shadow variables of the same name. An unrelated declaration's
  // static type must not suppress runtime method dispatch on the current value.
  const receiver = "if(c.name)h=e.getVariableUdtType(c.name)??e.getVarStaticType(c.name)";
  if (updated.split(receiver).length !== count / 3 + 1) throw Error("Unexpected PineTS receiver dispatch paths");
  updated = updated.replaceAll(receiver, receiver.replace("if(c.name)", "if(c.name&&!e.isLoopVariable(c.name))"));
  const instance = "!!c.name&&e.isUdtInstance(c.name)";
  if (updated.split(instance).length !== count / 3 + 1) throw Error("Unexpected PineTS instance dispatch paths");
  updated = updated.replaceAll(instance, "!!c.name&&!e.isLoopVariable(c.name)&&e.isUdtInstance(c.name)");
  if (target === "xiew-node.mjs") {
    // A scanner run uses immutable candles and never updates its tail. Once
    // a request finishes, later bars need only its times and expression values.
    const inheritSnapshot = "._xiewDynamic=this._xiewDynamic,";
    if (updated.split(inheritSnapshot).length !== 2) throw Error("Unexpected PineTS scanner context initialization");
    updated = updated.replace(/(\w+)\._xiewDynamic=this\._xiewDynamic,/, "$1._xiewSnapshotOnly=this._xiewSnapshotOnly,$&");
    const securityCache = "t.cache[fe]={pineTS:ur,context:vt,dataVersion:t.dataVersion}";
    if (updated.split(securityCache).length !== 2) throw Error("Unexpected PineTS scanner security cache");
    updated = updated.replace(securityCache,securityCache +
      ";if(t._xiewSnapshotOnly){t.cache[fe]={dataVersion:t.dataVersion,context:{params:{[E]:vt.params[E]}," +
      "data:{openTime:{data:vt.data.openTime.data},closeTime:{data:vt.data.closeTime.data}}}}}");

    const patches = [
      ["p=Ho(o,{generator:h,comments:i})", "p=Ho((n!==null&&s.includes(\"strategy.\")&&(" + bindFillMessages.toString() + ")(o),o),{generator:h,comments:i})", 1],
      ["alert_message:Ie(i.alert_message)", "alert_message:Ie(i.alert_message),_xiew_alert_message:i['xiew/alert_message']", 2],
      ["alert_trailing:r(i.alert_trailing)", "alert_trailing:r(i.alert_trailing),_xiew_alert_message:i['xiew/alert_message'],_xiew_alert_profit:i['xiew/alert_profit'],_xiew_alert_loss:i['xiew/alert_loss'],_xiew_alert_trailing:i['xiew/alert_trailing']", 1],
      // JavaScript objects enumerate integer-like titles before other keys.
      // Retain Pine's creation order when the runtime allocates each plot.
      [",_callsiteId:i}", ",_callsiteId:i,_xiewOrder:(this.context._xiewPlotCount=(this.context._xiewPlotCount??0)+1)}", 10],
      ["oca_type:p,comment:f", "oca_type:p,comment:f,alert_message:r(i.alert_message),_xiew_alert_message:i['xiew/alert_message'],disable_alert:r(i.disable_alert)", 2],
      ["function ka(t,e,i,r,n){", recordXiewFill.toString() + `
        function ka(t,e,i,r,n){
          const before=t.strategy.position_size;
          xiewEntry(t,e,i,r,n);
          if(e.status==="filled")recordXiewFill(t,e,before,e.fill_price,r);
        }
        function xiewEntry(t,e,i,r,n){`, 1],
      ["function is(t,e,i,r,n,s,a){", `
        function xiewExit(t,order,qty,price,time,meta,trade){
          const before=t.strategy.position_size;
          is(t,order.from_entry,qty,price,time,meta,trade);
          recordXiewFill(t,order,before,price,time,meta.triggerKind,meta.exitComment);
        }
        function is(t,e,i,r,n,s,a){`, 1],
      ["is(t,o.from_entry,", "xiewExit(t,o,", 1],
      ["is(t,e.from_entry,", "xiewExit(t,e,", 1],
      ["is(t,_.from_entry,", "xiewExit(t,_,", 2],
    ];
    for (const [site, replacement, occurrences] of patches) {
      if (updated.split(site).length !== occurrences + 1)
        throw Error("Unexpected Pine strategy fill path: " + site);
      updated = updated.replaceAll(site, () => replacement);
    }
    // Capture the declared title even when a condition has never fired on the sample bars.
    const site = 'const l=`alertcondition_${this._acCounter++}`;if(!s)return;';
    if (updated.split(site).length !== 2) throw Error("Unexpected Pine alertcondition path");
    updated = updated.replace(site, site.replace("if(!s)return;",
      '(this.context.xiewConditions??=new Map()).set(l,r?y.from(r).get(0):"");if(!s)return;'));
  }
  const output = new URL(target, pineInputDirectory);
  // PineTS 0.13.1 modified by XA Charts, 2026-12-23. See PORTABLE.md for the dated
  // change notice. The generated bytes also identify existing study audit records.
  const contents = "// XA Charts adaptation of PineTS 0.13.1 (AGPL-3.0-only). Exchange-qualified symbols and empty lower-timeframe tuple columns preserved.\n" + updated;
  let installed;
  try { installed = await readFile(output, "utf8"); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  if (installed !== contents) repairs.push({output,contents});
}
// Verify every upstream build before replacing any runtime. Readers, including
// existing scanner workers, should always see a complete JavaScript module.
for (const {output,contents} of repairs) {
  const check = spawnSync(process.execPath, ["--check", "--input-type=module"], {
    input:contents, encoding:"utf8", windowsHide:true, maxBuffer:8 * 1024 * 1024,
  });
  if (check.error) throw check.error;
  if (check.status !== 0) throw Error("Invalid generated Pine runtime " + output.pathname +
    "\n" + check.stderr.split("\n").filter(line => line.startsWith("SyntaxError")).join("\n"));
}
for (const {output,contents} of repairs) {
  const temporary = new URL(output.href + "." + randomUUID() + ".tmp");
  try {
    await writeFile(temporary, contents, {flag:"wx"});
    for (let attempt = 0;; attempt++) {
      try { await rename(temporary, output); break; }
      catch (error) {
        if (process.platform !== "win32" || !["EPERM","EACCES","EBUSY"].includes(error.code) || attempt >= 8) throw error;
        // A simultaneous launch or a reader may briefly hold the Windows file.
        await new Promise(resolve => setTimeout(resolve, 25 * (attempt + 1)));
        if (await readFile(output, "utf8").catch(() => null) === contents) break;
      }
    }
  } finally {
    await unlink(temporary).catch(error => { if (error.code !== "ENOENT") throw error; });
  }
}
