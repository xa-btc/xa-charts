// This function is embedded in the pinned PineTS runtimes by prepare-pine.js.
// Run on the linked Pine AST, before named arguments, type annotations and
// local declarations are lowered to JavaScript.
export function resolvePineOverloads(ast, generator, inferPrimitive, qualified, nativeMethodNames) {
  const functions = new Map(), methods = new Map(), fields = new Map();
  const results = new Map(), selected = new WeakMap(), scopes = [new Map()];
  const ranks = ["const","input","simple","series"];
  const paramId = p => p.type === "AssignmentPattern" ? p.left : p;
  function annotation(raw) {
    if (!raw) return;
    const parts = raw.trim().split(/\s+/);
    const qual = ranks.includes(parts[0]) ? parts.shift() : undefined;
    let type = parts.join("");
    if (type.endsWith("[]")) type = "array<" + type.slice(0,-2) + ">";
    return {type,qual};
  }
  for (const node of ast.body) {
    if (node.type === "TypeDefinition") fields.set(node.name,new Map(node.fields.map(f => [f.name,annotation(f.type)])));
    if (node.type !== "FunctionDeclaration") continue;
    const table = node.id.isMethod ? methods : functions, name = node.id.name;
    if (!table.has(name)) table.set(name,[]);
    const group = table.get(name);
    const js = node.id.isMethod ? "$M_" + name + (group.length ? "$" + (group.length+1) : "") : name + "$xiewOverload$" + group.length;
    group.push({node,js,params:node.params.map(p => ({name:paramId(p).name,decl:annotation(paramId(p).varType),optional:p.type === "AssignmentPattern"}))});
  }
  if (![...functions.values(),...methods.values()].some(group => group.length > 1)) return;
  for (const [name,group] of [...functions,...methods]) {
    if (group.length < 2) continue;
    const signatures = new Set();
    for (const entry of group) {
      const required = entry.params.filter(p => !p.optional);
      if (required.some(p => !p.decl?.type)) continue;
      const signature = JSON.stringify(required.map(p => [p.decl?.qual,p.decl?.type]));
      if (signatures.has(signature)) throw Error("Ambiguous overload declarations for " + name + ": the required parameter types are identical");
      signatures.add(signature);
    }
  }
  const versionLine = generator.sourceLines?.find(line => /^\s*\/\/\s*@version\s*=/.test(line));
  const version = Number(versionLine?.match(/=\s*(\d+)/)?.[1] ?? 6);
  for (const group of functions.values()) if (group.length > 1) for (const entry of group) entry.node.id.name = entry.js;
  function lookup(name) {
    for (let i=scopes.length-1;i>=0;i--) if (scopes[i].has(name)) return scopes[i].get(name);
  }
  function reference(type) { return type && {type,qual:"series"}; }
  function common(values) {
    if (!values.length || values.some(v => !v)) return;
    const types = values.map(v => v.type);
    const type = types.every(t => t === types[0]) ? types[0] : types.every(t => t === "float" || t === "int") ? "float" : null;
    if (type) return {type,qual:ranks[Math.max(...values.map(v => ranks.indexOf(v.qual)))]};
  }
  function element(value) {
    const match = /^array<(.+)>$/.exec(value?.type ?? "");
    return match && reference(match[1]);
  }
  function infer(node) {
    if (!node) return;
    if (node.type === "Identifier" && lookup(node.name) !== undefined) return lookup(node.name);
    if (node.type === "MemberExpression") {
      const owner = infer(node.object);
      if (node.computed) return reference(owner?.type);
      const field = fields.get(owner?.type)?.get(node.property.name);
      if (field) return reference(field.type);
      const ns = node.object.name;
      if (node.property.name === "all" && lookup(ns) === undefined &&
          ["line","label","box","table","polyline","linefill"].includes(ns)) return reference("array<" + ns + ">");
    }
    if (node.type === "CallExpression") {
      const entry = selected.get(node);
      if (entry) return results.get(entry.node) ?? annotation(entry.node.returnType);
      const {callee,arguments:args} = node;
      const ns = callee.object?.name, op = callee.property?.name;
      if (op === "new" && (fields.has(ns) || ["line","label","box","linefill","table","polyline","chart.point"].includes(ns))) return reference(ns);
      if (["array","map","matrix"].includes(ns) && node._xiewTypeArgs) return reference(ns+"<"+node._xiewTypeArgs+">");
      if (["array","matrix"].includes(ns) && op?.startsWith("new_")) return reference(ns+"<"+op.slice(4)+">");
      if (ns === "array" && op === "from") {
        const item = common(args.map(infer));
        if (item) return reference("array<"+item.type+">");
      }
      if (["get","first","last","pop","shift"].includes(op)) {
        const item = element(infer(ns === "array" ? args[0] : callee.object));
        if (item) return item;
      }
    }
    if (node.type === "ConditionalExpression") {
      const joined = common([infer(node.consequent),infer(node.alternate)]);
      const condition = infer(node.test);
      if (joined && condition) return {...joined,qual:ranks[Math.max(ranks.indexOf(joined.qual),ranks.indexOf(condition.qual))]};
    }
    return qualified(node,lookup,inferPrimitive,version,infer);
  }
  // A colon-equals assignment can make a previously constant local depend on
  // the bar. Look up the declaring scope so sibling scopes do not leak bindings.
  function setLocal(name,value,assign = false) {
    const owner = assign ? scopes.findLast(s => s.has(name)) : scopes.at(-1);
    if (owner) owner.set(name,value ?? null);
  }
  function match(entry,args,tail) {
    const params = entry.params;
    if (args.length > params.length) return;
    const actual = new Map(args.map((v,i) => [i,v]));
    for (const prop of tail?.properties ?? []) {
      const i = params.findIndex(p => p.name === (prop.key.name ?? prop.key.value));
      if (i < 0 || actual.has(i)) return;
      actual.set(i,prop.value);
    }
    if (params.some((p,i) => !p.optional && !actual.has(i))) return;
    let exact = 0, declared = 0, distance = 0;
    for (const [i,value] of actual) {
      const expected = params[i].decl, supplied = infer(value);
      if (!expected || !supplied) continue;
      if (expected.type === supplied.type) exact++;
      else if (expected.type !== "float" || supplied.type !== "int") return false;
      declared++;
      const bound = ranks.indexOf(expected.qual ?? "series"), got = ranks.indexOf(supplied.qual);
      if (got > bound) return false;
      if (got >= 0) distance += bound-got;
    }
    return [exact,declared,-distance];
  }
  function compare(a,b) {
    for (let i=0;i<a.length;i++) if (a[i] !== b[i]) return a[i]-b[i];
    return 0;
  }
  function bindCall(call) {
    const callee = call.callee, method = callee.type === "MemberExpression" && !callee.computed;
    const group = method ? methods.get(callee.property.name) : callee.type === "Identifier" && functions.get(callee.name);
    if (!group) return;
    const name = method ? callee.property.name : callee.name;
    const last = call.arguments.at(-1), tail = last?.type === "ObjectExpression" ? last : null;
    const args = tail ? call.arguments.slice(0,-1) : [...call.arguments];
    if (method) args.unshift(callee.object);
    let best, winningScore, tie = false;
    for (const entry of group) {
      const score = match(entry,args,tail);
      if (!score) continue;
      const order = best ? compare(score,winningScore) : 1;
      if (order > 0) { best = entry; winningScore = score; tie = false; }
      if (order === 0) tie = true;
    }
    // A native method can share a name with an unrelated overload. Keep the
    // native path when the supplied arguments don't identify a user method.
    const receiver = method && infer(callee.object);
    const native = method && nativeMethodNames.has(name) && (!fields.has(receiver?.type) || name === "copy");
    if (native && (!receiver || !best || tie)) return;
    if (!best || tie) {
      if (group.length === 1) return;
      const supplied = [...args,...(tail?.properties.map(p => p.value) ?? [])].map(infer);
      if (!best) throw Error("No compatible overload for " + name + " with the supplied Pine arguments");
      if (supplied.some(v => !v?.type || !v.qual)) throw Error("Cannot determine overload for " + name + ": the argument types are not fully known");
      throw Error("Ambiguous overload call to " + name + " with the supplied Pine argument types");
    }
    selected.set(call,best);
    if (group.length === 1) return;
    if (method) {
      call.callee = {type:"Identifier",name:best.js};
      call.arguments = [callee.object,...call.arguments];
      generator.collectFunctionParams({type:"FunctionDeclaration",id:{name:best.js},params:best.node.params});
    } else callee.name = best.js;
  }
  function visit(node,returns) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { node.forEach(n => visit(n,returns)); return; }
    if (node.type === "FunctionDeclaration") {
      scopes.push(new Map());
      for (const p of node.params) {
        const id = paramId(p), decl = annotation(id.varType);
        setLocal(id.name,decl && {type:decl.type,qual:decl.qual ?? "series"});
      }
      const collected = [];
      visit(node.body,collected);
      results.set(node,annotation(node.returnType) ?? common(collected));
      scopes.pop();
      return;
    }
    if (node.type === "BlockStatement" || node.type === "ForStatement") {
      scopes.push(new Map());
      if (node.type === "ForStatement") {
        visit(node.init,returns);
        if (node.isForIn) {
          const decl = node.init.declarations[0];
          if (decl.id.name) setLocal(decl.id.name,element(infer(decl.init)));
        }
        visit(node.test,returns); visit(node.update,returns);
      }
      visit(node.body,returns);
      scopes.pop();
      return;
    }
    if (node.type === "CallExpression") {
      visit(node.callee,returns); visit(node.arguments,returns);
      bindCall(node);
      return;
    }
    if (node.type === "VariableDeclarator") {
      visit(node.init,returns);
      if (node.id.name) {
        const decl = annotation(node.varType ?? node.id.varType), value = infer(node.init);
        setLocal(node.id.name,decl ? {type:decl.type,qual:decl.qual ?? value?.qual ?? "series"} : value);
      }
      return;
    }
    for (const child of Object.values(node)) {
      if (Array.isArray(child) || child?.type) visit(child,returns);
    }
    if (node.type === "ReturnStatement") returns?.push(infer(node.argument));
    if (node.type === "AssignmentExpression" && node.left.type === "Identifier") {
      const old = lookup(node.left.name);
      if (old) setLocal(node.left.name,{...old,qual:"series"},true);
    }
  }
  visit(ast);
}
