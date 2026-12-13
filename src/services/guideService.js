import { GUIDE_ENTRIES } from "../data/guideEntries.js";

/** Places for a destination. Ones without known coordinates are listed but get no map pin. */
export function getGuidePlaces(destination) {
  const entries = GUIDE_ENTRIES[destination.id];
  if (entries) return entries;
  return (destination.highlights || []).map((highlight, index) => ({
    id: `${destination.id}-highlight-${index + 1}`,
    name: highlight.title,
    category: "Sights",
    address: null,
    latitude: null,
    longitude: null,
    description: highlight.desc || ""
  }));
}
