import {uiText} from "./workspace-controls.js";
import { simulateSession, fingerprint } from "./simulated-session.mjs";
export function replayAccount(x, pause, render) {
  const { el, bar, field, input, select, btn, table, fmt } = x;
  const controls = el("details"),
    summary = el("summary", "Replay paper · disposable account");
  const capital = input(10000, "number"),
    fee = input(0, "number"),
    qty = input(1, "number"),
    price = input("", "number"),
    side = select(["buy", "sell", "close position"]),
    type = select(["market", "limit", "stop"]),
    output = el("div");
  let session = crypto.randomUUID(),
    commands = [],
    data = null,
    bars = [],
    result;
  function reset() {
    session = crypto.randomUUID();
    commands = [];
    data = null;
    output.replaceChildren();
    capital.disabled = fee.disabled = false;
    result = null;
  }
  function seek(time) {
    if (commands.some((o) => o.cutoff > time)) {
      pause();
      if (
        !confirm(
          uiText("Discard replay orders placed after this point and rebuild the simulated balance?"),
        )
      )
        return false;
      commands = commands.filter((o) => o.cutoff <= time);
    }
    return true;
  }
  function draw(list) {
    bars = list;
    if (!commands.length) {
      reset();
      return [];
    }
    if (
      !list.length ||
      commands.some((c) => !bars.some((b) => b.time === c.time))
    ) {
      output.textContent = "History changed. Clear the replay account.";
      result = null;
      return [];
    }
    result = simulateSession(bars, data, commands);
    output.replaceChildren(
      x.cards({
        "Replay cash": fmt(result.cash),
        "Replay equity": fmt(result.equity),
        Position: fmt(result.qty),
        Pending: result.pending.length,
        Fees: fmt(result.fees, 8),
      }),
      el("small", result.policy + " · " + session.slice(0, 8)),
      table(
        ["Time UTC", "Action", "ID", "Price", "Details"],
        result.journal
          .slice(-15)
          .reverse()
          .map((o) => [
            new Date(o.time * 1000).toISOString(),
            o.kind,
            o.id,
            fmt(o.price, 8),
            o.reason || o.order?.kind,
          ]),
      ),
    );
    return result.fills.map((o) => ({
      id: "replay/" + o.seq,
      time: o.time,
      position: o.side === "Buy" ? "belowBar" : "aboveBar",
      shape: o.side === "Buy" ? "arrowUp" : "arrowDown",
      color: o.side === "Buy" ? "#56dfac" : "#ff868d",
      text: "Paper " + o.qty,
    }));
  }
  function submit(cancel = false) {
    pause();
    if (!bars.length) throw Error("Wait for the first confirmed bar");
    const settings = data ?? {
      capital: +capital.value,
      feeBps: +fee.value,
      pyramiding: 100,
      tick: x.t.tick || 0.01,
    };
    const close = side.value === "close position";
    const order = {
      id: "R" + (commands.length + 1),
      time: bars.at(-1).time,
      cutoff: bars.at(-1).available,
      kind: cancel ? "cancel_all" : close ? "close_all" : "entry",
    };
    if (!cancel && !close) {
      order.side = side.value === "buy" ? 1 : -1;
      order.qty = +qty.value;
      if (type.value !== "market") order[type.value] = +price.value;
    }
    const next = commands.concat(order);
    simulateSession(bars, settings, next);
    commands = next;
    data = settings;
    capital.disabled = fee.disabled = true;
    render();
  }
  const level = field("Replay price", price);
  type.onchange = () => {
    level.hidden = type.value === "market";
  };
  type.onchange();
  side.onchange = () => {
    qty.disabled = type.disabled = side.value === "close position";
    level.hidden = type.disabled || type.value === "market";
  };
  controls.append(
    summary,
    bar(
      field("Replay capital", capital),
      field("Replay fee bps", fee),
      field("Replay side", side),
      field("Replay order", type),
      field("Replay quantity", qty),
      level,
      btn("Place replay order", () => submit(), true),
      btn("Cancel replay orders", () => submit(true)),
      btn("Reset replay account", () => {
        reset();
        render();
      }),
      btn("Export replay journal", async () => {
        if (!result) throw Error("Place a replay order first");
        const snapshot = { session, market: x.market, commands, ...result };
        const [dataHash, eventHash] = await Promise.all([
          fingerprint(bars),
          fingerprint(result.journal),
        ]);
        x.download("Replay-paper.json", { ...snapshot, dataHash, eventHash });
      }),
    ),
    el(
      "small",
      "Long-only · place at cursor · next bar execution · discarded on exit or aggregation",
    ),
    output,
  );
  return { controls, seek, draw, reset, hasOrders: () => commands.length > 0 };
}
