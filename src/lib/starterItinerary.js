import { formatTripDay, parseAmount } from "./tripUtils.js";

// Ideas for days when we have no places to suggest, in morning / afternoon / evening order.
// They describe what to do rather than naming venues, so nothing here can be wrong about a place.
const IDEAS = {
  Adventure: [
    { name: "Guided outdoor activity", description: "Book a hike, bike ride or water activity with a local operator.", category: "Adventure" },
    { name: "Explore by bike", description: "Rent bikes and follow a local route at your own pace.", category: "Adventure" },
    { name: "Viewpoint at sunset", description: "Walk up to a viewpoint in time for the last light.", category: "Adventure" }
  ],
  Relaxation: [
    { name: "Slow morning", description: "Sleep in and take a long breakfast.", category: "Relaxation" },
    { name: "Spa or quiet afternoon", description: "Book a treatment, or find a park or beach and stay there.", category: "Relaxation" },
    { name: "Easy evening stroll", description: "Wander without a plan and stop wherever looks good.", category: "Relaxation" }
  ],
  Luxury: [
    { name: "Private guided tour", description: "Have a guide shape the morning around your interests.", category: "Sightseeing" },
    { name: "Afternoon tea or tasting", description: "Reserve a seat at a hotel lounge or tasting room.", category: "Dining" },
    { name: "Tasting-menu dinner", description: "Reserve well ahead for a special evening.", category: "Dining" }
  ],
  Culture: [
    { name: "Museum morning", description: "Arrive at opening time for the quietest galleries.", category: "Culture" },
    { name: "Historic quarter on foot", description: "Follow a self-guided walk through the oldest streets.", category: "Culture" },
    { name: "Live performance", description: "Check what's on: music, theatre or dance.", category: "Culture" }
  ],
  Food: [
    { name: "Food market visit", description: "Go early, while stalls are fully stocked.", category: "Food" },
    { name: "Cooking class", description: "Learn a regional dish and eat what you make.", category: "Food" },
    { name: "Dinner where locals eat", description: "Ask your host for the place they'd choose.", category: "Dining" }
  ],
  Nature: [
    { name: "Park or nature reserve", description: "Start early for cooler air and fewer people.", category: "Nature" },
    { name: "Scenic half-day trip", description: "Head out of town to the nearest coast, lake or hills.", category: "Nature" },
    { name: "Garden or waterfront walk", description: "A gentle end to the day outdoors.", category: "Nature" }
  ],
  Shopping: [
    { name: "Independent shops", description: "Browse local makers before the streets fill up.", category: "Shopping" },
    { name: "Craft and design finds", description: "Look for something made nearby to take home.", category: "Shopping" },
    { name: "Evening market", description: "See whether a night market is running during your stay.", category: "Shopping" }
  ],
  Romantic: [
    { name: "Breakfast with a view", description: "Pick a terrace and take your time.", category: "Dining" },
    { name: "Boat trip or scenic ride", description: "See the place from a different angle together.", category: "Sightseeing" },
    { name: "Candlelit dinner", description: "Reserve a quiet table for two.", category: "Dining" }
  ]
};

const SLOTS = [
  { time: "09:30 AM", duration: "3 hours" },
  { time: "02:00 PM", duration: "2.5 hours" },
  { time: "07:00 PM", duration: "2 hours" }
];

function createActivity(slot, idea, location) {
  return {
    id: `act_${crypto.randomUUID()}`,
    name: idea.name,
    title: idea.name,
    description: idea.description,
    ...SLOTS[slot],
    location,
    category: idea.category,
    cost: 0,
    notes: "",
    is_custom: false
  };
}

function arrivalDay(place) {
  return {
    title: `Arrive in ${place}`,
    activities: [
      createActivity(0, { name: "Arrive and check in", description: "Transfer to your stay and drop your bags.", category: "Transport" }, place),
      createActivity(1, { name: "Get your bearings", description: "Take a short walk around the neighborhood you're staying in.", category: "Sightseeing" }, place),
      createActivity(2, { name: "First dinner", description: "Keep it close to your stay after the journey.", category: "Dining" }, place)
    ]
  };
}

