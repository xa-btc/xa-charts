import {
  comparisons,
  validateConditions,
  describeConditions,
} from "./conditions.mjs";
import { kinds, fields, historicalStudies } from "./studies.js";
import {bookerLength} from "./booker.mjs";
import {chartSources,parameterLabel,primaryPeriod,hasOscillatorHistory,alertHistoryMinimum} from "./native-studies.mjs";

export function alertStudyLabel(study,plot=study){
  return parameterLabel(study)+(plot?.plotOffset?" · unshifted values":"");
}
import {donchianHistory,studyControls} from "./study-plans.mjs";

// Encode non-close inputs as single-study chains so the existing engine
// resolves both the selected series and its unit before comparisons.
const directId="condition-candle-input";
function operands(node,visit,path="1"){
  if(node.children)node.children.forEach((child,i)=>operands(child,visit,path+"."+(i+1)));
  else{
    visit(node.left,path+" left");
    visit(node.right,path+" right");
  }
}
export function conditionSummary(recipe){
  const inputs=[];
  operands(recipe.root,(o,path)=>{
    if(o?.type==="study"&&o.chain?.length===1&&o.chain[0].source!=="close")
      inputs.push(path+" · "+o.chain[0].source);
  });
  return [describeConditions(recipe),...inputs].join(" · ");
}

