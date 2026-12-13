import React, { useState } from "react";
import HotelResults from "./HotelResults.jsx";
import { usePlaces } from "../lib/usePlaces.js";

const KINDS = ["stay"];
const PREVIEW_COUNT = 6;

export default function DestinationHotels({ destination, onPlan }) {
  const { status, places: hotels, retry } = usePlaces(destination.id, KINDS);
  const [showAll, setShowAll] = useState(false);

  return (
    <>
      <h2 className="dest-heading">Where to stay</h2>
      <HotelResults
        status={status}
        hotels={showAll ? hotels : hotels.slice(0, PREVIEW_COUNT)}
        destination={destination}
        onPlan={onPlan}
        onRetry={retry}
        emptyMessage={`We don't have any stays listed for ${destination.name} yet.`}
      />
      {!showAll && hotels.length > PREVIEW_COUNT && (
        <button type="button" className="stays-button" onClick={() => setShowAll(true)}>
          Show all {hotels.length} stays
        </button>
      )}
    </>
  );
}
