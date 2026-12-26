export function watchlistLabel(list) {
  const count = list.markets.length;
  return list.name + " · " + count + (count === 1 ? " market" : " markets");
}

const memberKey = ({venue,pair}) => JSON.stringify([venue,pair]);
const drafts = new Map();

// Replay only the user's membership edits on the latest version. If both
// editors renamed the list, keep the draft name visible for explicit review.
export function mergeWatchlistDraft(base, draft, latest) {
  const before = new Map(base.markets.map(m => [memberKey(m),m]));
  const changed = new Map(draft.markets.map(m => [memberKey(m),m]));
  const merged = new Map(latest.markets.map(m => [memberKey(m),m]));
  for (const key of before.keys()) if (!changed.has(key)) merged.delete(key);
  for (const [key,m] of changed) if (!before.has(key)) merged.set(key,m);
  return {name:draft.name === base.name ? latest.name : draft.name, markets:[...merged.values()]};
}

export function watchlistEditor({box,el,api,uiText=s=>s,catalogs,quoteVenues,layout,initial,onChange}) {
  const selector = el("select"), name = el("input"), venue = el("select"), pair = el("input");
  const pairs = el("datalist"), add = el("button","Add market"), fromLayout = el("button","Add layout markets");
  const members = el("div","","results"), save = el("button","Save watchlist"), remove = el("button","Delete watchlist");
  const status = el("p"), conflict = el("button","Review merged changes");
  status.setAttribute("role","status");
  pairs.id = "watchlist-market-options";
  pair.setAttribute("list",pairs.id);
  pair.autocomplete = "off";
  name.maxLength = 100;
  pair.placeholder = "Search market";
  const form = el("fieldset");
  function label(text,control) {
    const wrapper = el("label",text);
    wrapper.append(control);
    return wrapper;
  }
  form.append(label("Saved watchlists",selector),label("Watchlist name",name),label("Exchange",venue),
    label("Market",pair),pairs,add,fromLayout,members,save,remove,conflict);
  box.append(form,status);
  let lists = initial, base, remote, selected = "", draft = {name:"",markets:[]};
  // Retain unsaved edits when switching lists or closing and reopening the manager.
  function remember() {
    if (!selected && !draft.name && !draft.markets.length ||
        base && base.name === draft.name && JSON.stringify(base.markets) === JSON.stringify(draft.markets)) {
      drafts.delete(selected);
    } else drafts.set(selected,{base,draft});
  }
  function listOptions() {
    selector.replaceChildren(new Option("New watchlist",""));
    const options = new Map(lists.map(list => [list.id,watchlistLabel(list)]));
    for (const [id,item] of drafts) if (id && !options.has(id)) options.set(id,item.draft.name + " · unsaved draft");
    options.forEach((text,id) => selector.add(new Option(text,id)));
    selector.value = selected;
  }
  function memberRows() {
    name.value = draft.name;
    members.replaceChildren();
    for (const member of draft.markets) {
      const row = el("div","","tapeTools"), text = member.venue + " · " + member.pair;
      const button = el("button","Remove");
      button.setAttribute("aria-label","Remove " + text);
      button.onclick = () => {
        draft.markets = draft.markets.filter(item => memberKey(item) !== memberKey(member));
        remember();
        memberRows();
      };
      row.append(el("span",text),button);
      members.append(row);
    }
    remove.hidden = !selected;
    remove.disabled = Boolean(remote);
    save.disabled = !draft.name.trim() || Boolean(remote);
  }
  function choose(id) {
    selected = id;
    const saved = drafts.get(id);
    base = saved?.base ?? lists.find(list => list.id === id);
    draft = saved?.draft ?? {name:base?.name ?? "",markets:[...(base?.markets ?? [])]};
    remote = null;
    conflict.hidden = true;
    listOptions();
    memberRows();
  }
  selector.onchange = () => {status.textContent = ""; choose(selector.value);};
  name.oninput = () => {draft.name = name.value; remember(); save.disabled = !name.value.trim() || Boolean(remote);};
  const catalogPairs = () => (catalogs[venue.value] ?? []).filter(item => !item.historyPair);
  function suggestions() {
    const filter = pair.value.toLocaleLowerCase();
    pairs.replaceChildren();
    for (const item of catalogPairs().filter(x => x.pair.toLocaleLowerCase().includes(filter)).slice(0,120))
      pairs.append(new Option(item.pair,item.pair));
  }
  const supported = new Set(quoteVenues.filter(exchange => exchange !== "Any"));
  for (const exchange of Object.keys(catalogs).filter(exchange => supported.has(exchange)).sort())
    venue.add(new Option(exchange,exchange));
  venue.onchange = () => {pair.value = ""; suggestions();};
  pair.oninput = suggestions;
  suggestions();
  function insert(markets) {
    const values = new Map(draft.markets.map(m => [memberKey(m),m]));
    for (const {venue,pair} of markets) values.set(memberKey({venue,pair}),{venue,pair});
    draft.markets = [...values.values()];
    remember();
    memberRows();
  }
  add.onclick = () => {
    const found = catalogPairs().find(x => x.pair.toLowerCase() === pair.value.trim().toLowerCase());
    if (!found) { status.textContent = "Choose a market listed on this exchange."; return; }
    insert([{venue:venue.value,pair:found.pair}]);
    pair.value = status.textContent = "";
    suggestions();
  };
  pair.onkeydown = event => {
    if (event.key === "Enter") { event.preventDefault(); add.click(); }
  };
  fromLayout.onclick = () => {
    const eligible = layout.filter(market => supported.has(market.venue) &&
      !catalogs[market.venue]?.some(product => product.pair === market.pair && product.historyPair));
    insert(eligible);
    const skipped = layout.length - eligible.length;
    status.textContent = skipped ? "Skipped " + skipped + (skipped === 1 ? " chart" : " charts") +
      " without quote-alert support." : "";
  };
  async function submit(deleting) {
    if (form.disabled) return;
    if (deleting && !confirm(uiText("Delete watchlist")+' "' + base.name + '"?')) return;
    form.disabled = true;
    status.textContent = "";
    try {
      const method = deleting ? "DELETE" : selected ? "PUT" : "POST";
      const fields = deleting ? {} : {name:draft.name.trim(),markets:draft.markets};
      if (selected) fields.revision = base.revision;
      const saved = await api("/api/watchlists" + (selected ? "/" + encodeURIComponent(selected) : ""), {
        method,headers:{"Content-Type":"application/json"},body:JSON.stringify(fields),
      });
      drafts.delete(selected);
      lists = lists.filter(list => list.id !== selected);
      if (!deleting) lists.push(saved);
      onChange(lists);
      choose(deleting ? "" : saved.id);
      status.textContent = deleting ? "Watchlist deleted." : "Watchlist saved.";
    } catch (error) {
      status.textContent = error.message;
      if ([404,409].includes(error.status) && selected) {
        try {
          lists = await api("/api/watchlists");
          onChange(lists);
          listOptions();
          const current = lists.find(list => list.id === selected);
          if (!current || current.revision !== base.revision) {
            remote = current ?? {deleted:true};
            conflict.textContent = current ? "Review merged changes" : "Keep draft as new watchlist";
            conflict.hidden = false;
            save.disabled = remove.disabled = true;
            status.textContent = current ? "This watchlist changed. Your draft is available to merge with the saved version." :
              "This watchlist was deleted. Your draft is available to save as a new watchlist.";
          }
        } catch (lookupError) { status.textContent = error.message + " · " + lookupError.message; }
      }
    } finally { form.disabled = false; }
  }
  conflict.onclick = () => {
    drafts.delete(selected);
    if (remote.deleted) {
      if (drafts.has("")) {
        drafts.set(selected,{base,draft});
        status.textContent = "Save your other new watchlist draft first, then recover this one.";
        return;
      }
      selected = "";
      base = undefined;
    }
    else {
      const renamed = base.name !== draft.name && base.name !== remote.name && remote.name !== draft.name;
      if (renamed) {
        const savedName=el("span",' “'+remote.name+'” · ');
        savedName.dataset.userText="";
        status.replaceChildren("Saved",savedName,"Review the name and markets, then save your changes.");
      }
      draft = mergeWatchlistDraft(base,draft,remote);
      base = remote;
      if (!renamed) status.textContent = "Review the name and markets, then save your changes.";
    }
    remember();
    choose(selected);
    if (!selected) status.textContent = "Review the name and markets, then save the new watchlist.";
  };
  save.onclick = () => submit(false);
  remove.onclick = () => submit(true);
  choose("");
}
