import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { NotFoundPage } from "../components/UXStates";
import AddToTripModal from "../components/AddToTripModal";
import DestinationCard from "../components/DestinationCard";
import DestinationClimate from "../components/DestinationClimate";
import DestinationGuide from "../components/DestinationGuide";
import DestinationHotels from "../components/DestinationHotels";
import DestinationWeather from "../components/DestinationWeather";
import PhotoCredit from "../components/PhotoCredit";
import PlacePhoto from "../components/PlacePhoto";
import { getDestinationById, getDestinations, getDestinationsIn } from "../services/catalogService.js";
import { findAirport } from "../services/flightService.js";
import { tripService } from "../services/tripService.js";

const RELATED_COUNT = 4;
const TOAST_MS = 3500;

function findRelated(destination) {
  const others = getDestinations().filter((item) => item.id !== destination.id);
  const score = (item) =>
    (item.country_id === destination.country_id ? 3 : 0) +
    item.categories.filter((category) => destination.categories.includes(category)).length;
  return others.sort((a, b) => score(b) - score(a)).slice(0, RELATED_COUNT);
}

/** Some countries recognize more than twenty languages. */
const formatLanguages = (languages = []) =>
  languages.length > 4 ? `${languages.slice(0, 3).join(", ")} and ${languages.length - 3} more` : languages.join(", ");

/** Rounded, because the last digits of a population count are never current. */
const formatPopulation = (population) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: 3 }).format(population);

export default function DestinationDetailPage() {
  const { id } = useParams();
  const destination = useMemo(() => getDestinationById(id), [id]);

  // Braces matter: newer browsers return a promise here, which React would take for a cleanup function
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!destination) return <NotFoundPage />;
  return <DestinationPage key={destination.id} destination={destination} />;
}

function DestinationPage({ destination }) {
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useAuth();
  const [savedTripId, setSavedTripId] = useState(null);
  const [placeToAdd, setPlaceToAdd] = useState(null);
  const [toast, setToast] = useState("");

  const { isCountryView } = destination;
  const isSaved = isFavorite(destination.id);
  const airport = findAirport(destination.id);
  const related = isCountryView ? getDestinationsIn(destination.id) : findRelated(destination);
  const facts = [
    ["Capital", destination.capital],
    ["Official languages", formatLanguages(destination.languages)],
    ["Currency", destination.currency],
    ["Population", destination.population && `${formatPopulation(destination.population)}${destination.population_year ? ` (${destination.population_year})` : ""}`]
  ].filter(([, value]) => value);

  useEffect(() => {
    let isCurrent = true;
    tripService
      .getUserTrips()
      .then((trips) => {
        const match = trips.find((trip) => trip.destination_id === destination.id);
        if (isCurrent && match) setSavedTripId(match.id);
      })
      .catch((error) => console.error("Couldn't check saved trips:", error));
    return () => {
      isCurrent = false;
    };
  }, [destination.id]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleSave = async () => {
    const result = await toggleFavorite(destination.id);
    if (!result.success) setToast(`${destination.name} couldn't be saved. Try again.`);
  };

  return (
    <div className="dest-page">
      {toast && <div className="toast-notification" role="status">{toast}</div>}
      {placeToAdd && (
        <AddToTripModal place={placeToAdd} onClose={() => setPlaceToAdd(null)} onSuccess={setToast} />
      )}

      <PlacePhoto className="dest-photo" src={destination.image} main />
      <PhotoCredit photo={destination.photo} />

      <header className="dest-intro">
        <div>
          <h1>{destination.name}</h1>
          {!isCountryView && (
            <p className="dest-country">
              <Link to={`/explore?search=${encodeURIComponent(destination.country)}`}>{destination.country}</Link>
            </p>
          )}
          <p className="dest-description">{destination.description}</p>
          {destination.source_url && (
            <p className="stays-credit">
              From <a href={destination.source_url}>Wikivoyage</a>, shortened,{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
            </p>
          )}
        </div>
        <div className="dest-actions">
          <Link className="button-primary" to={`/plan?destination=${destination.id}`}>Plan a trip</Link>
          {savedTripId && <Link className="button-secondary" to={`/trip/${savedTripId}`}>Open your trip</Link>}
          <button type="button" className="button-secondary" aria-pressed={isSaved} onClick={handleSave}>
            <Heart size={17} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
            {isSaved ? "Saved" : "Save"}
          </button>
        </div>
      </header>

      {destination.warning && (
        <section className="travel-warning" aria-labelledby="warning-title">
          <h2 id="warning-title">Safety warning</h2>
          <p>{destination.warning}</p>
          <p>
            From <a href={destination.source_url}>Wikivoyage</a>, and it may have changed. Check your own government's
            travel advice before you book anything.
          </p>
        </section>
      )}

      {facts.length > 0 && (
        <dl className="dest-facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {!isCountryView && (
        <>
          <DestinationGuide destination={destination} onAddToTrip={setPlaceToAdd} />
          <section className="dest-section">
            <DestinationHotels
              destination={destination}
              onPlan={(stay) => navigate(`/plan?destination=${destination.id}`, { state: { stay } })}
            />
          </section>
          <section className="dest-section">
            <DestinationWeather destination={destination} />
          </section>
          {destination.climate && (
            <section className="dest-section">
              <DestinationClimate destination={destination} />
            </section>
          )}
        </>
      )}

      {airport && (
        <section className="dest-section">
          <h2 className="dest-heading">Getting there</h2>
          <p className="dest-text">Flights for {destination.name} are listed under {airport.code}.</p>
          <Link className="button-secondary" to={`/flights?destination=${destination.id}`}>Look up flights</Link>
        </section>
      )}

      {related.length > 0 && (
        <section className="dest-section">
          <h2 className="dest-heading">{isCountryView ? `Places in ${destination.name}` : "More places to go"}</h2>
          <div className="place-grid">
            {related.map((item) => <DestinationCard key={item.id} destination={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}
