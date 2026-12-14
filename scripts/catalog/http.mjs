import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

export const CACHE_DIR = process.env.CATALOG_CACHE || join(tmpdir(), "travel-catalog-cache");
const HEADERS = { "User-Agent": "travel-catalog-importer/1.0" };
const PAUSE_MS = 1200;
const MAX_ATTEMPTS = 7;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let nextRequestAt = 0;

/** GETs JSON one request at a time, backing off when a source asks us to, and caches every answer. */
export async function getJson(url, maxAttempts = MAX_ATTEMPTS) {
  mkdirSync(CACHE_DIR, { recursive: true });
  const cacheFile = join(CACHE_DIR, `${createHash("sha1").update(url).digest("hex")}.json`);
  if (existsSync(cacheFile)) return JSON.parse(readFileSync(cacheFile, "utf8"));

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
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

/** Runs a page query to the end: large answers arrive in several parts that have to be merged. */
async function queryAll(host, params) {
  const merged = { pages: new Map(), normalized: [], redirects: [] };
  for (let next = {}; next;) {
    const data = await wikiApi(host, { action: "query", ...params, ...next });
    merged.normalized.push(...(data.query.normalized || []));
    merged.redirects.push(...(data.query.redirects || []));
    for (const page of data.query.pages) merged.pages.set(page.title, { ...merged.pages.get(page.title), ...page });
    next = data.continue || null;
  }
  return merged;
}

export function chunk(list, size) {
  return Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
}

/** Fetches wiki pages by title in batches. Returns Map(requested title -> { title, text, item }). */
export async function getPages(titles, host = "en.wikivoyage.org") {
  const found = new Map();
  for (const batch of chunk([...new Set(titles)], 40)) {
    const data = await queryAll(host, {
      prop: "revisions|pageprops", rvprop: "content", rvslots: "main",
      ppprop: "wikibase_item", redirects: 1, titles: batch.join("|")
    });
    const aliases = new Map([...(data.normalized), ...(data.redirects)].map((r) => [r.from, r.to]));
    const { pages } = data;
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

/** Titles of the district articles under a city, such as "Paris/1st arrondissement". */
export async function getSubpages(city, host = "en.wikivoyage.org") {
  const data = await wikiApi(host, {
    action: "query", list: "allpages", apprefix: `${city}/`, apfilterredir: "nonredirects", aplimit: 200
  });
  return data.query.allpages.map((page) => page.title);
}

/** Wikidata entries by id. */
export async function getItems(ids, props = "claims|labels|sitelinks") {
  const items = new Map();
  for (const batch of chunk([...new Set(ids)], 50)) {
    const data = await wikiApi("www.wikidata.org", {
      action: "wbgetentities", ids: batch.join("|"), props, languages: "en|mul"
    });
    // Wikidata cuts off answers that are too big, leaving items out, so ask for fewer at a time
    if (data.warnings && batch.length > 1) {
      for (const half of chunk(batch, Math.ceil(batch.length / 2))) {
        for (const [id, item] of await getItems(half, props)) items.set(id, item);
      }
      continue;
    }
    for (const [id, item] of Object.entries(data.entities || {})) if (!("missing" in item)) items.set(id, item);
  }
  return items;
}

/** Commons limits how often full-size originals can be loaded, so small photos use a standard preview size too. */
function toPreviewUrl(url, width) {
  const original = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(\w\/\w\w)\/([^/]+)$/.exec(url);
  const size = [1920, 1280, 960, 500, 330].find((option) => option < width);
  if (!original || !size) return url;
  return `https://thumb.wikimedia.org/wikipedia/commons/thumb/${original[1]}/${original[2]}/${size}px-${original[2]}${/\.tiff?$/i.test(original[2]) ? ".jpg" : ""}`;
}

/**
 * Commons photos with their author and license. Files under licenses we can't reuse are left out.
 * With a `width` of null, Commons isn't asked to prepare previews, which is far quicker for long lists.
 */
export async function getPhotos(files, width = 1280) {
  const photos = new Map();
  for (const batch of chunk([...new Set(files)], 40)) {
    const data = await queryAll("commons.wikimedia.org", {
      prop: "imageinfo", iiprop: "url|size|mime|extmetadata", ...(width && { iiurlwidth: width }),
      iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl", titles: batch.map((file) => `File:${file}`).join("|"), redirects: 1
    });
    const aliases = new Map([...data.normalized, ...data.redirects].map((r) => [r.from, r.to]));
    for (const file of batch) {
      let title = `File:${file}`;
      for (let hop = 0; hop < 3 && aliases.has(title); hop += 1) title = aliases.get(title);
      const info = data.pages.get(title)?.imageinfo?.[0];
      if (!info) continue;
      const meta = info.extmetadata || {};
      const license = meta.LicenseShortName?.value || "";
      if (!/^(CC|FAL|Public domain|No restrictions|Attribution)/i.test(license) || /\b(NC|ND)\b/.test(license)) continue;
      photos.set(file, {
        url: toPreviewUrl((info.thumburl || info.url).split("?")[0], info.width),
        width: info.width,
        height: info.height,
        mime: info.mime,
        author: meta.Artist?.value || "",
        license,
        licenseUrl: meta.LicenseUrl?.value || "",
        pageUrl: info.descriptionurl
      });
    }
  }
  return photos;
}

/** The opening paragraph of English Wikipedia articles. Returns Map(title -> { text, url }). */
export async function getArticleIntros(titles) {
  const intros = new Map();
  for (const batch of chunk([...new Set(titles)], 20)) {
    const { pages } = await queryAll("en.wikipedia.org", {
      prop: "extracts|info", exintro: 1, explaintext: 1, exlimit: 20, inprop: "url", titles: batch.join("|")
    });
    for (const page of pages.values()) if (page.extract) intros.set(page.title, { text: page.extract, url: page.fullurl });
  }
  return intros;
}

const PARKED = /(sedo|hugedomains|dan|afternic|godaddy|parkingcrew|bodis|undeveloped|domainmarket|namecheap)\./i;

/** False when a site is gone or its address is for sale. Sites that only refuse scripts count as alive. */
export async function isLinkAlive(url) {
  const cacheFile = join(CACHE_DIR, `link-${createHash("sha1").update(url).digest("hex")}.json`);
  if (existsSync(cacheFile)) return JSON.parse(readFileSync(cacheFile, "utf8")).alive;
  let alive = false;
  for (let attempt = 1; attempt <= 2 && !alive; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { ...HEADERS, Accept: "text/html" }, signal: AbortSignal.timeout(15000) });
      const start = response.ok ? (await response.text()).slice(0, 5000) : "";
      alive = ![404, 410].includes(response.status) && response.status < 500 && !PARKED.test(new URL(response.url).host) &&
        !/domain (?:is|may be) for sale|buy this domain|domain has expired/i.test(start);
      if ([404, 410].includes(response.status)) break;
    } catch {
      alive = false;
    }
  }
  writeFileSync(cacheFile, JSON.stringify({ url, alive }));
  return alive;
}
