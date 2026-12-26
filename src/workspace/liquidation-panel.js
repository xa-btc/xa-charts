export function reportTotals(rows) {
  const totals=new Map(), seen=new Set();
  for(const r of rows){
    if (seen.has(r.key) || !["Long","Short"].includes(r.side) || !(r.fx?.rate>0)) continue;
    seen.add(r.key);
    const sum=totals.get(r.venue)??{Long:0,Short:0};
    sum[r.side]+=r.amount*r.fx.rate;
    totals.set(r.venue,sum);
  }
  return totals;
}

// Never substitute a spot book for a liquidation on a derivatives contract.
export function depthMarket(r) {
  if(r.venue!=="Binance" || r.contract?.kind==="inverse" || !/-(USDT|USDC)$/.test(r.pair))return null;
  return "Binance-Perp/"+r.pair;
}
export async function reportDepth(r,api) {
  const market=depthMarket(r);
  if(!market)return "No recording adapter for this contract";
  const query=new URLSearchParams({market,archive:1,n:1,width:1,from:Math.max(0,r.time-12000),to:r.time+1});
  const book=await api("/api/next/flow?"+query);
  const age=r.time-book.bookTime;
  if(!(age>=0&&age<=12000)||!book.bid?.length||!book.ask?.length||
    book.bid[0][0]>=book.ask[0][0])return "No valid recorded depth at report time";
  return market+" · "+age+" ms before report · bid "+book.bid[0].join(" × ")+" · ask "+book.ask[0].join(" × ");
}

