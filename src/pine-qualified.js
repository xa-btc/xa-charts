// Kept self-contained for injection into the pinned PineTS bundles.
export function pineQualified(node, lookup, inferPrimitive, version = 6, inferOperand) {
  if (!node) return undefined;
  const ranks = ["const","input","simple","series"];
  const env = {lookup};
  const infer = inferOperand ?? (expression => pineQualified(expression,lookup,inferPrimitive,version));
  const root = node.type === "CallExpression" ? node.callee : node;
  const member = root?.type === "MemberExpression" && !root.computed && root.object?.type === "Identifier";
  const method = member ? root.property.name : null;
  const namespace = member ? root.object.name : "";
  if (member && lookup(namespace) !== undefined) return undefined;
  if (node.type === "MemberExpression" && !node.computed) {
    if (namespace === "ta" && method === "tr") return {type:"float",qual:"series"};
    if (namespace === "size" && ["auto","tiny","small","normal","large","huge"].includes(method))
      return {type:"string",qual:"const"};
    if (namespace === "syminfo" && ["main_tickerid","basecurrency","tickerid","session"].includes(method))
      return {type:"string",qual:"simple"};
    if (namespace === "timeframe" && method === "main_period") return {type:"string",qual:"simple"};
    if (namespace === "timeframe" && method === "isticks") return {type:"bool",qual:"simple"};
  }
  if (node.type === "Literal" && typeof node.value === "string" && /^#[a-f0-9]{6}(?:[a-f0-9]{2})?$/i.test(node.value)) {
    // The Pine parser records the opening position for ordinary quoted strings.
    if (node._pos || [34,39].includes(node.raw?.charCodeAt(0))) return {type:"string",qual:"const"};
    return {type:"color",qual:"const"};
  }
  if (node.type === "MemberExpression" && node.computed) {
    const element = infer(node.object);
    return element && {type:element.type,qual:"series"};
  }
  const parts = [];
  function operand(expression) {
    const q = infer(expression);
    if (!q) return null;
    const name = "$xiewArg" + parts.length;
    parts.push(q);
    return {type:"Identifier",name};
  }
  function primitive(expression) {
    return inferPrimitive(expression,{lookup:name => parts[Number(name.slice(8))]});
  }
  if (node.type === "UnaryExpression") {
    const argument = operand(node.argument);
    return argument ? primitive({...node,argument}) : undefined;
  }
  if (node.type === "BinaryExpression" || node.type === "LogicalExpression") {
    const left = operand(node.left), right = operand(node.right);
    if (!left || !right) return undefined;
    const q = primitive({...node,left,right});
    if (node.operator === "/" && q?.type === "int" && (version >= 6 || q.qual !== "const"))
      return {type:"float",qual:q.qual};
    return q;
  }
  if (node.type === "ConditionalExpression") {
    const test = operand(node.test), consequent = operand(node.consequent), alternate = operand(node.alternate);
    return test && consequent && alternate ? primitive({...node,test,consequent,alternate}) : undefined;
  }
  if (node.type !== "CallExpression") return inferPrimitive(node,env);
  if (namespace === "input") {
    if (method === "source") return {type:"float",qual:"series"};
    if (["symbol","timeframe","session","text_area","string"].includes(method)) return {type:"string",qual:"input"};
    if (["int","time"].includes(method)) return {type:"int",qual:"input"};
    if (["float","price"].includes(method)) return {type:"float",qual:"input"};
    if (["bool","color"].includes(method)) return {type:method,qual:"input"};
    return undefined;
  }
  const positional = node.arguments.filter(arg => arg.type !== "ObjectExpression");
  const named = node.arguments.filter(arg => arg.type === "ObjectExpression").flatMap(arg => arg.properties);
  if (root.type === "Identifier" && root.name === "input" && lookup("input") === undefined) {
    const defval = positional[0] ?? named.find(p => (p.key.name ?? p.key.value) === "defval")?.value;
    const q = infer(defval);
    if (q?.qual === "const") return {type:q.type,qual:"input"};
    if (q?.qual === "series" && q.type === "float") return q;
    return undefined;
  }
  if (namespace === "timeframe" && method === "change") return {type:"bool",qual:"series"};
  if (namespace === "str" && method === "format_time") return {type:"string",qual:"series"};
  if (namespace === "ta") {
    if (["change","valuewhen","median","mode","range"].includes(method)) {
      const src = named.find(p => (p.key.name ?? p.key.value) === "source")?.value ?? positional[method === "valuewhen" ? 1 : 0];
      const source = infer(src);
      return source && {type:source.type,qual:"series"};
    }
    if (["alma","atr","bbw","cci","cmo","cog","correlation","cum","dev","ema","highest","hma","kcw","linreg","lowest","max",
         "mfi","min","mom","percentile_linear_interpolation","percentile_nearest_rank","percentrank","pivothigh","pivotlow",
         "rci","rma","roc","rsi","sar","sma","stdev","stoch","swma","tr","tsi","variance","vwma","wma","wpr"].includes(method))
      return {type:"float",qual:"series"};
    if (["cross","crossover","crossunder","rising","falling","barssince","highestbars","lowestbars"].includes(method))
      return inferPrimitive(node,env);
    return undefined;
  }
  if (root.type === "Identifier" && ["int","float","string","color"].includes(root.name) && lookup(root.name) === undefined &&
      positional.length === 1 && positional[0].type === "Identifier" && positional[0].name === "na" && lookup("na") === undefined)
    return {type:root.name,qual:"const"};
  if (namespace === "math" && ["sum","random","todegrees","toradians"].includes(method)) return {type:"float",qual:"series"};
  const args = [...positional,...named.map(p => p.value)].map(operand);
  if (args.some(arg => !arg)) return undefined;
  const level = Math.max(0,...parts.map(q => ranks.indexOf(q.qual)));
  function returns(type, allowed) {
    const qual = allowed.find(q => ranks.indexOf(q) >= level);
    return qual ? {type,qual} : undefined;
  }
  if (namespace === "str") {
    if (method === "tonumber") return returns("float",ranks);
    if (["trim","repeat"].includes(method)) return returns("string",ranks);
    if (["upper","lower","substring","replace","tostring"].includes(method))
      return returns("string",method === "tostring" && args.length > 1 ? ["simple","series"] : ["const","simple","series"]);
    if (["format","match","replace_all"].includes(method)) return returns("string",["simple","series"]);
    if (["contains","startswith","endswith"].includes(method)) return returns("bool",["const","simple","series"]);
    if (["pos","length"].includes(method)) return returns("int",["const","simple","series"]);
    return undefined;
  }
  if (namespace === "timeframe") {
    if (method === "in_seconds") return returns("int",["simple","series"]);
    if (method === "from_seconds") return returns("string",["simple","series"]);
  }
  if (namespace === "ticker" && ["standard","new","modify"].includes(method)) return returns("string",["simple","series"]);
  if (namespace === "math" && ["avg","round_to_mintick"].includes(method)) return returns("float",["simple","series"]);
  if (root.type === "Identifier" && lookup(root.name) !== undefined) return undefined;
  if (root.type === "Identifier" && root.name === "bool" && args.length === 1) return returns("bool",ranks);
  return primitive({...node,arguments:args});
}
