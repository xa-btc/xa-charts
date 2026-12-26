import {parseExpressionAt} from "../node_modules/acorn/dist/acorn.mjs";

const proofs = new WeakMap();
const marketFields = new Set(["open","high","low","close","volume","hl2","hlc3","ohlc4","hlcc4","bar_index"]);

function pathOf(node) {
  if (node?.type === "Identifier") return node.name;
  if (node?.type !== "MemberExpression" || node.computed) return;
  const base = pathOf(node.object);
  if (base) return base + "." + node.property.name;
}

// PineTS's restricted request slice can still contain results of unrelated
// earlier requests, including other invocations of the same function. Prove
// the expression only reads chart primitives, inputs and TA/arithmetic on
// those values before allowing a sibling request to be ignored in this slice.
export function independentRequest(slice, staticName) {
  if (proofs.has(slice)) return proofs.get(slice);
  const ast = parseExpressionAt(String(slice),0,{ecmaVersion:"latest"});
  const bindings = new Map(), controls = new Map();
  function record(key, expression, guards) {
    if (!key) return;
    bindings.set(key,bindings.has(key) ? null : expression);
    controls.set(key,guards);
  }
  function visit(node, guards = []) {
    if (!node?.type) return;
    if (node.type === "VariableDeclarator") record(pathOf(node.id),node.init,guards);
    if (node.type === "AssignmentExpression") record(pathOf(node.left),node.operator === "=" ? node.right : null,guards);
    if (node.type === "UpdateExpression") record(pathOf(node.argument),null,guards);
    if (["IfStatement","ConditionalExpression","WhileStatement","DoWhileStatement","ForStatement"].includes(node.type))
      guards = [...guards,node.test];
    if (["ForOfStatement","ForInStatement","SwitchStatement","TryStatement"].includes(node.type))
      guards = [...guards,null];
    for (const v of Object.values(node)) {
      if (Array.isArray(v)) v.forEach(n=>visit(n,guards));
      else if (v?.type) visit(v,guards);
    }
  }
  visit(ast);
  const cache = new Map();
  function bound(key) {
    if (cache.has(key)) return cache.get(key);
    cache.set(key,false); // Reassignments and cycles require a full dependent context.
    const result = safe(bindings.get(key)) && controls.get(key).every(safe);
    cache.set(key,result);
    return result;
  }
  function safe(node) {
    if (!node) return false;
    if (node.type === "Literal") return true;
    const key = pathOf(node);
    if (key) return ["undefined","NaN","time.__value","time_close.__value","$$.id"].includes(key) ||
      marketFields.has(key) || /^(?:syminfo|timeframe|barstate)\.[a-z_]+$/.test(key) ||
      bindings.has(key) && bound(key);
    if (node.type === "ArrayExpression") return node.elements.every(safe);
    if (node.type === "ObjectExpression") return node.properties.every(p=>p.type==="Property" && !p.computed && safe(p.value));
    if (node.type === "UnaryExpression") return safe(node.argument);
    if (node.type === "BinaryExpression" || node.type === "LogicalExpression") return safe(node.left) && safe(node.right);
    if (node.type === "ConditionalExpression") return [node.test,node.consequent,node.alternate].every(safe);
    if (node.type !== "CallExpression") return false;
    const method = pathOf(node.callee);
    if (method === "math.random") return false;
    if (method === "$.init") return node.arguments.slice(1).every(safe);
    if (["$.get","$.param","request.param","$.precision"].includes(method) ||
        /^(?:input|ta|math)\.[a-zA-Z_]+$/.test(method)) return node.arguments.every(safe);
    return false;
  }
  const result = bound(staticName);
  proofs.set(slice,result);
  return result;
}
