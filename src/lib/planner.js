import { distanceKm } from "./geo.js";
import { formatTripDay } from "./tripUtils.js";

// What each interest looks for in a place's name and description
const INTEREST_WORDS = {
  Culture: /museum|temple|shrine|church|cathedral|basilica|mosque|palace|theat|galler|monument|\bfort\b|castle|ruin|archaeolog/i,
  Food: /market|food|bazaar|souk/i,
  Nature: /\bpark\b|garden|beach|\blake\b|mountain|river|island|forest|\bfalls\b|\bbay\b|sanctuary|volcano|valley/i,
  Adventure: /hik|trek|mountain|volcano|glacier|\bfalls\b|\bski|climb|canyon|cave/i,
  Relaxation: /garden|\bpark\b|beach|\bspa\b|promenade|\blake\b|waterfront/i,
  Shopping: /market|shop|mall|boutique|bazaar|souk|arcade/i,
  Romantic: /garden|promenade|bridge|palace|waterfront|\bbay\b|village|view/i,
  Luxury: /palace|opera|villa/i
};

// Worth a visit for a match or a concert, which a plan can't know about
const NEEDS_A_TICKET = /stadium|arena|cricket|football|rugby|\bFC\b|convention|tennis/i;
// Better late in the day, for the light
const EVENING_PLACE = /bridge|beach|promenade|square|tower|view|waterfront|street|harbou?r/i;

// Fine for lunch or a break, but not for dinner
const LIGHT_MEAL = /dessert|coffee|caf[eé]|bakery|ice cream|tea ?(house|room)|patisserie|sandwich|fast food/i;
const CLOSES_EARLY = /museum|galler|librar|cinema|kino|science|palace|ministry|station/i;

const MATCH_BONUS = 8;
const NEARBY_KM = 4;
const AREA_KM = 12;
const DAY_TRIP_KM = 18;
// Every so many kilometers from base costs a place one step in the order
const KM_PER_STEP = 6;
const FARTHEST_KM = 130;
const MAX_SIGHTS_A_DAY = 3;

const VISIT_LENGTHS = [
  [/museum|louvre|galler|national park|archaeolog|pompeii/i, "2.5 hours"],
  [/palace|castle|\bfort\b|basilica|cathedral|\bfalls\b|mountain|island/i, "2 hours"]
];
const visitLength = (place) => VISIT_LENGTHS.find(([words]) => words.test(place.name))?.[1] || "1.5 hours";

const about = (place) => `${place.name} ${place.description}`;

/** Lower is better: best known first, with places that fit the traveler's interests or are close to base moved up. */
function scorePlace(place, interests, base) {
  const matches = interests.filter((interest) => INTEREST_WORDS[interest]?.test(about(place))).length;
  const order = place.kind === "activity" ? place.rank + 6 : place.rank;
  return order + distanceKm(place, base) / KM_PER_STEP - matches * MATCH_BONUS - (place.photo ? 4 : 0);
}

/**
 * Where to stay for the most within reach. In a city that's its center; in a region such as Goa or Patagonia
 * it's wherever the places are closest together, because the middle of the map may be a forest.
 */
export function findBase(places, center) {
  const near = (point) => places.filter((place) => distanceKm(place, point) <= AREA_KM).length;
  if (near(center) >= places.length / 3) return center;
  return places.reduce((best, place) => {
    const count = near(place);
    return count > best.count ? { place, count } : best;
  }, { place: center, count: near(center) }).place;
}

/** Removes and returns the place nearest to a point, if one is close enough. */
function takeNearest(places, origin, maxKm = Infinity, isFit = () => true) {
  let best = null;
  places.filter(isFit).forEach((place) => {
    const away = distanceKm(place, origin);
    if (away <= maxKm && (!best || away < best.away)) best = { place, away };
  });
  if (!best) return null;
  places.splice(places.indexOf(best.place), 1);
  return best.place;
}

const suitsDinner = (place) => !LIGHT_MEAL.test(about(place));

const newId = () => `act_${crypto.randomUUID()}`;

