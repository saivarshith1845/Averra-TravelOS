import { distanceKm } from "./geo.js";
import { isDayTrip } from "./planner.js";

const MEAL = /dining|food|restaurant|breakfast|lunch|dinner|caf/i;
const MOVING = /stay|transport|check.?in|check.?out|arriv|transfer/i;

const simplify = (text) =>
  String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/^(visit|explore|lunch at|dinner at|check in at|the) /, "")
    .trim();

/** Finds activities' places in the guide: by id, or by name for plans written elsewhere. */
export function createPlaceFinder(places) {
  const byId = new Map(places.map((place) => [place.id, place]));
  const byName = new Map(places.map((place) => [simplify(place.name), place]));
  return (activity) => byId.get(activity.place_id) || byName.get(simplify(activity.name)) || null;
}

/** What an activity is, which decides how it's drawn. */
export function stopKind(activity, place) {
  if (place?.kind === "stay" || MOVING.test(`${activity.category} ${activity.name}`)) return "base";
  if (place ? place.kind === "food" : MEAL.test(activity.category)) return "meal";
  return "visit";
}

/** The hour of "02:30 PM", from 0 to 23, or null. */
export const hourOf = (time) => {
  const [, hour, period] = /^(\d{1,2}):\d{2}\s*(AM|PM)?/i.exec(time || "") || [];
  if (!hour) return null;
  if (!period) return Number(hour);
  return (Number(hour) % 12) + (period.toUpperCase() === "PM" ? 12 : 0);
};

const PARTS = [
  ["Morning", 12],
  ["Afternoon", 17],
  ["Evening", 24]
];

/** Groups a day's stops into parts of the day, keeping the traveler's own order. */
export function splitDay(stops) {
  const sections = [];
  let part = 0;
  stops.forEach((stop) => {
    const hour = hourOf(stop.activity.time);
    // Never goes back to an earlier part: an activity dragged to the end stays at the end
    if (hour !== null) part = Math.max(part, PARTS.findIndex(([, end]) => hour < end));
    const [name] = PARTS[part];
    if (sections.at(-1)?.name !== name) sections.push({ name, stops: [] });
    sections.at(-1).stops.push(stop);
  });
  return sections;
}

/** "9:30" and "am", set apart so the hour can be large. */
export function splitTime(time) {
  const [, clock, period] = /^0?(\d{1,2}:\d{2})\s*(AM|PM)?/i.exec(time || "") || [];
  return clock ? { clock, period: period?.toLowerCase() || "" } : { clock: time || "", period: "" };
}

/** One sentence on how the day fits together, worked out from where its stops are. */
export function describeDay(places, origin) {
  if (places.length === 0) return "";
  if (origin && isDayTrip(places, origin)) {
    const away = Math.round(Math.min(...places.map((place) => distanceKm(place, origin))));
    return `Out of town today, about ${away} km away, so it's worth setting off early.`;
  }
  if (places.length === 1) return "";
  const legs = places.slice(1).map((place, index) => distanceKm(places[index], place));
  const total = legs.reduce((sum, leg) => sum + leg, 0);
  if (Math.max(...legs) <= 1.7) return `Close enough to walk: the stops are about ${total.toFixed(1)} km apart from first to last.`;
  return "Some of these are too far to walk between, so plan on a train, bus or taxi.";
}

/** Puts a stop where its time falls in the day. */
export function insertByTime(activities, stop) {
  const hour = hourOf(stop.time);
  const later = activities.findIndex((activity) => hourOf(activity.time) !== null && hourOf(activity.time) > hour);
  return activities.toSpliced(later === -1 ? activities.length : later, 0, stop);
}

/** The day's stops with the place, kind and number that each is shown with. Stops on the map are numbered. */
export function readStops(activities, findPlace) {
  let number = 0;
  return activities.map((activity, index) => {
    const place = findPlace(activity);
    if (place) number += 1;
    return { activity, index, place, kind: stopKind(activity, place), number: place ? number : null };
  });
}

/** Pins for the map. Each stop has its own, even when a trip goes back to a place. */
export const toPins = (stops) =>
  stops
    .filter((stop) => stop.place)
    .map(({ activity, place, number }) => ({ id: activity.id, name: place.name, latitude: place.latitude, longitude: place.longitude, label: number }));
