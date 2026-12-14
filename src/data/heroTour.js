const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

// The trip drawn across the home page's map, in travel order. Positions match the destination guides.
export const TOUR = [
  { id: "new-york", name: "New York", latitude: 40.7128, longitude: -74.006, src: photo("photo-1496442226666-8d4d0e62e6e9") },
  { id: "marrakech", name: "Marrakech", latitude: 31.6295, longitude: -7.9811, src: photo("photo-1597212618440-806262de4f6b") },
  { id: "santorini", name: "Santorini", latitude: 36.3932, longitude: 25.4615, src: "/images/santorini-hero.jpg" },
  { id: "kyoto", name: "Kyoto", latitude: 35.0116, longitude: 135.7681, src: photo("photo-1493976040374-85c8e12f0c0e") },
  { id: "bali", name: "Bali", latitude: -8.4095, longitude: 115.1889, src: photo("photo-1537996194471-e657df975ab4") },
  { id: "sydney", name: "Sydney", latitude: -33.8688, longitude: 151.2093, src: photo("photo-1506973035872-a4ec16b8e8d9") }
];

/** Where the home page settles after it opens. */
export const FIRST_STOP = 2;
