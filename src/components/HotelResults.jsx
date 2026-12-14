import React, { useMemo } from "react";
import HotelCard from "./HotelCard.jsx";
import PlacesCredit from "./PlacesCredit.jsx";
import { findNearestSights } from "../lib/nearestSights.js";

/** Loading, error, empty and result states for a list of stays. `sights` are what distances are measured to. */
export default function HotelResults({ status, hotels, sights, destination, onPlan, onRetry, emptyMessage, selectedId, onPoint, onShowOnMap }) {
  const nearest = useMemo(() => findNearestSights(hotels, sights), [hotels, sights]);

  if (status === "loading") return <p className="stays-message" role="status">Loading places to stay…</p>;
  if (status === "error") {
    return (
      <div className="stays-message" role="alert">
        <p>Places to stay didn't load. Check your connection and try again.</p>
        <button type="button" className="stays-button" onClick={onRetry}>Try again</button>
      </div>
    );
  }
  if (hotels.length === 0) return <p className="stays-message">{emptyMessage}</p>;

  // Hotels with a photo of their own come first
  const sorted = [...hotels].sort((a, b) => Boolean(b.photo) - Boolean(a.photo));
  const shownSights = new Set(hotels.filter((hotel) => !hotel.photo).map((hotel) => nearest.get(hotel.id)?.sight).filter(Boolean));
  return (
    <>
      <div className="stays-grid">
        {sorted.map((hotel) => (
          <HotelCard
            key={hotel.id}
            hotel={hotel}
            nearby={nearest.get(hotel.id)}
            destinationName={destination.name}
            onPlan={onPlan}
            isSelected={hotel.id === selectedId}
            onPoint={onPoint}
            onShowOnMap={onShowOnMap}
          />
        ))}
      </div>
      <PlacesCredit places={[...hotels, ...shownSights]} />
    </>
  );
}