export async function liquidationPanel(x) {
  const {
    market,
    box,
    btn,
    bar,
    table,
    field,
    select,
    input,
    fmt,
    post,
    api,
    el,
  } = x;
  const path = "/api/next/liquidation-map?" + new URLSearchParams({ market });
  const hours = select([1, 6, 24, 72, 168]),
    minutes = select([1, 5, 15, 60, 240], 5),
    width = input(
      Math.max(
        1e-8,
        Number((x.t.bars.at(-1)?.close * 0.001 || 1).toPrecision(2)),
      ),
      "number",
    );
  const side = select(["Any", "Long", "Short"]),
    venue = input(""),
    permission = input(false, "checkbox"),
    status = el("p"),
    body = el("div"),
    detail = el("div");
  let selection=0;
  const stamp = (at) =>
    new Date(at).toISOString().slice(5, 16).replace("T", " ");
  let recording = false,
    seq = 0;
  const toggle = btn(
    "Start capture",
    async () => {
      if (!recording && !permission.checked)
        throw Error("Confirm permission to store reported events first");
      recording = !recording;
      try {
        await load(recording ? "start" : "stop");
      } catch (e) {
        recording = false;
        throw e;
      }
    },
    true,
  );
  function draw(result) {
    const { cells, count, missing, trimmed, partial, gaps, covered, feeds } =
      result;
    const observed = new Set(covered),
      lost = new Set(gaps);
    status.textContent = [
      count + " reports",
      missing + " unpriced",
      result.recording ? "Recording · all active feeds" : "Capture off",
      result.failure,
      ...(partial || trimmed ? ["Partial · narrow the range"] : []),
    ]
      .filter(Boolean)
      .join(" · ");
    const evidence = async (c) => {
      const token=++selection;
      const rows = await post(path, { action: "evidence", ids: c.ids });
      if(!x.live() || token!==selection)return;
      const totals=reportTotals(rows);
      detail.replaceChildren(
        el("h4","Selected reports · "+rows.length+" of "+c.count),
        table(["Venue","Long USD","Short USD"],[...totals].map(([name,v])=>[name,fmt(v.Long,2),fmt(v.Short,2)])),
        el("small","Recorded quotes are context only. They do not add trades to the totals."),
        table(["Time UTC","Venue","Pair","Side","Recorded depth"],rows.map(r=>{
          const result=el("span");
          if(!depthMarket(r))result.textContent="No recording adapter for this contract";
          else result.append(btn("Check depth",async()=>{
            result.textContent="Checking local recording…";
            try{result.textContent=await reportDepth(r,api)}
            catch{result.textContent="No recorded depth available"}
          }));
          return [new Date(r.time).toISOString(),r.venue,r.pair,r.side,result];
        })),
        el("pre",JSON.stringify(rows,null,2))
      );
    };
    body.replaceChildren(
      el(
        "small",
        feeds.length
          ? feeds.map((f) => f.venue + " · " + f.status).join(" / ")
          : "No active native feed. Webhook reports may still be recorded.",
      ),
    );
    const times = Array.from(
      {
        length: Math.min(
          30,
          Math.ceil((result.now - result.from) / result.span),
        ),
      },
      (_, i) => (Math.floor(result.now / result.span) - i) * result.span,
    ).reverse();
    const prices = [
      ...new Set(cells.filter((c) => c.time >= times[0]).map((c) => c.price)),
    ].sort((a, b) => b - a);
    const peak = Math.max(1, ...cells.map((c) => c.Long + c.Short)),
      indexed = new Map(cells.map((c) => [c.time + "/" + c.price, c]));
    if (prices.length) {
      const grid = el("div");
      grid.style.overflowX = "auto";
      grid.append(
        table(
          ["Price USD", ...times.map((t) => stamp(t).slice(-5))],
          prices.slice(0, 48).map((price) => [
            fmt(price, 10),
            ...times.map((time) => {
              const c = indexed.get(time + "/" + price);
              if (!c)
                return lost.has(time) ? "Gap" : observed.has(time) ? "·" : "";
              const n = btn(fmt(c.Long + c.Short, 0), () => evidence(c));
              n.style.backgroundColor =
                "rgba(" +
                (c.Long >= c.Short ? "218,75,102" : "25,181,155") +
                "," +
                (0.2 + 0.8 * Math.sqrt((c.Long + c.Short) / peak)) +
                ")";
              n.title =
                stamp(time) +
                " UTC · Long $" +
                fmt(c.Long, 2) +
                " · Short $" +
                fmt(c.Short, 2);
              return n;
            }),
          ]),
        ),
      );
      body.append(grid);
    }
    body.append(
      el(
        "small",
        "Latest 30 buckets · up to 48 price levels. Red indicates more long liquidations, green more shorts. Blank cells lack coverage. A dot indicates no reports during observed coverage. A gap marks an interrupted feed. Some exchanges publish samples.",
      ),
      table(
        [
          "Time UTC",
          "Price band USD",
          "Long USD",
          "Short USD",
          "Venues",
          "Reports",
        ],
        cells
          .slice(0, 200)
          .map((c) => [
            stamp(c.time),
            fmt(c.price, 10),
            fmt(c.Long, 2),
            fmt(c.Short, 2),
            c.venues.join(", "),
            btn(String(c.count), () => evidence(c)),
          ]),
      ),
    );
  }
  async function load(action) {
    if(action==="read"){selection++;detail.replaceChildren()}
    const token = ++seq;
    const result = await post(path, {
      action,
      minutes: +minutes.value,
      hours: +hours.value,
      side: side.value,
      venue: venue.value.trim(),
      width: width.valueAsNumber,
      permitted: permission.checked,
    });
    if (!x.live() || seq !== token) return;
    toggle.textContent = recording ? "Stop capture" : "Start capture";
    draw(result);
    if (recording)
      await api("/api/liquidations?base=" + encodeURIComponent(result.asset));
  }
  x.dispose(() => {
    seq++;
    if (recording) post(path, { action: "stop" }).catch(() => {});
  });
  permission.onchange = x.safe(() => {
    if (!permission.checked && recording) {
      recording = false;
      return load("stop");
    }
  });
  x.every(10000, async () => {
    if (recording) await load("start");
  });
  box.append(
    bar(
      field("Hours", hours),
      field("Bucket minutes", minutes),
      field("USD band", width),
      field("Side", side),
      field("Venue filter", venue),
      btn("Refresh map", () => load("read")),
    ),
    bar(field("I can retain liquidation reports", permission), toggle),
    el(
      "small",
      "Local capture across active instruments while this panel is visible. Retains up to seven days and 100,000 reports. A cell opens up to 100 source reports. This view uses observed events only.",
    ),
    status,
    body,
    detail,
  );
  await load("read");
}
