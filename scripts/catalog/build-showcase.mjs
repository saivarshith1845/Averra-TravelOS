/**
 * Writes src/data/showcase.js: the sights, experiences and hotels shown before the catalog has loaded.
 * Everything but the experiences' titles comes from the catalog. Run with: node scripts/catalog/build-showcase.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const read = (name) => JSON.parse(readFileSync(`public/catalog/${name}.json`, "utf8"));
const places = read("places");
const destinations = new Map(read("destinations").map((item) => [item.id, item]));
const countries = new Map(read("countries").map((item) => [item.id, item.name]));

const SIGHTS = [
  "bangkok-sight-grand-palace",
  "patagonia-sight-cerro-fitz-roy",
  "agra-sight-taj-mahal",
  "rome-sight-colosseum",
  "marrakech-sight-majorelle-gardens",
  "san-francisco-sight-golden-gate-bridge",
  "bali-sight-tanah-lot",
  "jaipur-sight-hawa-mahal",
  "kyoto-sight-kinkaku-ji-temple"
];

const HOTELS = [
  "patagonia-stay-hotel-llao-llao",
  "marrakech-stay-la-mamounia",
  "london-stay-st-pancras-renaissance-hotel",
  "paris-stay-hotel-ritz",
  "los-angeles-stay-shutters-on-the-beach",
  "kerala-stay-bolgatty-palace",
  "san-francisco-stay-fairmont-hotel",
  "sydney-stay-harbour-rocks-hotel"
];

const EXPERIENCES = {
  "swiss-alps-activity-brienz-rothorn": "Take the rack railway up the Brienzer Rothorn",
  "london-activity-royal-albert-hall": "Hear a concert at the Royal Albert Hall",
  "barcelona-activity-parc-del-laberint": "Get lost in the Parc del Laberint",
  "tokyo-activity-kabukiza-theater": "Watch kabuki at the Kabuki-za",
  "sydney-activity-luna-park": "Spend an evening at Luna Park",
  "patagonia-activity-catedral-alta-patagonia": "Ski above the lakes at Catedral",
  "new-york-activity-village-vanguard": "Catch a set at the Village Vanguard",
  "paris-activity-swim-at-piscine-molitor": "Swim at the Piscine Molitor"
};

function pick(id, extra) {
  const place = places.find((item) => item.id.startsWith(id));
  if (!place?.photo) throw new Error(`No place with a photo starts with ${id}`);
  const { name, description, kind, address, area, website, facts, photo, source_url } = place;
  const destination = destinations.get(place.destination_id);
  return {
    id: place.id,
    destination_id: destination.id,
    destination: destination.name,
    country: countries.get(destination.country_id),
    ...{ name, description, kind, address, area, website, facts, photo, source_url },
    ...extra
  };
}

const lists = {
  SHOWCASE_SIGHTS: SIGHTS.map((id) => pick(id)),
  SHOWCASE_EXPERIENCES: Object.entries(EXPERIENCES).map(([id, title]) => pick(id, { title })),
  SHOWCASE_HOTELS: HOTELS.map((id) => pick(id))
};
const code = Object.entries(lists).map(([name, list]) => `export const ${name} = ${JSON.stringify(list, null, 2)};\n`);
writeFileSync("src/data/showcase.js", `// Written by scripts/catalog/build-showcase.mjs from the catalog. Don't edit by hand.\n${code.join("\n")}`);
console.log(Object.entries(lists).map(([name, list]) => `${name}: ${list.length}`).join(", "));
