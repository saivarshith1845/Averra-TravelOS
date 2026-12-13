/**
 * Collects the travel catalog from Wikivoyage, Wikidata and Wikimedia Commons into public/catalog.
 * Run from the project root: node scripts/catalog/import.mjs
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { COUNTRY_ARTICLES, DESTINATIONS, IGNORED_CURRENCIES } from "./destinations.mjs";
import { getItems, getPages, getPhotos, getSubpages } from "./http.mjs";
import { readClimate, readDescription, readLead, readTemplates, readWarning, toPlainText } from "./wikitext.mjs";

const OUTPUT = "public/catalog";
const BASE = JSON.parse(readFileSync("scripts/catalog/base.json", "utf8"));
const PHOTO_CHOICES = existsSync("scripts/catalog/photos.json") ? JSON.parse(readFileSync("scripts/catalog/photos.json", "utf8")) : {};

const KINDS = { see: "sight", do: "activity", eat: "food", sleep: "stay" };
const LIMITS = { sight: 24, activity: 10, food: 14, stay: 18 };
const MAX_DISTANCE_KM = { default: 70, patagonia: 1600, kerala: 400, "swiss-alps": 130, goa: 100 };
const DESCRIPTION_LIMIT = 260;
const MIN_DESCRIPTION = 35;
// Wikivoyage lists some landmarks that visitors can't do much with
const NOT_FOR_VISITORS = /universit|college|institute of|stock exchange|high court|^hotel|federal building/i;
const CLOSED = /\b(permanently closed|temporarily closed|closed (?:for|until|since|indefinitely)|no longer (?:open|operat)|under (?:renovation|reconstruction)|has closed|is closed (?:for|until)|reopen)/i;

const articleUrl = (title) => `https://en.wikivoyage.org/wiki/${encodeURIComponent(title.replace(/ /g, "_")).replace(/%2F/g, "/")}`;
const slug = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const round = (value) => Math.round(value * 1e5) / 1e5;

function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function readWebsite(value) {
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

/** Current values of a Wikidata property, preferred ones first when the item marks them. */
function currentClaims(item, property) {
  const claims = (item?.claims?.[property] || []).filter(
    (claim) => claim.rank !== "deprecated" && claim.mainsnak.datavalue && !claim.qualifiers?.P582
  );
  const preferred = claims.filter((claim) => claim.rank === "preferred");
  return preferred.length ? preferred : claims;
}
const claimValue = (item, property) => currentClaims(item, property)[0]?.mainsnak.datavalue.value;
const claimIds = (item, property) => currentClaims(item, property).map((claim) => claim.mainsnak.datavalue.value.id);

function readCoordinates(item) {
  const point = claimValue(item, "P625");
  return point ? { latitude: round(point.latitude), longitude: round(point.longitude) } : null;
}

function readPopulation(item) {
  const counts = currentClaims(item, "P1082").map((claim) => ({
    population: Number(claim.mainsnak.datavalue.value.amount),
    year: Number(claim.qualifiers?.P585?.[0]?.datavalue?.value.time.slice(1, 5)) || null
  }));
  return counts.sort((a, b) => (b.year || 0) - (a.year || 0))[0] || { population: null, year: null };
}

const isFirst = (value, index, list) => list.indexOf(value) === index;

/** Skips values that only hold for part of a country, such as Hawaiian in the United States. */
const nationwide = (item, property) =>
  currentClaims(item, property).filter((claim) => !claim.qualifiers?.P518).map((claim) => claim.mainsnak.datavalue.value.id);

// "mul" holds names that are the same in every language, such as Oslo
const label = (items, id) => items.get(id)?.labels?.en?.value || items.get(id)?.labels?.mul?.value || null;

