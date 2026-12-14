import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Search, Share2, Trash2 } from "lucide-react";
import ActionMenu from "../components/ActionMenu";
import DeleteTripDialog from "../components/DeleteTripDialog";
import PlacePhoto from "../components/PlacePhoto";
import ShareTripModal from "../components/itinerary/ShareTripModal";
import NextTrip from "../components/trips/NextTrip";
import TripCalendar from "../components/trips/TripCalendar";
import TripCard from "../components/trips/TripCard";
import { ErrorState } from "../components/UXStates";
import { useAuth } from "../context/AuthContext";
import { photoAt } from "../lib/photos.js";
import { readInterests, suggestDestinations } from "../lib/suggestions.js";
import { pluralize } from "../lib/tripDraft.js";
import { toDateInputValue } from "../lib/tripUtils.js";
import { tripService } from "../services/tripService";

const TOAST_MS = 3500;
const SEARCH_THRESHOLD = 4;
// With this many trips ahead there's no need to suggest more
const SUGGEST_BELOW = 3;
const SUGGESTION_COUNT = 4;

/** "3 trips to 2 countries, 21 days in all", for trips that are still to come. */
function summarize(trips) {
  const countries = new Set(trips.map((trip) => trip.country).filter(Boolean)).size;
  const days = trips.reduce((total, trip) => total + (trip.durationDays || trip.days?.length || 1), 0);
  const where = countries > 0 ? ` to ${pluralize(countries, "country").replace("countrys", "countries")}` : "";
  return `${pluralize(trips.length, "trip")}${where}, ${pluralize(days, "day")} in all.`;
}

export default function TripsPage() {
  const [trips, setTrips] = useState([]);
  const [status, setStatus] = useState("loading");
  const [query, setQuery] = useState("");
  const [tripToShare, setTripToShare] = useState(null);
  const [tripToDelete, setTripToDelete] = useState(null);
  const [toast, setToast] = useState("");
  const { profile, preferences } = useAuth();

  const suggestions = useMemo(() => {
    const planned = new Set(trips.map((trip) => trip.destination_id));
    return suggestDestinations(readInterests(preferences, profile)).filter((item) => !planned.has(item.id)).slice(0, SUGGESTION_COUNT);
  }, [trips, preferences, profile]);

  const loadTrips = useCallback(async () => {
    setStatus("loading");
    const localTrips = tripService.getLocalTrips();
    try {
      setTrips([...(await tripService.getUserTrips()), ...localTrips]);
      setStatus("ready");
    } catch (error) {
      console.error("Couldn't load trips:", error);
      setTrips(localTrips);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const duplicateTrip = async (trip) => {
    try {
      const copy = await tripService.createTrip({ ...trip, title: `${trip.title || trip.destination} (copy)` });
      setTrips((current) => [copy, ...current]);
      setToast("Trip duplicated.");
    } catch {
      setToast("That trip wasn't duplicated. Try again.");
    }
  };

  const search = query.trim().toLowerCase();
  const matches = trips.filter((trip) =>
    [trip.title, trip.destination, trip.country].some((text) => text?.toLowerCase().includes(search))
  );
  const today = toDateInputValue(new Date());
  const isPast = (trip) => Boolean(trip.endDate) && trip.endDate < today;
  const upcoming = matches.filter((trip) => !isPast(trip)).sort((a, b) => (a.startDate || "9").localeCompare(b.startDate || "9"));
  const past = matches.filter(isPast).sort((a, b) => b.endDate.localeCompare(a.endDate));
  // While searching, every result is shown the same way
  const [nextTrip, ...laterTrips] = search ? [null, ...upcoming] : upcoming;
  const isShown = status !== "loading";

  const menuFor = (trip) => (
    <ActionMenu
      label={`More for ${trip.title || trip.destination}`}
      items={[
        { label: "Share", icon: Share2, onSelect: () => setTripToShare(trip) },
        { label: "Duplicate", icon: Copy, onSelect: () => duplicateTrip(trip) },
        { label: "Delete", icon: Trash2, onSelect: () => setTripToDelete(trip), isDanger: true }
      ]}
    />
  );

  return (
    <div className="dest-page trips-page">
      {toast && <div className="toast-notification" role="status">{toast}</div>}
      <header className="explore-header">
        <div>
          <h1>My trips</h1>
          {isShown && upcoming.length > 0 && !search && <p>{summarize(upcoming)}</p>}
        </div>
        {isShown && trips.length >= SEARCH_THRESHOLD && (
          <label className="explore-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              placeholder="Search your trips"
              aria-label="Search your trips"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        )}
      </header>

      {status === "loading" && <div className="next-trip is-loading" role="status" aria-label="Loading your trips" />}
      {status === "error" && (
        <ErrorState
          title="Your trips didn't load"
          description="They're still saved in your account. Check your connection and try again."
          onRetry={loadTrips}
        />
      )}
      {isShown && search && matches.length === 0 && <p className="stays-message">No trips match "{query.trim()}".</p>}

      {isShown && nextTrip && <NextTrip trip={nextTrip} menu={menuFor(nextTrip)} />}
      {isShown && !search && <TripCalendar trips={upcoming} />}

      {isShown && laterTrips.length > 0 && (
        <section className="trips-group">
          {!search && <h2 className="dest-heading">After that</h2>}
          <div className="trip-cards">
            {laterTrips.map((trip) => <TripCard key={trip.id} trip={trip} menu={menuFor(trip)} />)}
          </div>
        </section>
      )}

      {status === "ready" && !search && upcoming.length < SUGGEST_BELOW && (
        <section className="trips-next">
          <div>
            <h2>{upcoming.length ? "Where to after that?" : "Where would you like to go?"}</h2>
            <p>Pick a place and your dates, and you'll have a plan to work from in a few seconds.</p>
            <Link className="button-primary" to="/plan">Plan a trip</Link>
          </div>
          <ul>
            {suggestions.map((item) => (
              <li key={item.id}>
                <Link to={`/plan?destination=${item.id}`}>
                  <PlacePhoto src={photoAt(item.image, 500)} />
                  <span>{item.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {isShown && past.length > 0 && (
        <section className="trips-group">
          <h2 className="dest-heading">Where you've been</h2>
          <div className="trip-cards is-past">
            {past.map((trip) => <TripCard key={trip.id} trip={trip} menu={menuFor(trip)} />)}
          </div>
        </section>
      )}

      {tripToShare && (
        <ShareTripModal
          trip={tripToShare}
          onClose={() => setTripToShare(null)}
          onTripUpdated={(changes) =>
            setTrips((current) => current.map((trip) => (trip.id === changes.id ? { ...trip, ...changes } : trip)))
          }
        />
      )}
      {tripToDelete && (
        <DeleteTripDialog
          trip={tripToDelete}
          onClose={() => setTripToDelete(null)}
          onDeleted={() => {
            setTrips((current) => current.filter((trip) => trip.id !== tripToDelete.id));
            setTripToDelete(null);
            setToast("Trip deleted.");
          }}
        />
      )}
    </div>
  );
}
