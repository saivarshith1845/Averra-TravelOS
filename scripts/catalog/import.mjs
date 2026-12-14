/**
 * Collects the travel catalog from Wikivoyage, Wikidata and Wikimedia Commons into public/catalog.
 * Run from the project root, twice, with the place check in between. The README has the commands.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { COUNTRY_ARTICLES, DESTINATIONS, IGNORED_CURRENCIES } from "./destinations.mjs";
import { CACHE_DIR, getArticleIntros, getItems, getPages, getPhotos, getSubpages } from "./http.mjs";
import { LANDMARKS } from "./landmarks.mjs";
import { toPhoto } from "./photo.mjs";
import { findMatch, findWorkingLinks, keepConfirmedFacts } from "./verify.mjs";
import { readClimate, readFactualText, readIntro, readLastingText, readLead, readTemplates, readWarning, toPlainText } from "./wikitext.mjs";

const OUTPUT = "public/catalog";
const CANDIDATES_FILE = `${CACHE_DIR}/candidates.json`;
const NEARBY_FILE = `${CACHE_DIR}/nearby.json`;
const BASE = JSON.parse(readFileSync("scripts/catalog/base.json", "utf8"));
// Names and texts tidied by hand. null leaves a place out
const EDITS = JSON.parse(readFileSync(new URL("./edits.json", import.meta.url), "utf8"));
const PHOTO_CHOICES = existsSync("scripts/catalog/photos.json") ? JSON.parse(readFileSync("scripts/catalog/photos.json", "utf8")) : {};

const KINDS = { see: "sight", do: "activity", eat: "food", sleep: "stay" };
const LIMITS = { sight: 24, activity: 10, food: 14, stay: 18 };
const MAX_DISTANCE_KM = { default: 70, patagonia: 1600, kerala: 400, "swiss-alps": 130, goa: 100 };
// Candidates to look up, because many turn out to have closed
const CANDIDATES = { sight: 34, activity: 24, food: 60, stay: 50 };
const DESCRIPTION_LIMIT = 280;
const MIN_DESCRIPTION = 35;
const UNESCO_SITE = "Q9259";
const METRE = "Q11573";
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

/** Every listing in a destination's articles, before any are dropped. */
function readListings(destination, pages) {
  const listings = [];
  for (const page of pages) {
    const area = page.title.includes("/") ? page.title.split("/").pop() : page.title.replace(/ \(.+\)$/, "");
    for (const { name: kind, params } of readTemplates(page.text, Object.keys(KINDS))) {
      const name = toPlainText(params.name);
      const description = readFactualText(params.content, DESCRIPTION_LIMIT);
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

/** A landmark from our own list, in the same form as a Wikivoyage listing. */
function toLandmark(destinationId, page) {
  return {
    destination_id: destinationId, kind: "sight", isLandmark: true,
    name: page.title.replace(/ \(.+\)$/, "").replace(/, .+$/, ""),
    description: "", area: null, address: null, latitude: null, longitude: null, website: null,
    wikidata_id: page.item, source_url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`
  };
}

/** Removed, replaced or shut for good, according to Wikidata. */
const isGone = (item) => ["P576", "P3999", "P582"].some((property) => item?.claims?.[property]);

/** The best-known listings of each kind, with coordinates. Well-known places have articles in many languages. */
function chooseCandidates(listings, items, center, maxDistance) {
  const seen = new Set();
  return Object.values(KINDS).flatMap((kind) => {
    const ranked = listings
      .filter((place) => place.kind === kind)
      .map((place) => {
        const item = items.get(place.wikidata_id);
        const point = readCoordinates(item) || (place.latitude !== null && place.longitude !== null ? place : null);
        return { ...place, latitude: point?.latitude ?? null, longitude: point?.longitude ?? null, item, fame: Object.keys(item?.sitelinks || {}).length };
      })
      .filter((place) => place.latitude !== null && (place.isLandmark || distanceKm(center, place) <= maxDistance))
      .map((place) => ({
        ...place,
        score: (place.isLandmark ? 60 : 0) + place.fame * 3 + (place.website ? 6 : 0) + (place.address ? 4 : 0) + Math.min(place.description.length, 200) / 25
      }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
      .filter((place) => {
        const key = slug(place.name).replace(/^the-/, "");
        if (!key || seen.has(key) || (place.wikidata_id && seen.has(place.wikidata_id))) return false;
        seen.add(key);
        if (place.wikidata_id) seen.add(place.wikidata_id);
        return true;
      });
    return ranked.slice(0, CANDIDATES[kind]).map((place) => ({ ...place, id: `${place.destination_id}-${kind}-${slug(place.name).replace(/^the-/, "")}`.slice(0, 120) }));
  });
}

/** "1889", "1880s", "12th century" or "5th century BC", depending on how exactly the date is known. */
function readDate(item) {
  const value = claimValue(item, "P571");
  const year = value && Number(/^[+-]\d+/.exec(value.time)?.[0]);
  if (!year || value.precision < 7) return null;
  const era = year < 0 ? " BC" : "";
  const count = Math.abs(year);
  if (value.precision >= 9) return `${count}${era}`;
  if (value.precision === 8) return `${Math.floor(count / 10) * 10}s${era}`;
  const century = Math.ceil(count / 100);
  const ending = { 1: "st", 2: "nd", 3: "rd" }[century % 100 > 10 && century % 100 < 14 ? 0 : century % 10] || "th";
  return `${century}${ending} century${era}`;
}

function readHeight(item) {
  const height = claimValue(item, "P2048");
  return height?.unit?.endsWith(`/${METRE}`) && Number(height.amount) >= 20 ? Math.round(Number(height.amount)) : null;
}

const sentenceCase = (text) => `${text[0].toUpperCase()}${text.slice(1)}`;

// Category names that don't read well as they are
const CATEGORY_NAMES = {
  lodging: "Place to stay", food_and_drink: "Restaurant", service_apartment: "Serviced apartments", beach_resort: "Beach resort",
  accommodation: "Place to stay", eat_and_drink: "Restaurant"
};

const readable = (category) => sentenceCase((category || "").replace(/_/g, " "));

/** "Italian" from a category such as "italian_restaurant". */
const readCuisine = (match) => /^(.+)_restaurant$/.exec(match?.detail || "")?.[1].replace(/_/g, " ");

/** What can be shown as short facts, leaving out everything unknown. */
function readFacts(place, names, description, article) {
  const { since, architects, height } = keepConfirmedFacts({
    since: readDate(place.item),
    architects: claimIds(place.item, "P84").map((id) => label(names, id)).filter((name) => /^\p{Lu}/u.test(name || "")),
    height: readHeight(place.item)
  }, article);
  const cuisine = place.kind === "food" && readCuisine(place.match);
  const isSight = place.kind === "sight" || place.kind === "activity";
  // Sources sometimes count from different events, so a date that the description contradicts is left out
  const years = description.match(/\b1?\d{3}\b|\b20\d\d\b/g) || [];
  const date = years.length && !years.includes(since) ? null : since;
  const facts = {
    since: /^\d{1,3}$/.test(date) ? `AD ${date}` : date,
    architect: (isSight && architects.slice(0, 2).join(" and ")) || null,
    height: isSight ? height : null,
    unesco: (isSight && claimIds(place.item, "P1435").includes(UNESCO_SITE)) || null,
    cuisine: cuisine ? sentenceCase(cuisine) : null,
    ...EDITS[place.id]?.facts
  };
  const known = Object.entries(facts).filter(([, value]) => value);
  return known.length ? Object.fromEntries(known) : null;
}

/** "Shinjuku, Tokyo", or "southeast New Delhi" when the area is only a direction. */
function describeArea(area, town) {
  if (!area || area === town || /[/&]| and /.test(area)) return town;
  if (/^(?:(?:north|south|east|west|central)\s*)+$/i.test(area)) return `${area.toLowerCase().replace(/(north|south) (east|west)/, "$1$2")} ${town}`;
  return `${area}, ${town}`;
}

// Wikivoyage districts whose names don't read well in a sentence
const DISTRICTS = {
  "Taj Mahal, Agra": "near the Taj Mahal in Agra", "Vatican, Rome": "near the Vatican in Rome", "Old Rome, Rome": "in the old centre of Rome",
  "North Centre, Rome": "in central Rome", "Modern Centre, Rome": "in central Rome", "City South, Sydney": "in central Sydney",
  "Khao San Road, Bangkok": "near Khao San Road in Bangkok", "Old Goa, Goa": "in Old Goa", "Old Delhi, New Delhi": "in Old Delhi",
  "Golden Gate, San Francisco": "in northern San Francisco"
};

/** One plain sentence about a restaurant or stay, such as "Hostel in Interlaken, Swiss Alps." */
function describeMatch(place, town) {
  if (!["food", "stay"].includes(place.kind) || !place.match?.detail) return null;
  const area = describeArea(place.area, town);
  return `${CATEGORY_NAMES[place.match.detail] || readable(place.match.detail)} ${DISTRICTS[area] || `in ${area}`}.`;
}

const LEAD_LIMIT = 460;
const introTitle = (item) => item?.sitelinks?.enwiki?.title;

/** The introduction to a country or destination, and the travel guide its other details come from. */
function chooseLead(item, intros, page) {
  const intro = intros.get(introTitle(item));
  const text = intro && readIntro(intro.text, LEAD_LIMIT);
  const guide = page ? articleUrl(page.title) : null;
  return text?.length > 80
    ? { description: text, source_url: intro.url, guide_url: guide }
    : { description: page ? readLead(page.text, LEAD_LIMIT) : "", source_url: guide, guide_url: guide };
}

/** Neutral text and where it came from: Wikipedia first, then plain facts with what lasts of the Wikivoyage listing. */
function chooseText(place, intros, town) {
  const intro = intros.get(place.item?.sitelinks?.enwiki?.title);
  const fromWikipedia = intro && readIntro(intro.text, DESCRIPTION_LIMIT);
  if (fromWikipedia?.length >= MIN_DESCRIPTION && fromWikipedia.length <= 420) return { description: fromWikipedia, source_url: intro.url };
  const plain = describeMatch(place, town);
  const listing = readLastingText(place.description, DESCRIPTION_LIMIT);
  if (plain) {
    // Notes on food and rooms are one traveler's view. Only history is worth repeating
    return /\b1[0-9]\d\d\b/.test(listing)
      ? { description: `${plain} ${listing}`, source_url: place.source_url }
      : { description: plain, source_url: "https://overturemaps.org/" };
  }
  if (listing.length >= MIN_DESCRIPTION) return { description: listing, source_url: place.source_url };
  const itemText = place.item?.descriptions?.en?.value.replace(/\.+$/, "");
  return itemText?.length >= 20 ? { description: `${sentenceCase(itemText)}.`, source_url: `https://www.wikidata.org/wiki/${place.wikidata_id}` } : null;
}

/** A Wikidata item's photos, the preferred one first. */
function listPhotoFiles(item) {
  const claims = (item?.claims?.P18 || []).filter((claim) => claim.rank !== "deprecated");
  return [...claims.filter((claim) => claim.rank === "preferred"), ...claims.filter((claim) => claim.rank !== "preferred")]
    .map((claim) => claim.mainsnak.datavalue?.value).filter(Boolean).slice(0, 6);
}

/** The first photo that is large enough. Tall and very wide ones are cropped hard, so they come second. */
function choosePhoto(photos) {
  const shape = (photo) => photo.width / photo.height;
  const large = photos.filter((photo) => photo.width >= 600 && shape(photo) > 0.33 && shape(photo) < 4);
  return large.find((photo) => shape(photo) > 0.7 && shape(photo) < 2.6) || large[0];
}

/** Keeps places a second source confirms, and fills in their text, facts, links and photos. */
async function checkPlaces(candidates, townById, nearbyById) {
  const confirmed = candidates
    .map((place) => ({ ...place, match: findMatch(place, nearbyById.get(place.id) || []) }))
    .filter(({ kind, match, item, isLandmark }) => {
      if (isLandmark) return true;
      if (match) return !match.isClosed;
      // Landmarks stay put, so Wikidata is enough. Restaurants and hotels have to be open today.
      return !["food", "stay"].includes(kind) && item && !isGone(item);
    });

  const sites = (place) => [claimValue(place.item, "P856"), place.match?.website, place.website].map(readWebsite).filter((url) => url && !/wikipedia\.org/.test(url));
  const working = await findWorkingLinks(confirmed.flatMap(sites));
  const intros = await getArticleIntros(confirmed.map((place) => introTitle(place.item)).filter(Boolean));
  const articles = await getPages(confirmed.map((place) => introTitle(place.item)).filter(Boolean), "en.wikipedia.org");
  const names = await getItems(confirmed.flatMap((place) => claimIds(place.item, "P84")), "labels");
  const photoFiles = (place) => (place.id in PHOTO_CHOICES ? [PHOTO_CHOICES[place.id]] : listPhotoFiles(place.item)).filter(Boolean);
  const photos = await getPhotos(confirmed.flatMap(photoFiles));

  const counts = new Map();
  return confirmed.flatMap((place) => {
    const edit = EDITS[place.id];
    if (edit === null) return [];
    const text = edit?.description
      ? { description: edit.description, source_url: place.source_url }
      : chooseText(place, intros, townById.get(place.destination_id));
    const key = `${place.destination_id} ${place.kind}`;
    const rank = (counts.get(key) || 0) + 1;
    if (!text || rank > LIMITS[place.kind]) return [];
    counts.set(key, rank);
    return [{
      id: place.id, destination_id: place.destination_id, kind: place.kind, name: edit?.name || place.name, ...text,
      area: place.area, address: place.address || place.match?.address || null,
      latitude: place.latitude, longitude: place.longitude,
      website: sites(place).find((url) => working.has(url)) || null,
      facts: readFacts(place, names, text.description, articles.get(introTitle(place.item))?.text),
      photo: toPhoto(choosePhoto(photoFiles(place).map((file) => photos.get(file)).filter(Boolean))),
      wikidata_id: place.wikidata_id, checked_with: place.match ? "Overture Maps" : "Wikidata", rank
    }];
  });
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
  const homeIntros = await getArticleIntros([...homeItems.values()].map(introTitle).filter(Boolean));

  const listingsById = new Map();
  for (const destination of DESTINATIONS) {
    const unique = new Map(guideTitles.get(destination.id).map((t) => pages.get(t)).filter(Boolean).map((p) => [p.title, p]));
    listingsById.set(destination.id, readListings(destination, [...unique.values()]));
  }
  const landmarks = await getPages(Object.values(LANDMARKS).flat(), "en.wikipedia.org");
  for (const [destinationId, titles] of Object.entries(LANDMARKS)) {
    for (const title of titles) {
      const page = landmarks.get(title);
      if (!page?.item) throw new Error(`No Wikipedia article for ${title}`);
      listingsById.get(destinationId).unshift(toLandmark(destinationId, page));
    }
  }
  const placeIds = [...listingsById.values()].flat().map((place) => place.wikidata_id).filter(Boolean);
  const placeItems = await getItems(placeIds, "claims|sitelinks|descriptions");

  const destinations = [];
  const candidates = [];
  for (const { id, article } of DESTINATIONS) {
    const base = BASE.destinations.find((entry) => entry.id === id);
    const page = pages.get(article);
    if (!page) throw new Error(`No article for ${id}`);
    const listings = listingsById.get(id);
    const center = readCoordinates(homeItems.get(page.item)) || base.center;
    candidates.push(...chooseCandidates(listings, placeItems, base.center || center, MAX_DISTANCE_KM[id] || MAX_DISTANCE_KM.default));
    destinations.push({
      id, name: base.name, country_id: base.country_id, region: base.region, categories: base.categories, aliases: base.aliases,
      ...chooseLead(homeItems.get(page.item), homeIntros, page), ...(base.center || center), climate: readClimate(page.text),
      photo_file: claimValue(homeItems.get(page.item), "P18") || null
    });
  }

  writeFileSync(CANDIDATES_FILE, JSON.stringify(candidates.map(({ id, name, latitude, longitude }) => ({ id, name, latitude, longitude }))));
  if (!existsSync(NEARBY_FILE)) {
    console.log(`Wrote ${candidates.length} candidates. Next: python scripts/catalog/match-places.py "${CANDIDATES_FILE}" "${NEARBY_FILE}"`);
    process.exit();
  }
  const nearbyById = Map.groupBy(JSON.parse(readFileSync(NEARBY_FILE, "utf8")).places, (entry) => entry.candidate);

  const places = [];
  const townById = new Map(destinations.map((destination) => [destination.id, destination.name]));
  for (const { id } of destinations) {
    const found = candidates.filter((place) => place.destination_id === id);
    const kept = await checkPlaces(found, townById, nearbyById);
    places.push(...kept);
    const counts = Object.values(KINDS).map((kind) => `${kept.filter((place) => place.kind === kind).length} ${kind}`).join(", ");
    console.log(`${id}: ${found.length} looked up, kept ${counts}, ${kept.filter((place) => place.photo).length} with photos`);
  }
  return { destinations, places };
}

async function importCountries() {
  const title = (country) => COUNTRY_ARTICLES[country.id] || country.name;
  const pages = await getPages(BASE.countries.map(title));
  const items = await getItems(BASE.countries.map((c) => pages.get(title(c))?.item).filter(Boolean));
  const intros = await getArticleIntros([...items.values()].map(introTitle).filter(Boolean));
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
      ...chooseLead(item, intros, page),
      warning: page ? readWarning(page.text, 320) : null,
      capital: claimIds(item, "P36").map((id) => label(named, id)).filter(Boolean).filter(isFirst).join(", ") || null,
      currency: claimIds(item, "P38").map((id) => label(named, id)).filter((name) => name && !IGNORED_CURRENCIES.includes(name)).slice(0, 2).join(", ") || null,
      languages: nationwide(item, "P37").map((id) => label(named, id)).filter(Boolean),
      population,
      population_year: year,
      ...(readCoordinates(item) || { latitude: null, longitude: null }),
      photo_file: choosePhotoFile(item, page?.text)
    };
  });
}

async function addPhotos(rows) {
  const fileFor = (entry) => (entry.id in PHOTO_CHOICES ? PHOTO_CHOICES[entry.id] : entry.photo_file);
  const photos = await getPhotos(rows.map(fileFor).filter((file) => typeof file === "string"), 1920);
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
