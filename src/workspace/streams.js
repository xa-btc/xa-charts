import {meterForRequest} from "../source-controls.js";
import { requireThat as check, positive } from "./core.mjs";
import {bins,flowView} from "./flow-view.mjs";
const endpoints = {
  Coinbase: "wss://advanced-trade-ws.coinbase.com",
  Binance: "wss://stream.binance.com:9443",
  "Binance.US": "wss://stream.binance.us:9443",
  "Binance-Perp": "wss://fstream.binance.com",
};
export function liveMarket(venue, product, recorder) {
  let generation=0;
  const id = product.id,
    coin = venue === "Coinbase",
    perp = venue === "Binance-Perp";
  const seen = new Set(),
    prints = [],
    sequences = new Map();
  const book = { bid: new Map(), ask: new Map() };
  let bookTime = 0,
    trimmed = 0, gap = false;
  let pending=[],ordinal=0,bookSeq,bookSteps=0,acceptedTime,firstTradeTime;
  function disconnect(now=Date.now()) {
    if(bookTime||sequences.size)recorder?.gap("Stream interrupted",now);
    generation++;pending=[];bookSeq=undefined;bookSteps=0;
    if (prints.length) gap = true;
    sequences.clear();
    bookTime = 0;
    book.bid.clear();
    book.ask.clear();
  }
  function levels(side, p, q) {
    check(
      Object.hasOwn(book, side) &&
        positive(+p) &&
        Number.isFinite(+q) &&
        +q >= 0,
      "Invalid level",
    );
    if (+q === 0) book[side].delete(+p);
    else book[side].set(+p, +q);
  }
  function checkpoint(now,seq,snapshot,updates,time){
    bookSeq=seq;
    if(!recorder?.on())return;
    if(snapshot||bookSteps++%500===0){
      const all=[];
      for(const side of ["bid","ask"])for(const [p,q] of book[side])all.push([side,p,q]);
      recorder.book({snapshot:true,seq,levels:all,time},now);
    }else recorder.book({snapshot:false,seq,levels:updates,time},now);
  }
  function trade(rawId, time, price, size, aggressor) {
    const seq = Number(rawId),
      key = String(rawId);
    if (seen.has(key)) return;
    check(
      Number.isSafeInteger(seq) &&
        positive(+time) &&
        positive(+price) &&
        positive(+size),
      "Invalid trade",
    );
    seen.add(key);
    prints.push({
      id: key,ordinal:++ordinal,arrived:acceptedTime,
      seq,
      time: +time,
      price: +price,
      ticks: Math.round(+price / product.tick),
      size: +size,
      aggressor,
    });
    recorder?.trade(prints.at(-1),acceptedTime);
    firstTradeTime??=+time;
    if (prints.length > 5000) {
      seen.delete(prints.shift().id);
      trimmed++;
    }
  }
  function accept(m,now=Date.now()){
    acceptedTime=now;
    try{return apply(m,now);}
    catch(e){disconnect(now);throw e;}
  }
  function apply(m, now) {
    const before = prints.length + trimmed, previous = bookTime;
    if (coin) {
      if (m.type === "error") throw Error("Subscription rejected");
      const channel = m.channel;
      if (!["l2_data", "market_trades"].includes(channel)) return;
      const last = sequences.get(channel);
      if (last != null && m.sequence_num <= last) return;
      if(channel==="l2_data"&&last==null&&m.sequence_num>0){
        check(Number.isSafeInteger(m.sequence_num)&&pending.length<64,"No initial snapshot");
        pending.push(m);return false;
      }
      check(
        Number.isSafeInteger(m.sequence_num) &&
          (last == null ? m.sequence_num === 0 : m.sequence_num === last + 1),
        "Gap in " + channel,
      );
      sequences.set(channel, m.sequence_num);
      for (const event of m.events) {
        if (channel === "l2_data" && event.product_id === id) {
          if (event.type === "snapshot") {
            generation++;
            book.bid.clear();
            book.ask.clear();
          } else check(bookTime > 0, "Waiting for initial depth");
          const updates=event.updates.map(level=>[
            level.side==="offer"?"ask":level.side,+level.price_level,+level.new_quantity
          ]);
          for(const update of updates)levels(...update);
          const stamp=Date.parse(m.timestamp);
          checkpoint(now,m.sequence_num,event.type==="snapshot",updates,Number.isFinite(stamp)?stamp:now);
          bookTime = now;
        }
        if (channel === "market_trades")
          for (const t of event.trades.toSorted((a,b)=>Number(a.trade_id)-Number(b.trade_id)))
            if (t.product_id === id)
              trade(
                t.trade_id,
                Date.parse(t.time),
                t.price,
                t.size,
                { BUY: "sell", SELL: "buy" }[t.side] ?? "unknown",
              );
      }
      if(channel==="l2_data"&&pending.length){
        const buffered=pending.sort((a,b)=>a.sequence_num-b.sequence_num);
        pending=[];
        for(const message of buffered)apply(message,now);
      }
    } else {
      const row = m.data;
      if (!row) return;
      if (row.s && row.s !== id) return;
      if (m.stream.endsWith("@trade") || m.stream.endsWith("@aggTrade")) {
        trade(
          perp ? row.a : row.t,
          row.T,
          row.p,
          row.q,
          typeof row.m === "boolean" ? (row.m ? "sell" : "buy") : "unknown",
        );
      } else if (m.stream.includes("@depth20")) {
        const seq = row.lastUpdateId ?? row.u;
        check(Number.isSafeInteger(seq), "Invalid depth update");
        if ((sequences.get("depth") ?? -1) >= seq) return;
        sequences.set("depth", seq);
        book.bid.clear();
        book.ask.clear();
        for (const [p, q] of row.bids ?? row.b) levels("bid", p, q);
        for (const [p, q] of row.asks ?? row.a) levels("ask", p, q);
        checkpoint(now,seq,true,null,Number.isSafeInteger(row.E)?row.E:now);
        bookTime = now;
      }
    }
    return prints.length + trimmed > before || bookTime !== previous;
  }
  function read(n, width, from, to, now = Date.now(),options={}) {
    const issues = [],
      out = { issues, time: now, tick: product.tick, trimmed,storage:recorder?.status(),
        depthType:coin?"Sequenced L2 · displayed bins limited to 30":"Top 20 snapshots · partial depth",
        depthSequence:bookSeq,bookTime:bookTime||null,market:id };
    if (gap) issues.push("Trade history may contain a gap after reconnect");
    if (perp) issues.push("Aggregated trades");
    if (!bookTime || now - bookTime > 12000)
      issues.push("Waiting for fresh depth");
    else {
      let bid=-Infinity,ask=Infinity;
      for(const p of book.bid.keys())bid=Math.max(bid,p);
      for(const p of book.ask.keys())ask=Math.min(ask,p);
      if(bid>=ask)throw Error("Crossed book");
      for(const side of ["bid","ask"])out[side]=bins(book[side],side,product.tick,width);
    }
    out.generation=generation;
    if(options.bookOnly)return out;
    if(options.recentOnly)return {...out,prints:prints.filter(p=>p.time>=from&&p.time<to)};
    const offset=from<=firstTradeTime?trimmed:0;
    Object.assign(out,flowView(prints,n,width,from,to,{...options,tick:product.tick,offset}));
    return out;
  }
  return { accept, read, disconnect };
}
export function streams(archive) {
  const sessions = new Map();
  const stop = new Map();
  const read = (venue, product, n, width, from = 0, to = Infinity,options={}) => {
    check(
      Object.hasOwn(endpoints, venue) &&
        product &&
        /^[A-Za-z0-9.-]+$/.test(product.id) &&
        positive(product.tick),
      "Live depth unavailable for this market",
    );
    check(
      [n, width].every(
        (k) => Number.isSafeInteger(k) && k > 0 && k <= 1000000,
      ) &&
        from >= 0 &&
        from < to,
      "Invalid range or bucket size",
    );
    let generation=0;
  const id = product.id,
      key = venue + "/" + id;
    if (!sessions.has(key)) {
      check(sessions.size < 6, "Six simultaneous live order books allowed");
      const ticker = id.toLowerCase(),
        url =
          endpoints[venue] +
          (venue === "Coinbase"
            ? ""
            : "/stream?streams=" +
              ticker +
              "@depth20@100ms/" +
              ticker +
              (venue === "Binance-Perp" ? "@aggTrade" : "@trade"));
      const meter=meterForRequest();
      const recorder=archive?.capture(venue,product);
      const model = liveMarket(venue, product,recorder);
      let release, socket,
        last = Date.now(),
        attempt = 0,
        state = "Connecting",
        retryAt = 0,
        heard;
      const reconnect = (reason) => {
        const old = socket;
        socket = null;
        release?.();
        old?.close();
        model.disconnect();
        state = reason + " · reconnecting";
        const delay = Math.min(30000, 1000 * 2 ** Math.min(5,attempt++));
        retryAt = Date.now() + Math.round(delay * (0.8 + Math.random() * 0.2));
      };
      function connect() {
        heard = Date.now();
        state = "Connecting";
        let ws;
        try { ws=socket=new WebSocket(url); }
        catch { reconnect("Could not open stream");return; }
        const dropSocket=meter?.socket(),dropTopics=meter?.topics(venue==="Coinbase"?3:2);
        release=()=>{dropSocket?.();dropTopics?.();};
        ws.onopen = () => {
          if (socket !== ws) return;
          if (venue === "Coinbase")
            for (const channel of ["level2", "market_trades", "heartbeats"])
              ws.send(
                JSON.stringify({
                  type: "subscribe",
                  product_ids: [id],
                  channel,
                }),
              );
        };
        ws.onmessage = (e) => {
          if (socket !== ws) return;
          try {
            meter?.message(Buffer.byteLength(e.data));
            const fresh = model.accept(JSON.parse(e.data));
            heard = Date.now();
            if (fresh) {
              state = "Streaming";
              attempt = 0;
            }
          } catch (err) {
            reconnect(err.message);
          }
        };
        ws.onclose = () => {
          if (socket === ws) reconnect("Disconnected");
        };
        ws.onerror = () => {
          if (socket === ws) reconnect("Connection error");
        };
      }
      function close() {
        recorder?.close();
        clearInterval(timer);
        sessions.delete(key);
        stop.delete(key);
        const old = socket;
        socket = null;
        release?.();
        old?.close();
      }
      stop.set(key,close);
      const timer = setInterval(() => {
        if (Date.now() - last > 8000) return close();
        if (socket && Date.now() - heard > 18000) reconnect("No heartbeat");
        if (!socket && Date.now() >= retryAt) connect();
      }, 1000);
      timer.unref();
      sessions.set(key, (n, width, from, to,options) => {
        last = Date.now();
        try {
          return { ...model.read(n,width,from,to,last,options), state };
        } catch (e) {
          reconnect(e.message);
        }
        return { time: last, state, issues: [], tick: product.tick };
      });
      connect();
    }
    return sessions.get(key)(n,width,from,to,options);
  };
  read.restart=key=>stop.get(key)?.();
  read.stop = venue => {
    archive?.stopVenue(venue);
    for (const [key,close] of stop) if (key.startsWith(venue+"/")) close();
  };
  return read;
}
