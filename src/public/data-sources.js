export function dataSourcePanel({modal, el, api, poll, timing, back}) {
  const box = modal("Data sources"), pane = el("div","","sourcePanel");
  const tools = el("div","","sourceTools"), search = el("input"), filter = el("select");
  const run = el("button","Check enabled sources"), details = el("button","Feed status");
  const retry = el("button","Recheck issues");
  retry.title="Check only enabled feeds with issues. Sources waiting for a retry are skipped.";
  const summary = el("div","","sourceSummary"), message = el("div","","sourceNotice");
  const list = el("div","","sourceList"), busy = new Set(), nodes = new Map();
  let snapshot, sequence = 0, queue, remaining = 0;
  const live = () => pane.isConnected && pane.closest("dialog")?.open;
  search.type = "search";
  search.placeholder = "Search site or feed";
  search.setAttribute("aria-label",search.placeholder);
  filter.setAttribute("aria-label","Show data sources");
  for (const item of ["All sources","Issues","Off","Suspended","Markets","News","Reference"]) filter.add(new Option(item,item));
  if(back)details.onclick = back;
  else details.hidden = true;
  message.setAttribute("role","status");
  tools.append(search,filter,run,retry,details);
  pane.append(summary,tools,message,list,
    el("small","Turning off stops retrieval. Use Policy to allow read-only recovery checks. Alerts and charts depend on enabled feeds."));
  box.append(pane);
  const failed = r => r.suspended || r.enabled && (r.status?.ok === false ||
    r.test?.ok === false && !(r.status?.ok && r.status.time>r.test.time));
  // Catalog checks and exchange timestamps are independent. A healthy HTTP
  // response or an active socket cannot make an old trade current.
  const staleQuotes = r => r.enabled && r.group==="Markets" && r.metrics?.stale===true && r.metrics.lastQuote>0;
  // Compare exchange times for the same pair, even if another pair on
  // the venue has a recent scanner quote. Do not diagnose quiet charts.
  function scannerBehind({path,chartTime,scannerTime}) {
    return path==="chart" && Number.isFinite(chartTime) && Number.isFinite(scannerTime) && scannerTime>0 &&
      chartTime<=snapshot.time && snapshot.time-chartTime<=15000 && chartTime-scannerTime>=3000;
  }
  function delayedMarket(r) {
    if(snapshot.online && r.enabled && !r.suspended && r.group==="Markets")
      return r.metrics?.chart?.active?.find(scannerBehind);
  }
  const lagWarning = ({pair,chartTime,scannerTime}) =>
    pair+" · Scanner "+((chartTime-scannerTime)/1000).toFixed(1)+"s behind chart. Price alerts may be delayed.";
  // A busy connection can fall behind while another keeps the venue fresh.
  // Count a late delivery only while that receipt is still recent.
  function delayedGroups(r) {
    if(!snapshot.online || !r.enabled || r.suspended || r.group!=="Markets")return [];
    return (r.metrics?.tradeGroups??[]).filter(g=>g.trades>0 && g.event>0 &&
      g.received<=snapshot.time && snapshot.time-g.received<15000 && g.received-g.event>15000);
  }
  const groupWarning = g => "Scanner #"+g.index+" · "+((g.received-g.event)/1000).toFixed(1)+"s delay at receipt. Price alerts may be delayed.";
  const issue = r => failed(r) || staleQuotes(r) || !!delayedMarket(r) || delayedGroups(r).length>0;
  const receiving = (m,now) => m.lastMessage>0 && now>=m.lastMessage && now-m.lastMessage<15000;
  const format = time => new Date(time).toLocaleTimeString();
  function options(r) {
    const control=nodes.get(r.id);
    if(control.drawer){control.drawer.remove();control.drawer=null;control.config.setAttribute("aria-expanded","false");return;}
    const drawer=control.drawer=el("div","","sourcePolicy");
    control.config.setAttribute("aria-expanded","true");
    const p=r.policy;
    const form=el("form"), legend=el("b",r.label+" · "+(r.manual?"Manually off":r.suspended?"Suspended":"Data policy"));
    const list=el("div","","sourceHealth"), text=el("small","","sourceExplain");
    const field=(caption,value,type,min,max)=>{
      const label=el("label"),input=el("input");
      input.type=type;
      if(type==="checkbox"){input.checked=value;label.append(input,el("span",caption));}
      else {input.required=true;input.min=min;input.max=max;input.step=1;input.value=value;label.append(el("span",caption),input);}
      input.setAttribute("aria-label",caption);
      form.append(label);
      return input;
    };
    const limit=field("Pause after this many consecutive failures",p.limit,"number",0,100);
    const minutes=field("Recovery check interval (minutes)",p.probeMinutes,"number",0,10080);
    const resume=field("Resume after two successful checks",p.autoResume,"checkbox");
    const metrics=field("Collect diagnostics",p.metrics,"checkbox");
    const apply=el("button","Save policy"),close=el("button","Close");
    close.className="sourceCollapse";
    apply.type="submit";close.type="button";close.onclick=()=>options(r);
    form.append(apply);
    if(r.backup){
      const alternate=el("button",r.backup.enabled?"Disable history backup":"Allow history backup");
      alternate.type="button";
      alternate.onclick=async()=>{
        if(await send(r.id,{backup:!r.backup.enabled,revision:r.backup.revision})){
          options(r);options(snapshot.sources.find(item=>item.id===r.id));
        }
      };
      form.append(alternate);
    }
    if(r.suspended || r.manual && p.probeMinutes){
      const disable=el("button","Turn off and stop checks");
      disable.type="button";
      disable.onclick=()=>{options(r);send(r.id,{enabled:false});};
      form.append(disable);
    }
    function explain(){
      resume.disabled=r.manual||!minutes.valueAsNumber||!limit.valueAsNumber;
      if(resume.disabled)resume.checked=false;
      limit.disabled=!r.scheduled&&!r.onDemand;
      text.textContent=(r.scheduled?"Set failures to 0 to keep running. Only scheduled pulls count. ":r.onDemand?"Counts failed connections, rate limits and server errors. Set 0 to keep running. ":"No scheduled pulls. ")+
        (minutes.valueAsNumber>0?"Allows a read-only check while "+(r.manual?"off. You must turn it back on manually.":"automatically paused. Turning off manually clears this permission."):"Set minutes to 0 for no recovery checks.");
    }
    explain();minutes.oninput=limit.oninput=explain;
    form.onsubmit=async event=>{
      event.preventDefault();
      const policy={limit:limit.valueAsNumber,probeMinutes:minutes.valueAsNumber,autoResume:resume.checked,metrics:metrics.checked};
      apply.disabled=true;
      const ok=await send(r.id,{policy,revision:p.revision});
      apply.disabled=false;
      if(ok){options(r);control.config.focus();}
    };
    control.stats=list;
    drawer.append(close,legend,form,text,list);
    control.node.after(drawer);
    render();
    drawer.scrollIntoView({block:"nearest"});
  }
  function updateStats(target,r) {
    const m=r.metrics,p=r.policy,now=snapshot.time;
    const ago=stamp=>stamp?Math.max(0,Math.floor((now-stamp)/1000))+"s ago":"—";
    const pct=s=>s?.n?[s.p50,s.p95,s.p99].join("/")+" ms · "+s.n+" samples":"—";
    const lines=[];
    const c=r.capabilities;
    if(c){
      const item=c.example;
      lines.push("Installed capabilities · "+c.kind+" · "+c.region+" · "+c.catalog+" listings",
        "History · "+c.history+" · "+c.tick,
        "Trades · "+c.trades+" · "+c.volume,
        "Depth · "+c.depth+" · "+c.reconnect,
        c.contract+" · News · "+c.news,c.timing,c.rights);
      if(item)lines.push(item.product+" → "+item.pair+" · tick "+(item.tick??"variable or unknown")+
        (item.settlement?" · settles in "+item.settlement+" · multiplier "+(item.multiplier??"unknown"):""));
    }
    if(r.backup){
      lines.push("History backup · "+r.backup.name+" · "+(r.backup.enabled?"allowed":"off")+
        " · same spot pair only · 1, 5, 15, 60 and 1,440 min · api.coinbase.com",
        "Requires matching closed candles after a temporary failure. Return after matching primary history. Access denials and rate limits never switch providers.");
      for(const item of r.backup.active)lines.push(item.pair+" · "+item.interval+"m · "+r.backup.name+" since "+new Date(item.since).toLocaleString());
    }
    if(p.reason)lines.push("Last error · "+p.reason+" · "+p.failures+" consecutive");
    if(!r.enabled && p.probeMinutes)lines.push("Next recovery check · "+new Date(Math.max(p.retryAt,p.probeAt)).toLocaleString()+" · "+p.passes+" passed");
    if(!m)lines.push("Diagnostics off");
    else {
      if(r.interval)lines.push("Scheduled refresh · "+r.interval/1000+"s"+(r.group==="Markets"?" · live quotes update independently":""));
      lines.push("Last successful pull · "+ago(Math.max(p.lastGood||0,r.status?.ok?r.status.time||0:0,m.lastSuccess||0))+"   |   Last stream message · "+ago(m.lastMessage));
      if(r.group==="Markets")lines.push("Latest quote · "+(m.lastPair||"—")+" · "+ago(m.lastQuote)+"   |   "+m.rate.toFixed(1)+" updates/s over "+(m.recent?.seconds||10)+"s · "+m.updates.toLocaleString()+" total");
      if(staleQuotes(r))lines.push(receiving(m,now)
        ? "Stream messages are arriving, but the latest exchange quote is over 15 seconds old."
        : "The latest exchange quote is over 15 seconds old. The market may be quiet or the feed may be delayed.");
      lines.push(m.sockets+" sockets · "+(m.subscriptions||0)+" requested quote/depth topics · "+m.requests+" requests · "+m.active+" in flight · "+(m.bytes/1048576).toFixed(2)+" MiB measured"+(m.unknownSize?" · "+m.unknownSize+" unknown lengths":""));
      if(m.cachedValueBytes!=null)lines.push("Estimated quote and candle values · "+(m.cachedValueBytes/1024).toFixed(1)+" KiB · excludes object overhead");
      if(m.recent)lines.push("Last "+m.recent.seconds+"s · "+m.recent.requests+" requests · "+(m.recent.bytes/1024).toFixed(1)+" KiB measured"+(m.recent.samples?" · "+m.recent.processingMs+" ms sampled processing":""));
      if(m.samples)lines.push(m.samples+" sampled callbacks · "+m.handlingMs+" ms elapsed · "+(m.cpuMicros/1000).toFixed(2)+" ms process CPU during samples");
      if(m.tradeGroups?.length){
        for(const g of delayedGroups(r))lines.push(groupWarning(g));
        lines.push("Scanner connections · Trade delay at receipt · Counts since subscription or diagnostics reset");
        for(const g of m.tradeGroups){
          const lag=g.received-g.event;
          const delay=lag<0?"Clock difference":lag<1000?lag+" ms":(lag/1000).toFixed(1)+"s";
          lines.push("#"+g.index+" · "+g.products+" markets · "+(g.trades?
            "Last receipt "+ago(g.received)+" · "+delay+" · "+g.trades+" trades · "+g.late+" over 15s · "+g.expired+" over 60s · Clock differences "+g.negativeClock:
            "Waiting for trades"));
          if(g.recoveries)lines.push("#"+g.index+" · "+g.recoveries+" reconnects for expired trades · Last "+ago(g.lastRecovery)+" · Alerts may have gaps.");
        }
      }
      if(m.chart){
        lines.push(m.chart.subscriptions+" chart streams · "+m.chart.consumers+" viewers by market · "+m.chart.queued+" queued bars");
        for(const {key,pair,last,rate,path,chartTime,scannerTime} of m.chart.active) {
          const t=timing?.snapshot(key);
          lines.push(pair+" · "+rate.toFixed(1)+"/s · "+(last ? (now-last>15000?"Stale quote · ":"Live · ")+ago(last) : "Waiting for quotes"));
          if(path)lines.push("Displayed price · "+({chart:"Chart trades",scanner:"Scanner",waiting:"Waiting"}[path])+
            "   |   Chart trade · "+ago(chartTime)+"   |   Scanner trade · "+ago(scannerTime));
          if(snapshot.online && r.enabled && !r.suspended && r.group==="Markets" && scannerBehind({path,chartTime,scannerTime}))
            lines.push(lagWarning({pair,chartTime,scannerTime}));
          else if(path==="chart"&&!scannerTime)lines.push(pair+" · Waiting for the first scanner trade.");
          if(!t)continue;
          lines.push("p50/95/99 · exchange to frame estimate "+pct(t.total)+" · "+t.frames+" frames · sequence "+t.sequence+" · "+t.coalesced+" coalesced");
          lines.push("Exchange to engine "+pct(t.network)+" · engine queue "+pct(t.queue));
          lines.push("Browser transit "+pct(t.transit)+" · frame acknowledgment "+pct(t.paint)+
            (t.uncertainty!=null?" · clock ±"+t.uncertainty.toFixed(1)+" ms":" · clock unavailable"));
        }
      }
    }
    target.textContent=lines.join("\n");
  }
  function makeRow(r) {
    const node = el("div","","sourceRow"), name = el("div"), info = el("div"), actions = el("div");
    const current = el("span"), last = el("small"), check = el("button","Check"), toggle = el("button");
    node.dataset.source = r.id;
    name.append(el("b",r.label),el("small",r.group+" · "+r.host));
    info.append(current,last);
    check.setAttribute("aria-label","Check "+r.label+" "+r.group);
    check.onclick = () => send(r.id,{check:true});
    const config=el("button","Policy");
    config.setAttribute("aria-expanded","false");
    config.setAttribute("aria-label","Policy for "+r.label+" "+r.group);
    config.onclick=()=>options(snapshot.sources.find(x=>x.id===r.id));
    const brief=el("small","","sourceBrief");
    name.append(brief);
    actions.append(config,check,toggle);
    node.append(name,info,actions);
    list.append(node);
    return {node,current,last,check,toggle,brief,config};
  }
  function render() {
    if (!snapshot || !live()) return;
    const {sources,online} = snapshot;
    const off = sources.filter(r=>!r.enabled).length;
    const issues = sources.filter(issue).length;
    summary.textContent = online ? (sources.length-off)+" enabled   ·   "+issues+(issues===1 ? " issue" : " issues")+"   ·   "+off+" off   ·   "+snapshot.rssMiB+" MiB engine" :
      "Public data is disabled for this installation.";
    run.disabled = !online || !sources.some(r=>r.enabled) || (!queue && busy.size>0);
    retry.disabled=!online || !!queue || busy.size>0 || !sources.some(r=>canRecheck(r)&&issue(r));
    run.textContent = queue ? "Stop checks ("+remaining+")" : "Check enabled sources";
    let count = 0;
    const term = search.value.trim().toLowerCase();
    for (const r of sources) {
      if (!nodes.has(r.id)) nodes.set(r.id,makeRow(r));
      const {node,current,last,check,toggle,config,brief,drawer,stats} = nodes.get(r.id);
      const selected = filter.value;
      node.hidden = !(selected === "All sources" || selected === r.group ||
          selected === "Suspended" && r.suspended || selected === "Off" && !r.enabled || selected === "Issues" && issue(r)) ||
        ![r.label,r.host,r.group,r.status?.detail,r.test?.detail].join(" ").toLowerCase().includes(term);
      if(drawer){
        drawer.hidden=node.hidden;
        if(!drawer.hidden)updateStats(stats,r);
      }
      if (!node.hidden) count++;
      config.disabled=!online||!!queue;
      const m=r.metrics;
      const delayed=delayedMarket(r),group=delayedGroups(r)[0];
      const stale=online&&(staleQuotes(r)||!!delayed||!!group);
      brief.classList.toggle("staleQuote",!!stale);
      brief.textContent=!online ? "" : r.suspended ? "Paused · "+r.policy.failures+" failures" :
        r.manual && r.policy.probeMinutes ? "Check every "+r.policy.probeMinutes+" min" :
        delayed ? lagWarning(delayed) :
        group && !staleQuotes(r) ? groupWarning(group) :
        r.enabled && m?.lastQuote ? m.rate.toFixed(1)+"/s · "+(stale?"Stale quote":"Live")+" · "+Math.max(0,Math.floor((snapshot.time-m.lastQuote)/1000))+"s" : "";
      const changing = busy.has(r.id) || r.checking;
      const disabled = !online || !r.enabled;
      const result = r.status;
      node.dataset.state = disabled ? "off" : failed(r) ? "error" : stale ? "stale" :
        result?.ok || r.test?.ok ? "ok" : "idle";
      const status = !online ? "Offline" : r.suspended ? "Suspended · "+r.policy.reason : disabled ? "Off" : result?.detail || (r.scheduled ? "Connecting…" : "On demand");
      // Scheduled pulls and quote sockets can fail independently. A manual
      // check also has its own result and must never hide the next retry.
      const pullFailed=!disabled && result?.ok===false && result.next>0;
      const prefix=pullFailed ? (r.onDemand?"On demand · ":"Scheduled pull · ") : "";
      current.textContent = prefix+status.replace(/^\S+\.\S+ HTTP /,"HTTP ")
        .replace(/^HTTP 429$/,"HTTP 429 · Rate limited")
        .replace(/^HTTP 403$/,"HTTP 403 · Access denied")
        .replace(/^HTTP 451$/,"HTTP 451 · Restricted");
      current.title = result?.time ? "Last pull "+format(result.time) : "";
      const retry = pullFailed ? (result.next>snapshot.time?(r.onDemand?"Available after ":"Retry ")+format(result.next):"Retry due") : "";
      const checkResult = r.test ? (r.test.automatic?"Recovery":"Check")+" · "+(r.test.ok ? "Passed" : "Failed")+" "+format(r.test.time)+" · "+
        (result?.detail === r.test.detail ? "" : r.test.detail+" · ")+r.test.ms+" ms" : "";
      last.textContent = [retry,checkResult].filter(Boolean).join(" · ");
      last.title = retry;
      last.className = pullFailed ? "" : r.test ? r.test.ok ? "positive" : "negative" : "";
      check.disabled = !online || changing || !!queue;
      check.textContent = changing ? "…" : "Check";
      check.title = "Test "+r.host+" once without changing this setting";
      toggle.disabled = !online || changing || !!queue;
      toggle.textContent = r.suspended ? "Resume" : disabled ? "Turn on" : "Turn off";
      toggle.setAttribute("aria-label",toggle.textContent+" "+r.label+" "+r.group);
      toggle.onclick = () => {
        if(drawer)options(r);
        send(r.id,{enabled:!r.enabled});
      };
    }
    let empty = list.querySelector(".empty");
    if (!count && !empty) list.append(el("p","No matching sources.","empty"));
    if (count) empty?.remove();
  }
  async function refresh() {
    if (!live() || busy.size) return;
    const version = ++sequence;
    try {
      const data = await api("/api/sources");
      if (version !== sequence || !live()) return;
      const first = !snapshot;
      snapshot = data;
      if (first) data.sources.sort((a,b) => Number(issue(b))-Number(issue(a)) || a.group.localeCompare(b.group) || a.label.localeCompare(b.label));
      render();
    } catch (error) { message.textContent = error.message; }
  }
  async function send(id, command) {
    if (busy.has(id) || !live()) return;
    sequence++;
    busy.add(id);
    if (!queue) message.textContent = "";
    render();
    try {
      const data = await api("/api/sources",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,...command})});
      const item = data.sources.find(r=>r.id === id);
      const index = snapshot.sources.findIndex(r=>r.id === id);
      snapshot.sources[index] = item;
      snapshot.time=data.time;
      if (!queue) message.textContent = item.label+" · "+item.group+" · "+(command.check ?
        item.test?.ok ? "Check passed" : "Check failed · "+(item.test?.detail || "Cancelled")+(item.enabled ? " · Turn off to stop requests" : "") :
        command.policy ? "Policy saved" : command.backup!=null ? "History permission saved" : item.enabled ? "Enabled" : "Automatic pulls stopped");
      if (!command.check && !command.policy) await poll();
      return true;
    } catch (error) { message.textContent = error.message; }
    finally {
      busy.delete(id);
      render();
    }
  }
  const canRecheck = r => r.enabled && !r.checking && !(r.policy?.retryAt>snapshot.time);
  retry.onclick = () => checkBatch(true);
  run.onclick = () => checkBatch(false);
  async function checkBatch(issuesOnly) {
    if (queue) {
      queue.length = 0;
      run.disabled = true;
      return;
    }
    queue = snapshot.sources.filter(r=>canRecheck(r)&&(!issuesOnly||issue(r))).map(r=>r.id);
    remaining = queue.length;
    message.textContent = "Checking "+remaining+" feeds. Off feeds and retry delays are skipped.";
    async function worker() {
      while (queue.length && live()) {
        await send(queue.shift(),{check:true});
        remaining--;
        render();
      }
    }
    await Promise.all([worker(),worker(),worker()]);
    queue = null;
    message.textContent = remaining ? "Checks stopped." : "Checks complete.";
    render();
    await refresh();
  };
  search.oninput = filter.onchange = render;
  retry.disabled = run.disabled = true;
  refresh();
  const timer = setInterval(() => {
    if (!live()) clearInterval(timer);
    else if (!queue && !document.hidden) refresh();
  },5000);
}
