import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Share2, Trash2 } from "lucide-react";
import DeleteTripDialog from "../components/DeleteTripDialog";
import PlacePhoto from "../components/PlacePhoto";
import ShareTripModal from "../components/itinerary/ShareTripModal";
import { EmptyState, ErrorState, SkeletonCard } from "../components/UXStates";
import { toDateInputValue } from "../lib/tripUtils.js";
import { tripService } from "../services/tripService";

const TOAST_MS = 3500;
const SEARCH_THRESHOLD = 4;

function TripCard({ trip, onShare, onDuplicate, onDelete }) {
  const name = trip.title || trip.destination;

  return (
    <article className="place-card">
      <Link to={`/trip/${trip.id}`}>
        <PlacePhoto src={trip.image} />
        <h3>{name}</h3>
        <p>{trip.dates}</p>
        <p>{trip.travelers}</p>
      </Link>
      <div className="guide-actions">
        <button type="button" onClick={onShare} aria-label={`Share ${name}`} title="Share">
          <Share2 size={17} aria-hidden="true" />
        </button>
        <button type="button" onClick={onDuplicate} aria-label={`Duplicate ${name}`} title="Duplicate">
          <Copy size={17} aria-hidden="true" />
        </button>
        <button type="button" onClick={onDelete} aria-label={`Delete ${name}`} title="Delete">
          <Trash2 size={17} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export default function TripsPage() {
  const [trips, setTrips] = useState([]);
  const [status, setStatus] = useState("loading");
  const [query, setQuery] = useState("");
  const [tripToShare, setTripToShare] = useState(null);
  const [tripToDelete, setTripToDelete] = useState(null);
  const [toast, setToast] = useState("");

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
  const groups = [
    ["Upcoming", matches.filter((trip) => !isPast(trip))],
    ["Past", matches.filter(isPast).reverse()]
  ].filter(([, items]) => items.length > 0);

  return (
    <div className="dest-page">
      {toast && <div className="toast-notification" role="status">{toast}</div>}
      <header className="explore-header">
        <h1>My trips</h1>
      </header>

      {status === "loading" && <SkeletonCard count={3} />}
      {status === "error" && (
        <ErrorState
          title="Your trips didn't load"
          description="They're still saved in your account. Check your connection and try again."
          onRetry={loadTrips}
        />
      )}
      {status === "ready" && trips.length === 0 && (
        <EmptyState
          title="No trips yet"
          description="Plans you create are saved here."
          actionLabel="Plan your first trip"
          actionLink="/plan"
        />
      )}

      {status !== "loading" && trips.length >= SEARCH_THRESHOLD && (
        <label className="trips-search">
          Search your trips
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      )}
      {search && groups.length === 0 && <p className="stays-message">No trips match "{query.trim()}".</p>}

      {status !== "loading" &&
        groups.map(([title, items]) => (
          <section key={title} className="trips-group">
            <h2 className="dest-heading">{title}</h2>
            <div className="place-grid">
              {items.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  onShare={() => setTripToShare(trip)}
                  onDuplicate={() => duplicateTrip(trip)}
                  onDelete={() => setTripToDelete(trip)}
                />
              ))}
            </div>
          </section>
        ))}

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
