import React, { useMemo, useState } from "react";
import { MapPin, Plus } from "lucide-react";
import DestinationMap from "./DestinationMap.jsx";
import { getDestinationCoordinates } from "../services/mapService";
import { getGuidePlaces } from "../services/guideService.js";

const ALL = "All";

/** One list of places beside one map, filtered by category. */
export default function DestinationGuide({ destination, onAddToTrip }) {
  const places = useMemo(() => getGuidePlaces(destination), [destination]);
  const center = useMemo(() => getDestinationCoordinates(destination), [destination]);
  const [category, setCategory] = useState(ALL);
  const [selectedId, setSelectedId] = useState(null);

  const categories = useMemo(() => [ALL, ...new Set(places.map((place) => place.category))], [places]);
  const visiblePlaces = useMemo(
    () => (category === ALL ? places : places.filter((place) => place.category === category)),
    [places, category]
  );

  if (places.length === 0) return null;

  return (
    <section className="dest-section">
      <h2 className="dest-heading">What to see and do</h2>
      {categories.length > 2 && (
        <div className="filter-row" role="group" aria-label="Filter places">
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => {
                setCategory(name);
                setSelectedId(null);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div className="guide-layout">
        <ul className="guide-list">
          {visiblePlaces.map((place) => (
            <li key={place.id} className={place.id === selectedId ? "is-selected" : ""}>
              <div>
                <h3>{place.name}</h3>
                <p>{place.description}</p>
                {place.address && <p className="guide-address">{place.address}</p>}
              </div>
              <div className="guide-actions">
                {place.latitude !== null && (
                  <button
                    type="button"
                    onClick={() => setSelectedId(place.id)}
                    aria-label={`Show ${place.name} on the map`}
                    title="Show on the map"
                  >
                    <MapPin size={18} aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onAddToTrip({ ...place, destination: destination.name })}
                  aria-label={`Add ${place.name} to a trip`}
                  title="Add to a trip"
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        {center && (
          <DestinationMap
            center={center}
            places={visiblePlaces}
            selectedId={selectedId}
            onSelect={setSelectedId}
            destinationName={destination.name}
          />
        )}
      </div>
    </section>
  );
}