const createStop = (time, duration, stop) => ({
  id: newId(),
  title: stop.name,
  description: "",
  location: "",
  category: "Sightseeing",
  cost: 0,
  notes: "",
  is_custom: false,
  ...stop,
  time,
  duration
});

const visit = (time, place) =>
  createStop(time, visitLength(place), {
    place_id: place.id,
    name: place.name,
    description: place.description,
    location: place.address || place.area || "",
    category: place.kind === "activity" ? "Adventure" : "Sightseeing"
  });

const meal = (time, duration, place) =>
  createStop(time, duration, {
    place_id: place.id,
    name: place.name,
    description: place.description,
    location: place.address || place.area || "",
    category: "Dining"
  });

const checkIn = (town, stay) =>
  createStop("03:00 PM", "30 minutes", {
    ...(stay?.id && { place_id: stay.id }),
    name: stay ? `Check in at ${stay.name}` : "Check in",
    description: "Drop your bags and settle in.",
    location: stay?.address || town,
    category: "Stay"
  });

const checkOut = (town) =>
  createStop("12:00 PM", "1 hour", {
    name: "Check out and head home",
    description: "Leave extra time for the airport or station.",
    location: town,
    category: "Transport"
  });

const joinNames = (places) => {
  const names = places.map((place) => place.name);
  return names.length > 1 ? `${names[0]} and ${names[1]}` : names[0];
};

/** Nearest next, with somewhere good for the evening light kept for last. */
function orderVisits(places) {
  if (places.length < 3) return places;
  const [first, ...rest] = places;
  const late = rest.find((place) => EVENING_PLACE.test(place.name));
  return late ? [first, ...rest.filter((place) => place !== late), late] : places;
}

/** Splits the sights into days: each starts from one of the best and stays in that part of town. */
function groupSights(sights, dayCount, interests, base) {
  const queue = [...sights].sort((a, b) => scorePlace(a, interests, base) - scorePlace(b, interests, base));
  const perDay = Math.min(MAX_SIGHTS_A_DAY, Math.max(1, Math.floor(queue.length / Math.max(1, dayCount))));
  return Array.from({ length: dayCount }, () => {
    const first = queue.shift();
    if (!first) return [];
    const group = [first];
    while (group.length < perDay) {
      const isFar = distanceKm(first, base) > DAY_TRIP_KM;
      const next = takeNearest(queue, group.at(-1), isFar ? AREA_KM * 2 : NEARBY_KM * 1.5);
      if (!next) break;
      group.push(next);
    }
    return orderVisits(group);
  });
}

const VISIT_TIMES = ["09:30 AM", "11:30 AM", "03:00 PM"];

function fullDay(group, restaurants, canHaveLunch) {
  const stops = group.map((place, index) => visit(group.length === 2 && index === 1 ? "02:30 PM" : VISIT_TIMES[index], place));
  const lunchSpot = canHaveLunch && group.length > 1 && takeNearest(restaurants, group[Math.min(1, group.length - 1)], NEARBY_KM);
  if (lunchSpot) stops.splice(group.length === 2 ? 1 : 2, 0, meal("01:00 PM", "1 hour", lunchSpot));
  const dinnerSpot = takeNearest(restaurants, group.at(-1), NEARBY_KM * 2, suitsDinner);
  if (dinnerSpot) stops.push(meal("07:00 PM", "2 hours", dinnerSpot));
  return { title: joinNames(group), activities: stops };
}

/**
 * Plans a trip from the places in a destination's guide. `origin` is where the traveler sleeps, or the town center.
 * A day with no places left is returned empty, for the traveler to fill.
 */
