import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

export function publicationChecks(directory) {
  const db = new DatabaseSync(path.join(directory,"pine-publications.sqlite"));
  db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS checks(url TEXT,hash TEXT,result TEXT NOT NULL,PRIMARY KEY(url,hash)) WITHOUT ROWID");
  const find = db.prepare("SELECT result FROM checks WHERE url=? AND hash=?");
  const record = db.prepare("INSERT OR REPLACE INTO checks VALUES(?,?,?)");
  const hash = source => createHash("sha256").update(source).digest("hex");
  return {
    get(url,source) {
      const row = url && find.get(url,hash(source));
      return row ? JSON.parse(row.result) : null;
    },
    save(url,source,result) {
      record.run(url,hash(source),JSON.stringify({...result,checked:Date.now()}));
    },
    close() { db.close(); },
  };
}