export function conditionPanel(x, seed) {
  const {
    el,
    field,
    bar,
    btn,
    input,
    select,
    market,
    c,
    t,
    app,
    post,
    fmt,
    table,
    notice,
  } = x;
  const root = el("div", "", "nxConditions"),
    editor = el("div"),
    report = el("div"),
    markets = el("datalist");
  markets.id = "condition-markets-" + crypto.randomUUID();
  const studies = historicalStudies(c.nextStudies ?? []),
    scripts = x.chartScripts(c),
    intervals = [...new Set([Number(c.interval), ...app().intervals])].sort(
      (a, b) => a - b,
    );
  const options = () => [
    ...new Set([
      market,
      ...x
        .tiles()
        .map((o) => x.cell(o.i))
        .map((o) => o.venue + "/" + o.pair),
      ...(app().watchlists ?? []).flatMap((l) =>
        l.markets.map((m) => m.venue + "/" + m.pair),
      ),
    ]),
  ];
  const common = () => ({ market, interval: Number(c.interval) });
  const simple = () => ({ type: "field", field: "close", ...common() });
  const leaf = () => ({
    op: ">",
    left: simple(),
    right: { type: "number", value: 0 },
  });
  const group = () => ({ op: "and", children: [leaf()] });
  let recipe = { version: 1, policy: "confirmed", root: group() },
    generation = 0;
  const channelNotes=[];
  function changed() {
    for(const update of channelNotes)update();
    generation++;
    report.replaceChildren();
  }
  function chain(id) {
    const list = [];
    while (id && !fields.includes(id)) {
      const s = studies.find((s) => s.id === id);
      if (!s || list.length >= 32)
        throw Error(
          "Select a candle-based chart study or inspect its Pine source",
        );
      list.unshift({ id: s.id, kind: s.kind, n: s.n, source: s.source,...(s.booker&&{booker:structuredClone(s.booker)}),
        ...(s.params!==undefined&&{params:structuredClone(s.params)}) });
      id = s.source;
    }
    return list;
  }
  const make = (type, basis) => {
    const common = {
      market: basis.market || market,
      interval: basis.interval || Number(c.interval),
    };
    const [kind, key] = type.split("/", 2);
    if (kind === "number") return { type: "number", value: 0 };
    if (kind === "field") return { ...common, type: kind, field: key };
    if (kind === "study") return { ...common, type: kind, kind: key, n: bookerLength(key)??primaryPeriod(key) };
    if (kind === "chart") {
      const s = studies[+key];
      return {
        ...common,
        type: "study",
        id: s.id,
        kind: s.kind,
        n: s.n,
        chain: chain(s.id),
      };
    }
    if (kind === "pine") {
      const script = scripts[+key];
      return {
        ...common,
        type: "pine",
        script,
        inputs: structuredClone(x.storedInputs(script, t.i) ?? {}),
      };
    }
    throw Error("Unknown series");
  };
  if (seed) {
    const n = recipe.root.children[0];
    const index = seed.study
      ? studies.findIndex((s) => s.id === seed.study)
      : scripts.indexOf(seed.script);
    if (index >= 0) {
      try {
        n.left = make((seed.study ? "chart/" : "pine/") + index, common());
        n.op = "cross up";
      } catch (e) {
        notice(e);
      }
    }
  }
  function draw() {
    channelNotes.length=0;
    changed();
    const sources = options();
    markets.replaceChildren(
      ...sources.slice(0, 250).map((k) => new Option(k, k)),
    );
    function operand(parent, key, path) {
      const o = parent[key],
        left = key === "left",
        prefix = path + (left ? " left" : " right");
      const id =
        o.type === "study" && o.chain
          ? "chart/" + studies.findIndex((s) => s.id === o.id)
          : o.type === "study"
            ? "study/" + o.kind
            : o.type === "field"
              ? "field/" + o.field
              : o.type === "pine"
                ? "pine/" + scripts.indexOf(o.script)
                : "number";
      const choices = [
        ...(!left ? [["number", "Value"]] : []),
        ...fields.map((k) => [
          "field/" + k,
          k === "close" ? "Price · close" : k,
        ]),
        ...kinds.map((k) => ["study/" + k, k]),
        ...studies.map((s, i) => [
          "chart/" + i,
          "Chart · " + alertStudyLabel(s),
        ]),
        ...scripts.map((s, i) => [
          "pine/" + i,
          "Pine · " + s.split("/").at(-1),
        ]),
      ];
      if (o.type==="study"&&o.chain) {
        const selected=choices.find(([v])=>v===id);
        if(selected)selected[1]="Chart · "+alertStudyLabel(o.chain.at(-1),studies.find(s=>s.id===o.id));
      }
      if (!choices.some(([v]) => v === id))
        choices.push([id, "Frozen · " + (o.kind || o.script)]);
      const kind = select(choices, id);
      const box = bar(field(left ? "Series" : "Against", kind));
      kind.setAttribute("aria-label", prefix + " series");
      kind.onchange = x.safe(() => {
        try {
          parent[key] = make(kind.value, o);
          draw();
        } catch (e) {
          kind.value = id;
          throw e;
        }
      });
      if (o.type === "number") {
        const n = input(o.value, "number");
        n.oninput = () => {
          o.value = n.valueAsNumber;
          changed();
        };
        box.append(field("Value", n));
        return box;
      }
      const symbol = input(o.market),
        tf = select(
          intervals.map((i) => [i, x.intervalLabel(i)]),
          o.interval,
        ),
        age = input(o.maxAge ?? o.interval * 60, "number");
      symbol.setAttribute("list", markets.id);
      const invalidate = () => {
        if (o.type === "pine") {
          delete o.hash;
          delete o.series;
          delete o.choices;
        }
        changed();
      };
      symbol.oninput = () => {
        o.market = symbol.value.trim();
        invalidate();
        const q = o.market.toLowerCase(),
          values = new Set(sources.filter((k) => k.toLowerCase().includes(q)));
        outer: for (const [venue, list] of Object.entries(app().catalogs))
          for (const m of list) {
            const k = venue + "/" + m.pair;
            if (k.toLowerCase().includes(q)) values.add(k);
            if (values.size >= 100) break outer;
          }
        markets.replaceChildren(
          ...[...values].slice(0, 100).map((k) => new Option(k, k)),
        );
      };
      tf.onchange = () => {
        o.interval = +tf.value;
        delete o.maxAge;
        invalidate();
        draw();
      };
      age.oninput = () => {
        o.maxAge = age.valueAsNumber;
        changed();
      };
      box.append(
        field("Exchange/pair", symbol),
        field("Interval", tf),
        field("Max age · s", age),
      );
      if (o.type === "study" && !o.chain) {
        if(!chartSources.has(o.kind)&&o.kind!=="ATR"){
          const source=select(fields,o.candleSource??"close");
          box.append(field("Candle source",source));
          source.setAttribute("aria-label",prefix+" candle source");
          source.onchange=()=>{o.candleSource=source.value;changed();};
        }
        const n = input(o.n, "number");
        if((bookerLength(o.kind)??primaryPeriod(o.kind))===1||o.kind==="VWAP")n.disabled=true;
        n.oninput = () => {
          o.n = n.valueAsNumber;
          changed();
        };
        box.append(field("Length", n));
        const extras=studyControls(x,box,[o],{saved:o.params,changed:()=>{
          o.params=extras.raw(o.kind);
          changed();
        }});
        if(extras.count&&o.params===undefined)o.params=extras.read(o.kind,o.n);
      }
      if(o.type==="study" && hasOscillatorHistory(o.kind)){
        const hint=el("small");
        box.append(hint);
        const update=()=>{
          try{
            const first=alertHistoryMinimum(o);
            const crossing=parent.op.startsWith("cross");
            hint.textContent="At least "+(first+Number(crossing))+" confirmed candles for "+
              (crossing?"a crossing.":"the first value.")+" Flat ranges or gaps can require more.";
          }catch(error){hint.textContent=error.message;}
        };
        channelNotes.push(update);
        update();
      }
      if(o.type==="study" && o.kind.startsWith("Donchian ")){
        const hint=el("small");
        box.append(hint);
        const update=()=>{
          const series=o.chain?.at(-1)??o;
          const mode=series.params?.channelWindow;
          hint.textContent=donchianHistory(series.n,mode,parent.op.startsWith("cross"));
          const other=parent[left?"right":"left"];
          if(mode==="Previous bars" || other.type!=="field" || other.field!=="close" ||
             other.market!==o.market || other.interval!==o.interval)return;
          const high=o.kind==="Donchian high";
          if(!high && o.kind!=="Donchian low")return;
          const direction=high===left?["<","cross down"]:[">","cross up"];
          if(direction.includes(parent.op)){
            hint.textContent+=" The close cannot break "+(high?"above this high":"below this low")+
              " while the current bar is included. "+(o.chain?"Select the standalone study and choose Previous bars.":"Choose Previous bars for breakouts.");
          }
        };
        channelNotes.push(update);
        update();
      }
      if (o.type === "pine") {
        box.append(
          btn("Inspect plots", async () => {
            const version = generation;
            const result = await post("/api/next/condition-plots", o);
            if (!x.live() || version !== generation) return;
            if (!result.series.length)
              throw Error("No numeric plots available");
            o.hash = result.hash;
            o.choices = result.series;
            o.series = result.series[0];
            draw();
          }),
        );
        if (o.series) {
          const values = o.choices ?? [o.series];
          const plots = select(
            values.map((s, i) => [
              i,
              s.title +
                (s.component ? " · " + s.component : "") +
                " #" +
                s.index,
            ]),
            Math.max(0, values.indexOf(o.series)),
          );
          plots.onchange = () => {
            o.series = values[+plots.value];
            changed();
          };
          box.append(
            field("Plot", plots),
            el("small", "Pinned · " + o.hash.slice(0, 10)),
          );
        }
      }
      return box;
    }
    function tree(node, parent = null, index = 0, path = "1") {
      const wrap = el("div", "", "nxConditionGroup");
      const op = select(node.children ? ["and", "or"] : comparisons, node.op);
      op.onchange = () => {
        node.op = op.value;
        changed();
      };
      const tools = bar(field(node.children ? "Match" : "Compare", op));
      if (parent) {
        const move = (dir) => {
          const pos = index + dir;
          if (pos < 0 || pos >= parent.length) return;
          parent.splice(index, 1);
          parent.splice(pos, 0, node);
          draw();
        };
        tools.append(
          btn("↑", () => move(-1)),
          btn("↓", () => move(1)),
          btn("Remove " + path, () => {
            parent.splice(index, 1);
            draw();
          }),
        );
      }
      if (node.children) {
        const add = (n) => {
          if (node.children.length >= 12 || path.split(".").length >= 7)
            throw Error("Condition limit reached");
          node.children.push(n);
          draw();
        };
        tools.append(
          btn("Add condition", () => add(leaf())),
          btn("Add group", () => add(group())),
        );
        wrap.append(
          tools,
          ...node.children.map((child, i) =>
            tree(child, node.children, i, path + "." + (i + 1)),
          ),
        );
      } else {
        wrap.classList.add("nxConditionPair");
        wrap.append(
          operand(node, "left", path),
          tools,
          operand(node, "right", path),
        );
      }
      return wrap;
    }
    editor.replaceChildren(tree(recipe.root));
  }
  function read() {
    const result = structuredClone(recipe);
    operands(result.root,o=>{
      if(o.type!=="study"||o.chain)return;
      const source=o.candleSource??"close";
      delete o.candleSource;
      if(source==="close")return;
      if(!fields.includes(source)||chartSources.has(o.kind)||o.kind==="ATR")throw Error("Unsupported study source");
      o.id=directId;
      o.chain=[{id:directId,kind:o.kind,n:o.n,source,...(o.params&&{params:o.params})}];
      delete o.params;
    });
    for (const o of validateConditions(result)) {
      delete o.choices;
      if (
        !app().catalogs[o.market.split("/")[0]]?.some(
          (m) => m.pair === o.market.split("/")[1],
        )
      )
        throw Error("Market unavailable · " + o.market);
    }
    return result;
  }
  function load(source) {
    validateConditions(source, { saved: true });
    recipe = structuredClone(source);
    operands(recipe.root,o=>{
      if(o.type!=="study"||o.id!==directId||o.chain?.length!==1)return;
      const [study]=o.chain;
      o.candleSource=study.source;
      if(study.params)o.params=study.params;
      delete o.id;
      delete o.chain;
    });
    draw();
  }
  async function preview() {
    const recipe = read(),
      version = generation;
    report.replaceChildren(el("p", "Checking confirmed candles…"));
    try {
      const { last, errors } = await post("/api/next/condition-preview", {
        recipe,
      });
      if (!x.live() || generation !== version) return;
      report.replaceChildren(
        el("p", conditionSummary(recipe)),
        el(
          "p",
          Object.entries(errors)
            .map((r) => r.join(" · "))
            .join(" / "),
        ),
        table(
          ["Bar close time (UTC)", "Result", "Previous → current", "Decision"],
          last.map((r) => [
            new Date(r.state.time).toISOString(),
            String(r.state.hit ?? "Unknown"),
            r.facts
              .map(
                (f) =>
                  fmt(f.pa, 8) +
                  " ↔ " +
                  fmt(f.pb, 8) +
                  " → " +
                  fmt(f.a, 8) +
                  " ↔ " +
                  fmt(f.b, 8),
              )
              .join(" / "),
            r.reason,
          ]),
        ),
      );
      if (!last.length) report.append(el("p", "No aligned samples"));
    } catch (e) {
      report.replaceChildren(el("p", e.message));
    }
  }
  root.append(
    markets,
    el(
      "small",
      "Confirmed bars · AND requires all conditions, OR requires any. Freshness starts at the close. Unknown values cannot establish a crossing.",
    ),
    editor,
    bar(btn("Preview conditions", preview)),
    report,
  );
  draw();
  return { root, read, load };
}
