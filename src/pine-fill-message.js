// Inspect the emitted Pine program before code generation. Its parameter and
// temporary declarations still identify the operands of each strategy call.
// Only reconstruct pure expressions whose inputs can be observed at a fill.
// Other expressions keep the broker's original message.
export function bindFillMessages(program) {
  const orderFields = {
    entry: {alert_message:8}, order: {alert_message:8}, close: {alert_message:4},
    close_all: {alert_message:1}, exit: {alert_message:16,alert_profit:17,alert_loss:18,alert_trailing:19},
  };
  const name = value => ({type:"Identifier",name:value});
  const literal = value => ({type:"Literal",value});
  const member = node => node?.type === "MemberExpression" && !node.computed ? node.property.name : null;
  const method = node => node?.type === "CallExpression" && member(node.callee);
  const ns = node => node?.callee?.object?.name;
  const keys = new Set(["open","high","low","close","volume","time","time_close","bar_index"]);
  const fixed = {
    syminfo:["ticker","tickerid","prefix","currency","basecurrency","timezone","mintick"],
    timeframe:["period"],format:["mintick","volume","percent","price"],
  };
  function children(node, visit) {
    for (const [key,value] of Object.entries(node)) {
      if (key === "parent" || key.startsWith("_")) continue;
      if (value?.type) visit(value);
      else if (Array.isArray(value)) for (const item of value) if (item?.type) visit(item);
    }
  }
  function fillExpression(original, env) {
    let reads = 0, work = 0;
    const captures = new Map();
    function field(node) {
      const id = member(node) === "__value" ? node.object.name : node?.type === "Identifier" && node.name;
      return keys.has(id) && env.get(id)?.kind === "builtin" ? id : null;
    }
    function read(key, offset) {
      if (!Number.isSafeInteger(offset) || offset < 0 || (!offset && ["high","low","close","volume"].includes(key))) return;
      reads++;
      return {type:"CallExpression",callee:name("$xiewFillField"),arguments:[literal(key),literal(offset)]};
    }
    function convert(node) {
      if (!node || ++work > 256) return;
      const key = field(node);
      if (key) return read(key,0);
      if (node.type === "Literal") return node;
      const owner = node.object?.name;
      if (env.get(owner)?.kind === "builtin" && Object.hasOwn(fixed,owner) && fixed[owner].includes(member(node))) return node;
      if (node.type === "Identifier") {
        const binding = env.get(node.name);
        if (binding?.kind === "loop") {
          if (!captures.has(node.name)) captures.set(node.name,name("$xiewOrderValue"+captures.size));
          return captures.get(node.name);
        }
        if (binding?.kind !== "const") return;
        const before = reads, value = convert(binding.init);
        // A scalar temporary (e.g. a formatted loop counter) belongs to the
        // invocation that placed the order. Retain that value in the closure.
        return value && (reads === before ? node : value);
      }
      if (node.type === "BinaryExpression" || node.type === "LogicalExpression") {
        const left = convert(node.left), right = convert(node.right);
        return left && right && {...node,left,right};
      }
      if (node.type === "UnaryExpression" && ["!","~","+","-"].includes(node.operator)) {
        const argument = convert(node.argument);
        return argument && {...node,argument};
      }
      if (node.type === "ConditionalExpression") {
        const test = convert(node.test), consequent = convert(node.consequent), alternate = convert(node.alternate);
        return test && consequent && alternate && {...node,test,consequent,alternate};
      }
      const space = ns(node), op = method(node);
      if ((space === "$" && op === "get") || (["str","strategy"].includes(space) && op === "param" && env.get(space)?.kind === "builtin")) {
        const [value, index] = node.arguments, offset = index?.type === "Identifier" && index.name === "undefined" ? 0 : index?.value;
        const source = field(value);
        if (source) return read(source,offset);
        return offset === 0 && convert(value);
      }
      if (space === "str" && env.get(space)?.kind === "builtin" && ["tostring","format","format_time"].includes(op)) {
        const args = node.arguments.map(convert);
        return args.every(Boolean) && {...node,arguments:args};
      }
    }
    const result = convert(original);
    if (!reads || !result) return;
    const arrow = (params,body) => ({type:"ArrowFunctionExpression",params,body,expression:true});
    const evaluate = arrow([name("$xiewFillField")],result);
    if (!captures.size) return evaluate;
    return {type:"CallExpression",callee:arrow([...captures.values()],evaluate),arguments:[...captures.keys()].map(name)};
  }
  function bind(call,env) {
    const fields = orderFields[method(call)];
    if (ns(call) !== "strategy" || env.get("strategy")?.kind !== "builtin" || !fields) return;
    const tail = call.arguments.at(-1);
    const count = call.arguments.length - Number(tail?.type === "ObjectExpression" &&
      tail.properties.some(p => p.key?.name === "__callsiteId"));
    const last = call.arguments[count-1];
    const wrapped = last?.type === "Identifier" ? env.get(last.name)?.init : last;
    const options = method(wrapped) === "param" && ns(wrapped) === "strategy" ? wrapped.arguments[0] : wrapped;
    const bag = options?.type === "ObjectExpression" ? options : {type:"ObjectExpression",properties:[]};
    const props = new Map(bag.properties.map(p => [p.key?.name ?? p.key?.value,p.value]));
    for (const [key,index] of Object.entries(fields)) {
      const expr = props.get(key) ?? call.arguments[index];
      const deferred = expr && fillExpression(expr,env);
      // The slash in this internal key cannot occur in a Pine named argument.
      if (deferred) bag.properties.push({type:"Property",kind:"init",key:literal("xiew/"+key),value:deferred});
    }
    if (bag !== options && bag.properties.length) call.arguments.splice(count,0,bag);
  }
  function visit(node,env) {
    if (["FunctionDeclaration","FunctionExpression","ArrowFunctionExpression"].includes(node.type)) return;
    if (node.type === "BlockStatement" || node.type === "ForStatement") env = new Map(env);
    if (node.type === "VariableDeclaration") for (const d of node.declarations) {
      if (d.id.type === "ObjectPattern" && d.init?.object?.name === "$" && ["pine","data"].includes(member(d.init))) {
        for (const p of d.id.properties) env.set(p.value.name,{kind:"builtin"});
      } else if (d.id.type === "Identifier")
        env.set(d.id.name,{kind:node.kind === "const" ? "const" : "local",init:d.init});
    }
    if (node.type === "ForStatement") {
      if (node.init) visit(node.init,env);
      for (const d of node.init?.declarations || []) if (d.id.type === "Identifier") env.set(d.id.name,{kind:"loop"});
      visit(node.body,env);
      return;
    }
    if (node.type === "CallExpression") bind(node,env);
    children(node,child => visit(child,env));
  }
  const main = program.body[0]?.expression;
  if (main?.body?.type === "BlockStatement") visit(main.body,new Map());
}
