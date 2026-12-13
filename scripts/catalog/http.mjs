import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const CACHE_DIR = process.env.CATALOG_CACHE || join(tmpdir(), "travel-catalog-cache");
const HEADERS = { "User-Agent": "travel-catalog-importer/1.0" };
const PAUSE_MS = 1200;
const MAX_ATTEMPTS = 7;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let nextRequestAt = 0;

/** GETs JSON one request at a time, backing off when a source asks us to, and caches every answer. */
export async function getJson(url) {
  mkdirSync(CACHE_DIR, { recursive: true });
  const cacheFile = join(CACHE_DIR, `${createHash("sha1").update(url).digest("hex")}.json`);
  if (existsSync(cacheFile)) return JSON.parse(readFileSync(cacheFile, "utf8"));

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    await wait(Math.max(0, nextRequestAt - Date.now()));
    nextRequestAt = Date.now() + PAUSE_MS;
    const response = await fetch(url, { headers: HEADERS });
    if (response.ok) {
      const data = await response.json();
      writeFileSync(cacheFile, JSON.stringify(data));
      return data;
    }
    if (response.status !== 429 && response.status < 500) {
      throw new Error(`${new URL(url).host} answered ${response.status}`);
    }
    const retryAfter = Number(response.headers.get("retry-after")) || 0;
    const pause = Math.max(retryAfter * 1000, 5000 * 2 ** (attempt - 1));
    console.log(`  ${new URL(url).host} answered ${response.status}, waiting ${Math.round(pause / 1000)}s`);
    await wait(pause);
  }
  throw new Error(`${new URL(url).host} kept refusing requests`);
}

export function wikiApi(host, params) {
  return getJson(`https://${host}/w/api.php?${new URLSearchParams({ format: "json", formatversion: 2, ...params })}`);
}

export function chunk(list, size) {
  return Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
}

/** Fetches wiki pages by title in batches. Returns Map(requested title -> { title, text, item }). */
export async function getPages(titles, host = "en.wikivoyage.org") {
  const found = new Map();
  for (const batch of chunk([...new Set(titles)], 40)) {
    const data = await wikiApi(host, {
      action: "query", prop: "revisions|pageprops", rvprop: "content", rvslots: "main",
      ppprop: "wikibase_item|wpb_banner", redirects: 1, titles: batch.join("|")
    });
    const aliases = new Map([...(data.query.normalized || []), ...(data.query.redirects || [])].map((r) => [r.from, r.to]));
    const pages = new Map(data.query.pages.map((page) => [page.title, page]));
    for (const requested of batch) {
      let title = requested;
      for (let hop = 0; hop < 3 && aliases.has(title); hop += 1) title = aliases.get(title);
      const page = pages.get(title);
      if (page && !page.missing) {
        found.set(requested, {
          title: page.title,
          text: page.revisions?.[0]?.slots?.main?.content || "",
          item: page.pageprops?.wikibase_item || null
        });
      }
    }
  }
  return found;
}
