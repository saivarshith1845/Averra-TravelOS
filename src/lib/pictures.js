import { stopKind } from "./dayPlan.js";
import { distanceKm } from "./geo.js";

/*
 * Photos for things that have none of their own: a meal shows a dish from the country, anything else a sight.
 * The name of what's in the photo always goes with it, so it's never taken for the place itself.
 */

const THEME_WORDS = [
  ["museum", /museum|galler/i],
  ["nature", /nature|adventure|outdoor|bike|viewpoint|sunset|scenic|garden|\bpark\b|beach|\blake\b|boat|stroll|relax|slow|spa\b|falls|mountain|island|\bbay\b|forest/i],
  ["city", /shop|market|arriv|check|transfer|transport|stay|bearings|neighbou?rhood|night|craft|street|square/i],
  ["heritage", /cultur|histor|tour|performance|temple|shrine|church|cathedral|mosque|palace|fort|castle|monument|ruin/i]
];
const readTheme = (text) => THEME_WORDS.find(([, words]) => words.test(text))?.[0];

// Going this much farther is better than showing the same photo twice
const REPEAT_KM = 8;

/** Lends photos out evenly: none comes back until every other one has been used. */
export function createPicturePicker({ sights, dishes }, shownIds = []) {
  const uses = new Map([...shownIds].map((id) => [id, 1]));
  const count = (item) => uses.get(item.id) || 0;
  const lend = (item) => {
    if (!item) return null;
    uses.set(item.id, count(item) + 1);
    return { photo: item.photo, caption: item.name, from: item };
  };
  const first = (items, score) => items.reduce((best, item) => (!best || score(item) < score(best) ? item : best), null);

  return {
    forMeal: () => lend(first(dishes.length ? dishes : sights, count)),
    forText: (text) => {
      const theme = readTheme(text);
      return lend(first(sights, (item) => count(item) * 2 + ((item.theme || readTheme(item.name)) === theme ? 0 : 1)));
    },
    nearTo: (place) => lend(first(sights, (item) => distanceKm(place, item) + count(item) * REPEAT_KM))
  };
}

/**
 * Gives every stop of a trip a photo: `photo`, and `caption` when it shows something else.
 * Stops are taken in the order of their ids, so moving one doesn't change everyone's photo.
 */
export function addPhotos(days, pictures) {
  const all = days.flat();
  const picker = createPicturePicker(pictures, all.map((stop) => stop.place?.photo && stop.place.id).filter(Boolean));
  const borrowed = new Map();
  all
    .filter((stop) => !stop.place?.photo)
    .sort((a, b) => String(a.activity.id).localeCompare(String(b.activity.id)))
    .forEach((stop) => {
      const { name, category, description } = stop.activity;
      borrowed.set(stop, stop.kind === "meal" ? picker.forMeal() : picker.forText(`${name} ${category} ${description}`));
    });
  return days.map((stops) => ({
    stops: stops.map((stop) => ({ ...stop, ...(stop.place?.photo ? { photo: stop.place.photo, caption: null } : borrowed.get(stop)) })),
    // A day with nothing on it yet still gets something to look forward to
    spare: stops.length ? null : picker.forText("nature")
  }));
}

const ORDER = ["visit", "meal", "base"];

/** Up to three photos that stand for a day. Photos of its own places come alone when it has any. */
export function dayPhotos({ stops, spare }, limit = 3) {
  const shown = stops.filter((stop) => stop.photo).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  const own = shown.filter((stop) => !stop.caption && stop.kind !== "base");
  const photos = (own.length ? own : shown).map(({ photo, caption }) => ({ url: photo.url, caption }));
  if (photos.length === 0 && spare) photos.push({ url: spare.photo.url, caption: spare.caption });
  return photos.filter((photo, index) => photos.findIndex((other) => other.url === photo.url) === index).slice(0, limit);
}

/** Photos for a list of places from the guide, by place id. */
export function photosForPlaces(places, pictures) {
  const picker = createPicturePicker(pictures, places.filter((place) => place.photo).map((place) => place.id));
  return new Map(
    places.map((place) => {
      if (place.photo) return [place.id, { photo: place.photo, caption: null }];
      const lent = stopKind({ category: "", name: "" }, place) === "meal" ? picker.forMeal() : picker.nearTo(place);
      return [place.id, lent && { ...lent, caption: place.kind === "food" ? lent.caption : `Nearby: ${lent.caption}` }];
    })
  );
}