/** The photographer's name, out of a credit that often holds links and notes. */
function readAuthor(html) {
  const text = toPlainText(html.replace(/<[^>]+>/g, " "))
    .replace(/[[(<]?[\w.+-]+@[\w-]+\.[\w.]+[\])>]?/g, "")
    .replace(/No machine-readable author provided\.\s*/i, "")
    .replace(/\s+assumed \(based on.*$/i, "")
    .replace(/^The original uploader was\s+/i, "")
    .replace(/\s*\(?original text.*$/i, "")
    .replace(/^(?:photo(?:graph)?(?: taken)? by|by)\s+/i, "")
    .trim();
  return text.length > 80 ? `${text.slice(0, 77).trim()}…` : text || "Author on Wikimedia Commons";
}

function toPhoto(photo) {
  if (!photo || !/jpeg|png|webp/.test(photo.mime)) return null;
  const author = readAuthor(photo.author);
  return { url: photo.url, author, license: photo.license, licenseUrl: photo.licenseUrl, pageUrl: photo.pageUrl };
}

/** Every listing in a destination's articles, before any are dropped. */
function readListings(destination, pages) {
  const listings = [];
  for (const page of pages) {
    const area = page.title.includes("/") ? page.title.split("/").pop() : page.title.replace(/ \(.+\)$/, "");
    for (const { name: kind, params } of readTemplates(page.text, Object.keys(KINDS))) {
      const name = toPlainText(params.name);
      const description = readDescription(params.content, DESCRIPTION_LIMIT);
      if (!name || name.length > 80 || (kind === "see" && NOT_FOR_VISITORS.test(name)) || CLOSED.test(`${params.content} ${params.hours}`)) continue;
      const latitude = parseFloat(params.lat);
      const longitude = parseFloat(params.long);
      listings.push({
        destination_id: destination.id,
        kind: KINDS[kind],
        name,
        description,
        area,
        address: toPlainText(params.address) || null,
        latitude: Number.isFinite(latitude) ? round(latitude) : null,
        longitude: Number.isFinite(longitude) ? round(longitude) : null,
        website: readWebsite(params.url),
        wikidata_id: /^Q\d+$/.test(params.wikidata || "") ? params.wikidata : null,
        source_url: articleUrl(page.title)
      });
    }
  }
  return listings;
}

/** Wikidata's one-line description, such as "Roman Catholic cathedral in Old Goa, India". */
function describeItem(item) {
  const text = item?.descriptions?.en?.value;
  return text ? `${text[0].toUpperCase()}${text.slice(1)}.` : null;
}

/** Well-known places have articles in many languages, so that count orders the list. */
function choosePlaces(listings, items, center, maxDistance) {
  const seen = new Set();
  const chosen = [];
  for (const kind of Object.values(KINDS)) {
    const ranked = listings
      .filter((place) => place.kind === kind)
      .map((place) => {
        const item = items.get(place.wikidata_id);
        const point = place.latitude === null || place.longitude === null ? readCoordinates(item) : place;
        return {
          ...place,
          latitude: point?.latitude ?? null,
          longitude: point?.longitude ?? null,
          description: place.description.length >= MIN_DESCRIPTION ? place.description : describeItem(item) || place.description,
          fame: Object.keys(item?.sitelinks || {}).length
        };
      })
      .filter((place) => place.latitude !== null && distanceKm(center, place) <= maxDistance)
      .filter((place) => place.description.length >= MIN_DESCRIPTION)
      .filter((place) => place.kind !== "stay" || place.address || place.website)
      .map((place) => ({
        ...place,
        score: place.fame * 3 + (place.website ? 6 : 0) + (place.address ? 4 : 0) + Math.min(place.description.length, 200) / 25
      }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    let count = 0;
    for (const { fame, score, ...place } of ranked) {
      const key = slug(place.name).replace(/^the-/, "");
      if (count >= LIMITS[kind] || seen.has(key) || (place.wikidata_id && seen.has(place.wikidata_id))) continue;
      seen.add(key);
      if (place.wikidata_id) seen.add(place.wikidata_id);
      count += 1;
      chosen.push({ id: `${place.destination_id}-${kind}-${key}`.slice(0, 120), ...place, rank: count });
    }
  }
  return chosen;
}

/** The photo on the country's Wikidata entry, or the first one in its article. Maps there are SVG files. */
function choosePhotoFile(item, text = "") {
  const isPhoto = (file) => /\.jpe?g$/i.test(file) && !/map|flag|satellite|locat|banner|from space/i.test(file);
  const onItem = (item?.claims?.P18 || []).filter((claim) => claim.rank !== "deprecated").map((claim) => claim.mainsnak.datavalue?.value);
  const inArticle = [...text.matchAll(/\[\[(?:File|Image):([^|\]]+)/gi)].map((match) => match[1].trim().replace(/_/g, " "));
  return [...onItem, ...inArticle].find((file) => file && isPhoto(file)) || null;
}

async function importDestinations() {
  const guideTitles = new Map();
  for (const destination of DESTINATIONS) {
    const titles = [];
    for (const guide of destination.guides) {
      if (guide.endsWith("/*")) titles.push(guide.slice(0, -2), ...(await getSubpages(guide.slice(0, -2))));
      else titles.push(guide);
    }
    guideTitles.set(destination.id, titles);
  }
  const pages = await getPages([...DESTINATIONS.map((d) => d.article), ...[...guideTitles.values()].flat()]);
  const homeItems = await getItems(DESTINATIONS.map((d) => pages.get(d.article)?.item).filter(Boolean));

  const listingsById = new Map();
  for (const destination of DESTINATIONS) {
    const unique = new Map(guideTitles.get(destination.id).map((t) => pages.get(t)).filter(Boolean).map((p) => [p.title, p]));
    listingsById.set(destination.id, readListings(destination, [...unique.values()]));
  }
  const placeIds = [...listingsById.values()].flat().map((place) => place.wikidata_id).filter(Boolean);
  const placeItems = await getItems(placeIds, "claims|sitelinks|descriptions");

  const destinations = [];
  const places = [];
  for (const { id, article } of DESTINATIONS) {
    const base = BASE.destinations.find((entry) => entry.id === id);
    const page = pages.get(article);
    if (!page) throw new Error(`No article for ${id}`);
    const listings = listingsById.get(id);
    const center = readCoordinates(homeItems.get(page.item)) || base.center;
    const chosen = choosePlaces(listings, placeItems, base.center || center, MAX_DISTANCE_KM[id] || MAX_DISTANCE_KM.default);
    places.push(...chosen);
    destinations.push({
      id, name: base.name, country_id: base.country_id, region: base.region, categories: base.categories, aliases: base.aliases,
      description: readLead(page.text, 420), ...(base.center || center), climate: readClimate(page.text),
      photo_file: claimValue(homeItems.get(page.item), "P18") || null, source_url: articleUrl(page.title)
    });
    const counts = Object.values(KINDS).map((kind) => `${chosen.filter((p) => p.kind === kind).length} ${kind}`).join(", ");
    console.log(`${id}: ${listings.length} listings, kept ${counts}, climate ${destinations.at(-1).climate ? "yes" : "no"}`);
  }
  return { destinations, places };
}

async function importCountries() {
  const title = (country) => COUNTRY_ARTICLES[country.id] || country.name;
  const pages = await getPages(BASE.countries.map(title));
  const items = await getItems(BASE.countries.map((c) => pages.get(title(c))?.item).filter(Boolean));
  const named = await getItems(
    [...items.values()].flatMap((item) => ["P36", "P38", "P37"].flatMap((property) => claimIds(item, property))), "labels"
  );
  return BASE.countries.map((country) => {
    const page = pages.get(title(country));
    const item = items.get(page?.item);
    const code = claimValue(item, "P297");
    if (!page || code !== country.code) console.log(`CHECK ${country.id}: article ${page?.title}, item ${page?.item}, code ${code} not ${country.code}`);
    const { population, year } = readPopulation(item);
    return {
      ...country,
      description: page ? readLead(page.text, 420) : "",
      warning: page ? readWarning(page.text, 320) : null,
      capital: claimIds(item, "P36").map((id) => label(named, id)).filter(Boolean).filter(isFirst).join(", ") || null,
      currency: claimIds(item, "P38").map((id) => label(named, id)).filter((name) => name && !IGNORED_CURRENCIES.includes(name)).slice(0, 2).join(", ") || null,
      languages: nationwide(item, "P37").map((id) => label(named, id)).filter(Boolean),
      population,
      population_year: year,
      ...(readCoordinates(item) || { latitude: null, longitude: null }),
      photo_file: choosePhotoFile(item, page?.text),
      source_url: page ? articleUrl(page.title) : null
    };
  });
}

async function addPhotos(rows) {
  const fileFor = (entry) => (entry.id in PHOTO_CHOICES ? PHOTO_CHOICES[entry.id] : entry.photo_file);
  const photos = await getPhotos(rows.map(fileFor).filter((file) => typeof file === "string"));
  return rows.map((entry) => {
    const file = fileFor(entry);
    const { photo_file, ...rest } = entry;
    return { ...rest, photo: typeof file === "string" ? toPhoto(photos.get(file)) : file || null };
  });
}

const { destinations, places } = await importDestinations();
const countries = await importCountries();
mkdirSync(OUTPUT, { recursive: true });
const save = (name, rows) => writeFileSync(`${OUTPUT}/${name}.json`, `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
save("countries", await addPhotos(countries));
save("destinations", await addPhotos(destinations));
save("places", places);
console.log(`Saved ${countries.length} countries, ${destinations.length} destinations, ${places.length} places`);
