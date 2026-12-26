import {aggregate, bucketStart, closeTime} from "./pine-data.js";
import {intervals} from "./markets.js";
import {realtimeRequestPeriod} from "./pine-realtime-security.js";

// Pin only data that the scanner could have observed before the first chart
// bar in its warmup. The exchange's finished candle containing that boundary
// can already include the opening live observation when this seed is built.
export async function loadTickRequestHistory(market, firstChartTime, timeframe, read, webhookBars) {
  const {period,offset,canonical} = realtimeRequestPeriod(timeframe,market,firstChartTime);
  const start = bucketStart(firstChartTime,period,offset);
  const bases = intervals.filter(i => period.minutes % i === 0);
  const base = bases.at(-1);
  if (!base || period.minutes <= market.interval)
    throw Error("Expected a higher timeframe for realtime Pine request history");
  if (webhookBars) {
    const {venue,pair} = market;
    const range = (from,to) => aggregate(webhookBars.closedRange(venue,pair,from,to),period,offset)[0];
    const bars = [];
    // Jump over empty weekends and feed outages. Each candidate is a stored
    // candle ending before the cursor and small enough for the period.
    let cursor = start;
    while (cursor > 0 && bars.length < 300) {
      const last = webhookBars.latestClosedBefore(venue,pair,cursor,period.minutes);
      if (last === undefined) break;
      cursor = bucketStart(last,period,offset);
      const bar = range(cursor,closeTime(cursor,period,offset)/1000);
      if (bar) bars.push(bar);
    }
    const prefix = range(start,firstChartTime);
    return {timeframe:canonical,bars:bars.reverse(),...(prefix && {prefix})};
  }
  const compact = ({time,open,high,low,close,volume}) => ({time,open,high,low,close,volume});
  const history = [];
  let cursor = start;
  // A long calendar period can require more source history than the venue
  // retains. Keep the most recent complete periods within the history budget.
  while (cursor > 0 && history.length < 10000) {
    const rows = (await read(base,cursor)).filter(b =>
      b.time < cursor && (b.closeTime ?? (b.time + base*60)*1000) <= cursor*1000);
    if (!rows.length) break;
    history.unshift(...rows.map(compact));
    cursor = rows[0].time;
    const grouped = aggregate(history,period,offset);
    if (grouped.length - Number(grouped[0].time < history[0].time) >= 300) break;
  }
  const bars = aggregate(history,period,offset).filter(b =>
    closeTime(b.time,period,offset) <= start*1000 && b.time >= history[0].time).slice(-300);

  // Fill the leading partial higher-timeframe candle with disjoint, already
  // closed intervals. For a month on a minute chart this needs whole days,
  // then hours and minutes at the boundary, even for a late-month start.
  const parts = [];
  let from = start;
  for (const interval of bases.toReversed()) {
    if (from >= firstChartTime) break;
    if (interval < market.interval || interval % market.interval) continue;
    const span = interval*60, shift = interval === 1440 ? offset : 0;
    if ((from-shift) % span) continue;
    const end = firstChartTime - ((firstChartTime-shift) % span);
    if (end <= from) continue;
    const pages = [];
    for (let before=end;before>from;) {
      const rows = await read(interval,before);
      const selected = rows.filter(b => b.time >= from && b.time < before &&
        (b.closeTime ?? (b.time+span)*1000) <= before*1000);
      if (selected.length) pages.push(selected.map(compact));
      const earliest = rows[0]?.time;
      if (earliest !== undefined && earliest >= before) throw Error("Realtime Pine history cursor did not advance");
      before = earliest ?? before-299*span;
    }
    for (const rows of pages.reverse()) parts.push(...rows);
    from = end;
  }
  const [prefix] = aggregate(parts,period,offset);
  return {timeframe:canonical,bars,...(prefix && {prefix})};
}
