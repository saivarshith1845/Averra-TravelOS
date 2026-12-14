import { isSupabaseConfigured, supabase } from "../lib/supabase.js";

const TIMEOUT_MS = 6000;
const PLACE_COLUMNS = "id, destination_id, kind, rank, name, description, area, address, latitude, longitude, website, source_url, facts, photo";

let countries = [];
let destinations = [];
const placesByDestination = new Map();

async function readTable(table, columns, filter = (query) => query) {
  if (!isSupabaseConfigured()) throw new Error("Supabase isn't set up");
  const { data, error } = await filter(supabase.from(table).select(columns)).abortSignal(AbortSignal.timeout(TIMEOUT_MS));
  if (error) throw error;
  if (data.length === 0) throw new Error(`No rows in ${table}`);
  return data;
}

/** The copy of the catalog that ships with the site, used when the database can't be reached. */
async function readCopy(name) {
  const response = await fetch(`/catalog/${name}.json`);
  if (!response.ok) throw new Error(`Couldn't load ${name} (${response.status})`);
  return response.json();
}

async function readRows(table, columns, filter) {
  try {
    return await readTable(table, columns, filter);
  } catch (error) {
    console.warn(`Reading ${table} from the site's own copy:`, error.message);
    return readCopy(table);
  }
}

let loading = null;

/** Loads every country and destination, once. Wait for it before showing pages; the lookups below need it. */
export function loadCatalog() {
  loading ||= readCatalog().catch((error) => {
    loading = null; // so trying again really does
    throw error;
  });
  return loading;
}

export const isCatalogLoaded = () => destinations.length > 0;

async function readCatalog() {
  const [countryRows, destinationRows] = await Promise.all([
    readRows("countries", "*", (query) => query.order("name")),
    readRows("destinations", "*", (query) => query.order("name"))
  ]);
  const countryById = new Map(countryRows.map((row) => [row.id, row]));
  countries = countryRows.map((row) => ({ ...row, country: row.name, isCountryView: true, categories: [], image: row.photo?.url }));
  destinations = destinationRows.map((row) => ({
    ...row,
    country: countryById.get(row.country_id)?.name || "",
    countryCode: countryById.get(row.country_id)?.code || "",
    image: row.photo?.url
  }));
}

export const getCountries = () => countries;
export const getDestinations = () => destinations;
export const getDestinationsIn = (countryId) => destinations.filter((item) => item.country_id === countryId);

/** Sights, activities, food and stays in a destination, best known first. */
export function getPlaces(destinationId) {
  if (!placesByDestination.has(destinationId)) {
    const rows = readRows("places", PLACE_COLUMNS, (query) => query.eq("destination_id", destinationId).order("rank")).then((all) =>
      all.filter((place) => place.destination_id === destinationId)
    );
    rows.catch(() => placesByDestination.delete(destinationId));
    placesByDestination.set(destinationId, rows);
  }
  return placesByDestination.get(destinationId);
}

const picturesByCountry = new Map();

/** Photos of a country's best known sights and dishes. They ship with the site, so there's no table to read. */
export function getPictures(countryId) {
  if (!picturesByCountry.has(countryId)) {
    const pictures = readCopy(`pictures/${countryId}`).then(({ sights, dishes }) => ({
      sights: sights.map((sight) => ({ ...sight, kind: "sight", country_id: countryId })),
      dishes
    }));
    pictures.catch(() => picturesByCountry.delete(countryId));
    picturesByCountry.set(countryId, pictures);
  }
  return picturesByCountry.get(countryId);
}

const matches = (values, test) => values.some((value) => value && test(value.toLowerCase()));

/** Finds a destination or country by id, name, code or alias. Returns null when nothing matches. */
export function getDestinationById(value) {
  const query = String(value || "").toLowerCase().split(",")[0].trim();
  if (!query) return null;
  const isExact = (text) => text === query;
  return (
    destinations.find((item) => matches([item.id, item.name], isExact)) ||
    countries.find((item) => matches([item.id, item.name, item.code], isExact)) ||
    destinations.find((item) => matches(item.aliases, isExact)) ||
    countries.find((item) => matches(item.aliases, isExact)) ||
    null
  );
}

export function searchCatalog(text) {
  const query = text.toLowerCase().trim();
  if (!query) return { countries, destinations };
  const includes = (value) => value.includes(query);
  const foundCountries = countries.filter(
    (item) => item.code.toLowerCase() === query || matches([item.name, item.subregion, item.continent], includes)
  );
  const countryIds = new Set(foundCountries.map((item) => item.id));
  return {
    countries: foundCountries,
    destinations: destinations.filter(
      (item) => countryIds.has(item.country_id) || matches([item.name, item.region, ...item.categories, ...item.aliases], includes)
    )
  };
}
