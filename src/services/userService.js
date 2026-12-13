import { supabase } from "../lib/supabase.js";

// Helper functions to handle typical_trip_length conversion for DB (integer) and UI (string)
function parseTripLengthInt(val) {
  if (typeof val === "number") return val;
  if (!val) return null;
  const str = String(val).toLowerCase();
  if (str.includes("weekend")) return 2;
  if (str.includes("3–5") || str.includes("3-5")) return 4;
  if (str.includes("1 week") || str.includes("7 day")) return 7;
  if (str.includes("1–2") || str.includes("1-2") || str.includes("10-14")) return 12;
  if (str.includes("2+") || str.includes("14")) return 14;
  const num = parseInt(str, 10);
  return isNaN(num) ? null : num;
}

// Keeps only the fields a caller actually passed, so saving one setting can't blank the others
function withoutUndefined(fields) {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

function joinStyles(styles) {
  return Array.isArray(styles) ? styles.join(", ") : undefined;
}

export const userService = {
  // ========================================
  // 1. PROFILES
  // ========================================
  async getProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (error && error.code !== "PGRST116") {
        console.error("[userService] Error fetching profile:", error);
      }

      if (data) return data;

      // Fallback: auto-create missing profile row for logged-in user
      const nameToUse = user.user_metadata?.full_name || user.email?.split("@")[0] || "Traveler";
      const newProfile = {
        id: user.id,
        full_name: nameToUse,
        email: user.email,
        preferred_currency: "USD",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data: created, error: createErr } = await supabase
        .from("profiles")
        .upsert([newProfile], { onConflict: "id" })
        .select()
        .maybeSingle();

      if (createErr) {
        console.warn("[userService] Could not auto-create profile:", createErr);
        return newProfile;
      }

      return created || newProfile;
    } catch (err) {
      console.error("[userService] getProfile error:", err);
      return null;
    }
  },

  async updateProfile(updates) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.warn("[userService] updateProfile skipped: No active authenticated user.");
        return null;
      }

      const tripLength = updates.typical_trip_length ?? updates.typicalTripLength;
      const payload = withoutUndefined({
        id: user.id,
        full_name: updates.full_name ?? updates.name,
        email: updates.email ?? user.email,
        avatar_url: updates.avatar_url ?? updates.avatarUrl,
        home_country: updates.home_country ?? updates.homeCountry,
        home_city: updates.home_city ?? updates.homeCity,
        preferred_currency: updates.preferred_currency ?? updates.currency,
        travel_style: updates.travel_style ?? joinStyles(updates.travelStyles),
        typical_trip_length: tripLength === undefined ? undefined : parseTripLengthInt(tripLength),
        updated_at: new Date().toISOString(),
      });

      const { data, error } = await supabase
        .from("profiles")
        .upsert([payload], { onConflict: "id" })
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error("[userService] updateProfile error:", err);
      throw err;
    }
  },

  // ========================================
  // 2. TRAVEL PREFERENCES
  // ========================================
  async getPreferences() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from("travel_preferences")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error && error.code !== "PGRST116") {
        console.error("[userService] Error fetching travel preferences:", error);
      }

      return data;
    } catch (err) {
      console.error("[userService] getPreferences error:", err);
      return null;
    }
  },

  async savePreferences(prefData) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.warn("[userService] savePreferences skipped: No active authenticated user.");
        return null;
      }

      const tripLength = prefData.preferred_trip_length ?? prefData.typicalTripLength;
      const payload = withoutUndefined({
        user_id: user.id,
        budget_range: prefData.budget_range ?? prefData.preferredBudget ?? prefData.budgetTier,
        travel_style: prefData.travel_style ?? joinStyles(prefData.travelStyles),
        interests: prefData.interests,
        preferred_trip_length: tripLength === undefined ? undefined : parseTripLengthInt(tripLength),
        preferred_regions: prefData.preferred_regions,
        updated_at: new Date().toISOString(),
      });

      const { data, error } = await supabase
        .from("travel_preferences")
        .upsert([payload], { onConflict: "user_id" })
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error("[userService] savePreferences error:", err);
      throw err;
    }
  },

  // ========================================
  // 3. FAVORITES
  // ========================================
  async getFavorites() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from("favorites")
        .select("destination_id, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("[userService] Error fetching favorites:", error);
        return [];
      }

      return (data || []).map((f) => f.destination_id);
    } catch (err) {
      console.error("[userService] getFavorites error:", err);
      return [];
    }
  },

  async addFavorite(destinationId) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User is not authenticated");

      const { data, error } = await supabase
        .from("favorites")
        .upsert(
          [{ user_id: user.id, destination_id: destinationId }],
          { onConflict: "user_id,destination_id" }
        )
        .select();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error("[userService] addFavorite error:", err);
      throw err;
    }
  },

  async removeFavorite(destinationId) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User is not authenticated");

      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("destination_id", destinationId);

      if (error) throw error;
      return true;
    } catch (err) {
      console.error("[userService] removeFavorite error:", err);
      throw err;
    }
  },

  isFavorite(destinationId, favoritesArray) {
    if (!Array.isArray(favoritesArray) || !destinationId) return false;
    return favoritesArray.includes(destinationId);
  },
};

export default userService;