function departureDay(place) {
  return {
    title: `Leave ${place}`,
    activities: [
      createActivity(0, { name: "Last breakfast and souvenirs", description: "Leave time to revisit a favorite spot.", category: "Shopping" }, place),
      createActivity(1, { name: "Check out and transfer", description: "Allow extra time for the airport or station.", category: "Transport" }, place)
    ]
  };
}

const distance = (a, b) =>
  Math.hypot(a.latitude - b.latitude, (a.longitude - b.longitude) * Math.cos((a.latitude * Math.PI) / 180));

/** Removes and returns the place nearest to another, so one day stays in one part of town. */
function takeNearest(places, origin) {
  if (places.length === 0) return null;
  const nearest = places.reduce((best, place) => (distance(place, origin) < distance(best, origin) ? place : best));
  places.splice(places.indexOf(nearest), 1);
  return nearest;
}

const toIdea = (place, category) => ({
  name: place.name,
  description: place.description,
  category,
  location: place.address
});

/**
 * Builds an editable first-draft itinerary without AI. Each day starts at one of the best-known sights
 * and stays near it. When there are no places left, days are filled from the traveler's preferences.
 */
export function buildStarterDays({ places = [], name, startDate, dayCount, preferences = [] }) {
  const town = name || "your destination";
  const ofKind = (kind) => places.filter((place) => place.kind === kind);
  const sights = [...ofKind("sight"), ...ofKind("activity")];
  const restaurants = ofKind("food");
  const chosen = preferences.filter((preference) => IDEAS[preference]);
  // Luxury ideas only appear when asked for
  const themes = [...new Set([...chosen, ...Object.keys(IDEAS).filter((theme) => theme !== "Luxury")])];
  const total = Math.max(1, dayCount);

  const middleDay = (index) => {
    const themeAt = (offset) => themes[(index + offset) % themes.length];
    const first = sights.shift();
    const second = first && takeNearest(sights, first);
    const dinner = first && takeNearest(restaurants, second || first);
    const ideas = [
      first ? toIdea(first, "Sightseeing") : IDEAS[themeAt(2)][0],
      second ? toIdea(second, "Sightseeing") : IDEAS[themeAt(0)][1],
      dinner ? toIdea(dinner, "Dining") : IDEAS[themeAt(1)][2]
    ];
    return {
      title: first ? first.name : `${ideas[0].name} and more`,
      activities: ideas.map((idea, slot) => createActivity(slot, idea, idea.location || town))
    };
  };

  return Array.from({ length: total }, (_, index) => {
    const isLastDay = index === total - 1;
    const plan = index === 0 ? arrivalDay(town) : isLastDay ? departureDay(town) : middleDay(index - 1);
    return {
      day: index + 1,
      title: plan.title,
      date: formatTripDay(startDate, index),
      summary: "",
      notes: "",
      activities: plan.activities
    };
  });
}

/** Converts saved days, including those written by earlier versions, into one shape. */
export function normalizeDays(days, { name = "", startDate = "" } = {}) {
  if (!Array.isArray(days)) return [];
  return days.map((day, index) => ({
    day: day.day || day.dayNum || index + 1,
    title: day.title || day.theme || day.dayTitle || `Day ${index + 1}`,
    date: day.date || day.dateStr || formatTripDay(startDate, index),
    summary: day.summary || "",
    notes: day.notes || "",
    // Places added by earlier versions were stored under "afternoon", where no screen showed them.
    activities: [...(day.activities || []), ...(day.afternoon || [])].map((activity, activityIndex) => {
      const title = activity.name || activity.title || activity.activity || "Activity";
      const description = activity.description || activity.desc || "";
      return {
        id: activity.id || `act_${index + 1}_${activityIndex + 1}`,
        name: title,
        title,
        description,
        desc: description,
        time: activity.time || "10:00 AM",
        duration: activity.duration || "2 hours",
        location: activity.location || name,
        category: activity.category || "Sightseeing",
        cost: parseAmount(activity.cost ?? activity.estimated_cost) ?? 0,
        notes: activity.notes || activity.tip || "",
        is_custom: Boolean(activity.is_custom)
      };
    })
  }));
}
