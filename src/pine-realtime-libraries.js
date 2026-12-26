import {pineVersion} from "./pine-data.js";
import {parseExpressionAt} from "../node_modules/acorn/dist/acorn.mjs";

export function pineCode(source) {
  const literals = /"""(?:\\[\s\S]|(?!""")[^\\])*(?:"""|$)|'''(?:\\[\s\S]|(?!''')[^\\])*(?:'''|$)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\r\n]*/g;
  return source.replace(literals,value=>value.replace(/[^\r\n]/g," "));
}

export function importsOf(source,strict=true) {
  const imports = [];
  for (const match of pineCode(source).matchAll(/^[\t ]*import\b([^\r\n]*)/gm)) {
    const key = /^\s+([\w.-]+\/[A-Za-z_]\w*\/\d+)(?:\s+as\s+[A-Za-z_]\w*)?\s*$/.exec(match[1])?.[1];
    if (!key || !Number.isSafeInteger(Number(key.split("/")[2]))) {
      if (strict) throw Error("Invalid realtime Pine import declaration");
      continue;
    }
    imports.push(key);
  }
  return imports;
}

export function checkRealtimeVaripType(type) {
  if (/\bchart\s*\.\s*point\b/.test(type)) throw Error("varip chart.point values are not supported in realtime Pine");
  if (/\b(?:line|linefill|box|label|table|polyline)\b/.test(type)) throw Error("Realtime Pine varip declarations cannot retain drawing handles");
}

// Each versioned import is supplied as source text in the seed. The worker
// traverses the graph before handing these exact sources to the PineTS linker.
export function realtimeLibraries(source,libraries = {}) {
  if (!libraries || typeof libraries !== "object" || ![null,Object.prototype].includes(Object.getPrototypeOf(libraries)))
    throw Error("Realtime Pine libraries must be a versioned source map");
  const result = new Map(), visiting = new Set();
  const stack = [{keys:importsOf(source),index:0}];
  while (stack.length) {
    const frame = stack.at(-1);
    if (frame.index === frame.keys.length) {
      visiting.delete(frame.key);
      stack.pop();
      continue;
    }
    const key = frame.keys[frame.index++];
    if (visiting.has(key)) throw Error("Circular realtime Pine library import: " + [...visiting,key].join(" -> "));
    if (result.has(key)) continue;
    if (!Object.hasOwn(libraries,key) || typeof libraries[key] !== "string") throw Error("Missing pinned realtime Pine library " + key);
    const text = libraries[key];
    if (!["5","6"].includes(text.match(pineVersion)?.[1])) throw Error("Realtime Pine library requires Pine v5 or v6: " + key);
    const call = /^[\t ]*library\s*\(/m.exec(pineCode(text));
    const declaration = call && text.slice(call.index+call[0].length).match(/^\s*(?:title\s*=\s*)?["']([A-Za-z_]\w*)["']/);
    if (declaration?.[1] !== key.split("/")[1]) throw Error("Realtime Pine library declaration does not match " + key);
    result.set(key,text);
    visiting.add(key);
    stack.push({key,keys:importsOf(text),index:0});
  }
  if (result.size !== Object.keys(libraries).length) throw Error("Unreferenced realtime Pine library source");
  return result;
}

// The pinned compiler emits only reachable imported declarations. Example
// charts and unused exports in a library can use unrelated namespaces. Apply
// the intrabar restrictions to the linked code before its first execution.
export function checkLinkedLibraries(fn) {
  const code = pineCode(String(fn));
  if (/(?<![\w.$])(?:strategy|matrix|map|log)\s*\./.test(code) ||
      /(?<![\w.$])request\s*\.(?!\s*(?:security|param)\s*\()/.test(code))
    throw Error("A linked Pine library uses an unsupported realtime namespace or request method");
  const ast = parseExpressionAt(String(fn),0,{ecmaVersion:"latest"});
  const types = new Set();
  function visit(node) {
    if (!node?.type) return;
    // The pinned compiler leaves typed declarations and varip markers in the
    // same lexical block. Restrict only declarations retained by its linker.
    if (node.type === "BlockStatement") {
      const varip = new Set();
      for (const statement of node.body) {
        const value = statement.type === "ExpressionStatement" && statement.expression.value;
        if (typeof value !== "string") continue;
        if (value.startsWith("__pineVarip:")) varip.add(value.slice("__pineVarip:".length));
        const match = /^__pineTypedVar:(\w+)=(.+)$/.exec(value);
        if (match && varip.has(match[1])) checkRealtimeVaripType(match[2]);
      }
    }
    if (node.type === "AssignmentExpression" && node.left?.property?.name && node.right?.arguments?.[1]?.callee?.name === "Type")
      types.add(node.left.property.name.replace(/^glb\d+_/,""));
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) child.forEach(visit);
      else if (child?.type) visit(child);
    }
  }
  visit(ast);
  return types;
}
