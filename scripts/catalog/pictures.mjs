/**
 * Collects photos of each country's sights and dishes into public/catalog/pictures, one file per country.
 * Trips use them for days and stops that have no photo of their own. Everything comes from Wikidata, Wikipedia
 * and Wikimedia Commons. Run from the project root, after import.mjs: node scripts/catalog/pictures.mjs
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { getArticleIntros, getJson, getPhotos } from "./http.mjs";
import { toPhoto } from "./photo.mjs";
import { readIntro } from "./wikitext.mjs";

const OUTPUT = "public/catalog/pictures";
const SIGHT_COUNT = 16;
const DISH_COUNT = 8;
const MOST_OF_ONE_THEME = { nature: 8, heritage: 8, museum: 3, city: 4 };
const DESCRIPTION_LIMIT = 220;
const MIN_WIDTH = 1000;

// Wikidata classes, by what their photos suit
const THEMES = {
  nature: "Q46169 Q8502 Q23397 Q34038 Q40080 Q8072 Q23442 Q35509 Q150784 Q39816 Q1107656 Q22698 Q167346 Q179049 Q4421 Q37901 Q185113 Q124714 Q42523 Q3253281",
  heritage: "Q570116 Q9259 Q23413 Q16560 Q32815 Q839954 Q57821 Q44539 Q16970 Q2977 Q44613 Q5393308 Q12518 Q4989906 Q12280 Q39715 Q1081138 Q174782 Q676050 Q34627 Q120560 Q163687 Q842402 Q180987 Q109607 Q811979 Q751876 Q56242215 Q53060 Q1747689 Q24354",
  museum: "Q33506 Q207694 Q17431399",
  city: "Q515 Q1549591 Q5119 Q3957 Q532 Q486972 Q200250 Q1637706 Q123705"
};
// Dishes, and the kinds that Wikidata files them under
const DISHES = "Q746549 Q19861951 Q2095 Q41415 Q2920963 Q9266 Q182940 Q7802 Q666242 Q1854639 Q98826752 Q21976260 Q1427844 Q18679149 Q178 Q28803 Q164606 Q13276 Q477248";
// Only what at least this many Wikipedias write about. Raised when a class has too many items to list at once
const MIN_LINKS = [5, 12, 25, 50];
// Some photos turn out too small or the wrong shape, so more are looked at than are kept
const SPARE = 1.8;

// Places of mourning don't belong on a holiday plan, and neither do pictures that aren't photos
const NOT_FOR_TRIPS = /massacre|genocide|concentration camp|extermination|killing|prison|\bjail|gulag|detention|battle|\bwar\b|disaster|nuclear|air ?base|airport|stadium|cemetery|crash/i;
const NOT_A_PHOTO = /\bmaps?\b|mapa|karte|flag|logo|coat of arms|diagram|\bplan\b|montage|collage|satellite|landsat|sentinel|nasa|\biss\d|\bsts\b|from space|drawing|painting|engraving|lithograph|postcard|stamp|sketch|relief location|\b1[5-8]\d\d\b|\b19[0-7]\d\b/i;

// Seen from space, by the military, or too old to say who took it
const NOT_BY = /nasa|usgs|landsat|sentinel|copernicus|world ?wind|satellite|axelspace|expedition \d|\barmy|\bnavy|air (?:force|national)|marine corps|unknown|anonym|国土地理院/i;

// Chosen by hand: places of mourning, islands far from the country they belong to, and unsuitable photos
const LEFT_OUT = JSON.parse(readFileSync("scripts/catalog/pictures-left-out.json", "utf8"));
// Famous sights come before towns, and the themes take turns
const TURNS = ["heritage", "nature", "heritage", "nature", "city", "museum"];

const countries = JSON.parse(readFileSync("public/catalog/countries.json", "utf8"));
const fileOf = (uri) => decodeURIComponent(uri.split("/Special:FilePath/")[1]).replace(/_/g, " ");

/** Every well-known item of one class in the world. One question per class is far fewer than one per country. */
async function listClass(classId, countryPath, pattern) {
  for (const minLinks of MIN_LINKS) {
    const query = `SELECT ?item ?code ?title ?image ?at ?links WHERE {
      hint:Query hint:optimizer "None". ${pattern.replace("CLASS", `wd:${classId}`)} ?item wikibase:sitelinks ?links. FILTER(?links >= ${minLinks})
      ?item wdt:P18 ?image. ?item ${countryPath} ?country. ?country wdt:P297 ?code. OPTIONAL { ?item wdt:P625 ?at }
      ?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?title.
      FILTER NOT EXISTS { ?item wdt:P576 [] } FILTER NOT EXISTS { ?item wdt:P3999 [] } }`;
    try {
      const answer = await getJson(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query.replace(/\s+/g, " "))}`, 2);
      console.log(`${classId}: ${answer.results.bindings.length} with ${minLinks} or more`);
      return answer.results.bindings;
    } catch {
      console.log(`${classId}: too many with ${minLinks} or more`);
    }
  }
  return [];
}

/** Sorts rows into countries, one entry per item. Items that lie in several countries are left out. */
function groupByCountry(rowsByTheme) {
  const items = new Map();
  for (const [theme, rows] of rowsByTheme) {
    for (const row of rows) {
      const id = row.item.value.split("/").pop();
      const item = items.get(id) || { id, title: row.title.value, links: Number(row.links.value), theme, files: new Set(), codes: new Set() };
      item.files.add(fileOf(row.image.value));
      item.codes.add(row.code.value);
      // Wikidata can also say that a position is unknown
      const at = /Point\((\S+) (\S+)\)/.exec(row.at?.value);
      if (at) [item.longitude, item.latitude] = at.slice(1).map((value) => Math.round(value * 1e5) / 1e5);
      items.set(id, item);
    }
  }
  const byCountry = new Map();
  for (const item of items.values()) {
    const files = [...item.files].filter((file) => /\.jpe?g$/i.test(file) && !NOT_A_PHOTO.test(file));
    if (item.codes.size !== 1 || files.length === 0 || NOT_FOR_TRIPS.test(item.title)) continue;
    const [code] = item.codes;
    byCountry.set(code, [...(byCountry.get(code) || []), { ...item, files }]);
  }
  for (const list of byCountry.values()) list.sort((a, b) => b.links - a.links);
  return byCountry;
}

/** The first photo that still looks good when it's cropped to a wide card. */
function chooseWide(files, photos) {
  return files.map((file) => photos.get(file)).find((photo) => photo && !NOT_BY.test(photo.author) && photo.width >= MIN_WIDTH && photo.width / photo.height > 1.15 && photo.width / photo.height < 2.6);
}

function toEntry(item, intros) {
  const intro = intros.get(item.title);
  return {
    id: item.id,
    name: item.title.replace(/\s*\([^)]*\)$/, "").replace(/, .*$/, ""),
    ...(item.theme && { theme: item.theme, latitude: item.latitude, longitude: item.longitude }),
    ...(known.get(item.id) || {
      description: intro ? readIntro(intro.text, DESCRIPTION_LIMIT) : "",
      source_url: intro?.url || `https://www.wikidata.org/wiki/${item.id}`
    }),
    photo: toPhoto(item.photo)
  };
}

