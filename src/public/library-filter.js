// Keep virtual views distinct from real folders with the same name.
const views = ["All","★ Favorites","Built-ins","Volume","LonesomeTheBlue"];
export function librarySources({folders,nested},chart=false) {
  const names = ["All","★ Favorites"];
  if (chart) names.push("Built-ins");
  for (const name of folders) {
    names.push(views.includes(name) ? "folder:"+name : name);
    if (chart && name === "XA") names.push("Volume");
    if (nested && name === "TradingView") names.push("LonesomeTheBlue");
  }
  return names;
}
export const sourceLabel = name => name.startsWith("folder:") ? name.slice(7)+"/" : name;

export function sourceFilter(api) {
  const select = document.createElement("select");
  select.setAttribute("aria-label","Indicator source");
  function update(data) {
    const previous = select.value;
    const names = librarySources(data);
    select.replaceChildren(...names.map(name => new Option(name === "All" ? "All sources" : sourceLabel(name),name)));
    if (names.includes(previous)) select.value = previous;
    else if (previous) select.onchange?.();
  }
  update({folders:[]});
  const load = () => api("/api/library/folders").then(update).catch(() => {});
  select.addEventListener("focus",load);
  load();
  return select;
}

export function favoriteScripts() {
  return new Set(JSON.parse(localStorage.getItem("xiew.favoriteScripts") || "[]"));
}

export function libraryPage(api,folder,scope,query,after) {
  scope.disabled = folder === "★ Favorites";
  if (scope.disabled && scope.value !== "ready") {
    const terms = query.toLowerCase().split(/\s+/);
    const items = [...favoriteScripts()].filter(id=>!/^XA\/(?:ECI - .*|Binance Arb|Multi Exchange Candles)\.pine$/i.test(id)&&terms.every(term=>id.toLowerCase().includes(term)));
    return {items,total:items.length,next:null,checks:{},matchingCopies:{}};
  }
  const params = new URLSearchParams({q:query,checks:"1",labels:"1",scope:scope.value});
  if (scope.disabled) {
    const ids = favoriteScripts();
    if (!ids.size) return {items:[],total:0,next:null,checks:{}};
    for (const id of ids) params.append("favorite",id);
  } else if (folder === "LonesomeTheBlue") {
    params.set("folder","TradingView");
    params.set("q","LonesomeTheBlue/ "+query);
  } else if (folder && folder !== "All") params.set("folder",folder.replace(/^folder:/,""));
  if (after !== null) params.set("after",after);
  return api("/api/library/page?" + params);
}

export function libraryFilter() {
  const select = document.createElement("select");
  select.setAttribute("aria-label","Indicator check status");
  select.add(new Option("All indicators","all"));
  select.add(new Option("Executed, excluding known previews","executed"));
  select.add(new Option("Known source previews","previews"));
  return select;
}

export function savedCopyLabel({id,lines}) {
  return id + " · " + lines + " lines";
}

// A saved copy can also appear later as a normal search result, including on a later page.
export function appendLibraryChoices(container, entries, page, create) {
  function add(id,after,copy) {
    let entry = entries.get(id);
    if (!entry) {
      entry = create(id);
      entries.set(id,entry);
      container.append(entry);
    }
    if (after) {
      entry.dataset.matchingCopy = "Matching saved copy · " + savedCopyLabel(copy);
      after.after(entry);
    }
    const label=page.checks?.[id];
    if (label && !/^Ran on /i.test(label)) entry.dataset.check = label;
    const check = entry.dataset.check;
    entry.textContent = entry.dataset.matchingCopy
      ? entry.dataset.matchingCopy + (check ? " · " + check : "")
      : id;
    return entry;
  }
  for (const id of page.items) {
    let previous = add(id);
    for (const copy of page.matchingCopies?.[id] || [])
      previous = add(copy.id,previous,copy);
  }
}

export function showPublicationLinks(result, editionGroup, editionLink, velaLink) {
  const tradingViewUrl = result?.tradingViewUrl, velaUrl = result?.velaUrl;
  const edition = typeof tradingViewUrl === "string" &&
    /^https:\/\/www\.tradingview\.com\/script\/[A-Za-z0-9]{8}\/$/.test(tradingViewUrl);
  editionGroup.hidden = !edition;
  if (edition) editionLink.href = tradingViewUrl;
  else editionLink.removeAttribute("href");
  const preview = result?.matches === true && result.shown < result.total && typeof velaUrl === "string" &&
    /^https:\/\/vela\.luxalgo\.com\/chart\?pineScriptCodeId=[A-Za-z0-9_-]{1,128}$/.test(velaUrl);
  velaLink.hidden = !preview;
  if (preview) velaLink.href = velaUrl;
  else velaLink.removeAttribute("href");
}
