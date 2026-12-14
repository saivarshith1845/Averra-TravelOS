const DEFAULT_LEAD_DAYS = 30;
const DEFAULT_TRIP_DAYS = 7;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Sample trips that earlier versions wrote into every visitor's saved list.
const LEGACY_SAMPLE_TRIP_IDS = new Set(["1", "amalfi-2", "swiss-3", "bali-4"]);

/** Formats a Date as YYYY-MM-DD in the visitor's own time zone. */
export function toDateInputValue(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Adds days to a YYYY-MM-DD string. Returns "" when the input is not a date. */
export function addDays(dateString, days) {
  const date = parseLocalDate(dateString, days);
  return date ? toDateInputValue(date) : "";
}

/** Number of days from start to end, counting both. Returns 0 when either date is missing or reversed. */
export function countTripDays(startDate, endDate) {
  const days = Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86_400_000) + 1;
  return days > 0 ? days : 0;
}

function parseLocalDate(dateString, dayOffset = 0) {
  const [year, month, day] = String(dateString || "").split("-").map(Number);
  return year && month && day ? new Date(year, month - 1, day + dayOffset) : null;
}

/** Readable date for one day of a trip, such as "Tue, Jan 12, 2027". */
export function formatTripDay(startDate, dayOffset) {
  const date = parseLocalDate(startDate, dayOffset);
  if (!date) return `Day ${dayOffset + 1}`;
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

const PARTS = { weekday: { weekday: "short" }, longWeekday: { weekday: "long" }, day: { day: "numeric" }, month: { month: "short" }, longMonth: { month: "long" } };

/** A day's date in pieces, for layouts that set them apart. Null when the trip has no dates. */
export function splitTripDay(startDate, dayOffset) {
  const date = parseLocalDate(startDate, dayOffset);
  if (!date) return null;
  return Object.fromEntries(Object.entries(PARTS).map(([name, format]) => [name, date.toLocaleDateString("en-US", format)]));
}

/** Whole days from today until a date. Negative once it has passed. */
export function daysUntil(dateString, today = new Date()) {
  return Math.round((Date.parse(dateString) - Date.parse(toDateInputValue(today))) / 86_400_000);
}

/** Readable range for a whole trip, such as "Jan 12 – Jan 18, 2027". */
export function formatDateRange(startDate, endDate) {
  const start = parseLocalDate(startDate);
  if (!start) return "Dates not set";
  const full = { month: "short", day: "numeric", year: "numeric" };
  const end = parseLocalDate(endDate);
  if (!end) return start.toLocaleDateString("en-US", full);
  const startFormat = start.getFullYear() === end.getFullYear() ? { month: "short", day: "numeric" } : full;
  return `${start.toLocaleDateString("en-US", startFormat)} – ${end.toLocaleDateString("en-US", full)}`;
}

/** A week-long trip starting a month from now, so defaults are never in the past. */
export function getDefaultTripDates(today = new Date()) {
  const startDate = addDays(toDateInputValue(today), DEFAULT_LEAD_DAYS);
  return { startDate, endDate: addDays(startDate, DEFAULT_TRIP_DAYS - 1) };
}

/** Reads a number out of 900, "900" or "$1,200 USD". Returns null when there isn't one. */
export function parseAmount(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const match = String(value ?? "").replace(/,/g, "").match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

/** Trips stored in the database have UUID ids; anything else only exists in this browser. */
export function isDatabaseTripId(id) {
  return UUID_PATTERN.test(String(id || ""));
}

/** Keeps only trips the visitor saved in this browser, dropping samples and cached database rows. */
export function keepLocalTrips(trips) {
  if (!Array.isArray(trips)) return [];
  return trips.filter(
    (trip) => trip && !isDatabaseTripId(trip.id) && !LEGACY_SAMPLE_TRIP_IDS.has(String(trip.id))
  );
}

/** Converts a discovered place, restaurant or experience into an itinerary activity. */
export function placeToActivity(place) {
  return {
    id: `act_${crypto.randomUUID()}`,
    name: place.name,
    title: place.name,
    description: place.description || "",
    time: "02:00 PM",
    duration: place.duration || "2 hours",
    location: place.address || place.destination || "",
    category: place.category || place.cuisine || "Sightseeing",
    cost: parseAmount(place.price) ?? 0,
    notes: "",
    is_custom: true,
    ...(place.kind && { place_id: place.id })
  };
}

/** Random, URL-safe token that reveals nothing about the trip it unlocks. */
export function createShareToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return `sh_${btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_")}`;
}
