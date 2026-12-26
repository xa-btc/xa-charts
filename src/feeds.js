import { XMLParser } from "fast-xml-parser";
import { MarketDecimal, marketProduct } from "./market-decimals.js";
import { formatQuoteAmount } from "./premium.js";
import { createHash, randomUUID } from "node:crypto";
import { bybitStreams, health, stream } from "./markets.js";
const feeds = {
  Coinbase: "https://status.exchange.coinbase.com/history.rss",
  Kraken: "https://blog.kraken.com/feed",
  Bitfinex: "https://blog.bitfinex.com/feed/",
  Bitstamp: "https://status.bitstamp.net/history.rss",
  Deribit: "https://insights.deribit.com/exchange-updates/",
  KuCoin: "https://api.kucoin.com/api/v3/announcements?lang=en_US&pageSize=50&currentPage=1",
  Bitget: "https://www.bitget.com/support/rss",
  "Gate.io": "https://www.gate.com/announcements",
  Robinhood: "https://robinhood.com/newsroom/",
  "XT.com": "https://xtsupport.zendesk.com/api/v2/help_center/en-us/categories/10304894611993/articles.json?sort_by=created_at&sort_order=desc&page%5Bsize%5D=25",
  bitFlyer: "https://status.bitflyer.com/history.rss",
  Bybit: "https://api.bybit.com/v5/announcements/index?locale=en-US&page=1&limit=20",
  Binance: "https://www.binance.com/bapi/composite/v1/public/cms/article/list/query?type=1&pageNo=1&pageSize=20",
  Upbit: "https://api-manager.upbit.com/api/v1/announcements?os=web&page=1&per_page=20&category=all",
  OKX: "https://www.okx.com/api/v5/support/announcements",
};
export const headlineSources = Object.keys(feeds);
export function newsHost(source) {
  return new URL(feeds[source]).hostname;
}
async function bitgetListings(request, start, end) {
  const url = new URL("https://api.bitget.com/api/v2/public/annoucements");
  url.search = new URLSearchParams({language:"en_US",annType:"coin_listings",limit:10,startTime:start,endTime:end});
  const rows = [], seen = new Set(), cursors = new Set();
  for (;;) {
    const response = await request(url.href,{signal:AbortSignal.timeout(12000)});
    if (!response.ok) throw Error("HTTP " + response.status);
    const {code,data} = await response.json();
    // The newer API can return a short page with a continuation. Only the
    // original flat response infers pagination from the last announcement ID.
    const legacy = Array.isArray(data);
    const list = legacy ? data : data?.list;
    if (code !== "00000" || !Array.isArray(list) || list.length > 10)
      throw Error("Invalid Bitget announcement page");
    const cursor = legacy ? (list.length === 10 ? list.at(-1)?.annId : "") : data.cursor;
    if (typeof cursor !== "string" || (cursor && (!list.length || !/^\d+$/.test(cursor) || cursors.has(cursor))))
      throw Error("Invalid or repeated Bitget announcement cursor");
    for (const item of list) {
      const time = Number(item?.createdTime ?? item?.cTime);
      if (typeof item?.annId !== "string" || !/^\d+$/.test(item.annId) || seen.has(item.annId) ||
          item.annType !== "coin_listings" || typeof item.annSubType !== "string" ||
          !Number.isSafeInteger(time) || time < start || time > end) throw Error("Invalid or repeated Bitget announcement");
      seen.add(item.annId);
      if (item.annSubType !== "spot") continue;
      const link = new URL(item.annUrl);
      if (link.origin !== "https://www.bitget.com" || link.pathname !== "/en/support/articles/"+item.annId ||
          typeof item.annTitle !== "string" || !item.annTitle.trim()) throw Error("Invalid Bitget spot listing");
      rows.push({link:link.href,title:item.annTitle,time,topic:"listing"});
    }
    if (!cursor) return rows;
    cursors.add(cursor);
    url.searchParams.set("cursor",cursor);
  }
}
async function kucoinHeadlines(response, url, request, catchUp) {
  const rows = [], seen = new Set();
  for (let page = 1;; page++) {
    const {code,data} = await response.json();
    if (code !== "200000" || !Array.isArray(data?.items) || data.currentPage !== page ||
        data.pageSize !== 50 || !Number.isSafeInteger(data.totalNum) || data.totalNum < 0 ||
        data.totalPage !== Math.ceil(data.totalNum/data.pageSize) ||
        data.items.length !== Math.min(50,Math.max(0,data.totalNum-(page-1)*50)))
      throw Error("Invalid KuCoin announcement page " + page);
    const previous = seen.size;
    for (const item of data.items) {
      const link = new URL(item.annUrl);
      if (link.origin !== "https://www.kucoin.com" || !link.pathname.startsWith("/announcement/") ||
          typeof item.annTitle !== "string" || !item.annTitle.trim() || !Array.isArray(item.annType) ||
          !Number.isSafeInteger(item.cTime) || item.cTime <= 0)
        throw Error("Invalid KuCoin announcement on page " + page);
      // The English API adds a language parameter to the same URL previously supplied by RSS.
      if (link.searchParams.get("lang") === "en_US") link.searchParams.delete("lang");
      seen.add(link.href);
      rows.push({link:link.href,title:item.annTitle,time:item.cTime,topic:item.annType.includes("delistings") ? "delisting" : item.annType.includes("new-listings") ? "listing" : null});
    }
    if (page > 1 && previous === seen.size) throw Error("KuCoin announcement page " + page + " did not advance");
    if (!catchUp) break;
    if (page >= data.totalPage) {
      if (seen.size !== data.totalNum) throw Error("KuCoin announcement pages were incomplete");
      break;
    }
    url.searchParams.set("currentPage",page+1);
    response = await request(url.href,{signal:AbortSignal.timeout(12000)});
    if (!response.ok) throw Error("KuCoin announcement page " + (page+1) + " HTTP " + response.status);
  }
  return rows;
}
function announcementCatalogs(source, body, page) {
  if (source === "Bybit") {
    if (body.retCode !== 0 || !Array.isArray(body.result?.list) ||
        !Number.isSafeInteger(body.result.total) || body.result.total < 0)
      throw Error(body.retMsg || "Bybit announcement feed failed");
    const rows = body.result.list.map(item => {
      if (typeof item.title !== "string" || !item.title.trim() || typeof item.url !== "string" ||
          !item.url.startsWith("https://") || !Number.isSafeInteger(item.publishTime) || item.publishTime <= 0)
        throw Error("Invalid Bybit announcement on page " + page);
      return {title:item.title, link:item.url, time:item.publishTime, topic:item.type?.key === "new_crypto" ? "listing" : null};
    });
    return [{id:source, rows, more:page * 20 < body.result.total}];
  }
  if (source === "Binance") {
    if (body.code !== "000000" || !Array.isArray(body.data?.catalogs))
      throw Error(body.message || "Binance announcement feed failed");
    return body.data.catalogs.map(catalog => ({
      id:catalog.catalogId, more:page * 20 < catalog.total,
      rows:catalog.articles.map(item => {
        if (!/^[a-f0-9]{32}$/i.test(item.code) || typeof item.title !== "string" || !item.title.trim() ||
            !Number.isSafeInteger(item.releaseDate) || item.releaseDate <= 0)
          throw Error("Invalid Binance announcement on page " + page);
        return {title:item.title, time:item.releaseDate, catalogId:catalog.catalogId,
          topic:catalog.catalogId === 161 ? "delisting" : catalog.catalogId === 48 ? "listing" : null, link:"https://www.binance.com/en/support/announcement/detail/" + item.code};
      }),
    }));
  }
  if (body.code !== "0" || !Array.isArray(body.data)) throw Error(body.msg || "OKX announcement feed failed");
  return [{id:source, more:body.data.some(group => page < Number(group.totalPage)),
    rows:body.data.flatMap(group => group.details.map(item => {
      const time = Number(item.pTime);
      if (typeof item.title !== "string" || !item.title.trim() || typeof item.url !== "string" ||
          !item.url.startsWith("https://") || !Number.isSafeInteger(time) || time <= 0)
        throw Error("Invalid OKX announcement on page " + page);
      return {title:item.title,time,topic:item.annType === "announcements-delistings" ? "delisting" : item.annType === "announcements-new-listings" ? "listing" : null,link:item.url};
    })),
  }];
}
async function publishedPage(response,source) {
  const html = await response.text();
  const payload = /<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i.exec(html);
  const page = payload && JSON.parse(payload[1]).props?.pageProps;
  if (!page) throw Error(source + " page has no publication data");
  return page;
}
async function gateHeadlines(response) {
  const page = await publishedPage(response,"Gate");
  if (!Array.isArray(page?.listData?.list) || !page.listData.list.length || !Array.isArray(page.categories))
    throw Error("Gate announcement page has no article list or categories");
  const topics = new Map();
  for (const category of page.categories.flatMap(parent=>[parent,...(parent.children || [])])) {
    if (["delisted","etfdelistings"].includes(category.cate)) topics.set(category.id,"delisting");
    if (["newlisted","newspotlistings","newfutureslistings"].includes(category.cate)) topics.set(category.id,"listing");
  }
  return page.listData.list.map(item => {
    const seconds = Number(item.release_timestamp);
    if (!Number.isSafeInteger(item.id) || item.id <= 0 || item.url !== "/announcements/article/" + item.id ||
        typeof item.title !== "string" || !item.title.trim() || !Number.isSafeInteger(seconds*1000) || seconds <= 0)
      throw Error("Gate returned an invalid announcement");
    return {title:item.title, link:"https://www.gate.com"+item.url, time:seconds*1000, topic:topics.get(item.cate_id) ?? null};
  });
}
async function deribitHeadlines(response, request, since) {
  const parser = new XMLParser({ignoreAttributes:false, htmlEntities:true, parseTagValue:false});
  const rows = [], seen = new Set();
  for (let page = 1;; page++) {
    const html = await response.text();
    const grid = /<ul\b[^>]*\bclass="tile-grid\b[^"]*"[^>]*>[\s\S]*?<\/ul>/i.exec(html);
    const pagination = /<nav\b[^>]*\bclass="pagination"[^>]*>[\s\S]*?<\/nav>/i.exec(html);
    if (!grid || !pagination) throw Error("Missing Deribit article grid or pagination on page " + page);
    const {ul, nav} = parser.parse("<archive>" + grid[0] + pagination[0] + "</archive>", true).archive;
    const counter = /^Page (\d+) of (\d+)$/.exec(nav.span);
    if (!counter || Number(counter[1]) !== page || Number(counter[2]) < page || !ul.li)
      throw Error("Invalid Deribit archive page " + page);
    const previous = seen.size;
    let oldest = Infinity;
    for (const {a} of [ul.li].flat()) {
      const path = a?.["@_href"];
      const body = [a?.div?.div].flat().find(part => part?.["@_class"] === "card-body");
      const title = body?.h3?.["#text"]?.trim();
      const stamp = body?.div?.time?.["@_dateTime"];
      const time = Date.parse(stamp);
      if (!/^\/exchange-updates\/[a-z0-9][a-z0-9-]*\/$/.test(path) || !title ||
          !/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/.test(stamp) ||
          !Number.isFinite(time) || time <= 0 || time > oldest)
        throw Error("Invalid Deribit article on page " + page);
      oldest = time;
      if (seen.has(path)) continue;
      seen.add(path);
      if (page === 1 || time >= since)
        rows.push({title,time,link:new URL(path, feeds.Deribit).href});
    }
    if (previous === seen.size) throw Error("Deribit archive page " + page + " did not advance");
    if (!since || oldest < since || page === Number(counter[2])) return rows;
    const older = [nav.a].flat().find(link => link?.["#text"]?.startsWith("Older"));
    if (older?.["@_href"] !== "/exchange-updates/page/" + (page + 1) + "/")
      throw Error("Invalid Deribit older-page link on page " + page);
    response = await request(new URL(older["@_href"], feeds.Deribit).href, {signal:AbortSignal.timeout(12000)});
    if (!response.ok) throw Error("Deribit archive page " + (page + 1) + " HTTP " + response.status);
  }
}
async function headlines(source, response, parser, request, since, catalogCursors) {
  if (source === "Deribit") return deribitHeadlines(response, request, since);
  if (source === "XT.com") {
    const url = new URL(feeds[source]), cursors = new Set(), rows = [];
    let lastTime = Infinity;
    for (;;) {
      const {articles,meta} = await response.json();
      if (!Array.isArray(articles) || typeof meta?.has_more !== "boolean") throw Error("Invalid XT announcement page");
      for (const article of articles) {
        const time = Date.parse(article.created_at);
        if (!Number.isSafeInteger(article.id) || article.id <= 0 || !Number.isFinite(time) || time > lastTime ||
            typeof article.title !== "string" || !article.title.trim() || article.draft !== false || article.locale !== "en-us")
          throw Error("Invalid XT announcement");
        lastTime = time;
        rows.push({title:article.title,time,link:"https://xtsupport.zendesk.com/hc/en-us/articles/"+article.id,
          topic:article.section_id === 900000084163 ? "listing" : null});
      }
      if (!since || !meta.has_more || lastTime < since) return rows;
      if (!articles.length || typeof meta.after_cursor !== "string" || !meta.after_cursor || cursors.has(meta.after_cursor))
        throw Error("XT announcement cursor did not advance");
      cursors.add(meta.after_cursor);
      url.searchParams.set("page[after]",meta.after_cursor);
      response = await request(url.href,{signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw Error("XT announcement page HTTP " + response.status);
    }
  }
  if (source === "Robinhood") {
    const page = await publishedPage(response,source);
    const collections = [page.articlesCollection,page.featuredArticlesCollection];
    if (!collections.every(collection=>Array.isArray(collection?.items))) throw Error("Robinhood newsroom collections missing");
    return collections.flatMap(collection=>collection.items.map(({fields})=>{
      const time = Date.parse(fields?.publishDate);
      if (typeof fields?.slug !== "string" || !/^[a-z0-9_-]+$/i.test(fields.slug) ||
          typeof fields.title !== "string" || !fields.title.trim() || !Number.isFinite(time))
        throw Error("Robinhood returned an invalid newsroom article");
      return {title:fields.title,time,link:"https://robinhood.com/newsroom/"+fields.slug+"/"};
    }));
  }
  if (source === "Gate.io") {
    const sections = ["newspotlistings","delisted"];
    const pages = await Promise.all([gateHeadlines(response),...sections.map(async section=>{
      const page = await request(feeds[source]+"/"+section,{signal:AbortSignal.timeout(12000)});
      if (!page.ok) throw Error("Gate "+section+" page HTTP "+page.status);
      return gateHeadlines(page);
    })]);
    return pages.flat();
  }
  if (source === "Binance" || source === "OKX" || source === "Bybit") {
    const rows = [], seen = new Map();
    let pending;
    for (let page = 1;; page++) {
      const next = new Set();
      for (const catalog of announcementCatalogs(source, await response.json(), page)) {
        if (pending && !pending.delete(catalog.id)) continue;
        const boundary = catalogCursors?.get(catalog.id) ?? since;
        const links = seen.get(catalog.id) || new Set();
        if (page > 1 && catalog.rows.every(item => links.has(item.link)))
          throw Error(source + " announcements page " + page + " did not advance");
        for (const item of catalog.rows) {
          links.add(item.link);
          if (page === 1 || item.time >= boundary) rows.push(item);
        }
        seen.set(catalog.id, links);
        if (boundary && catalog.more && catalog.rows.at(-1)?.time >= boundary) next.add(catalog.id);
      }
      if (pending?.size) throw Error(source + " announcements page " + page + " omitted a requested catalog");
      if (!next.size) break;
      pending = next;
      const url = new URL(feeds[source]);
      url.searchParams.set(source === "Binance" ? "pageNo" : "page", page + 1);
      response = await request(url.href, {signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw Error(source + " announcements page " + (page + 1) + " HTTP " + response.status);
    }
    return rows;
  }
  if (source === "Upbit") {
    const rows = [];
    const seen = new Set();
    for (let page = 1;; page++) {
      const body = await response.json();
      if (!body.success || !Array.isArray(body.data?.notices) ||
          !Number.isSafeInteger(body.data.total_pages) || body.data.total_pages < 0)
        throw Error("Upbit announcement feed failed");
      const notices = body.data.notices;
      if (page > 1 && notices.every(item => seen.has(item.id)))
        throw Error("Upbit announcements page " + page + " did not advance");
      for (const item of notices) {
        const time = Date.parse(item.first_listed_at || item.listed_at);
        const updated = Date.parse(item.listed_at || item.first_listed_at);
        if (!Number.isSafeInteger(item.id) || item.id <= 0 || !Number.isFinite(time) ||
            !Number.isFinite(updated) || typeof item.title !== "string" || !item.title.trim())
          throw Error("Invalid Upbit announcement on page " + page);
        seen.add(item.id);
        rows.push({title:item.title, time, updated, link:"https://upbit.com/service_center/notice?id=" + item.id,
          topic:item.category === "거래" && /신규\s*거래\s*지원\s*안내/.test(item.title) ? "listing" : null});
      }
      // Upbit orders notices by revision time. An old, recently edited story
      // can appear before new listings. Include all pages tied at the boundary.
      if (!since || !(page < body.data.total_pages) || !notices.length ||
          rows.at(-1).updated < since) break;
      const url = new URL(feeds.Upbit);
      url.searchParams.set("page", page + 1);
      response = await request(url.href, {signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw Error("Upbit announcements page " + (page + 1) + " HTTP " + response.status);
    }
    return rows;
  }
  const rows = [], links = new Set();
  for (let page = 1;; page++) {
    const xml = parser.parse(await response.text());
    if (page > 1 && xml.rss?.channel && !xml.rss.channel.item) break;
    const items = [xml.rss?.channel?.item || []].flat();
    let oldest = Infinity, added = false;
    for (const item of items) {
      const listing = (source === "Kraken" && [item.category].flat().includes("Asset Listings")) ||
        (source === "Coinbase" && /^[A-Z0-9.]+-[A-Z0-9.]+ Markets? Open$/i.test(item.title));
      const time = Date.parse(item.pubDate);
      if (source === "Kraken" && (!Number.isFinite(time) || typeof item.link !== "string" ||
          !item.link.startsWith("https://") || typeof item.title !== "string" || !item.title.trim()))
        throw Error("Invalid Kraken article on page " + page);
      oldest = Math.min(oldest,time);
      if (source === "Kraken" && links.has(item.link)) continue;
      added = true;
      links.add(item.link);
      if (page === 1 || time >= since) rows.push({title:item.title,time,topic:listing ? "listing" : null,link:item.link});
    }
    if (page > 1 && !added) throw Error("Kraken RSS page " + page + " did not advance");
    if (source !== "Kraken" || !since || items.length < 10 || oldest < since) break;
    const url = new URL(feeds.Kraken);
    url.searchParams.set("paged",page + 1);
    response = await request(url.href,{signal:AbortSignal.timeout(12000)});
    // WordPress returns a 404 RSS channel with no items past its last page.
    if (response.status === 404) {
      const channel = parser.parse(await response.text()).rss?.channel;
      if (channel && !channel.item) break;
    }
    if (!response.ok) throw Error("Kraken RSS page " + (page + 1) + " HTTP " + response.status);
  }
  return rows;
}
export function initNews(db) {
  const createNews = `CREATE TABLE IF NOT EXISTS news(url TEXT NOT NULL,source TEXT NOT NULL,title TEXT,time INTEGER,PRIMARY KEY(source,url))`;
  db.exec("BEGIN IMMEDIATE");
  try {
    db.exec(createNews);
    if (!db.prepare("PRAGMA table_info(news)").all().some(column => column.name === "source" && column.pk)) {
      db.exec(`ALTER TABLE news RENAME TO news_by_url;
        ${createNews};
        INSERT INTO news SELECT url,source,title,time FROM news_by_url;
        DROP TABLE news_by_url`);
    }
    if (!db.prepare("PRAGMA table_info(news)").all().some(column => column.name === "topic"))
      db.exec("ALTER TABLE news ADD COLUMN topic TEXT");
    db.exec(`CREATE INDEX IF NOT EXISTS news_source_time ON news(source,time DESC,url);
      CREATE INDEX IF NOT EXISTS news_page_order ON news(time DESC,url,source);
      CREATE TABLE IF NOT EXISTS news_checks(source TEXT PRIMARY KEY,checked INTEGER,success INTEGER,error TEXT);
      CREATE TABLE IF NOT EXISTS news_watermarks(source TEXT PRIMARY KEY,updated INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS news_webhook_receipts(source TEXT NOT NULL,id TEXT NOT NULL,url TEXT NOT NULL,webhook_only INTEGER NOT NULL,received INTEGER NOT NULL,PRIMARY KEY(source,id)) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS news_webhook_unpolled ON news_webhook_receipts(source,url) WHERE webhook_only=1;
      CREATE TABLE IF NOT EXISTS binance_news_cursors(catalog INTEGER PRIMARY KEY,published INTEGER NOT NULL);
      COMMIT`);
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
export function newsSources(db,webhookSources = []) {
  const checks = new Map(db.prepare("SELECT c.*, (SELECT max(n.time) FROM news n WHERE n.source=c.source) AS latestPublication FROM news_checks c").all().map(row => [row.source, row]));
  const latest = db.prepare("SELECT max(time) AS time FROM news WHERE source=?");
  return [...new Set([...headlineSources,...webhookSources])].map(source => {
    const row = checks.get(source) ?? {source,checked:null,success:null,error:null,latestPublication:null};
    if (webhookSources.includes(source)) return {...row,webhook:true,polled:headlineSources.includes(source),latestPublication:latest.get(source).time};
    return row;
  });
}
// REST pagination can fall back to the last locally stored publication. A webhook may
// arrive ahead of that poll and must not move its cursor past unseen exchange articles.
const polledNews = "FROM news n WHERE n.source=? AND NOT EXISTS (SELECT 1 FROM news_webhook_receipts w WHERE w.source=n.source AND w.url=n.url AND w.webhook_only=1)";
export async function refreshNews(db, request = fetch, onHeadline, {only, probe = false, signal} = {}) {
  const parser = new XMLParser({ processEntities: false });
  const results = await Promise.all(
    Object.entries(feeds).filter(([source]) => !only || source === only).map(async ([source, url]) => {
      try {
        const endpoint = new URL(url);
        let kucoinSince;
        if (!probe && source === "KuCoin") {
          kucoinSince = db.prepare("SELECT updated FROM news_watermarks WHERE source=?").get(source)?.updated ??
            db.prepare("SELECT min(time) AS oldest " + polledNews).get(source).oldest;
          if (kucoinSince) {
            endpoint.searchParams.set("startTime",Math.max(0,kucoinSince-1));
            endpoint.searchParams.set("endTime",Date.now());
          }
        }
        const readFeed = async () => {
          const res = await request(endpoint.href, { signal: AbortSignal.timeout(12000) });
          if (!res.ok) throw Error("HTTP " + res.status);
          return res;
        };
        const catalogCursors = probe ? null : source === "Binance" ? new Map(db.prepare("SELECT * FROM binance_news_cursors")
          .all().map(row => [row.catalog,row.published])) : null;
        // Older installations only retained article dates. Cover their saved date
        // range once so a newer notice in a busy catalog cannot conceal a quieter one.
        let since = null;
        if (catalogCursors?.size === 0)
          since = db.prepare("SELECT min(time) AS updated " + polledNews).get(source).updated;
        else if (!probe && ["Upbit","OKX","Binance","Bybit","Kraken","XT.com","Deribit"].includes(source))
          since = db.prepare("SELECT updated FROM news_watermarks WHERE source=?").get(source)?.updated ??
            db.prepare("SELECT max(time) AS updated " + polledNews).get(source).updated;
        let items, listingThrough, partialError;
        if (source === "Bitget") {
          const end = Date.now();
          const last = db.prepare("SELECT updated FROM news_watermarks WHERE source=?").get(source)?.updated;
          const [rss,listings] = await Promise.allSettled([
            readFeed().then(res => headlines(source,res,parser,request)),
            bitgetListings(request,(last ?? end-7*86400000)-1,end),
          ]);
          const errors = [];
          items = rss.status === "fulfilled" ? rss.value : [];
          if (!items.length) errors.push("RSS: " + (rss.reason?.message || "No headlines"));
          if (listings.status === "fulfilled") {
            const combined = new Map(items.map(item => [item.link,item]));
            for (const item of listings.value) combined.set(item.link,item);
            items = [...combined.values()];
            listingThrough = end;
          } else errors.push("Spot listings: " + listings.reason.message);
          partialError = errors.join(" · ") || null;
          if (!items.length && listingThrough === undefined) throw Error(partialError || "No usable dated headlines");
        } else {
          const res = await readFeed();
          items = source === "KuCoin" ? await kucoinHeadlines(res,endpoint,request,kucoinSince) :
            await headlines(source, res, parser, request, since, catalogCursors);
        }
        const rows = items.filter(item =>
          typeof item.link === "string" && /^https:\/\//.test(item.link) &&
          typeof item.title === "string" && item.title.trim() && Number.isSafeInteger(item.time) && item.time > 0)
          .sort((a, b) => b.time - a.time);
        if (!rows.length && !kucoinSince && listingThrough === undefined) throw Error("No usable dated headlines");
        signal?.throwIfAborted();
        if (probe) {
          if (partialError) throw Error(partialError);
          return rows.length + " headlines";
        }
        const topics = new Map();
        for (const item of rows) {
          if (item.topic && (item.topic === "delisting" || !topics.has(item.link))) topics.set(item.link,item.topic);
        }
        const insert = db.prepare(`INSERT INTO news(url,source,title,time,topic) VALUES(?,?,?,?,?)
          ON CONFLICT(source,url) DO UPDATE SET title=excluded.title,
            time=CASE WHEN news.source='Bitget' AND news.topic='listing' AND excluded.topic IS NULL THEN news.time ELSE excluded.time END,
            topic=coalesce(excluded.topic,news.topic)`);
        const now = Date.now();
        db.exec("SAVEPOINT refresh_news");
        try {
          const baseline = db.prepare("SELECT success FROM news_checks WHERE source=?").get(source)?.success;
          const exists = db.prepare("SELECT topic FROM news WHERE source=? AND url=?");
          const confirmPolled = db.prepare("UPDATE news_webhook_receipts SET webhook_only=0 WHERE source=? AND url=? AND webhook_only=1");
          const seen = new Set();
          const fresh = [];
          for (const item of rows) {
            if (seen.has(item.link)) continue;
            const title = item.title.replaceAll("&amp;", "&");
            const previous = exists.get(source,item.link);
            // An overlapping listing catalog may omit the delisting category on a later page.
            const topic = previous?.topic === "delisting" ? "delisting" : topics.get(item.link) ?? null;
            insert.run(item.link, source, title, item.time, topic);
            confirmPolled.run(source,item.link);
            const topicOnly = previous && topic && previous.topic !== topic;
            if (onHeadline && baseline && (!previous || topicOnly)) fresh.push({title, link:item.link, time:item.time, topic, topicOnly});
            seen.add(item.link);
          }
          for (const item of fresh.reverse()) {
            if (item.topicOnly) onHeadline(source,item.title,item.link,item.time,item.topic,true);
            else onHeadline(source,item.title,item.link,item.time,item.topic);
          }
          if (catalogCursors) {
            const save = db.prepare(`INSERT INTO binance_news_cursors VALUES(?,?)
              ON CONFLICT(catalog) DO UPDATE SET published=max(published,excluded.published)`);
            const stored = new Set();
            // Rows are newest first. One announcement can appear in several catalogs.
            for (const item of rows) if (Number.isSafeInteger(item.catalogId) && !stored.has(item.catalogId)) {
              save.run(item.catalogId,item.time);
              stored.add(item.catalogId);
            }
          }
          if (source === "Upbit") {
            const updated = rows.reduce((latest,item) => Number.isFinite(item.updated) ? Math.max(latest,item.updated) : latest, since || 0);
            db.prepare("INSERT OR REPLACE INTO news_watermarks VALUES(?,?)").run(source, updated);
          }
          if (source === "KuCoin" && rows.length)
            db.prepare("INSERT OR REPLACE INTO news_watermarks VALUES(?,?)").run(source,Math.max(kucoinSince || 0,rows[0].time));
          if (listingThrough) db.prepare("INSERT OR REPLACE INTO news_watermarks VALUES(?,?)").run(source,listingThrough);
          db.prepare("INSERT OR REPLACE INTO news_checks VALUES(?,?,?,?)").run(source, now, now,partialError ?? null);
          db.exec("RELEASE refresh_news");
        } catch (error) {
          db.exec("ROLLBACK TO refresh_news; RELEASE refresh_news");
          throw error;
        }
        health["News · " + source] = partialError || "Updated";
        if (only && partialError) throw Error(partialError);
        return "Updated";
      } catch (err) {
        if (probe || signal?.aborted) throw err;
        db.prepare(`INSERT INTO news_checks(source,checked,error) VALUES(?,?,?)
          ON CONFLICT(source) DO UPDATE SET checked=excluded.checked,error=excluded.error`)
          .run(source, Date.now(), err.message);
        health["News · " + source] = err.message;
        if (only) throw err;
      }
    }),
  );
  if (only) return results[0];
}
export function liquidations(scanner, pairs, contracts = new Map(), category = "linear") {
  const inverse = category === "inverse";
  const symbols = [
    ...new Set(pairs.filter(p => inverse ? p.endsWith("-USD") : p.endsWith("-USDT") || p.endsWith("-USDC"))),
  ];
  if (!symbols.length) return () => {};
  const ids = new Map(symbols.map(p => [contracts.get(p) || p.replace("-", ""), p]));
  return bybitStreams(
    inverse ? "Bybit inverse liquidations" : "Bybit liquidations",
    [...ids.keys()].map(id => "allLiquidation." + id),
    (m) => {
      if (!m.topic?.startsWith("allLiquidation.") || !Array.isArray(m.data)) return;
      // Bybit identifies the snapshot by its send time but supplies no fill IDs.
      // Include its ordered contents and row index to keep identical fills within one push.
      const fingerprint = Number.isSafeInteger(m.ts) && m.ts > 0
        ? createHash("sha256").update(JSON.stringify([m.topic, m.ts, m.data.map(t => [t.s,t.S,t.p,t.v,t.T])])).digest("hex")
        : null;
      for (const [index, t] of m.data.entries()) {
        if (m.topic !== "allLiquidation." + t.s) continue;
        const price = Number(t.p), quantity = Number(t.v);
        const size = inverse ? quantity / price : quantity;
        scanner.liquidation(
          "Bybit", ids.get(t.s), t.S === "Buy" ? "Long" : t.S === "Sell" ? "Short" : null,
          price, size, Number(t.T), inverse ? quantity : marketProduct(price, size), fingerprint && fingerprint + "/" + index,
          {kind:inverse?"inverse":"linear",quantity,multiplier:1,settlement:inverse?"base":"quote",sampled:true},
        );
      }
    }, category, "Bybit",
  );
}
export function deribitLiquidations(scanner, inverse = true, linear = true) {
  const instruments = new Map([["BTC-PERPETUAL", "BTC-USD"], ["ETH-PERPETUAL", "ETH-USD"]]);
  const channels = inverse ? [...instruments.keys()].map(id => "trades." + id + ".100ms") : [];
  const linearChannel = "trades.future.USDC.100ms";
  if (linear) channels.push(linearChannel);
  return stream("Deribit perpetual liquidations", "wss://www.deribit.com/ws/api/v2",
    ws => ws.send(JSON.stringify({jsonrpc:"2.0", id:1, method:"public/subscribe", params:{channels}})),
    (message, ws) => {
      if (message.error) {
        ws.close();
        throw Error(message.error.message || "Deribit subscription failed");
      }
      if (!channels.includes(message.params?.channel)) return;
      for (const trade of message.params.data || []) {
        const linear = message.params.channel === linearChannel;
        const base = linear && /^([A-Z0-9]+)_USDC-PERPETUAL$/.exec(trade.instrument_name)?.[1];
        const pair = linear ? base && base + "-USDC" : instruments.get(trade.instrument_name);
        if (!pair || (!linear && message.params.channel !== "trades." + trade.instrument_name + ".100ms") ||
            !["M","T","MT"].includes(trade.liquidation) || !["buy","sell"].includes(trade.direction) ||
            !(trade.amount > 0 && trade.price > 0) || !Number.isFinite(trade.timestamp)) continue;
        const buy = trade.direction === "buy";
        const size = linear ? trade.amount : trade.amount / trade.price;
        const notional = linear ? marketProduct(trade.amount,trade.price) : trade.amount;
        const record = side => scanner.liquidation("DERIBIT", pair, side, trade.price,
          size, trade.timestamp, notional, trade.trade_id ?? null,{kind:linear?"linear":"inverse",quantity:trade.amount,multiplier:1,settlement:linear?"quote":"base"});
        if (trade.liquidation.includes("T")) record(buy ? "Short" : "Long");
        if (trade.liquidation.includes("M")) record(buy ? "Long" : "Short");
      }
    },"DERIBIT");
}
export function binanceLiquidations(scanner, inverseContracts) {
  return stream(
    inverseContracts ? "Binance inverse liquidations" : "Binance liquidations",
    inverseContracts ? "wss://dstream.binance.com/market/ws/!forceOrder@arr" : "wss://fstream.binance.com/market/ws/!forceOrder@arr",
    (ws) => {
      // Quiet markets produce no snapshots. A subscription check distinguishes
      // a healthy idle connection from one that needs to be reconnected.
      const timer = setInterval(() => {
        if (ws.readyState === 1) ws.send('{"method":"LIST_SUBSCRIPTIONS","id":1}');
      }, 45000);
      return () => clearInterval(timer);
    },
    (message) => {
      if (message.code != null) throw Error(message.msg);
      const order = message.o;
      if (message.e !== "forceOrder" || !order) return;
      const segment = inverseContracts ? 2 : 1;
      if (Number(message.st ?? order.st ?? segment) !== segment) return;
      const contract = inverseContracts?.get(order.s);
      const match = !inverseContracts && /^([^_\s-]+)(USDT|USDC)$/u.exec(order.s);
      if (!contract && !match) return;
      const price = Number(order.ap), filled = Number(order.z), time = Number(order.T);
      if (!(price > 0 && filled > 0 && time > 0)) return;
      const amount = marketProduct(filled, contract ? contract.contractSize : price);
      if (!Number.isFinite(amount) || amount <= 0) return;
      const side = { SELL: "Long", BUY: "Short" }[order.S];
      // The all-market stream supplies an event timestamp and order snapshot but no order ID.
      // Keep separate updates distinguishable even when their cumulative filled quantities match.
      const tradeId = Number.isSafeInteger(message.E) && message.E > 0
        ? createHash("sha256").update(JSON.stringify([message.E, order.T, order.s, order.S,
          order.o, order.f, order.q, order.p, order.ap, order.X, order.l, order.z])).digest("hex")
        : null;
      scanner.liquidation("Binance", contract?.pair ?? match[1] + "-" + match[2], side, price,
        contract ? amount / price : filled, time, amount, tradeId,{kind:contract?"inverse":"linear",quantity:filled,multiplier:contract?.contractSize??1,settlement:contract?"base":"quote",sampled:true});
    }, "Binance",
  );
}
// Bitget v3 publishes the largest long and short liquidation per symbol for
// each one-second window, with amount denominated in the quote currency.
// https://www.bitget.com/docs/uta/websocket/public/Liquidation-Channel
const bitgetPerpetualReports = new Map([
  ["usdt-futures", {suffix:"USDT", quote:"USDT"}],
  ["usdc-futures", {suffix:"PERP", quote:"USDC"}],
  ["coin-futures", {suffix:"USD_CM", quote:"USD"}],
]);
export function bitgetLiquidations(scanner, types = [...bitgetPerpetualReports.keys()]) {
  let pending;
  return stream("Bitget perpetual liquidations", "wss://ws.bitget.com/v3/ws/public", ws => {
    pending = new Set(types);
    ws.send(JSON.stringify({op:"subscribe", args:[...pending].map(instType => ({instType, topic:"liquidation"}))}));
    const ping = setInterval(() => { if (ws.readyState === 1) ws.send("ping"); }, 25000);
    return () => clearInterval(ping);
  }, message => {
    if (message.event === "error") throw Error(message.msg || "Bitget liquidation subscription rejected");
    const {instType, topic, symbol} = message.arg || {};
    const product = bitgetPerpetualReports.get(instType);
    if (!product || !types.includes(instType) || topic !== "liquidation" || symbol) return;
    if (message.event === "unsubscribe") throw Error("Bitget removed the " + instType + " liquidation subscription");
    if (message.event === "subscribe") {
      pending.delete(instType);
      return !pending.size;
    }
    if (!["update", "snapshot"].includes(message.action) || !Array.isArray(message.data)) return;
    for (const order of message.data) {
      if (!order || typeof order.symbol !== "string" || !order.symbol.endsWith(product.suffix)) continue;
      const base = order.symbol.slice(0, -product.suffix.length);
      if (!/^[\p{Lu}\p{Lo}\d.]{1,30}$/u.test(base)) continue;
      const side = order.side === "buy" ? "Long" : order.side === "sell" ? "Short" : null;
      if (!side || !/^\d{13}$/.test(order.ts) || ![order.price, order.amount].every(value =>
        typeof value === "string" && /^\d+(?:\.\d+)?$/.test(value) && Number.isFinite(Number(value)) && Number(value) > 0)) continue;
      const price = Number(order.price), amount = Number(order.amount), time = Number(order.ts);
      const size = new MarketDecimal(order.amount).div(order.price).toNumber();
      if (!Number.isFinite(size) || size <= 0) continue;
      // The source has no order ID. A side/symbol can occur only once in its
      // reporting window, regardless of redelivery time or envelope action.
      scanner.liquidation("Bitget", base + "-" + product.quote, side, price, size, time, amount,
        JSON.stringify([instType, order.symbol, side, time]),{kind:"quote amount",quantity:amount,multiplier:1,settlement:product.quote,sampled:true});
    }
  }, "Bitget", {awaitSubscription:true, persistentBackoff:true});
}
export function gateLiquidations(scanner,contracts) {
  return stream("Gate.io USDT liquidations",()=>({
    url:"wss://fx-ws.gateio.ws/v4/ws/usdt",headers:{"X-Gate-Size-Decimal":"1"},
  }),ws=>{
    const send = data => ws.send(JSON.stringify({time:Math.floor(Date.now()/1000),...data}));
    send({channel:"futures.public_liquidates",event:"subscribe",payload:["!all"]});
    const heartbeat = setInterval(()=>{if (ws.readyState === 1) send({channel:"futures.ping"});},30000);
    return ()=>clearInterval(heartbeat);
  },(message,ws)=>{
    if (message.error) {
      ws.close();
      throw Error(message.error.message || "Gate.io liquidation subscription failed");
    }
    if (message.channel !== "futures.public_liquidates" || message.event !== "update" || !Array.isArray(message.result)) return;
    const occurrences = new Map();
    for (const order of message.result) {
      const contract = contracts.get(order?.contract);
      if (!/^-?\d+(?:\.\d+)?$/.test(order?.size) || !/^\d+(?:\.\d+)?$/.test(order?.price)) continue;
      const price = Number(order.price), quantity = Number(order.size), time = order.time;
      if (!contract || !Number.isSafeInteger(time) || time <= 0 || !Number.isFinite(price) || price <= 0 ||
          !Number.isFinite(quantity) || !quantity) continue;
      const units = Math.abs(quantity);
      const key = JSON.stringify([order.contract,time,price,quantity]);
      const occurrence = occurrences.get(key) || 0;
      occurrences.set(key,occurrence+1);
      scanner.liquidation("Gate.io",contract.pair,quantity < 0 ? "Long" : "Short",price,
        marketProduct(units,contract.multiplier),time,marketProduct(units,contract.multiplier,price),key+"/"+occurrence,{kind:"linear",quantity:units,multiplier:contract.multiplier,settlement:"USDT"});
    }
  },"Gate.io");
}
export function okxLiquidations(scanner, contracts) {
  return stream(
    "OKX liquidations",
    "wss://ws.okx.com/ws/v5/public",
    (ws) => {
      ws.send(
        JSON.stringify({
          op: "subscribe",
          args: [{ channel: "liquidation-orders", instType: "SWAP" }],
        }),
      );
      const timer = setInterval(() => {
        if (ws.readyState === 1) ws.send("ping");
      }, 20000);
      return () => clearInterval(timer);
    },
    (m) => {
      if (m.event === "error") throw Error(m.msg);
      const occurrences = new Map();
      for (const batch of m.data || []) {
        const contract = contracts.get(batch.instId);
        if (!contract) continue;
        const pair = contract.instFamily || batch.instId.replace(/-SWAP$/, "");
        if (batch.instFamily && batch.instFamily !== pair) continue;
        const [base, quote] = pair.split("-");
        for (const d of batch.details) {
          let positionSide = { long: "Long", short: "Short" }[d.posSide];
          if (d.posSide === "net" || !d.posSide)
            positionSide = { sell: "Long", buy: "Short" }[d.side];
          const contractsFilled = Number(d.sz), face = Number(contract.ctVal), multiplier = Number(contract.ctMult || 1);
          const units = marketProduct(contractsFilled, face, multiplier);
          const price = Number(d.bkPx);
          if (contract.ctValCcy !== base && contract.ctValCcy !== quote) continue;
          const inverse = contract.ctValCcy === quote;
          const size = inverse ? units / price : units;
          const amount = inverse ? units : marketProduct(contractsFilled, face, multiplier, price);
          const time = Number(d.ts);
          if (!Number.isSafeInteger(time) || time <= 0) continue;
          // OKX has no liquidation ID. Count identical details within a push
          // separately and recognize them again if the exchange replays it.
          const fingerprint = createHash("sha256").update(JSON.stringify([
            batch.instId, time, d.posSide, d.side, d.sz, d.bkPx, d.bkLoss, d.ccy,
          ])).digest("hex");
          const index = occurrences.get(fingerprint) ?? 0;
          occurrences.set(fingerprint, index + 1);
          scanner.liquidation(
            "OKX",
            pair,
            positionSide,
            price,
            size,
            time,
            amount,
            fingerprint + "/" + index,
            {kind:inverse?"inverse":"linear",quantity:contractsFilled,multiplier:face*multiplier,settlement:contract.settleCcy??(inverse?base:quote),sampled:true},
          );
        }
      }
    }, "OKX",
  );
}
export function destinations(env) {
  const channels = {};
  function bucketReset(headers, now) {
    const seconds = Number(headers.get("x-ratelimit-reset-after"));
    const absolute = Number(headers.get("x-ratelimit-reset")) * 1000;
    const relative = Math.ceil(now + seconds * 1000);
    if (seconds > 0 && Number.isSafeInteger(relative)) return relative;
    return absolute > now && Number.isSafeInteger(Math.ceil(absolute)) ? Math.ceil(absolute) : 0;
  }
  function providerFailure(message, code, headers, payload) {
    const error = Error(message);
    error.destinationUnavailable = [401, 403, 404, 429].includes(code) || code >= 500;
    if (code === 429 || (code === 503 && headers.has("retry-after"))) {
      const header = headers.get("retry-after");
      const seconds = Number(payload?.parameters?.retry_after ?? payload?.retry_after);
      const now = Date.now();
      const headerTime = header && /^\d+(?:\.\d+)?$/.test(header)
        ? now + Number(header) * 1000 : Date.parse(header);
      error.retryAfter = Math.ceil(Math.max(now + 2000,
        Number.isSafeInteger(Math.ceil(headerTime)) ? headerTime : 0,
        Number.isSafeInteger(Math.ceil(now + seconds * 1000)) ? now + seconds * 1000 : 0,
        code === 429 ? bucketReset(headers, now) : 0));
    }
    return error;
  }
  async function post(url, body, headers = {}) {
    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        redirect: "error",
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000),
      });
    } catch (cause) {
      const error = new Error(cause.name === "TimeoutError" ? "Notification request timed out" : "Notification connection failed", {cause});
      error.destinationUnavailable = true;
      throw error;
    }
    if (!res.ok) {
      const payload = res.status === 429 || res.status === 503 ? await res.json().catch(() => null) : null;
      throw providerFailure("HTTP " + res.status, res.status, res.headers, payload);
    }
    return res;
  }
  if (env.DISCORD_WEBHOOK_URL)
    channels.Discord = async (msg) => {
      const url = new URL(env.DISCORD_WEBHOOK_URL);
      url.searchParams.set("wait", "true");
      const res = await post(url.href, {
        content: msg,
        allowed_mentions: { parse: [] },
      });
      const message = await res.json().catch(() => null);
      if (typeof message?.id !== "string" || !/^\d+$/.test(message.id))
        throw Error("Discord did not confirm the posted message");
      const guild = message.guild_id ?? env.DISCORD_GUILD_ID;
      const link = typeof guild === "string" && /^\d+$/.test(guild) &&
        typeof message.channel_id === "string" && /^\d+$/.test(message.channel_id)
        ? `https://discord.com/channels/${guild}/${message.channel_id}/${message.id}` : null;
      const receipt = {messageId: message.id, link};
      if (res.headers.get("x-ratelimit-remaining") === "0") {
        const reset = bucketReset(res.headers, Date.now());
        if (reset) receipt.retryAfter = reset;
      }
      return receipt;
    };
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID)
    channels.Telegram = async (msg) => {
      const res = await post(
        "https://api.telegram.org/bot" +
          env.TELEGRAM_BOT_TOKEN +
          "/sendMessage",
        { chat_id: env.TELEGRAM_CHAT_ID, text: msg },
      );
      const reply = await res.json().catch(() => null);
      if (reply?.ok === false && Number.isInteger(reply.error_code))
        throw providerFailure("Telegram error " + reply.error_code, reply.error_code, res.headers, reply);
      if (reply?.ok !== true || !Number.isSafeInteger(reply.result?.message_id))
        throw Error("Telegram did not confirm the posted message");
      const {message_id: id, chat} = reply.result;
      const channel = /^-100(\d+)$/.exec(String(chat?.id));
      const link = channel && id > 0 ? `https://t.me/c/${channel[1]}/${id}` : null;
      return {messageId: String(id), link};
    };
  if (env.TS_WEBQUERY_BASE && env.TS_API_KEY && env.TS_CHANNEL_ID)
    channels.TeamSpeak = async (msg) => {
      const res = await post(
        env.TS_WEBQUERY_BASE.replace(/\/$/, "") + "/sendtextmessage",
        { targetmode: 2, target: env.TS_CHANNEL_ID, msg },
        { "x-api-key": env.TS_API_KEY },
      );
      const reply = await res.json().catch(() => null);
      if (reply?.status?.code !== 0) {
        const code = reply?.status?.code;
        const error = Error(Number.isInteger(code) ? "TeamSpeak error " + code : "TeamSpeak did not confirm the posted message");
        error.destinationUnavailable = code === 524;
        throw error;
      }
    };
  return channels;
}
export function deliveryStatus(db, configured) {
  const queue = db.prepare(`SELECT channel, COUNT(*) AS pending, SUM(tries>0) AS retrying,
    CASE WHEN COUNT(queued)=COUNT(*) THEN MIN(queued) END AS oldest, MIN(next) AS next
    FROM deliveries WHERE failedAt IS NULL GROUP BY channel`).all();
  const terminal = new Map(db.prepare("SELECT channel,COUNT(*) n FROM deliveries WHERE failedAt IS NOT NULL GROUP BY channel").all().map(r=>[r.channel,r.n]));
  const status = db.prepare("SELECT * FROM delivery_status").all();
  const names = new Set([...configured, ...terminal.keys(), ...queue.map(r => r.channel), ...status.map(r => r.channel)]);
  return [...names].sort().map(channel => {
    const pending = queue.find(row => row.channel === channel);
    const last = status.find(row => row.channel === channel);
    return { channel, ...(terminal.has(channel)?{failed:terminal.get(channel)}:{}), configured: configured.includes(channel), pending: pending?.pending || 0,
      retrying: pending?.retrying || 0, oldest: pending?.oldest ?? null,
      next: pending ? Math.max(pending.next, last?.retryAfter || 0) : null,
      attempted: last?.attempted ?? null, success: last?.success ?? null, error: last?.error ?? null };
  });
}
export async function deliver(db, channels, onlyChannel = null, installationName = "") {
  const ready = db.prepare(`SELECT DISTINCT d.channel FROM deliveries d
    LEFT JOIN delivery_status s ON s.channel=d.channel WHERE d.failedAt IS NULL AND d.next<=? AND COALESCE(s.retryAfter,0)<=?
    AND (? IS NULL OR d.channel=?)`);
  // A second service can open the same workspace during a restart. Claim the
  // channel until the provider replies, including while it may be rate limited.
  const claim = db.prepare(`INSERT INTO delivery_leases(channel,owner,expires)
    SELECT d.channel,?,? FROM deliveries d LEFT JOIN delivery_status s ON s.channel=d.channel
    WHERE d.channel=? AND d.event=? AND d.failedAt IS NULL AND d.next<=? AND COALESCE(s.retryAfter,0)<=?
    ON CONFLICT(channel) DO UPDATE SET owner=excluded.owner,expires=excluded.expires
    WHERE delivery_leases.expires<=?`);
  const release = db.prepare("DELETE FROM delivery_leases WHERE channel=? AND owner=?");
  const owner = randomUUID();
  const now = Date.now();
  await Promise.all(ready.all(now, now, onlyChannel, onlyChannel).map(async ({ channel }) => {
    const rows = db.prepare(`SELECT d.*,e.kind,e.venue,e.pair,e.time,e.interval,e.message,e.liquidationSources,
      r.observation,r.pair AS referencePair,r.venue AS referenceVenue FROM deliveries d
      JOIN events e ON e.id=d.event LEFT JOIN event_references r ON r.event=e.id
      WHERE d.channel=? AND d.failedAt IS NULL AND next<=? ORDER BY d.event LIMIT 40`).all(channel, now);
    for (const row of rows) {
      const started = Date.now();
      if (!claim.run(owner, started + 60000, channel, row.event, started, started, started).changes) break;
      const attempt = db.prepare(`INSERT INTO delivery_attempts(event,channel,attempt,started,outcome)
        SELECT ?,?,coalesce(max(attempt),0)+1,?,'awaiting acknowledgment' FROM delivery_attempts WHERE event=? AND channel=?
        RETURNING attempt`).get(row.event,channel,started,row.event,channel).attempt;
      let failure, receipt;
      try {
        if (!channels[channel]) throw Error("Destination unconfigured");
        const market = row.interval ? row.pair + ", " + row.interval + "m" : row.pair;
        const parts = [row.venue, market, row.kind, row.message];
        if (row.kind === "arbitrage" && row.observation) {
          const {higher,lower,conversion} = JSON.parse(row.observation);
          const from = row.pair.split("-").at(-1), to = row.referencePair.split("-").at(-1);
          if (conversion) {
            const price = new MarketDecimal(higher.price);
            const converted = conversion.pair === from + "-" + to ? price.times(conversion.price) : price.div(conversion.price);
            parts.push(row.venue + " converted " + converted.toSignificantDigits(15) + " " + to);
          } else {
            parts.push(row.venue + " " + higher.price + " " + from, row.referenceVenue + " " + lower.price + " " + to);
          }
        }
        if (row.liquidationSources) {
          const sources = JSON.parse(row.liquidationSources).sort((a,b) => Number(b.amount) - Number(a.amount));
          const currency = row.pair.split("-").at(-1);
          for (const source of sources.slice(0,3))
            parts.push((source.venue ?? "Exchange unrecorded") + " " + formatQuoteAmount(Number(source.amount),"en-US") + " " + currency +
              " (" + source.reports + (source.reports === 1 ? " report)" : " reports)"));
          if (sources.length > 3) parts.push("+" + (sources.length - 3) + " more");
        }
        if (Date.now() - row.time >= 60000) parts.splice(3, 0, new Date(row.time).toISOString());
        if (installationName) parts.unshift(installationName);
        receipt = await channels[channel](parts.join(" · ").slice(0, 1800),{event:row.event,channel,key:row.event+"/"+channel,attempt});
      } catch (error) { failure = error; }
      const time = Date.now();
      db.exec("SAVEPOINT delivery_result");
      try {
        if (!release.run(channel, owner).changes) {
          db.exec("RELEASE delivery_result");
          break;
        }
        const terminal = Boolean(failure) && row.tries >= 9;
        db.prepare("UPDATE delivery_attempts SET finished=?,outcome=?,reason=? WHERE event=? AND channel=? AND attempt=?")
          .run(time,terminal?"failed":failure?"retry":"accepted",failure?.message??null,row.event,channel,attempt);
        if (failure) {
          const next = Math.max(failure.retryAfter || 0, time + Math.min(3600000, 2000 * 2 ** Math.min(12, row.tries)));
          db.prepare("UPDATE deliveries SET tries=tries+1,next=?,lastAttempt=?,lastError=?,failedAt=? WHERE event=? AND channel=?")
            .run(next, time, failure.message, terminal?time:null, row.event, channel);
          db.prepare(`INSERT INTO delivery_status(channel,attempted,error,retryAfter) VALUES(?,?,?,?)
            ON CONFLICT(channel) DO UPDATE SET attempted=excluded.attempted,error=excluded.error,retryAfter=excluded.retryAfter`)
            .run(channel, time, failure.message, failure.destinationUnavailable ? next : failure.retryAfter || 0);
        } else {
          db.prepare("INSERT OR REPLACE INTO delivered_events(event,channel,accepted,messageId,link) VALUES(?,?,?,?,?)")
            .run(row.event, channel, time, receipt?.messageId ?? null, receipt?.link ?? null);
          db.prepare("DELETE FROM deliveries WHERE event=? AND channel=?").run(row.event, channel);
          db.prepare("INSERT OR REPLACE INTO delivery_status(channel,attempted,success,retryAfter) VALUES(?,?,?,?)")
            .run(channel,time,time,receipt?.retryAfter || 0);
        }
        db.exec("RELEASE delivery_result");
      } catch (error) {
        db.exec("ROLLBACK TO delivery_result; RELEASE delivery_result");
        throw error;
      }
      health["Delivery · " + channel] = failure ? failure.message : "Delivered";
      if (failure || receipt?.retryAfter > time) break;
    }
  }));
}