/** Keeps a country's list from being all mountains or all castles. */
function limitThemes(sights, scale = 1) {
  const counts = {};
  return sights.filter(({ theme }) => {
    counts[theme] = (counts[theme] || 0) + 1;
    return counts[theme] <= MOST_OF_ONE_THEME[theme] * scale;
  });
}

/** Lets the themes take turns, so any few sights from the start of the list give a fair picture of the country. */
function mixThemes(sights) {
  const waiting = [...sights];
  const mixed = [];
  for (let turn = 0; waiting.length > 0; turn += 1) {
    const index = waiting.findIndex(({ theme }) => theme === TURNS[turn % TURNS.length]);
    if (index !== -1) mixed.push(...waiting.splice(index, 1));
  }
  return mixed;
}

const sightRows = [];
for (const [theme, ids] of Object.entries(THEMES)) {
  for (const id of ids.split(" ")) sightRows.push([theme, await listClass(id, "wdt:P17", "?item wdt:P31 CLASS.")]);
}
// Nothing in Antarctica belongs to a country, so its sights are found by continent: mountains, volcanoes, islands, glaciers and bays
for (const id of ["Q8502", "Q8072", "Q23442", "Q35666", "Q39594"]) sightRows.push(["nature", await listClass(id, "wdt:P30", "?item wdt:P31 CLASS.")]);
const dishRows = [];
for (const id of DISHES.split(" ")) {
  for (const property of ["P31", "P279"]) dishRows.push([null, await listClass(id, "wdt:P495", `?item wdt:${property} CLASS.`)]);
}
const sightsByCode = groupByCountry(sightRows);
const dishesByCode = groupByCountry(dishRows);
const found = countries.map(({ id, code, name }) => ({
  id,
  name,
  sights: limitThemes((sightsByCode.get(code) || []).filter((sight) => sight.latitude !== undefined), SPARE),
  dishes: (dishesByCode.get(code) || []).slice(0, DISH_COUNT * SPARE)
}));

const photos = await getPhotos(found.flatMap(({ sights, dishes }) => [...sights, ...dishes].flatMap((item) => item.files.slice(0, 2))), null);
const withPhoto = (items) =>
  items.filter((item) => !LEFT_OUT[item.id]).map((item) => ({ ...item, photo: chooseWide(item.files, photos) })).filter((item) => item.photo);
const chosen = found.map(({ sights, dishes, ...country }) => ({
  ...country,
  sights: mixThemes(limitThemes(withPhoto(sights)).slice(0, SIGHT_COUNT)),
  dishes: withPhoto(dishes).slice(0, DISH_COUNT)
}));

// Descriptions from the last run are kept. Delete the folder to ask for all of them again
mkdirSync(OUTPUT, { recursive: true });
const known = new Map(
  readdirSync(OUTPUT)
    .map((file) => JSON.parse(readFileSync(`${OUTPUT}/${file}`, "utf8")))
    .flatMap(({ sights, dishes }) => [...sights, ...dishes])
    .map(({ id, description, source_url }) => [id, { description, source_url }])
);
const intros = await getArticleIntros(
  chosen.flatMap(({ sights, dishes }) => [...sights, ...dishes]).filter((item) => !known.has(item.id)).map((item) => item.title)
);

for (const { id, name, sights, dishes } of chosen) {
  const toRows = (list) => list.map((item) => toEntry(item, intros));
  writeFileSync(`${OUTPUT}/${id}.json`, `${JSON.stringify({ sights: toRows(sights), dishes: toRows(dishes) })}\n`);
  if (sights.length < 6) console.log(`Only ${sights.length} sights for ${name}`);
}
console.log(`Done: ${chosen.reduce((sum, { sights }) => sum + sights.length, 0)} sights, ${chosen.reduce((sum, { dishes }) => sum + dishes.length, 0)} dishes`);
