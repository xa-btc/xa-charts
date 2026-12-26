// Share only pending reads. A tile changing markets must release its own wait immediately.
const pending = new Map();
export async function earlierPage(url, signal, request) {
  signal.throwIfAborted();
  let entry = pending.get(url);
  if (!entry) {
    const owner = new AbortController();
    const promise = request(url, {signal:AbortSignal.any([owner.signal, AbortSignal.timeout(30000)])});
    entry = {owner,promise,count:0};
    pending.set(url,entry);
  }
  entry.count++;
  let cancel;
  try {
    const detached = new Promise(resolve => {
      cancel=()=>resolve(null);
      signal.addEventListener("abort",cancel,{once:true});
    });
    return await Promise.race([entry.promise,detached]);
  } finally {
    signal.removeEventListener("abort",cancel);
    if (--entry.count===0) {
      if (pending.get(url)===entry) pending.delete(url);
      if (signal.aborted) entry.owner.abort();
    }
  }
}

export function readView(tile, layout) {
  const axis=tile.chart.timeScale();
  const edge=Math.max(tile.tradeBar?.time||0,tile.bars.at(-1)?.time||0);
  const range=axis.getVisibleRange(), logical=axis.getVisibleLogicalRange();
  if (!range || !logical || !edge || !tile.key) return null;
  const anchor=axis.timeToIndex(range.from,true), last=axis.timeToIndex(edge,true);
  if (anchor==null || last==null) return null;
  const live=logical.to>=last-0.001, width=logical.to-logical.from;
  return {key:tile.key,layout,from:range.from,to:range.to,live,
    offset:logical.from-anchor,width,span:last-logical.from,margin:Math.max(0,logical.to-last)};
}

export function applyView(tile,view,forceAnchor=false) {
  const axis=tile.chart.timeScale();
  if (view.live && !forceAnchor) {
    const edge=Math.max(tile.tradeBar?.time||0,tile.bars.at(-1)?.time||0);
    const index=axis.timeToIndex(edge,true);
    if(index==null)return false;
    const to=index+view.margin;
    const from=view.width ? to-view.width : index-view.span;
    if(!(to>from))return false;
    axis.setVisibleLogicalRange({from,to});
  } else {
    if (view.from<tile.bars[0].time || view.from>tile.bars.at(-1).time) return false;
    const first=axis.timeToIndex(view.from,true);
    if (first==null)return false;
    if(Number.isFinite(view.offset)&&view.width>0) {
      const from=first+view.offset;
      axis.setVisibleLogicalRange({from,to:from+view.width});
    } else axis.setVisibleRange({from:view.from,to:view.to});
  }
  return true;
}

export function rememberView(cell,view) {
  if(!cell.rememberRange || !view)return;
  const prior=cell.views||[];
  cell.views=[view,...prior.filter(v=>v.key!==view.key||v.layout!==view.layout)].slice(0,32);
  cell.view=view;
}
export function savedView(cell,key,layout) {
  if (!cell.rememberRange) return;
  return cell.views?.find(v=>v.key===key && v.layout===layout) ||
    (cell.view?.key===key && (!cell.view.layout || cell.view.layout===layout) ? cell.view : undefined);
}
