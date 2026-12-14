import { describeLeg, distanceKm } from "./geo.js";

const CLOSE_KM = 2.5;
// Going this much farther is better than showing the same photo on two cards
const REPEAT_KM = 8;

const lowest = (items, score) => items.reduce((best, item) => (!best || score(item) < score(best) ? item : best), null);

/**
 * A sight near each hotel, how far it is, and what to call its photo on the card of a hotel that has none.
 * Cards share the sights out between them, so the same photo rarely comes up twice.
 */
export function findNearestSights(hotels, sights) {
  const photographed = sights.filter((sight) => sight.photo);
  const uses = new Map();
  const found = new Map();
  if (photographed.length === 0) return found;
  hotels.forEach((hotel) => {
    const sight = lowest(photographed, (item) => distanceKm(hotel, item) + (hotel.photo ? 0 : (uses.get(item.id) || 0) * REPEAT_KM));
    if (!hotel.photo) uses.set(sight.id, (uses.get(sight.id) || 0) + 1);
    const leg = describeLeg(hotel, sight);
    found.set(hotel.id, {
      sight,
      caption: distanceKm(hotel, sight) <= CLOSE_KM ? `Nearby: ${sight.name}` : sight.name,
      text: `${leg.text.replace(/ away$/, "")} from ${sight.name}`
    });
  });
  return found;
}