export function planFromGuide({ places, name, origin, startDate, dayCount, interests = [], stay = null }) {
  const home = stay?.latitude != null ? stay : findBase(places, origin);
  const all = places.filter((place) => ["sight", "activity"].includes(place.kind) && !NEEDS_A_TICKET.test(about(place)));
  const sights = all.filter((place) => distanceKm(place, home) <= FARTHEST_KM);
  const restaurants = places.filter((place) => place.kind === "food");
  const hasTravelDays = dayCount > 1;

  // The first evening and last morning stay close to home
  const within = (km) => sights.filter((place) => distanceKm(place, home) <= km).sort((a, b) => b.rank - a.rank);
  const close = within(NEARBY_KM).length > 1 ? within(NEARBY_KM) : within(AREA_KM);
  const outdoors = close.filter((place) => !CLOSES_EARLY.test(place.name));
  const firstWalk = hasTravelDays ? outdoors.find((place) => EVENING_PLACE.test(place.name)) || outdoors[0] : null;
  const lastWalk = hasTravelDays ? close.find((place) => place !== firstWalk) : null;
  const fullDays = hasTravelDays ? dayCount - 2 : 1;
  const groups = groupSights(sights.filter((place) => place !== firstWalk && place !== lastWalk), fullDays, interests, home);

  const firstDinner = hasTravelDays ? takeNearest(restaurants, firstWalk || home, NEARBY_KM * 2, suitsDinner) : null;
  const canHaveLunch = restaurants.length >= fullDays * 2;

  const arrival = () => ({
    title: firstWalk ? `Arrive, then ${firstWalk.name}` : `Arrive in ${name}`,
    activities: [checkIn(name, stay), firstWalk && visit("05:00 PM", firstWalk), firstDinner && meal("07:30 PM", "2 hours", firstDinner)].filter(Boolean)
  });
  const departure = () => ({
    title: lastWalk ? `${lastWalk.name}, then home` : `Leave ${name}`,
    activities: [lastWalk && visit("09:30 AM", lastWalk), checkOut(name)].filter(Boolean)
  });

  return Array.from({ length: dayCount }, (_, index) => {
    let plan;
    if (hasTravelDays && index === 0) plan = arrival();
    else if (hasTravelDays && index === dayCount - 1) plan = departure();
    else {
      const group = groups[hasTravelDays ? index - 1 : index];
      plan = group.length ? fullDay(group, restaurants, canHaveLunch) : { title: "A day to keep open", activities: [] };
    }
    return { day: index + 1, title: plan.title, date: formatTripDay(startDate, index), summary: "", notes: "", activities: plan.activities };
  });
}

/** New stops for one day, from places the trip doesn't use yet. */
export function planDayFromGuide({ places, usedIds, origin, interests = [] }) {
  const home = findBase(places, origin);
  const free = places.filter((place) => !usedIds.has(place.id) && distanceKm(place, home) <= FARTHEST_KM);
  const sights = free.filter((place) => ["sight", "activity"].includes(place.kind) && !NEEDS_A_TICKET.test(about(place)));
  const [group] = groupSights(sights, 1, interests, home);
  return group.length ? fullDay(group, free.filter((place) => place.kind === "food"), true) : null;
}

/** Places to swap in for one stop: the same kind of place, nearest first. */
export function findAlternatives({ places, usedIds, place, count = 4 }) {
  const isSameKind = (other) => (place.kind === "food" || place.kind === "stay" ? other.kind === place.kind : ["sight", "activity"].includes(other.kind));
  return places
    .filter((other) => isSameKind(other) && !usedIds.has(other.id) && !NEEDS_A_TICKET.test(about(other)))
    .map((other) => ({ place: other, km: distanceKm(other, place) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, count);
}

const ADD_AT = { food: ["07:00 PM", "1.5 hours", "Dining"], stay: ["03:00 PM", "30 minutes", "Stay"] };

/** A place from the guide as a stop, to add to a day or to put in another stop's slot. */
export function placeToStop(place, { time, duration } = {}) {
  const [usualTime, usualDuration, category] = ADD_AT[place.kind] || ["04:30 PM", visitLength(place), "Sightseeing"];
  return createStop(time || usualTime, duration || usualDuration, {
    place_id: place.id,
    name: place.name,
    description: place.description,
    location: place.address || place.area || "",
    category
  });
}

export const isDayTrip = (stops, origin) => stops.length > 0 && stops.every((stop) => distanceKm(stop, origin) > DAY_TRIP_KM);
