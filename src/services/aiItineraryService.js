import { supabase } from "../lib/supabase.js";

/** Thrown when someone has used all of today's AI requests. Its message can be shown as is. */
export class AiLimitError extends Error {}

/** Calls the server-side planner. Returns null when AI planning isn't available. */
async function requestPlan(body) {
  try {
    const { data } = await supabase.auth.getSession();
    const response = await fetch("/api/generate-itinerary", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.session?.access_token || ""}`
      },
      body: JSON.stringify(body)
    });
    if (response.status === 429) throw new AiLimitError((await response.json()).error);
    if (!response.ok) return null;
    const result = await response.json();
    return result.success ? result : null;
  } catch (err) {
    if (err instanceof AiLimitError) throw err;
    console.warn("[aiItineraryService] AI planning unavailable:", err.message);
    return null;
  }
}

export const aiItineraryService = {
  /** Plans a whole trip. Resolves to { days } or null. */
  planTrip(trip) {
    return requestPlan({ ...trip, mode: "trip" });
  },

  /** Re-plans a single day. Resolves to a list of activities or null. */
  async planDay(request) {
    const result = await requestPlan({ ...request, mode: "day" });
    return result?.activities ?? null;
  },

  /** Suggests swaps for one activity. Resolves to a list of activities or null. */
  async suggestAlternatives(request) {
    const result = await requestPlan({ ...request, mode: "alternatives" });
    return result?.suggestions ?? null;
  }
};
