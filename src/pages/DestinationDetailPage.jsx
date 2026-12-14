import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { NotFoundPage } from "../components/UXStates";
import AddToTripModal from "../components/AddToTripModal";
import CountrySights from "../components/CountrySights";
import DestinationCard from "../components/DestinationCard";
import DestinationClimate from "../components/DestinationClimate";
import DestinationGuide from "../components/DestinationGuide";
import DestinationHotels from "../components/DestinationHotels";
import DestinationWeather from "../components/DestinationWeather";
import PhotoCredit from "../components/PhotoCredit";
import PhotoPanel from "../components/PhotoPanel";
import PlacePhoto from "../components/PlacePhoto";
import PlacesCredit, { sourceName } from "../components/PlacesCredit";
import { getDestinationById, getDestinations, getDestinationsIn } from "../services/catalogService.js";
import { scrollBehavior } from "../lib/motion.js";
import { photoAt } from "../lib/photos.js";
import { usePictures } from "../lib/usePictures.js";
import { usePlaces } from "../lib/usePlaces.js";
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

function glideTo(event, id) {
  event.preventDefault();
  document.getElementById(id).scrollIntoView({ behavior: scrollBehavior() });
}

export default function DestinationDetailPage() {
  const { id } = useParams();
  const destination = useMemo(() => getDestinationById(id), [id]);

  if (!destination) return <NotFoundPage />;
  return <DestinationPage key={destination.id} destination={destination} />;
}

const SIGHTS = ["sight"];

function DestinationPage({ destination }) {
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useAuth();
  const [savedTripId, setSavedTripId] = useState(null);
  const [placeToAdd, setPlaceToAdd] = useState(null);
  const [toast, setToast] = useState("");


  const { isCountryView } = destination;
  const pictures = usePictures(destination);
  const { places } = usePlaces(isCountryView ? null : destination.id, SIGHTS);
  // The guide opens with the first sights, so these panels show later ones
  const photographed = places.filter((place) => place.photo);
  const [yearPicture, flightPicture] = [photographed.at(-1), photographed.at(-2)];
  const standIn = destination.image ? null : pictures.sights.find((sight) => sight.country_id === destination.id);
  const cover = destination.image || standIn?.photo.url;
  const isSaved = isFavorite(destination.id);
  const airport = findAirport(destination.id);
  const related = isCountryView ? getDestinationsIn(destination.id) : findRelated(destination);
  const sections = [
    ["guide", "See, do and eat"],
    ["stay", "Where to stay"],
    ["weather", "Weather now"],
    destination.climate && ["year", "Through the year"],
    airport && ["flights", "Getting there"]
  ].filter(Boolean);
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
    <div className="dest-page" data-path={`/destination/${destination.id}`}>
      {toast && <div className="toast-notification" role="status">{toast}</div>}
      {placeToAdd && (
        <AddToTripModal place={placeToAdd} onClose={() => setPlaceToAdd(null)} onSuccess={setToast} />
      )}

      <header className={cover ? "place-hero" : "place-hero is-plain"}>
        <PlacePhoto src={photoAt(cover, 1920)} preview={photoAt(cover, 960)} main />
        <div className="place-hero-words">
          <div>
            <h1>{destination.name}</h1>
            {!isCountryView && (
              <p>
                <Link to={`/explore?search=${encodeURIComponent(destination.country)}`}>{destination.country}</Link>
              </p>
            )}
          </div>
          <div className="dest-actions">
            <Link className="button-primary" to={`/plan?destination=${destination.id}`}>Plan a trip</Link>
            {savedTripId && <Link className="button-secondary" to={`/trip/${savedTripId}`}>Open your trip</Link>}
            <button type="button" className="button-secondary" aria-pressed={isSaved} onClick={handleSave}>
              <Heart className="heart" size={17} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
              {isSaved ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </header>
      <PhotoCredit photo={destination.photo || standIn?.photo} />

      <div className="dest-intro">
        <div>
          <p className="dest-description">{destination.description}</p>
          {destination.source_url && (
            <p className="stays-credit">
              From <a href={destination.source_url}>{sourceName(destination.source_url)}</a>, shortened,{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
            </p>
          )}
        </div>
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
      </div>

      {destination.warning && (
        <section className="travel-warning" aria-labelledby="warning-title">
          <h2 id="warning-title">Safety warning</h2>
          <p>{destination.warning}</p>
          <p>
            From <a href={destination.guide_url || destination.source_url}>Wikivoyage</a>, and it may have changed. Check your own government's
            travel advice before you book anything.
          </p>
        </section>
      )}

      {isCountryView && <CountrySights country={destination} onAddToTrip={setPlaceToAdd} />}
      {!isCountryView && (
        <>
          <nav className="dest-nav" aria-label={`${destination.name} guide`}>
            {sections.map(([id, label]) => <a key={id} href={`#${id}`} onClick={(event) => glideTo(event, id)}>{label}</a>)}
          </nav>
          <DestinationGuide destination={destination} onAddToTrip={setPlaceToAdd} />
          <section className="dest-section" id="stay">
            <DestinationHotels
              destination={destination}
              onPlan={(stay) => navigate(`/plan?destination=${destination.id}`, { state: { stay } })}
            />
          </section>
          <section className="dest-section" id="weather">
            <DestinationWeather destination={destination} />
          </section>
          {destination.climate && (
            <section className="dest-section" id="year">
              <DestinationClimate destination={destination} picture={yearPicture} />
              {!airport && yearPicture && <PlacesCredit places={[yearPicture]} />}
            </section>
          )}
        </>
      )}

      {airport && (
        <section className="dest-section" id="flights">
          <h2 className="dest-heading">Getting there</h2>
          <PhotoPanel className="flights-panel" photo={flightPicture?.photo.url} caption={flightPicture?.name}>
            <p>Flights for {destination.name} are listed under {airport.code}.</p>
            <Link className="button-secondary" to={`/flights?destination=${destination.id}`}>Look up flights</Link>
          </PhotoPanel>
          <PlacesCredit places={[destination.climate && yearPicture, flightPicture].filter(Boolean)} />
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
