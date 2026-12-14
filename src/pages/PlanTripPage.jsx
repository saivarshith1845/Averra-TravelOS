import React, { useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import ChoiceBar from "../components/ChoiceBar";
import DestinationPicker from "../components/DestinationPicker";
import InterestChips from "../components/InterestChips";
import NumberStepper from "../components/NumberStepper";
import PhotoPanel from "../components/PhotoPanel";
import TripPreview from "../components/TripPreview";
import { TOUR } from "../data/heroTour.js";
import { useAuth } from "../context/AuthContext";
import { buildStarterDays, normalizeDays } from "../lib/starterItinerary.js";
import { pluralize, SPENDING_LEVELS, TRAVEL_STYLES } from "../lib/tripDraft.js";
import { addDays, countTripDays, getDefaultTripDates, parseAmount, toDateInputValue } from "../lib/tripUtils.js";
import { aiItineraryService, AiLimitError } from "../services/aiItineraryService.js";
import { getCountries, getDestinationById, getDestinations, getPlaces } from "../services/catalogService.js";
import tripService from "../services/tripService";

const MAX_TRIP_DAYS = 21;
const DATES_PHOTO = TOUR.find((stop) => stop.id === "santorini");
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
  if (!stay || days[0].activities.some((activity) => activity.place_id === stay.id)) return days;
  const [firstDay, ...otherDays] = days;
  const name = `Check in at ${stay.name}`;
  const details = { name, title: name, location: stay.address || stay.city || "", category: "Stay", place_id: stay.id };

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
  const destination = useMemo(() => getDestinationById(form.destination), [form.destination]);

  const set = (changes) => setForm((current) => ({ ...current, ...changes }));

  // Keeps the trip the same length when the start moves past the end
  const changeStart = (startDate) =>
    set({ startDate, endDate: startDate > form.endDate ? addDays(startDate, Math.max(0, dayCount - 1)) : form.endDate });

  const pickDestination = (item) => {
    set({ destination: nameOf(item) });
    setError("");
  };

  const toggleInterest = (interest) =>
    set({
      interests: form.interests.includes(interest)
        ? form.interests.filter((item) => item !== interest)
        : [...form.interests, interest]
    });

  const handleSubmit = async (event) => {
    event.preventDefault();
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
      : buildStarterDays({ places, destination, stay, name, startDate: form.startDate, dayCount, preferences: form.interests });
    if (!isAiPlan && places.length > 0) notice ||= `Planned from our guide to ${name}. Change anything you like.`;
    else if (!isAiPlan) notice ||= "We don't have a guide to this place yet, so this is an outline to fill in.";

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
      <header>
        <h1>Plan a trip</h1>
        <p>You'll get a day-by-day plan that you can change however you like.</p>
      </header>

      <form className="plan-form" onSubmit={handleSubmit}>
        <section className="plan-step">
          <label className="plan-where">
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
          <DestinationPicker destinations={getDestinations()} chosenId={destination?.id} onPick={pickDestination} />
          {stay && (
            <p className="plan-stay">
              <span>Staying at {stay.name}. Check-in goes on day 1.</span>
              <button type="button" onClick={() => setStay(null)} aria-label={`Remove ${stay.name}`}>
                <X size={16} aria-hidden="true" />
              </button>
            </p>
          )}
        </section>

        <PhotoPanel as="section" className="plan-dates" photo={destination?.image || DATES_PHOTO.src} caption={destination?.name || DATES_PHOTO.name}>
          <h2>Dates and travelers</h2>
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
            <NumberStepper label="Travelers" min={1} max={30} value={form.travelers} onChange={(travelers) => set({ travelers })} />
          </div>
        </PhotoPanel>

        <section className="plan-step">
          <h2>Your kind of trip</h2>
          <InterestChips legend="What do you enjoy?" options={TRAVEL_STYLES} chosen={form.interests} onToggle={toggleInterest} />
          <div className="plan-spending">
            <ChoiceBar legend="Spending level" options={SPENDING_LEVELS} value={form.spending} onChange={(spending) => set({ spending })} />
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
        </section>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="button-primary" disabled={isPlanning}>
          {isPlanning ? "Planning your trip…" : "Create my plan"}
        </button>
      </form>

      <TripPreview
        destination={destination}
        startDate={form.startDate}
        endDate={form.endDate}
        dayCount={dayCount > MAX_TRIP_DAYS ? 0 : dayCount}
        travelers={form.travelers}
        isPlanning={isPlanning}
        onPick={pickDestination}
      />
    </div>
  );
}
