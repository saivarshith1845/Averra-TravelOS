import React from "react";
import HotelCard from "./HotelCard.jsx";

/** Loading, error, empty and result states for a hotel search. */
export default function HotelResults({ status, hotels, placeName, onPlan, onRetry, emptyMessage }) {
  if (status === "loading") {
    return <p className="stays-message" role="status">Looking for places to stay in {placeName}…</p>;
  }
  if (status === "error") {
    return (
      <div className="stays-message" role="alert">
        <p>The hotel search didn't respond. Wait a moment, then try again.</p>
        <button type="button" className="stays-button" onClick={onRetry}>Try again</button>
      </div>
    );
  }
  if (hotels.length === 0) return <p className="stays-message">{emptyMessage}</p>;

  return (
    <>
      <div className="stays-grid">
        {hotels.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} onPlan={onPlan} />)}
      </div>
      {hotels.some((hotel) => hotel.source === "OpenStreetMap") && (
        <p className="stays-credit">
          Listings ©{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
            OpenStreetMap contributors
          </a>
        </p>
      )}
    </>
  );
}
