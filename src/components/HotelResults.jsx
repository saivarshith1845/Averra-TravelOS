import React from "react";
import HotelCard from "./HotelCard.jsx";
import PlacesCredit from "./PlacesCredit.jsx";

/** Loading, error, empty and result states for a list of stays. */
export default function HotelResults({ status, hotels, destination, onPlan, onRetry, emptyMessage }) {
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

  return (
    <>
      <div className="stays-grid">
        {hotels.map((hotel) => (
          <HotelCard key={hotel.id} hotel={hotel} destinationName={destination.name} onPlan={onPlan} />
        ))}
      </div>
      <PlacesCredit places={hotels} />
    </>
  );
}
