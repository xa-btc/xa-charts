import { randomUUID } from "node:crypto";
import { deribitIndices } from "./pine-data.js";

export const watchlistIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function normalizeWatchlist(input) {
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  if (!name || name.length > 100 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(name))
    throw Error("Enter a watchlist name of up to 100 characters on one line");
  if (!Array.isArray(input.markets)) throw Error("Supply the markets for this watchlist");
  const members = new Map();
  for (const member of input.markets) {
    const venue = typeof member?.venue === "string" ? member.venue.trim() : "";
    const pair = typeof member?.pair === "string" ? member.pair.trim().toUpperCase() : "";
    if (!venue || venue.length > 128 || /[/*\p{Cc}\p{Zl}\p{Zp}]/u.test(venue) ||
        ["Any","constructor","prototype","__proto__"].includes(venue) ||
        !(/^[A-Z0-9.]{1,30}-[A-Z0-9.]{1,15}$/.test(pair) || venue === "DERIBIT" && deribitIndices.has(pair)))
      throw Error("Choose one exchange and a concrete market for each watchlist entry");
    members.set(venue + "/" + pair,{venue,pair});
  }
  return {name,markets:[...members.keys()].sort().map(key => members.get(key))};
}

function problem(status, message) {
  return Object.assign(Error(message),{status});
}

export class AlertWatchlists {
  constructor(db) {
    this.db = db;
    db.exec("CREATE TABLE IF NOT EXISTS alert_watchlists(id TEXT PRIMARY KEY, name TEXT NOT NULL, members TEXT NOT NULL, revision INTEGER NOT NULL) WITHOUT ROWID");
    this.reload();
  }
  reload() {
    const lists = new Map(), active = new Map();
    for (const {id,name,members,revision} of this.db.prepare("SELECT * FROM alert_watchlists ORDER BY name COLLATE NOCASE,id").all()) {
      const markets = JSON.parse(members);
      lists.set(id,{id,name,revision,markets:markets.map(({venue,pair}) => ({venue,pair}))});
      active.set(id,new Map(markets.map(({venue,pair,since}) => [venue + "/" + pair,since])));
    }
    this.lists = lists;
    this.active = active;
  }
  list() { return [...this.lists.values()]; }
  has(id) { return this.lists.has(id); }
  tracks(id,venue,pair,time) {
    const since = this.active.get(id)?.get(venue + "/" + pair);
    return since !== undefined && time >= since;
  }
  // Rule imports use their own transaction and refresh the cache after commit.
  insert(id,input,now = Date.now()) {
    if (typeof id !== "string" || !watchlistIdPattern.test(id)) throw Error("Invalid watchlist ID");
    const {name,markets} = normalizeWatchlist(input);
    this.db.prepare("INSERT INTO alert_watchlists(id,name,members,revision) VALUES(?,?,?,1)")
      .run(id,name,JSON.stringify(markets.map(m => ({...m,since:now}))));
  }
  create(input,now = Date.now()) {
    const id = randomUUID();
    this.insert(id,input,now);
    this.reload();
    return this.lists.get(id);
  }
  existing(id,revision) {
    const row = this.db.prepare("SELECT * FROM alert_watchlists WHERE id=?").get(id);
    if (!row) throw problem(404,"Watchlist no longer exists");
    if (!Number.isSafeInteger(revision) || row.revision !== revision)
      throw problem(409,"The watchlist has changed. Review the saved version before applying your edits.");
    return row;
  }
  update(id,input,now = Date.now()) {
    const {name,markets} = normalizeWatchlist(input);
    this.db.exec("SAVEPOINT update_members");
    try {
      const row = this.existing(id,input.revision);
      const previous = new Map(JSON.parse(row.members).map(m => [m.venue + "/" + m.pair,m.since]));
      const members = markets.map(m => {
        const key = m.venue + "/" + m.pair, since = previous.get(key) ?? now;
        previous.delete(key);
        return {...m,since};
      });
      // A removed market starts fresh if it rejoins. Other members keep their edges, windows and cooldowns.
      if (previous.size) {
        const removed = JSON.stringify([...previous.keys()]);
        for (const table of ["states","fired","price_crossings","volatility_points"])
          this.db.prepare("DELETE FROM " + table + " WHERE rule IN (SELECT id FROM rules WHERE json_extract(body,'$.watchlistId')=?) AND market IN (SELECT value FROM json_each(?))").run(id,removed);
      }
      this.db.prepare("UPDATE alert_watchlists SET name=?,members=?,revision=revision+1 WHERE id=?").run(name,JSON.stringify(members),id);
      this.db.exec("RELEASE update_members");
    } catch (error) {
      this.db.exec("ROLLBACK TO update_members; RELEASE update_members");
      throw error;
    }
    this.reload();
    return this.lists.get(id);
  }
  remove(id,revision) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      this.existing(id,revision);
      if (this.db.prepare("SELECT 1 FROM rules WHERE json_extract(body,'$.watchlistId')=? LIMIT 1").get(id))
        throw problem(409,"This watchlist is used by an alert. Change or remove its rules before deleting it.");
      this.db.prepare("DELETE FROM alert_watchlists WHERE id=?").run(id);
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
    this.reload();
    return {ok:true};
  }
}
