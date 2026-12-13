import React, { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { buildStarterDays, normalizeDays } from "../lib/starterItinerary.js";
import { pluralize, SPENDING_LEVELS, TRAVEL_STYLES } from "../lib/tripDraft.js";
import { addDays, countTripDays, getDefaultTripDates, parseAmount, toDateInputValue } from "../lib/tripUtils.js";
import { aiItineraryService, AiLimitError } from "../services/aiItineraryService.js";
import { getCountries, getDestinationById, getDestinations, getPlaces } from "../services/catalogService.js";
import tripService from "../services/tripService";

const MAX_TRIP_DAYS = 21;
const DEFAULT_INTERESTS = ["Culture", "Food"];
const nameOf = (destination) =>
  destination.isCountryView ? destination.name : `${destination.name}, ${destination.country}`;

const CHECK_IN_HOUR = 15;

const hourOf = (time) => {
  const [, hour, period] = /^(\d{1,2}):\d{2}\s*(AM|PM)/i.exec(time || "") || [];
  return hour ? (Number(hour) % 12) + (period.toUpperCase() === "PM" ? 12 : 0) : 0;
};

/** Puts the chosen hotel in day one. A trip has no hotel field, so the plan is where it's kept. */
function withStay(days, stay) {
  if (!stay) return days;
  const [firstDay, ...otherDays] = days;
  const name = `Check in at ${stay.name}`;
  const details = { name, title: name, location: stay.address || stay.city || "", category: "Stay" };

  if (firstDay.activities.some((activity) => /check.?in/i.test(activity.name))) {
    const activities = firstDay.activities.map((activity) =>
      /check.?in/i.test(activity.name) ? { ...activity, ...details } : activity
    );
    return [{ ...firstDay, activities }, ...otherDays];
  }

  const checkIn = {
    ...details,
    id: `act_${crypto.randomUUID()}`,
    description: "",
    desc: "",
    time: "03:00 PM",
    duration: "30 minutes",
    cost: 0,
    notes: "",
    is_custom: true
  };
  const later = firstDay.activities.findIndex((activity) => hourOf(activity.time) >= CHECK_IN_HOUR);
  const position = later === -1 ? firstDay.activities.length : later;
  return [{ ...firstDay, activities: firstDay.activities.toSpliced(position, 0, checkIn) }, ...otherDays];
}

export default function PlanTripPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [searchParams] = useSearchParams();
  const { preferences } = useAuth();

  const [stay, setStay] = useState(state?.stay || null);
  const [form, setForm] = useState(() => {
    const requested = getDestinationById(searchParams.get("destination"));
    const saved = TRAVEL_STYLES.filter((style) => preferences?.interests?.includes(style));
    return {
      destination: requested ? nameOf(requested) : "",
      ...getDefaultTripDates(),
      travelers: 2,
      interests: saved.length ? saved : DEFAULT_INTERESTS,
      spending: SPENDING_LEVELS.includes(preferences?.budget_range) ? preferences.budget_range : "Moderate",
      budget: "",
      request: ""
    };
  });
  const [isPlanning, setIsPlanning] = useState(false);
  const [error, setError] = useState("");

  const dayCount = countTripDays(form.startDate, form.endDate);
  const set = (changes) => setForm((current) => ({ ...current, ...changes }));

  // Keeps the trip the same length when the start moves past the end
  const changeStart = (startDate) =>
    set({ startDate, endDate: startDate > form.endDate ? addDays(startDate, Math.max(0, dayCount - 1)) : form.endDate });

  const toggleInterest = (interest) =>
    set({
      interests: form.interests.includes(interest)
        ? form.interests.filter((item) => item !== interest)
        : [...form.interests, interest]
    });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const destination = getDestinationById(form.destination);
    if (!destination) {
      setError("We don't have that destination. Choose one from the list, or type a country.");
      return;
    }
    if (dayCount === 0 || dayCount > MAX_TRIP_DAYS) {
      setError(dayCount === 0 ? "Choose a return date after your departure." : `Trips can be up to ${MAX_TRIP_DAYS} days long.`);
      return;
    }

    setIsPlanning(true);
    setError("");
    const { name, country } = destination;
    const travelers = Math.max(1, Number(form.travelers) || 1);

    let notice = "";
    const plan = await aiItineraryService
      .planTrip({
        destination: name,
        country,
        start_date: form.startDate,
        end_date: form.endDate,
        duration: dayCount,
        travelers,
        budget: form.spending,
        travel_style: form.interests[0],
        interests: form.interests,
        custom_request: form.request
      })
      .catch((planError) => {
        if (planError instanceof AiLimitError) notice = planError.message;
        return null;
      });

    const isAiPlan = plan?.days.length === dayCount;
    // Without the list of places the outline still works, with general ideas instead of named ones
    const places = isAiPlan || destination.isCountryView ? [] : await getPlaces(destination.id).catch(() => []);
    const days = isAiPlan
      ? normalizeDays(plan.days, { name, startDate: form.startDate })
      : buildStarterDays({ places, name, startDate: form.startDate, dayCount, preferences: form.interests });
    if (!isAiPlan && !notice) notice = "AI planning isn't available right now, so this is an outline to edit.";

    try {
      const trip = await tripService.createTrip({
        title: `${pluralize(dayCount, "day")} in ${name}`,
        destination_id: destination.id,
        destination: name,
        country,
        startDate: form.startDate,
        endDate: form.endDate,
        travelers,
        budget: parseAmount(form.budget),
        travelStyle: form.interests[0] || "Culture",
        interests: form.interests,
        days: withStay(days, stay),
        status: "upcoming",
        image: destination.image
      });
      navigate(`/trip/${trip.id}`, { state: { notice } });
    } catch (saveError) {
      console.error("Couldn't save the trip:", saveError);
      setError("Your trip wasn't saved. Check your connection and try again.");
      setIsPlanning(false);
    }
  };

  return (
    <div className="plan-page">
      <h1>Plan a trip</h1>
      <p className="dest-text">You'll get a day-by-day plan that you can change however you like.</p>

      <form className="plan-form" onSubmit={handleSubmit}>
        <label>
          Where to?
          <input
            type="text"
            list="plan-destinations"
            required
            value={form.destination}
            placeholder="City or country"
            onChange={(event) => set({ destination: event.target.value })}
          />
          <datalist id="plan-destinations">
            {[...getDestinations(), ...getCountries()].map((item) => <option key={item.id} value={nameOf(item)} />)}
          </datalist>
        </label>

        {stay && (
          <p className="plan-stay">
            <span>Staying at {stay.name}. Check-in goes on day 1.</span>
            <button type="button" onClick={() => setStay(null)} aria-label={`Remove ${stay.name}`}>
              <X size={16} aria-hidden="true" />
            </button>
          </p>
        )}

        <div className="dialog-row">
          <label>
            Departure
            <input
              type="date"
              required
              min={toDateInputValue(new Date())}
              value={form.startDate}
              onChange={(event) => changeStart(event.target.value)}
            />
          </label>
          <label>
            Return
            <input
              type="date"
              required
              min={form.startDate}
              value={form.endDate}
              onChange={(event) => set({ endDate: event.target.value })}
            />
          </label>
          <label>
            Travelers
            <input
              type="number"
              min="1"
              max="30"
              required
              value={form.travelers}
              onChange={(event) => set({ travelers: event.target.value })}
            />
          </label>
        </div>
        {dayCount > 0 && <p className="plan-hint">{pluralize(dayCount, "day")}</p>}

        <fieldset className="choice-field">
          <legend>What do you enjoy?</legend>
          <div className="filter-row">
            {TRAVEL_STYLES.map((interest) => (
              <button
                key={interest}
                type="button"
                aria-pressed={form.interests.includes(interest)}
                onClick={() => toggleInterest(interest)}
              >
                {interest}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="dialog-row">
          <label>
            Spending level
            <select value={form.spending} onChange={(event) => set({ spending: event.target.value })}>
              {SPENDING_LEVELS.map((level) => <option key={level}>{level}</option>)}
            </select>
          </label>
          <label>
            Total budget in USD (optional)
            <input type="number" min="0" step="any" value={form.budget} onChange={(event) => set({ budget: event.target.value })} />
          </label>
        </div>

        <label>
          Anything else? (optional)
          <textarea
            rows={2}
            maxLength={200}
            value={form.request}
            placeholder="We're traveling with a toddler and don't want early starts"
            onChange={(event) => set({ request: event.target.value })}
          />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="button-primary" disabled={isPlanning}>
          {isPlanning ? "Planning your trip…" : "Create my plan"}
        </button>
      </form>
    </div>
  );
}
