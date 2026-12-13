import { supabase } from "../lib/supabase.js";
import { getDestinationById } from "../data/travelData.js";
import { countTripDays, createShareToken, formatDateRange, getDefaultTripDates, isDatabaseTripId, keepLocalTrips, parseAmount, placeToActivity, toDateInputValue } from "../lib/tripUtils.js";
import { buildStarterDays, normalizeDays } from "../lib/starterItinerary.js";

// PostgREST's code for "no such database function".
const MISSING_FUNCTION_CODE = "PGRST202";

const LOCAL_TRIPS_KEY = "travelos_saved_trips";

function toStyleText(style) {
  return Array.isArray(style) ? style.join(", ") : style;
}

function readLocalTrips() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_TRIPS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function updateLocalTrip(id, updates) {
  const trips = readLocalTrips();
  const index = trips.findIndex((trip) => String(trip.id) === String(id));
  if (index === -1) return null;
  trips[index] = { ...trips[index], ...updates };
  localStorage.setItem(LOCAL_TRIPS_KEY, JSON.stringify(trips));
  return trips[index];
}

export const tripService = {
  // Get all trips for the signed-in user. Throws when they can't be loaded, so
  // screens can say so instead of showing an empty list.
  async getUserTrips() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from("trips")
      .select("*")
      .eq("user_id", user.id)
      .order("start_date", { ascending: true });

    if (error) throw error;
    return (data || []).map(normalizeTripData);
  },

  // Get one of the signed-in user's trips. Returns null when it doesn't exist; throws when it can't be loaded.
  async getTripById(id) {
    if (!isDatabaseTripId(id)) return null;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from("trips")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw error;
    return normalizeTripData(data);
  },

  // Get nearest upcoming trip
  async getUpcomingTrip() {
    try {
      const trips = await this.getUserTrips();
      if (!trips || trips.length === 0) return null;

      const today = toDateInputValue(new Date());
      const upcoming = trips.filter((t) => !t.endDate || t.endDate >= today);
      if (upcoming.length === 0) return null;
      upcoming.sort((a, b) => (a.startDate || today).localeCompare(b.startDate || today));

      return upcoming[0];
    } catch (err) {
      console.error("[tripService] getUpcomingTrip error:", err);
      return null;
    }
  },

  // Save new trip to Supabase
  async createTrip(tripData) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User is not authenticated");

      const payload = {
        user_id: user.id,
        title: tripData.title || `${tripData.destination || "Custom"} Trip`,
        destination_id: tripData.destination_id || tripData.originalDestId || null,
        destination_name: tripData.destination || tripData.destination_name || "Destination",
        country: tripData.country || null,
        start_date: tripData.startDate || tripData.start_date || null,
        end_date: tripData.endDate || tripData.end_date || null,
        travelers: parseInt(tripData.travelers, 10) || tripData.adults || 1,
        budget: parseAmount(tripData.budget ?? tripData.approxBudget),
        currency: tripData.currency || "USD",
        travel_style: toStyleText(tripData.travelStyle ?? tripData.travel_style) || null,
        interests: Array.isArray(tripData.interests) ? tripData.interests : [],
        itinerary: Array.isArray(tripData.days) ? tripData.days : (Array.isArray(tripData.itinerary) ? tripData.itinerary : []),
        status: tripData.status || "upcoming",
        cover_image: tripData.image || tripData.cover_image || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("trips")
        .insert([payload])
        .select()
        .maybeSingle();

      if (error) throw error;
      return normalizeTripData(data);
    } catch (err) {
      console.error("[tripService] createTrip error:", err);
      throw err;
    }
  },

  // Update existing trip in Supabase
  async updateTrip(id, updates) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User is not authenticated");

      const payload = {
        updated_at: new Date().toISOString(),
      };

      if (updates.title) payload.title = updates.title;
      if (updates.destination_name) payload.destination_name = updates.destination_name;
      if (updates.startDate || updates.start_date) payload.start_date = updates.startDate || updates.start_date;
      if (updates.endDate || updates.end_date) payload.end_date = updates.endDate || updates.end_date;
      if (updates.travelers !== undefined) payload.travelers = typeof updates.travelers === "number" ? updates.travelers : parseInt(updates.travelers, 10) || 1;
      if (updates.budget !== undefined) payload.budget = parseAmount(updates.budget);
      if (updates.travelStyle || updates.travel_style) payload.travel_style = toStyleText(updates.travelStyle || updates.travel_style);
      if (updates.interests) payload.interests = updates.interests;
      if (updates.days || updates.itinerary) payload.itinerary = updates.days || updates.itinerary;
      if (updates.status) payload.status = updates.status;
      if (updates.image || updates.cover_image) payload.cover_image = updates.image || updates.cover_image;
      if (updates.is_public !== undefined) payload.is_public = updates.is_public;
      if (updates.share_token !== undefined) payload.share_token = updates.share_token;

      const { data, error } = await supabase
        .from("trips")
        .update(payload)
        .eq("id", id)
        .eq("user_id", user.id)
        .select()
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("This trip no longer exists or belongs to another account.");
      return normalizeTripData(data);
    } catch (err) {
      console.error("[tripService] updateTrip error:", err);
      throw err;
    }
  },

  // Turn a trip's public link on or off. Throws if the change was not stored.
  async shareTrip(id, isPublic = true) {
    if (!isDatabaseTripId(id)) {
      throw new Error("This trip is only saved in this browser, so it can't be shared yet.");
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Please sign in to share this trip.");

    const { data, error } = await supabase
      .from("trips")
      .update({ is_public: isPublic, share_token: isPublic ? createShareToken() : null })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new Error("This trip no longer exists or belongs to another account.");
    return normalizeTripData(data);
  },

  // Look up a shared trip by its link token. Returns null when the link isn't valid.
  async getSharedTrip(shareToken) {
    if (!shareToken) return null;

    const { data, error } = await supabase.rpc("get_shared_trip", { p_share_token: shareToken });
    if (!error) {
      const row = Array.isArray(data) ? data[0] : data;
      return row?.id ? normalizeTripData(row) : null;
    }
    if (error.code !== MISSING_FUNCTION_CODE) throw error;

    // Databases without the 20261213 migration still allow reading the table directly.
    const { data: row, error: tableError } = await supabase
      .from("trips")
      .select("id,title,destination_id,destination_name,country,start_date,end_date,travelers,budget,currency,travel_style,interests,itinerary,status,cover_image,is_public,share_token")
      .eq("share_token", shareToken)
      .eq("is_public", true)
      .maybeSingle();
    if (tableError) throw tableError;
    return normalizeTripData(row);
  },

  // Delete trip by ID in Supabase
  async deleteTrip(id) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User is not authenticated");

      const { error } = await supabase
        .from("trips")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error("[tripService] deleteTrip error:", err);
      throw err;
    }
  },

  // Add a place to one day of a trip
  async addPlaceToTrip(tripId, dayIndex = 0, place) {
    if (!tripId || !place) return { success: false, error: "Missing parameters" };

    try {
      const isStoredLocally = !isDatabaseTripId(tripId);
      const trip = isStoredLocally
        ? readLocalTrips().find((t) => String(t.id) === String(tripId))
        : await this.getTripById(tripId);
      if (!trip) return { success: false, error: "Trip not found" };

      const savedDays = [trip.itinerary, trip.days].find((d) => Array.isArray(d) && d.length > 0);
      const days = savedDays ? [...savedDays] : buildStarterDays({
            destination: getDestinationById(trip.destination_id || trip.destination),
            name: trip.destination,
            startDate: trip.startDate || getDefaultTripDates().startDate,
            dayCount: Number(trip.durationDays) || 1,
            preferences: trip.interests
          });
      const targetIndex = Math.min(Math.max(0, dayIndex), days.length - 1);
      const targetDay = days[targetIndex];
      days[targetIndex] = { ...targetDay, activities: [...(targetDay.activities || []), placeToActivity(place)] };

      if (isStoredLocally) {
        updateLocalTrip(tripId, { itinerary: days, days });
      } else {
        await this.updateTrip(tripId, { days });
      }

      return { success: true, tripName: trip.title || trip.destination, dayNumber: targetIndex + 1 };
    } catch (err) {
      console.error("[tripService] addPlaceToTrip error:", err);
      return { success: false, error: "That place wasn't added. Try again." };
    }
  },

  getLocalTrips: () => keepLocalTrips(readLocalTrips()),

  getLocalTrip: (id) => readLocalTrips().find((trip) => String(trip.id) === String(id)) || null,

  updateLocalTrip,

  removeLocalTrip(id) {
    const remaining = readLocalTrips().filter((trip) => String(trip.id) !== String(id));
    localStorage.setItem(LOCAL_TRIPS_KEY, JSON.stringify(remaining));
  }
};

