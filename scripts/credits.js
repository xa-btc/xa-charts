import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { indicatorDirectory, readCredits } from "../src/library.js";
const library = indicatorDirectory();
const [index, pins, editions] = await Promise.all([
  readCredits(library),
  readFile(new URL("../config/pine-library-lock.json", import.meta.url), "utf8").then(JSON.parse),
  readFile(new URL("../config/pine-editions.json", import.meta.url), "utf8").then(JSON.parse),
]);
const escape = (t) =>
  String(t)
    .replaceAll("\\", "\\\\")
    .replaceAll("|", "\\|")
    .replace(/[\r\n]+/g, " ")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const linkUrl = url => new URL(url).href.replaceAll("(", "%28").replaceAll(")", "%29");
const byPublication = new Map();
for (const {url, key} of pins) {
  if (!byPublication.has(url)) byPublication.set(url, []);
  byPublication.get(url).push(key);
}
const lines = [
  "# Indicator source credits",
  "",
  "XA Charts reads Pine scripts from a separate local collection. The following credits identify each indexed publication and its listed author. The original source files retain their copyright and license notices.",
  "",
  "## Published Pine library dependencies",
  "",
  "From the project directory, run `npm run restore:pine` to restore all pinned public releases on another computer. The command checks each saved copy against the source SHA-256 and publication in `config/pine-library-lock.json`, downloads missing releases and reports individual failures. A complete installation can repeat the check offline. The commands below install individual releases.",
  "",
  "```powershell",
  ...Array.from(byPublication, ([url, keys]) => "node scripts/import-library.js " + url + " " + keys.join(" ")),
  "```",
  "",
  "## TradingView indicator editions",
  "",
  "| TradingView title | TradingView author | Release | Original publication | TradingView publication |",
  "| --- | --- | --- | --- | --- |",
];
const originalCredits = new Map(Array.from(index.values(), item => [item.url, item]));
for (const {originalUrl, url, title, author, version} of editions) {
  const originalAuthor = originalCredits.get(originalUrl)?.author || new URL(originalUrl).hostname;
  lines.push(`| ${escape(title)} | ${escape(author)} | ${escape(version)} | [${escape(originalAuthor)}](${linkUrl(originalUrl)}) | [TradingView](${linkUrl(url)}) |`);
}
lines.push(
  "",
  "## Indexed indicator publications",
  "",
  "| Indicator | Author | Publisher | Source |",
  "| --- | --- | --- | --- |",
);
for (const [id, item] of [...index].sort(([a], [b]) => a.localeCompare(b))) {
  await readFile(path.join(library, id));
  lines.push(
    "| " +
      escape(item.title) +
      " | " +
      escape(item.author) +
      " | " +
      escape(id.split("/")[0]) +
      " | [Publication](" +
      linkUrl(item.url) +
      ") |",
  );
}
await writeFile(
  fileURLToPath(new URL("../docs/INDICATOR-SOURCES.md", import.meta.url)),
  lines.join("\n") + "\n",
);
console.log(index.size + " indicator credits written");
