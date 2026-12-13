/** Where to center maps and look up weather. */
const DESTINATION_COORDINATES = {
  // India
  goa: { lat: 15.2993, lng: 74.1240, zoom: 11 },
  mumbai: { lat: 19.0760, lng: 72.8777, zoom: 12 },
  "new-delhi": { lat: 28.6139, lng: 77.2090, zoom: 12 },
  delhi: { lat: 28.6139, lng: 77.2090, zoom: 12 },
  jaipur: { lat: 26.9124, lng: 75.7873, zoom: 13 },
  agra: { lat: 27.1767, lng: 78.0081, zoom: 13 },
  kerala: { lat: 10.8505, lng: 76.2711, zoom: 10 },
  bangalore: { lat: 12.9716, lng: 77.5946, zoom: 12 },
  bengaluru: { lat: 12.9716, lng: 77.5946, zoom: 12 },
  udaipur: { lat: 24.5854, lng: 73.7125, zoom: 13 },
  varanasi: { lat: 25.3176, lng: 82.9739, zoom: 13 },

  // Japan
  tokyo: { lat: 35.6762, lng: 139.6503, zoom: 12 },
  kyoto: { lat: 35.0116, lng: 135.7681, zoom: 13 },
  osaka: { lat: 34.6937, lng: 135.5023, zoom: 12 },

  // France
  paris: { lat: 48.8566, lng: 2.3522, zoom: 13 },
  nice: { lat: 43.7102, lng: 7.2620, zoom: 13 },

  // United States
  "new-york": { lat: 40.7128, lng: -74.0060, zoom: 12 },
  "new-york-city": { lat: 40.7128, lng: -74.0060, zoom: 12 },
  "los-angeles": { lat: 34.0522, lng: -118.2437, zoom: 11 },
  "san-francisco": { lat: 37.7749, lng: -122.4194, zoom: 12 },
  miami: { lat: 25.7617, lng: -80.1918, zoom: 12 },

  // Italy
  rome: { lat: 41.9028, lng: 12.4964, zoom: 13 },
  amalfi: { lat: 40.6340, lng: 14.6027, zoom: 12 },
  florence: { lat: 43.7696, lng: 11.2558, zoom: 13 },
  venice: { lat: 45.4408, lng: 12.3155, zoom: 13 },

  // Spain
  barcelona: { lat: 41.3879, lng: 2.1699, zoom: 13 },
  madrid: { lat: 40.4168, lng: -3.7038, zoom: 12 },

  // United Kingdom
  london: { lat: 51.5074, lng: -0.1278, zoom: 12 },

  // Thailand
  bangkok: { lat: 13.7563, lng: 100.5018, zoom: 12 },
  phuket: { lat: 7.8804, lng: 98.3923, zoom: 11 },

  // Indonesia
  bali: { lat: -8.4095, lng: 115.1889, zoom: 11 },

  // Australia
  sydney: { lat: -33.8688, lng: 151.2093, zoom: 12 },
  melbourne: { lat: -37.8136, lng: 144.9631, zoom: 12 },
  "hunter-valley": { lat: -32.7844, lng: 151.3146, zoom: 11 },

  // Singapore
  singapore: { lat: 1.3521, lng: 103.8198, zoom: 12 },

  // Switzerland
  "swiss-alps": { lat: 46.5586, lng: 7.9626, zoom: 10 },
  zurich: { lat: 47.3769, lng: 8.5417, zoom: 12 },

  // Greece
  santorini: { lat: 36.3932, lng: 25.4615, zoom: 12 },
  athens: { lat: 37.9838, lng: 23.7275, zoom: 12 },

  // Morocco, Argentina (El Calafate), Tanzania (Stone Town), Mexico
  marrakech: { lat: 31.6295, lng: -7.9811, zoom: 13 },
  patagonia: { lat: -50.3379, lng: -72.2648, zoom: 7 },
  zanzibar: { lat: -6.1659, lng: 39.2026, zoom: 10 },
  oaxaca: { lat: 17.0732, lng: -96.7266, zoom: 13 }
};

const COUNTRY_COORDINATES = {
  india: { lat: 20.5937, lng: 78.9629, zoom: 5 },
  japan: { lat: 36.2048, lng: 138.2529, zoom: 6 },
  france: { lat: 46.2276, lng: 2.2137, zoom: 6 },
  italy: { lat: 41.8719, lng: 12.5674, zoom: 6 },
  "united states": { lat: 37.0902, lng: -95.7129, zoom: 4 },
  usa: { lat: 37.0902, lng: -95.7129, zoom: 4 },
  "united kingdom": { lat: 55.3781, lng: -3.4360, zoom: 6 },
  uk: { lat: 55.3781, lng: -3.4360, zoom: 6 },
  spain: { lat: 40.4637, lng: -3.7492, zoom: 6 },
  thailand: { lat: 15.8700, lng: 100.9925, zoom: 6 },
  indonesia: { lat: -0.7893, lng: 113.9213, zoom: 5 },
  australia: { lat: -25.2744, lng: 133.7751, zoom: 4 },
  switzerland: { lat: 46.8182, lng: 8.2275, zoom: 8 },
  greece: { lat: 39.0742, lng: 21.8243, zoom: 7 }
};

/** Center and zoom for a destination or country, or null when we don't know where it is. */
export function getDestinationCoordinates({ id, name, country, isCountryView }) {
  const key = String(name).toLowerCase();
  if (isCountryView) return COUNTRY_COORDINATES[key] || null;
  return DESTINATION_COORDINATES[id] || DESTINATION_COORDINATES[key] || COUNTRY_COORDINATES[String(country).toLowerCase()] || null;
}

export const MAP_TILES = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
};