// Normalizes DB trip row format into the trip shape the pages use
function normalizeTripData(row) {
  if (!row) return null;
  const catalogDest = row.destination_id ? getDestinationById(row.destination_id) : getDestinationById(row.destination_name);

  const startDateStr = row.start_date || "";
  const endDateStr = row.end_date || "";

  const durationDays = countTripDays(startDateStr, endDateStr) || row.itinerary?.length || 1;

  // Calculate status dynamically based on dates
  let calculatedStatus = row.status || "upcoming";
  if (startDateStr && endDateStr) {
    // YYYY-MM-DD strings compare in date order, without time zone shifts
    const today = toDateInputValue(new Date());
    if (endDateStr < today) calculatedStatus = "completed";
    else if (startDateStr <= today) calculatedStatus = "ongoing";
    else calculatedStatus = "upcoming";
  }

  const rawItinerary = normalizeDays(row.itinerary, { name: row.destination_name, startDate: startDateStr });

  return {
    id: row.id,
    user_id: row.user_id,
    destination_id: row.destination_id || catalogDest?.id || null,
    destination: row.destination_name || "Destination",
    country: row.country || catalogDest?.country || "",
    fullDestination: [...new Set([row.destination_name || "Destination", row.country || catalogDest?.country])].filter(Boolean).join(", "),
    title: row.title || `${row.destination_name} Trip`,
    startDate: startDateStr,
    endDate: endDateStr,
    dates: formatDateRange(startDateStr, endDateStr),
    durationDays: durationDays,
    durationNights: Math.max(1, durationDays - 1),
    duration: `${durationDays} ${durationDays === 1 ? "day" : "days"}`,
    travelers: `${row.travelers || 1} ${row.travelers > 1 ? "travelers" : "traveler"}`,
    adults: typeof row.travelers === "number" ? row.travelers : 1,
    budget: parseAmount(row.budget),
    approxBudget: row.budget ? `$${Number(row.budget).toLocaleString("en-US")} ${row.currency || "USD"}` : null,
    is_public: Boolean(row.is_public),
    share_token: row.share_token || null,
    savedTimestamp: row.created_at ? new Date(row.created_at).getTime() : 0,
    status: calculatedStatus,
    travelStyle: row.travel_style || catalogDest?.category || "Culture",
    interests: Array.isArray(row.interests) ? row.interests : [],
    itinerary: rawItinerary,
    days: rawItinerary.length > 0 ? rawItinerary : null,
    image: (catalogDest ? catalogDest.image : row.cover_image) || "",
  };
}

export default tripService;
