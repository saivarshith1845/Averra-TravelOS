import { getDestinations } from "../services/catalogService.js";

const toWords = (value) =>
  (Array.isArray(value) ? value : String(value || "").split(",")).map((word) => word.trim().toLowerCase()).filter(Boolean);

/** What the traveler says they enjoy, from their settings. */
export const readInterests = (preferences, profile) => [
  ...toWords(preferences?.interests || profile?.interests),
  ...toWords(preferences?.travel_style || profile?.travel_style)
];

// Interests that the guides file under other names
const ALSO_KNOWN_AS = { relaxation: "beach", adventure: "mountains" };

/** Destinations sharing the most categories with the traveler's interests; ties keep catalog order. */
export function suggestDestinations(interests) {
  const wanted = new Set(interests.flatMap((name) => [name, ALSO_KNOWN_AS[name]]));
  const score = ({ categories }) => categories.filter((name) => wanted.has(name.toLowerCase())).length;
  return [...getDestinations()].sort((a, b) => score(b) - score(a));
}
