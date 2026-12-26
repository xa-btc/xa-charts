import { createHash, randomUUID } from "node:crypto";
import { link, mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const digest = text => createHash("sha256").update(text).digest("hex");
const keyPattern = /^([\w.-]+)\/(\w+)\/([1-9]\d*)$/;
const publicationPattern = /^https:\/\/www\.tradingview\.com\/script\/([A-Za-z0-9]{8})(?:-[\w-]+)?\/$/;
function validSource(record) {
  const match = keyPattern.exec(record.key);
  return match && record.credit?.author === match[1] && publicationPattern.test(record.credit.url) &&
    typeof record.credit.title === "string" && typeof record.source === "string" &&
    /^\s*library\s*\(\s*(?:title\s*=\s*)?["']([A-Za-z_]\w*)["']/m.exec(record.source)?.[1] === match[2] &&
    record.sha256 === digest(record.source);
}
async function readPublication(url, request) {
  const publication = publicationPattern.exec(url);
  if (!publication) throw Error("Enter a TradingView script publication URL");
  const options = {redirect:"manual",signal:AbortSignal.timeout(15000)};
  let res = await request(url,options);
  if ([301,302,307,308].includes(res.status)) {
    const canonical = new URL(res.headers.get("location"),url).href;
    if (publicationPattern.exec(canonical)?.[1] !== publication[1]) throw Error("Unexpected publication redirect");
    url = canonical;
    res = await request(url,{...options,redirect:"error"});
  }
  if (!res.ok) throw Error("TradingView returned HTTP " + res.status);
  const html = await res.text();
  for (const script of html.matchAll(/<script\b[^>]*\btype=["']application\/prs\.init-data\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    const page = Object.values(JSON.parse(script[1])).map(v => v?.ssrIdeaData).find(v => v?.uuid === publication[1]);
    if (page?.script?.access === 1 && /^PUB;[a-f0-9]{32}$/.test(page.script.script_id_part))
      return {page,listing:page.script,url};
  }
  throw Error("The publication does not identify an open Pine script");
}
async function releaseSource(listing, version, request) {
  const res = await request("https://pine-facade.tradingview.com/pine-facade/get/" +
    encodeURIComponent(listing.script_id_part) + "/" + version + ".0", {redirect:"error",signal:AbortSignal.timeout(15000)});
  if (!res.ok) throw Error("TradingView returned HTTP " + res.status);
  const result = await res.json();
  if (result.scriptAccess !== "open_no_auth" || result.version !== version + ".0" ||
      result.extra?.kind !== listing.script_type || typeof result.source !== "string" || !result.source.trim())
    throw Error("TradingView did not return open source for the requested version");
  return result;
}
export async function fetchPublishedIndicator(address, request = fetch) {
  const clean = address.split(/[?#]/,1)[0].replace(/\/?$/,"/");
  const {page,listing,url} = await readPublication(clean,request);
  if (!["study","strategy"].includes(listing.script_type) || typeof page.name !== "string" || !page.name.trim() ||
      typeof page.user?.username !== "string" || !page.user.username.trim() ||
      !Number.isSafeInteger(listing.version_maj) || listing.version_maj < 1)
    throw Error("Expected an open indicator or strategy with a published author and version");
  const {source,version} = await releaseSource(listing,listing.version_maj,request);
  return {source,credit:{title:page.name,author:page.user.username,url,version}};
}
export async function fetchPublishedLibrary(key, address, request = fetch) {
  const match = keyPattern.exec(key);
  if (!match) throw Error("Expected an author/library/version import");
  const [, author, name, version] = match;
  const {page,listing,url} = await readPublication(address,request);
  if (listing.script_type !== "library" || listing.lib_id !== [author,name,listing.version_maj].join("/") ||
      Number(version) > listing.version_maj) throw Error("Publication does not identify this open Pine library and version");
  const result = await releaseSource(listing,version,request);
  const record = {key, source:result.source, sha256:digest(result.source), credit:{author,title:page.name,url}};
  if (!validSource(record)) throw Error("Published source does not declare the requested library");
  return record;
}
export async function savePublishedLibrary(directory, record) {
  if (!validSource(record)) throw Error("Invalid published Pine library");
  await mkdir(directory,{recursive:true});
  const file = path.join(directory,digest(record.key) + ".json"), temp = file + "." + randomUUID() + ".tmp";
  await writeFile(temp,JSON.stringify(record),"utf8");
  try {
    await link(temp,file);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    const prior = JSON.parse(await readFile(file,"utf8"));
    if (!validSource(prior) || prior.key !== record.key || prior.sha256 !== record.sha256)
      throw Error("A different copy of " + record.key + " is already installed");
  } finally { await unlink(temp); }
}
export async function loadPublishedLibraries(directory, libraries, credits) {
  let files;
  try { files = await readdir(directory); }
  catch (error) { if (error.code === "ENOENT") return; throw error; }
  for (const file of files.filter(name => /^[0-9a-f]{64}\.json$/.test(name))) {
    const record = JSON.parse(await readFile(path.join(directory,file),"utf8"));
    if (!validSource(record) || file !== digest(record.key) + ".json") throw Error("Invalid saved Pine library " + file);
    if (libraries.has(record.key)) continue;
    libraries.set(record.key,record.source);
    credits?.set(record.key,{sha256:record.sha256,credit:record.credit});
  }
}

export async function restorePublishedLibrary(directory, {key,url,sha256}, request = fetch) {
  const publication = publicationPattern.exec(url)?.[1];
  if (!publication || !keyPattern.test(key) || !/^[0-9a-f]{64}$/.test(sha256))
    throw Error("Invalid pinned Pine library " + key);
  const file = path.join(directory,digest(key) + ".json");
  function verify(record) {
    if (!validSource(record) || record.key !== key || record.sha256 !== sha256 ||
        publicationPattern.exec(record.credit.url)?.[1] !== publication)
      throw Error("Source or publication differs from the pinned release " + key);
  }
  try {
    verify(JSON.parse(await readFile(file,"utf8")));
    return "verified";
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const record = await fetchPublishedLibrary(key,url,request);
  verify(record);
  await savePublishedLibrary(directory,record);
  verify(JSON.parse(await readFile(file,"utf8")));
  return "restored";
}
