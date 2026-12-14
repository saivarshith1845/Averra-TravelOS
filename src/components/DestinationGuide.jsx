import React, { useCallback, useMemo, useState } from "react";
import { MapPin, Plus } from "lucide-react";
import CaptionedPhoto from "./CaptionedPhoto.jsx";
import DestinationMap from "./DestinationMap.jsx";
import PlaceFacts from "./PlaceFacts.jsx";
import PlacesCredit, { sourceName } from "./PlacesCredit.jsx";
import { scrollBehavior } from "../lib/motion.js";
import { photosForPlaces } from "../lib/pictures.js";
import { usePictures } from "../lib/usePictures.js";
import { usePlaces } from "../lib/usePlaces.js";

const KINDS = ["sight", "activity", "food"];
const TABS = [
  ["sight", "Sights", "Sightseeing"],
  ["activity", "Things to do", "Adventure"],
  ["food", "Food", "Dining"]
];
const PREVIEW_COUNT = 8;

/** One list of places beside one map, a kind at a time. */
export default function DestinationGuide({ destination, onAddToTrip }) {
  const { status, places, retry } = usePlaces(destination.id, KINDS);
  const [chosenKind, setChosenKind] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [pointedId, setPointedId] = useState(null);

  const tabs = TABS.filter(([kind]) => places.some((place) => place.kind === kind));
  const [kind, , category] = tabs.find(([name]) => name === chosenKind) || tabs[0] || [];
  const ofKind = useMemo(() => places.filter((place) => place.kind === kind), [places, kind]);
  const visiblePlaces = useMemo(() => (showAll ? ofKind : ofKind.slice(0, PREVIEW_COUNT)), [ofKind, showAll]);

  const country = usePictures(destination);
  const photos = useMemo(() => {
    const sights = places.filter((place) => place.photo && place.kind !== "food");
    return photosForPlaces(ofKind, { sights: sights.length ? sights : country.sights, dishes: country.dishes });
  }, [places, ofKind, country]);
  const lent = visiblePlaces.map((place) => photos.get(place.id)?.from).filter(Boolean);

  const selectFromMap = useCallback((id) => {
    setSelectedId(id);
    document.getElementById(id)?.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
  }, []);

  return (
    <section className="dest-section" id="guide">
      <h2 className="dest-heading">What to see and do</h2>
      {status === "loading" && <p className="stays-message" role="status">Loading places…</p>}
      {status === "error" && (
        <div className="stays-message" role="alert">
          <p>These places didn't load. Check your connection and try again.</p>
          <button type="button" className="stays-button" onClick={retry}>Try again</button>
        </div>
      )}
      {status === "ready" && places.length === 0 && (
        <p className="stays-message">We don't have any places listed for {destination.name} yet.</p>
      )}
      {tabs.length > 1 && (
        <div className="filter-row" role="group" aria-label="Filter places">
          {tabs.map(([name, label]) => (
            <button
              key={name}
              type="button"
              aria-pressed={kind === name}
              onClick={() => {
                setChosenKind(name);
                setShowAll(false);
                setSelectedId(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {visiblePlaces.length > 0 && (
        <div className="guide-layout">
          <div>
            <ul className="guide-list">
              {visiblePlaces.map((place, index) => (
                <li
                  key={place.id}
                  id={place.id}
                  className={[index === 0 && "is-lead", place.id === selectedId && "is-selected"].filter(Boolean).join(" ")}
                  onPointerEnter={() => setPointedId(place.id)}
                  onPointerLeave={() => setPointedId(null)}
                >
                  {photos.get(place.id) && (
                    <CaptionedPhoto url={photos.get(place.id).photo.url} width={index === 0 ? 960 : 500} caption={photos.get(place.id).caption} />
                  )}
                  <div>
                    <h3>{place.name}</h3>
                    <PlaceFacts facts={place.facts} />
                    <p>{place.description}</p>
                    {place.address && <p className="guide-address">{place.address}</p>}
                    <p className="guide-links">
                      {place.website && <a href={place.website} target="_blank" rel="noopener noreferrer">Website</a>}
                      <a href={place.source_url} target="_blank" rel="noopener noreferrer">{sourceName(place.source_url)}</a>
                    </p>
                  </div>
                  <div className="guide-actions">
                    <button
                      type="button"
                      onClick={() => setSelectedId(place.id)}
                      aria-label={`Show ${place.name} on the map`}
                      title="Show on the map"
                    >
                      <MapPin size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToTrip({ ...place, category, destination: destination.name })}
                      aria-label={`Add ${place.name} to a trip`}
                      title="Add to a trip"
                    >
                      <Plus size={18} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {visiblePlaces.length < ofKind.length && (
              <button type="button" className="stays-button" onClick={() => setShowAll(true)}>Show all {ofKind.length}</button>
            )}
            <PlacesCredit places={[...new Set([...visiblePlaces, ...lent])]} />
          </div>
          <DestinationMap
            latitude={destination.latitude}
            longitude={destination.longitude}
            places={visiblePlaces}
            selectedId={selectedId}
            pointedId={pointedId}
            onSelect={selectFromMap}
            destinationName={destination.name}
          />
        </div>
      )}
    </section>
  );
}
