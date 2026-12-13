const AIRPORTS = [
  { code: "BOM", city: "Mumbai", latitude: 19.0896, longitude: 72.8656 },
  { code: "CDG", city: "Paris", latitude: 49.0097, longitude: 2.5479 },
  { code: "DPS", city: "Bali", latitude: -8.7482, longitude: 115.1675 },
  { code: "FCO", city: "Rome", latitude: 41.8003, longitude: 12.2389 },
  { code: "GOI", city: "Goa", latitude: 15.3808, longitude: 73.8314 },
  { code: "HND", city: "Tokyo", latitude: 35.5494, longitude: 139.7798 },
  { code: "JFK", city: "New York", latitude: 40.6413, longitude: -73.7781 },
  { code: "KIX", city: "Kyoto and Osaka", latitude: 34.4347, longitude: 135.244, destinationId: "kyoto" },
  { code: "LAX", city: "Los Angeles", latitude: 33.9416, longitude: -118.4085 },
  { code: "LHR", city: "London", latitude: 51.47, longitude: -0.4543 },
  { code: "SFO", city: "San Francisco", latitude: 37.6213, longitude: -122.379 }
].map((airport) => ({
  ...airport,
  destinationId: airport.destinationId || airport.city.toLowerCase().replace(/\s+/g, "-")
}));

const EARTH_RADIUS_KM = 6371;
const CRUISE_SPEED_KMH = 850;
const TAKEOFF_AND_LANDING_HOURS = 0.5;

const toRadians = (degrees) => (degrees * Math.PI) / 180;

export const getAirports = () => AIRPORTS;

export function findAirport(codeOrDestinationId) {
  const key = String(codeOrDestinationId || "").toLowerCase();
  return AIRPORTS.find((airport) => airport.code.toLowerCase() === key || airport.destinationId === key) || null;
}

/** Straight-line distance and a rough nonstop time worked out from it. */
export function estimateRoute(from, to) {
  const deltaLatitude = toRadians(to.latitude - from.latitude);
  const deltaLongitude = toRadians(to.longitude - from.longitude);
  const a =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(deltaLongitude / 2) ** 2;
  const distance = 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
  return {
    distanceKm: Math.round(distance / 50) * 50,
    hours: Math.round((distance / CRUISE_SPEED_KMH + TAKEOFF_AND_LANDING_HOURS) * 2) / 2
  };
}

/** Google Flights search, where real schedules and fares are shown. */
export function getFlightSearchUrl({ from, to, departureDate, returnDate }) {
  const dates = departureDate ? ` on ${departureDate}${returnDate ? ` through ${returnDate}` : ""}` : "";
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from ${from} to ${to}${dates}`)}`;
}
