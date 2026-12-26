import {
  D,
  dec,
  normalize,
  currency,
  currencyRate,
  units,
  hold,
  projection,
  applyExecution,
  reserved,
} from "./settlement.js";
import { createHash } from "node:crypto";

import { requireThat as check } from "./core.mjs";
function number(x, min = 0, max = 1e12) {
  check(
    ["string", "number"].includes(typeof x) &&
      String(x).length <= 40 &&
      /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d{1,2})?$/i.test(String(x)),
    "Enter a nonnegative decimal",
  );
  const v = dec(x);
  check(
    v.gte(min) && v.lte(max) && v.dp() <= 16,
    "Amount outside allowed range",
  );
  return v;
}
const amount = (x) => number(x, 1e-16);
export function ledger(
  db,
  scanner,
  clock = Date.now,
  conversion,
  products = () => [],
) {
  db.exec(`CREATE TABLE IF NOT EXISTS next_accounts(id TEXT PRIMARY KEY,name TEXT UNIQUE COLLATE NOCASE,revision INTEGER,body TEXT);
 CREATE TABLE IF NOT EXISTS next_journal(seq INTEGER PRIMARY KEY,account TEXT,command TEXT,signature TEXT,time INTEGER,kind TEXT,body TEXT, UNIQUE(account,command));
 CREATE TABLE IF NOT EXISTS next_bookmarks(account TEXT PRIMARY KEY,rev INTEGER,seq INTEGER,projection TEXT,checksum TEXT);
 CREATE TABLE IF NOT EXISTS next_equity(account TEXT,slot INTEGER,stamp INTEGER,equity TEXT,PRIMARY KEY(account,slot)) WITHOUT ROWID;
 CREATE TABLE IF NOT EXISTS next_notes(account TEXT,seq INTEGER,note TEXT,PRIMARY KEY(account,seq));`);
  const read = db.prepare("SELECT * FROM next_accounts WHERE id=?");
  const pending = new Set();
  const interested = new Map();
  const quoteIssues = new Map();
  let firstExpiry = Infinity;
  const seal = (body) => createHash("sha256").update(body).digest("hex");
  const bookmark = db.prepare(
    "INSERT OR REPLACE INTO next_bookmarks VALUES(?,?,?,?,?)",
  );
  const accounts = db.prepare("SELECT * FROM next_accounts");
  const latest = db.prepare(
    "SELECT seq,body FROM next_journal WHERE account=? AND kind<>'archived' ORDER BY seq DESC LIMIT 1",
  );
  const blocked = new Set();
  function reconcile() {
    for (const row of accounts.all()) {
      const last = latest.get(row.id),
        saved = db
          .prepare("SELECT * FROM next_bookmarks WHERE account=?")
          .get(row.id);
      if (!last) {
        blocked.add(row.id);
        continue;
      }
      try {
        const event = JSON.parse(last.body);
        if (saved) {
          check(
            last.seq === saved.seq &&
              saved.checksum === seal(saved.projection) &&
              (!event.stateHash || event.stateHash === saved.checksum),
            "Journal and account do not agree",
          );
          const account = JSON.parse(saved.projection);
          check(
            account.id === row.id && account.revision === saved.rev,
            "Invalid saved balance",
          );
          if (saved.projection !== row.body || saved.rev !== row.revision)
            db.prepare(
              "UPDATE next_accounts SET body=?,revision=? WHERE id=?",
            ).run(saved.projection, saved.rev, row.id);
        } else {
          const a = normalize(JSON.parse(row.body));
          check(
            !event.stateHash &&
              a.revision === row.revision &&
              a.cash === event.cash &&
              a.realized === event.realized,
            "Missing trusted simulator checkpoint",
          );
          const text = JSON.stringify(a);
          db.prepare("UPDATE next_accounts SET body=? WHERE id=?").run(
            text,
            a.id,
          );
          bookmark.run(a.id, a.revision, last.seq, text, seal(text));
        }
      } catch {
        blocked.add(row.id);
      }
    }
  }
  reconcile();
  function refresh() {
    pending.clear();
    interested.clear();
    firstExpiry = Infinity;
    function watch(market, id) {
      pending.add(market);
      if (!interested.has(market)) interested.set(market, new Set());
      interested.get(market).add(id);
    }
    for (const row of accounts.all()) {
      if (blocked.has(row.id)) continue;
      const a = JSON.parse(row.body);
      for (const o of a.orders) {
        watch(o.market, a.id);
        if (o.expires) firstExpiry = Math.min(firstExpiry, o.expires);
      }
      for (const [market, p] of Object.entries(a.positions))
        if (+p.qty < 0) watch(market, a.id);
    }
    for (const [id, errors] of quoteIssues) {
      for (const market of errors.keys())
        if (!interested.get(market)?.has(id)) errors.delete(market);
      if (!errors.size) quoteIssues.delete(id);
    }
  }
  refresh();
  const quote = (market) => {
    const q = scanner.markets.get(market),
      now = clock();
    return q && q.time <= now + 1000 && now - q.time <= 30000 && q.price > 0
      ? q
      : null;
  };
  const mark = (a) => projection(a, quote, conversion, clock);
  const execution = (a, o, q, forced = false) =>
    applyExecution(
      a,
      o,
      q,
      scanner.books?.get(o.market),
      clock,
      quote,
      conversion,
      forced,
    );
  function commit(a, kind, id, signature, details) {
    normalize(a);
    a.revision++;
    const { equity } = mark(a),
      text = JSON.stringify(a),
      stateHash = seal(text);
    const result = db
      .prepare(
        "INSERT INTO next_journal(account,command,signature,time,kind,body) VALUES(?,?,?,?,?,?)",
      )
      .run(
        a.id,
        id,
        signature,
        clock(),
        kind,
        JSON.stringify({
          ...details,
          stateHash,
          revision: a.revision,
          commandId: id,
          ...(kind === "fill" || kind === "partial" || kind === "close-out"
            ? { fillId: a.id + "/" + id }
            : {}),
          equity,
          cash: a.cash,
          realized: a.realized,
        }),
      );
    db.prepare(
      "INSERT INTO next_accounts VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body,revision=excluded.revision",
    ).run(a.id, a.name, a.revision, text);
    bookmark.run(
      a.id,
      a.revision,
      Number(result.lastInsertRowid),
      text,
      stateHash,
    );
  }
  function transaction(fn) {
    const before = db.prepare("SELECT total_changes() n").get().n;
    db.exec("SAVEPOINT ledger_command");
    try {
      const result = fn();
      db.exec("RELEASE ledger_command");
      return result;
    } catch (e) {
      db.exec("ROLLBACK TO ledger_command;RELEASE ledger_command");
      throw e;
    } finally {
      if (before !== db.prepare("SELECT total_changes() n").get().n) refresh();
    }
  }
  function archive(c, a) {
    check(
      typeof c.market === "string" &&
        /^[^/]+\/[A-Z0-9.]+-[A-Z0-9.]+$/.test(c.market),
      "Invalid archive market",
    );
    check(
      Array.isArray(c.fills) && c.fills.length > 0 && c.fills.length <= 60,
      "The legacy simulator keeps up to 60 fills",
    );
    const seen = new Map();
    for (const f of c.fills) {
      check(
        Number.isSafeInteger(f.time) &&
          f.time <= clock() &&
          f.time > 0 &&
          Number.isFinite(f.qty) &&
          f.qty !== 0 &&
          Number.isFinite(f.price) &&
          f.price > 0,
        "Invalid archived trade",
      );
      const event = {
        market: c.market,
        time: f.time,
        qty: Math.abs(f.qty),
        side: f.qty > 0 ? "buy" : "sell",
        price: f.price,
      };
      const signature = JSON.stringify(event),
        occurrence = seen.get(signature) ?? 0;
      seen.set(signature, occurrence + 1);
      const key =
        "archived/" +
        createHash("sha256").update(signature).digest("hex") +
        "/" +
        occurrence;
      db.prepare(
        "INSERT OR IGNORE INTO next_journal(account,command,signature,time,kind,body) VALUES(?,?,?,?,?,?)",
      ).run(a.id, key, signature, f.time, "archived", signature);
    }
    return { id: a.id };
  }
  function performance(id) {
    check(!!read.get(id), "Unknown account");
    let peak = 0,
      drawdown = 0,
      prior = 0,
      wins = 0,
      losses = 0,
      gains = 0,
      loss = 0,
      missing = 0,
      count = 0;
    const samples = [];
    let journalCount = 0;
    for (const row of db
      .prepare(
        `SELECT seq,time,kind,body FROM next_journal WHERE account=? AND kind IN ('deposit','fill','partial','borrow','close-out')
          UNION ALL SELECT null,stamp,'mark',json_object('equity',equity) FROM next_equity WHERE account=? ORDER BY time,seq`,
      )
      .iterate(id, id)) {
      const event = JSON.parse(row.body),
        equity = event.equity;
      if (equity == null) missing++;
      else {
        peak = Math.max(peak, +equity);
        if (peak > 0) drawdown = Math.max(drawdown, 1 - equity / peak);
      }
      if (event.closed != null ? +event.closed > 0 : event.side === "sell") {
        const result =
          event.pnlUsd != null
            ? dec(event.pnlUsd)
            : dec(event.realized).minus(prior);
        if (result.gt(0)) {
          wins++;
          gains += +result;
        }
        if (result.lt(0)) {
          losses++;
          loss -= +result;
        }
      }
      if (row.kind !== "mark") {
        prior = event.realized;
        journalCount++;
      }
      count++;
      samples.push({
        time: row.time,
        seq: row.seq,
        equity: equity == null ? null : +equity,
      });
      if (samples.length > 2048) {
        const compact = [samples[0]];
        for (let i = 1; i < 2048; i += 8) {
          const part = samples.slice(i, Math.min(i + 8, 2048));
          const known = part.filter((p) => p.equity != null);
          const min = known.reduce(
            (m, p) => (!m || p.equity < m.equity ? p : m),
            null,
          );
          const max = known.reduce(
            (m, p) => (!m || p.equity > m.equity ? p : m),
            null,
          );
          const gap = part.find((p) => p.equity == null);
          compact.push(
            ...part.filter((p) => p === min || p === max || p === gap),
          );
        }
        samples.splice(0, 2048, ...compact);
      }
    }
    return {
      samples,
      count: journalCount,
      pointCount: count,
      peak,
      drawdown,
      missing,
      wins,
      losses,
      factor: loss ? gains / loss : null,
    };
  }
  function command(c) {
    check(
      typeof c.request === "string" && /^[\w-]{1,80}$/.test(c.request),
      "Missing request ID",
    );
    const id = c.kind === "create" ? c.request : c.account;
    check(typeof id === "string", "Select account");
    check(!blocked.has(id), "Simulator paused · journal mismatch");
    const signature = JSON.stringify(c);
    return transaction(() => {
      const duplicate = db
        .prepare(
          "SELECT signature FROM next_journal WHERE account=? AND command=?",
        )
        .get(id, c.request);
      if (duplicate) {
        check(duplicate.signature === signature, "Request ID already used");
        return { id };
      }
      if (c.kind === "create") {
        const name = c.name?.trim();
        check(name && name.length <= 50, "Enter an account name");
        const cash = amount(c.amount).toString();
        const mode = c.mode ?? "cash";
        check(
          ["cash", "margin", "multi"].includes(mode),
          "Invalid simulator type",
        );
        const initial = number(c.initial ?? 50, 10, 100).toString();
        const maintenance = number(c.maintenance ?? 25, 1, 100).toString();
        const borrow = number(c.borrow ?? 0, 0, 100).toString();
        if (mode === "margin")
          check(
            dec(initial).gt(maintenance),
            "Initial margin must exceed maintenance",
          );
        commit(
          {
            id,
            name,
            cash,
            mode,
            initial,
            maintenance,
            borrow,
            borrowFees: "0",
            wallets: { USD: cash },
            capital: cash,
            orders: [],
            positions: {},
            realized: "0",
            fees: "0",
            revision: 0,
          },
          "deposit",
          c.request,
          signature,
          { amount: cash },
        );
        return { id };
      }
      const row = read.get(id);
      check(
        row && row.revision === c.revision,
        "Stale ticket. Refresh your paper account.",
      );
      const a = normalize(JSON.parse(row.body));
      if (c.kind === "convert") {
        const { from, to } = c;
        check(
          a.mode === "multi" &&
            units.includes(from) &&
            units.includes(to) &&
            from !== to,
          "Choose two supported currencies in a multi-currency account",
        );
        const price = clock(),
          source = currencyRate(from, price, conversion),
          target = currencyRate(to, price, conversion);
        check(source && target, "No fresh settlement conversion");
        const debit = amount(c.amount);
        check(
          dec(a.wallets[from] ?? 0)
            .minus(reserved(a, null, from))
            .gte(debit),
          "Insufficient free cash",
        );
        const value = debit.mul(source.rate).div(target.rate);
        const places = to === "KRW" ? 0 : 12;
        const rounded = value.toDecimalPlaces(places);
        const credit = value
          .minus(rounded)
          .abs()
          .lte(D.min("1e-8", value.mul("2e-16")))
          ? rounded
          : value.toDecimalPlaces(places, D.ROUND_DOWN);
        check(credit.gt(0), "Conversion rounds to zero");
        a.wallets[from] = dec(a.wallets[from]).minus(debit).toString();
        a.wallets[to] = dec(a.wallets[to] ?? 0)
          .plus(credit)
          .toString();
        a.cash = a.wallets.USD;
        commit(a, "convert", c.request, signature, {
          from,
          to,
          debit,
          credit,
          source,
          target,
        });
        return { id };
      }
      if (c.kind === "archive") return archive(c, a);
      if (c.kind === "note") {
        check(
          typeof c.text === "string" &&
            c.text.length <= 1000 &&
            db
              .prepare("SELECT 1 FROM next_journal WHERE account=? AND seq=?")
              .get(a.id, c.seq),
          "Unknown entry",
        );
        db.prepare("INSERT OR REPLACE INTO next_notes VALUES(?,?,?)").run(
          a.id,
          c.seq,
          c.text,
        );
        return { id };
      }
      if (c.kind === "cancel") {
        const o = a.orders.find((o) => o.id === c.order);
        check(o, "Order no longer open");
        a.orders = a.orders.filter(
          (v) => v.id !== o.id && (!o.group || o.group !== v.group),
        );
        commit(a, "cancel", c.request, signature, o);
        return { id };
      }
      check(["amend", "order"].includes(c.kind), "Invalid simulated operation");
      const amend = c.kind === "amend";
      const old = amend ? a.orders.find((o) => o.id === c.order) : null;
      if (amend) {
        check(
          old &&
            old.market === c.market &&
            !a.orders.some((v) => siblings(old, v) && v.triggered),
          "Order no longer editable",
        );
        a.orders = a.orders.filter(
          (o) => o !== old && (!old.group || o.group !== old.group),
        );
        check(
          old.side === c.side && (old.group ? "bracket" : old.type) === c.type,
          "Preserve order side and type when amending",
        );
      }
      check(
        [
          "market",
          "limit",
          "stop",
          "bracket",
          "stop-limit",
          "trailing",
        ].includes(c.type) && ["buy", "sell"].includes(c.side),
        "Invalid paper order",
      );
      check(
        typeof c.market === "string" &&
          /^[^/]+\/[A-Z0-9.]+-[A-Z0-9.]+$/.test(c.market) &&
          (currency(c.market) === "USD" ||
            (a.mode === "multi" && units.includes(currency(c.market)))),
        "Cash account requires a USD pair",
      );
      const unit = currency(c.market),
        q = quote(c.market);
      check(q, "Waiting for a fresh price");
      check(
        currencyRate(unit, clock(), conversion),
        "No fresh settlement conversion",
      );
      const [venue, pair] = c.market.split("/");
      const product = products(venue)?.find((p) => p.pair === pair);
      const tick = product?.tick > 0 ? product.tick : null;
      const offTick = (price) => tick && !price.mod(tick).isZero();
      const level = (x) => {
        const v = amount(x);
        check(!offTick(v), "Price is off tick");
        return v.toString();
      };
      const qty = amount(c.qty);
      const step = product?.quantityStep ?? product?.baseIncrement;
      if (step > 0) check(qty.mod(step).isZero(), "Check quantity increment");
      const tif = c.tif ?? "GTC";
      check(["GTC", "GTD", "IOC"].includes(tif), "Unsupported time in force");
      if (tif === "GTD")
        check(
          Number.isSafeInteger(c.expires) && c.expires > clock(),
          "Choose a future expiration",
        );
      if (tif === "IOC")
        check(
          ["limit", "market"].includes(c.type),
          "Immediate or cancel is supported for market and limit orders",
        );
      const order = {
        id: old?.group ?? old?.id ?? c.request,
        market: c.market,
        type: c.type,
        side: c.side,
        qty: qty.toString(),
        fee: number(c.fee, 0, 500).toString(),
        slippage: number(c.slippage, 0, 500).toString(),
        time: clock(),
        hold: "0",
        tick,
        reduceOnly: c.reduceOnly === true || c.type === "bracket",
        tif,
        ...(tif === "GTD" ? { expires: c.expires } : {}),
      };
      check(
        !a.orders.some(
          (v) =>
            v.id === order.id ||
            (order.type === "bracket" && v.id === order.id + "-stop"),
        ),
        "Duplicate order",
      );
      const position = dec(a.positions[c.market]?.qty ?? 0);
      if (order.reduceOnly) {
        check(
          position.mul(order.side === "sell" ? 1 : -1).gte(qty),
          "Insufficient reducible position",
        );
        const other = a.orders.filter(
          (o) => o.market === c.market && o.reduceOnly && o.side === order.side,
        );
        const grouped = new Map(other.map((o) => [o.group ?? o.id, o.qty]));
        check(
          [...grouped.values()]
            .reduce((n, v) => n.plus(v), qty)
            .lte(position.abs()),
          "Insufficient free position",
        );
      }
      if (c.maxFill) {
        order.maxFill = amount(c.maxFill).toString();
        if (step > 0)
          check(
            dec(order.maxFill).mod(step).eq(0),
            "Check partial quantity increment",
          );
      }
      if (order.type === "market") {
        const part = order.maxFill && qty.gt(order.maxFill);
        check(
          !part || tif === "IOC",
          "A capped market order needs immediate or cancel",
        );
        const result = execution(
          a,
          { ...order, qty: part ? order.maxFill : order.qty },
          q,
        );
        commit(a, "fill", c.request, signature, {
          ...result,
          canceledQty: part ? qty.minus(order.maxFill) : 0,
        });
        return { id };
      }
      if (order.type === "trailing") {
        order.trail = level(c.trail);
        order.anchor = String(q.price);
        order.trigger = level(
          dec(q.price)
            .plus(dec(order.trail).mul(order.side === "sell" ? -1 : 1))
            .toString(),
        );
      } else order.trigger = level(c.trigger);
      if (order.type === "stop-limit") order.limit = level(c.limit);
      order.hold = hold(order, a);
      if (order.type === "bracket") {
        const sell = order.side === "sell";
        check(
          sell
            ? amount(c.stop).lt(q.price) && dec(order.trigger).gt(q.price)
            : amount(c.stop).gt(q.price) && dec(order.trigger).lt(q.price),
          "Put stop and target on opposite sides of last",
        );
        order.type = "limit";
        order.group = order.id;
        const stopOrder = {
          ...order,
          id: order.id + "-stop",
          type: "stop",
          trigger: level(c.stop),
        };
        stopOrder.hold = hold(stopOrder, a);
        a.orders.push(stopOrder);
      }
      a.orders.push(order);
      if (!order.reduceOnly || a.mode !== "margin") {
        const funds = mark(a).balances.find((v) => v.unit === unit);
        check(
          funds &&
            funds.free.gte(0) &&
            (a.mode === "margin" || reserved(a, c.market).lte(position)),
          "Insufficient free funds or quantity",
        );
      }
      commit(a, amend ? "amend" : "submit", c.request, signature, {
        ...order,
        stop: c.stop,
      });
      if (tif === "IOC")
        processOrder(
          a,
          order,
          { ...q, time: Math.max(q.time, order.time) },
          true,
        );
      return { id };
    });
  }
  function siblings(o, v) {
    return v.id === o.id || (o.group && v.group === o.group);
  }
  function remove(a, o, kind, extra = {}) {
    const cancelled = a.orders.filter((v) => siblings(o, v)).map((v) => v.id);
    a.orders = a.orders.filter((v) => !siblings(o, v));
    commit(a, kind, kind + "/" + a.revision + "/" + o.id, "engine", {
      ...o,
      cancelled,
      ...extra,
    });
  }
  function processOrder(a, o, q, immediate = false) {
    if (o.expires && o.expires <= clock()) return remove(a, o, "expired");
    if (
      q.time < o.time ||
      !a.orders.includes(o) ||
      (o.lastTime != null && q.time <= o.lastTime)
    )
      return;
    const buy = o.side === "buy",
      price = dec(q.price);
    if (
      o.type === "trailing" &&
      !o.triggered &&
      (buy ? price.lt(o.anchor) : price.gt(o.anchor))
    ) {
      o.anchor = price.toString();
      o.trigger = price.plus(dec(o.trail).mul(buy ? 1 : -1)).toString();
      o.hold = hold(o, a);
      o.lastTime = q.time;
      commit(a, "trail", "trail/" + a.revision + "/" + o.id, "engine", o);
      return;
    }
    const stop = o.type !== "limit";
    const reached = stop === buy ? price.gte(o.trigger) : price.lte(o.trigger);
    if (!o.triggered && !reached) {
      if (immediate)
        remove(a, o, "cancel", { reason: "Immediate limit not reached" });
      return;
    }
    if (stop && !o.triggered) {
      o.triggered = true;
      commit(a, "trigger", "trigger/" + a.revision + "/" + o.id, "engine", {
        ...o,
        quoteTime: q.time,
      });
    }
    const original = a.orders;
    a.orders = original.filter((v) => !siblings(o, v));
    const part = o.maxFill && dec(o.qty).gt(o.maxFill);
    const qty = part ? o.maxFill : o.qty,
      remaining = dec(o.qty).minus(qty);
    if (part && !immediate) {
      for (const v of original.filter((v) => siblings(o, v))) {
        const next = { ...v, qty: remaining.toString(), lastTime: q.time };
        next.hold = hold(next, a);
        a.orders.push(next);
      }
    }
    let result;
    try {
      result = execution(a, { ...o, qty }, q);
    } catch (e) {
      a.orders = original;
      if (e.message === "No fresh settlement conversion") return;
      if (!e.message.startsWith("Insufficient")) throw e;
      return remove(a, o, "rejected", { error: e.message });
    }
    if (!result) {
      a.orders = original;
      if (immediate)
        remove(a, o, "cancel", { reason: "No eligible limit fill" });
      return;
    }
    const cancelled = original
      .filter((v) => v.id !== o.id && !a.orders.some((r) => r.id === v.id))
      .map((v) => v.id);
    commit(
      a,
      part ? "partial" : "fill",
      "fill/" + o.id + "/" + a.revision,
      "engine",
      { ...result, cancelled, remaining: remaining.toString() },
    );
    if (immediate && part)
      commit(a, "cancel", "remainder/" + a.revision + "/" + o.id, "engine", {
        ...o,
        qty: remaining.toString(),
        reason: "Immediate remainder",
      });
  }
  function maintain(a, now) {
    if (a.mode !== "margin") return;
    for (const [market, p] of Object.entries(a.positions)) {
      if (!dec(p.qty).lt(0)) continue;
      const hours = Math.floor((now - p.borrowAt) / 3600000);
      if (hours >= 1 && +a.borrow > 0) {
        const charge = dec(p.basis)
          .abs()
          .mul(a.borrow)
          .mul(hours)
          .div(876000)
          .toDecimalPlaces(12, D.ROUND_UP);
        p.borrowAt += hours * 3600000;
        a.wallets.USD = a.cash = dec(a.cash).minus(charge).toString();
        a.borrowFees = dec(a.borrowFees).plus(charge).toString();
        a.realized = dec(a.realized).minus(charge).toString();
        commit(a, "borrow", "borrow/" + a.revision, "engine", {
          market,
          hours,
          charge,
        });
      }
    }
    const m = mark(a);
    if (m.equity == null || !m.maintenance.gt(0) || m.equity.gt(m.maintenance))
      return;
    const cancelled = a.orders.map((o) => o.id);
    a.orders = [];
    for (const { market, qty } of m.positions.sort((u, v) =>
      u.market.localeCompare(v.market),
    )) {
      const o = {
        id: "force/" + a.revision,
        market,
        qty: dec(qty).abs().toString(),
        side: dec(qty).lt(0) ? "buy" : "sell",
        type: "market",
        fee: 0,
        slippage: 0,
        reduceOnly: true,
      };
      const result = execution(a, o, quote(market), true);
      commit(a, "close-out", o.id, "engine", {
        ...result,
        cancelled,
        reason: "Maintenance threshold",
      });
    }
  }
  function observe(market, q) {
    if (
      !pending.has(market) ||
      !q ||
      quote(market)?.time !== q.time ||
      quote(market)?.price !== q.price
    )
      return;
    for (const id of [...interested.get(market)]) {
      try {
        const row = read.get(id);
        if (!row || blocked.has(id)) continue;
        const a = normalize(JSON.parse(row.body));
        if (
          !a.orders.some((o) => o.market === market) &&
          !(a.mode === "margin" && a.positions[market])
        )
          continue;
        transaction(() => {
          maintain(a, clock());
          for (const candidate of [...a.orders]) {
            if (candidate.market !== market) continue;
            const o = a.orders.find((v) => v.id === candidate.id);
            if (o) processOrder(a, o, q);
          }
        });
        const errors = quoteIssues.get(id);
        if (errors?.delete(market) && !errors.size) quoteIssues.delete(id);
      } catch (error) {
        // One failed account transaction must not skip the remaining accounts on this quote.
        if (!quoteIssues.has(id)) quoteIssues.set(id, new Map());
        quoteIssues.get(id).set(market, error.message);
      }
    }
  }
  const equityPoint = db.prepare(
    "INSERT OR IGNORE INTO next_equity VALUES(?,?,?,?)",
  );
  const prune = db.prepare(
    "DELETE FROM next_equity WHERE account=? AND slot<?",
  );
  let previousSlot = -1;
  function service() {
    const now = clock(),
      slot = Math.floor(now / 15000);
    if (previousSlot === slot && now < firstExpiry) return;
    for (const row of accounts.all()) {
      if (blocked.has(row.id)) continue;
      const a = normalize(JSON.parse(row.body));
      if (
        a.orders.some((o) => o.expires && o.expires <= now) ||
        (a.mode === "margin" && slot !== previousSlot)
      )
        transaction(() => {
          for (const o of [...a.orders])
            if (a.orders.includes(o) && o.expires && o.expires <= now)
              remove(a, o, "expired");
          maintain(a, now);
        });
      if (previousSlot !== slot && (previousSlot === -1 || slot % 100 === 0))
        prune.run(a.id, slot - 172800);
      if (previousSlot !== slot && Object.keys(a.positions).length) {
        const view = mark(a);
        equityPoint.run(a.id, slot, now, view.equity?.toString() ?? null);
      }
    }
    previousSlot = slot;
  }
  function exportJournal(c) {
    const a = read.get(c.account);
    check(a && a.revision === c.revision, "Stale journal revision");
    const token = db
      .prepare(
        "SELECT max(seq) latest,count(*) n FROM next_journal WHERE account=?",
      )
      .get(c.account);
    const notes = db
      .prepare("SELECT seq,note FROM next_notes WHERE account=? ORDER BY seq")
      .all(c.account);
    const version = seal(JSON.stringify([a.revision, token, notes]));
    check(!c.version || c.version === version, "Journal changed during export");
    const before = c.before ?? Number.MAX_SAFE_INTEGER;
    check(Number.isSafeInteger(before) && before > 0, "Invalid history cursor");
    const rows = db
      .prepare(
        "SELECT j.seq,j.kind,j.time,j.body,n.note FROM next_journal j LEFT JOIN next_notes n ON j.account=n.account AND n.seq=j.seq WHERE j.account=? AND j.seq<? ORDER BY j.seq DESC LIMIT 500",
      )
      .all(a.id, before);
    const items = rows
      .map(({ body, ...r }) => ({ ...r, ...JSON.parse(body) }))
      .filter(
        (r) =>
          (!c.filter || r.kind === c.filter) &&
          (!c.market ||
            r.market?.toLowerCase().includes(c.market.toLowerCase())),
      );
    return {
      version,
      account: a.id,
      revision: a.revision,
      items,
      before: rows.length === 500 ? rows.at(-1).seq : null,
    };
  }
  service();
  previousSlot = -1;
  function view(id, before = Number.MAX_SAFE_INTEGER) {
    const accounts = db
      .prepare("SELECT id,name FROM next_accounts ORDER BY rowid")
      .all();
    id = id || accounts[0]?.id;
    if (!id) return { accounts };
    const row = read.get(id);
    check(row, "Unknown account");
    check(!blocked.has(id), "Simulator paused · journal mismatch");
    const history = db
      .prepare(
        "SELECT j.seq,j.kind,j.time,j.body,n.note FROM next_journal j LEFT JOIN next_notes n ON j.account=n.account AND n.seq=j.seq WHERE j.account=? AND j.seq<? ORDER BY j.seq DESC LIMIT 200",
      )
      .all(id, before)
      .map(({ body, ...r }) => ({ ...r, ...JSON.parse(body) }));
    return { accounts, account: mark(JSON.parse(row.body)), history, quoteIssues: Object.fromEntries(quoteIssues.get(id) ?? []) };
  }
  return {
    view,
    command,
    observe,
    pending,
    refresh,
    performance,
    service,
    exportJournal,
  };
}
