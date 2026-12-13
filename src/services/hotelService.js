import { HOTELS } from "../data/hotels.js";
import { resolveLocationCoordinates } from "../data/globalLocationData.js";

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const SEARCH_RADIUS_METERS = 25000;
const MAX_MAP_RESULTS = 40;
const TIMEOUT_MS = 12000;

const MAP_TYPES = { hotel: "Hotel", guest_house: "Guesthouse", hostel: "Hostel", motel: "Motel", resort: "Resort" };

const normalize = (value) =>
  String(value || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");

/** OpenStreetMap is publicly editable, so only plain web links are accepted from it. */
function safeWebsite(value) {
  if (!value) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function findListedHotels(place, country) {
  const wanted = normalize(place);
  const wantedCountry = normalize(country);
  return HOTELS.filter(
    (hotel) =>
      (!wantedCountry || normalize(hotel.country) === wantedCountry) &&
      [hotel.city, hotel.state, hotel.country].some((name) => normalize(name) === wanted)
  ).map((hotel) => ({ ...hotel, website: safeWebsite(hotel.website), source: "Averra" }));
}

function fromMapElement(element, place, country) {
  const { tags } = element;
  const street = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
  const city = tags["addr:city"] || tags["addr:suburb"] || place;
  return {
    id: `osm-${element.type}-${element.id}`,
    name: tags.name,
    propertyType: MAP_TYPES[tags.tourism] || "Hotel",
    city,
    state: "",
    country,
    address: [street, city, tags["addr:postcode"]].filter(Boolean).join(", "),
    latitude: element.lat ?? element.center?.lat ?? null,
    longitude: element.lon ?? element.center?.lon ?? null,
    website: safeWebsite(tags.website || tags["contact:website"]),
    mapUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
    source: "OpenStreetMap"
  };
}

async function findMappedHotels(place, country, coordinates) {
  // 20,0 is the lookup's "unknown place" answer, not a real location
  if (!coordinates?.lat || (coordinates.lat === 20 && coordinates.lng === 0)) return [];
  const around = `(around:${SEARCH_RADIUS_METERS},${coordinates.lat},${coordinates.lng})`;
  const query = `[out:json][timeout:10];nwr["tourism"~"^(hotel|guest_house|resort|motel|hostel)$"]["name"]${around};out tags center ${MAX_MAP_RESULTS};`;
  const response = await fetch(`${OVERPASS_URL}?data=${encodeURIComponent(query)}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (!response.ok) throw new Error(`Hotel map search failed (${response.status})`);
  const { elements = [] } = await response.json();
  return elements.map((element) => fromMapElement(element, place, country));
}

/**
 * Finds places to stay by city, region or country: first our own list, then OpenStreetMap.
 * Throws when the map search fails, so callers can tell "none found" from "couldn't look".
 */
export async function searchHotels({ place, country = "", coordinates = null }) {
  const listed = findListedHotels(place, country);
  if (listed.length > 0) return listed;
  return findMappedHotels(place, country, coordinates || resolveLocationCoordinates(country, place, place));
}

/** Google Hotels results for one property, where live prices and availability are shown. */
export function getRatesUrl(hotel) {
  const query = [hotel.name, hotel.city, hotel.country].filter(Boolean).join(" ");
  return `https://www.google.com/travel/hotels?q=${encodeURIComponent(query)}`;
}
