const EARTH_RADIUS_KM = 6371;
// Streets are longer than the straight line between two points
const STREET_FACTOR = 1.3;
const WALKING_KMH = 4.8;
const WALKABLE_KM = 2.2;

const toRadians = (degrees) => (degrees * Math.PI) / 180;

/** Straight-line distance between two places. */
export function distanceKm(a, b) {
  const deltaLatitude = toRadians(b.latitude - a.latitude);
  const deltaLongitude = toRadians(b.longitude - a.longitude);
  const h =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(toRadians(a.latitude)) * Math.cos(toRadians(b.latitude)) * Math.sin(deltaLongitude / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

const roundDistance = (km) => (km < 1 ? `${Math.max(50, Math.round(km * 20) * 50)} m` : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`);

/** How to think about the way from one stop to the next: an estimate, not directions. */
export function describeLeg(from, to) {
  const km = distanceKm(from, to) * STREET_FACTOR;
  if (km > WALKABLE_KM) return { isWalk: false, text: `About ${roundDistance(km)} away` };
  const minutes = Math.max(5, Math.round(((km / WALKING_KMH) * 60) / 5) * 5);
  return { isWalk: true, text: `About ${minutes} minutes on foot` };
}

/** Google Maps directions through a day's stops, which is where real routes and times are. */
export function directionsUrl(stops) {
  const points = stops.map((stop) => `${stop.latitude},${stop.longitude}`);
  return `https://www.google.com/maps/dir/${points.join("/")}`;
}
