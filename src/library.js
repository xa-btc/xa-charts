import { createHash } from "node:crypto";
import { readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { parse } from "csv-parse/sync";
import { importsOf } from "./pine-realtime-libraries.js";

export function indicatorDirectory() {
  if (process.env.XIEW_INDICATORS) return path.resolve(process.env.XIEW_INDICATORS);
  const sibling = path.resolve(import.meta.dirname, "..", "Indicators");
  return sibling;
}

export async function readCredits(library) {
  const index = new Map();
  for (const filename of [
    "luxalgo-download-index.csv",
    "tradingview-download-index.csv",
  ]) {
    let content;
    try {
      content = await readFile(path.join(library, filename), "utf8");
    } catch (err) {
      if (err.code === "ENOENT") continue;
      throw err;
    }
    for (const item of parse(content, {
      columns: true,
      bom: true,
      skip_empty_lines: true,
    })) {
      if (
        item.status !== "downloaded" ||
        !item.file ||
        !/^https:\/\//.test(item.url)
      )
        continue;
      index.set(item.file.replaceAll("\\", "/"), {
        title: item.title,
        author: item.author,
        url: item.url,
      });
    }
  }
  return index;
}

export function supportsPublicationCheck(url) {
  return typeof url === "string" && /^https:\/\/www\.luxalgo\.com\/library\/indicator\/[a-z0-9-]+\/$/.test(url);
}
function publishedVelaLink(html, indicator) {
  const id = indicator.pineScriptCodeId;
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
  const url = "https://vela.luxalgo.com/chart?pineScriptCodeId=" + id;
  // Only an anchor in the published markup counts. The app's JSON also contains related studies and URLs.
  const tags = /<!--[\s\S]*?-->|<(script|style|textarea|title|template|noscript)\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<([a-z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  for (const [, ,tag,attributes] of html.matchAll(tags)) {
    if (tag?.toLowerCase() !== "a") continue;
    let href, hidden = false;
    for (const [,key,double,single,bare] of attributes.matchAll(/([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      const name = key.toLowerCase(), value = double ?? single ?? bare ?? "";
      if (name === "href" && href === undefined) href = value;
      if (name === "hidden" || (name === "aria-hidden" && value.toLowerCase() === "true")) hidden = true;
    }
    if (!hidden && href === url) return href;
  }
  return null;
}
export async function checkPublicationSource(url, source) {
  if (!supportsPublicationCheck(url)) throw Error("This publication has no supported source comparison");
  const response = await fetch(url, {redirect:"error", signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw Error("Publication returned HTTP " + response.status);
  const html = await response.text();
  const data = /<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i.exec(html);
  const page = data && JSON.parse(data[1]).props?.pageProps;
  const preview = page?.sourcePreview;
  const indicator = page?.indicator, id = indicator?.tradingviewUuid;
  const sameIndicator = indicator?.slug === new URL(url).pathname.split("/").at(-2);
  const tradingViewUrl = sameIndicator &&
    typeof id === "string" && /^[A-Za-z0-9]{8}$/.test(id) ? "https://www.tradingview.com/script/" + id + "/" : null;
  const normalize = text => text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").replace(/\n+$/, "");
  if (preview === null && typeof page?.pineScriptCode === "string" && page.pineScriptCode.trim()) {
    const published = normalize(page.pineScriptCode);
    return {matches:normalize(source) === published, shown:published.split("\n").length, total:null,tradingViewUrl,velaUrl:null};
  }
  if (typeof page?.pineScriptCode !== "string" || !Number.isSafeInteger(preview?.shownLines) ||
      !Number.isSafeInteger(preview.totalLines) || preview.shownLines <= 0 || preview.totalLines < preview.shownLines)
    throw Error("The publisher did not provide verifiable source line counts");
  const matches = normalize(source) === normalize(page.pineScriptCode);
  const velaUrl = matches && sameIndicator && preview.shownLines < preview.totalLines ? publishedVelaLink(html,indicator) : null;
  return {matches, shown:preview.shownLines, total:preview.totalLines,tradingViewUrl,velaUrl};
}

export async function readPineLibraries(root, publications) {
  const libraries = new Map();
  let csv;
  try { csv = await readFile(path.join(root, "tradingview-download-index.csv"), "utf8"); }
  catch (error) { if (error.code === "ENOENT") return libraries; throw error; }
  const directory = await realpath(root);
  for (const item of parse(csv, {columns:true, bom:true, skip_empty_lines:true})) {
    if (item.kind !== "library" || item.status !== "downloaded" || !item.file?.endsWith(".pine") ||
        !/^\d+(?:\.0+)?$/.test(item.source_version) || !/^[\w.-]+$/.test(item.author)) continue;
    try {
      const file = await realpath(path.resolve(directory, item.file));
      const relative = path.relative(directory, file);
      if (relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) continue;
      const bytes = await readFile(file);
      if (createHash("sha256").update(bytes).digest("hex") !== item.sha256?.toLowerCase()) continue;
      const source = bytes.toString("utf8");
      const declaration = /^\s*library\s*\(\s*(?:title\s*=\s*)?["']([A-Za-z_]\w*)["']/m.exec(source);
      if (declaration) {
        const key = [item.author, declaration[1], Number(item.source_version)].join("/");
        libraries.set(key, source);
        publications?.set(key, {
          sha256: item.sha256.toLowerCase(),
          credit: /^https:\/\//.test(item.url) ? {title: item.title, author: item.author, url: item.url} : null,
        });
      }
    } catch (error) { if (error.code !== "ENOENT") throw error; }
  }
  return libraries;
}

export function importedSources(source, libraries, missing) {
  const result = {};
  const pending = importsOf(source,false).reverse();
  while (pending.length) {
    const key = pending.pop();
    if (!libraries.has(key)) {
      missing?.add(key);
      continue;
    }
    if (Object.hasOwn(result,key)) continue;
    result[key] = libraries.get(key);
    const children = importsOf(result[key],false);
    for (let i=children.length-1;i>=0;i--) pending.push(children[i]);
  }
  return result;
}

export function pineLibraryHash(libraries) {
  return Object.keys(libraries).length
    ? createHash("sha256").update(JSON.stringify(libraries)).digest("hex")
    : undefined;
}
