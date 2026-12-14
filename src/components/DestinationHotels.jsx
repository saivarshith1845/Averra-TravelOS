import React, { useMemo, useState } from "react";
import HotelResults from "./HotelResults.jsx";
import { usePlaces } from "../lib/usePlaces.js";

const KINDS = ["stay", "sight"];
const PREVIEW_COUNT = 4;

export default function DestinationHotels({ destination, onPlan }) {
  const { status, places, retry } = usePlaces(destination.id, KINDS);
  const [showAll, setShowAll] = useState(false);
  const hotels = useMemo(() => places.filter((place) => place.kind === "stay"), [places]);
  const sights = useMemo(() => places.filter((place) => place.kind === "sight"), [places]);
  const shown = useMemo(() => (showAll ? hotels : hotels.slice(0, PREVIEW_COUNT)), [hotels, showAll]);

  return (
    <>
      <h2 className="dest-heading">Where to stay</h2>
      <HotelResults
        status={status}
        hotels={shown}
        sights={sights}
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
