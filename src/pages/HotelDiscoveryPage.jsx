import React, { useCallback, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import DestinationMap from "../components/DestinationMap.jsx";
import DestinationPicker from "../components/DestinationPicker.jsx";
import HotelResults from "../components/HotelResults.jsx";
import PlacesCredit from "../components/PlacesCredit.jsx";
import HotelShowcase from "../components/showcase/HotelShowcase.jsx";
import PageCover from "../components/showcase/PageCover.jsx";
import { SHOWCASE_HOTELS } from "../data/showcase.js";
import { scrollBehavior } from "../lib/motion.js";
import { pluralize } from "../lib/tripDraft.js";
import { usePlaces } from "../lib/usePlaces.js";
import { getDestinationById, getDestinations } from "../services/catalogService.js";

const KINDS = ["stay", "sight"];
const FIRST_SHOWN = "london";

export default function HotelDiscoveryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [keyword, setKeyword] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [pointedId, setPointedId] = useState(null);
  const requested = getDestinationById(searchParams.get("destination"));
  const destination = requested && !requested.isCountryView ? requested : getDestinationById(FIRST_SHOWN);
  const { status, places, retry } = usePlaces(destination.id, KINDS);

  const query = keyword.trim().toLowerCase();
  const sights = useMemo(() => places.filter((place) => place.kind === "sight"), [places]);
  const hotels = useMemo(
    () =>
      places.filter(
        (place) =>
          place.kind === "stay" &&
          (!query || [place.name, place.address, place.area, place.description].some((text) => text?.toLowerCase().includes(query)))
      ),
    [places, query]
  );

  const changeDestination = ({ id }) => {
    setKeyword("");
    setSelectedId(null);
    setSearchParams({ destination: id }, { replace: true });
  };

  const selectFromMap = useCallback((id) => {
    setSelectedId(id);
    document.getElementById(id)?.scrollIntoView({ block: "center", behavior: scrollBehavior() });
  }, []);

  return (
    <div className="dest-page hotels-page">
      <PageCover
        title="Hotels"
        intro="See where each one is and what it's near, then check rates on Google Hotels or the hotel's own site."
        places={SHOWCASE_HOTELS}
      />

      <section className="hotel-finder">
        <header className="showcase-header">
          <h2>Where are you staying?</h2>
        </header>
        <DestinationPicker destinations={getDestinations()} chosenId={destination.id} onPick={changeDestination} />
        <div className="hotel-finder-bar">
          <p role="status">
            {status === "ready" && <><strong>{destination.name}</strong> {pluralize(hotels.length, "hotel")}</>}
          </p>
          <label className="explore-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={keyword}
              placeholder="Name, type or area"
              aria-label={`Search hotels in ${destination.name}`}
              onChange={(event) => setKeyword(event.target.value)}
            />
          </label>
        </div>
        <div className="hotel-finder-layout">
          <div>
            <HotelResults
              status={status}
              hotels={hotels}
              sights={sights}
              destination={destination}
              onPlan={(stay) => navigate(`/plan?destination=${destination.id}`, { state: { stay } })}
              onRetry={retry}
              emptyMessage={
                query ? "No stays match. Clear the search to see the rest." : `We don't have any stays listed for ${destination.name} yet.`
              }
              selectedId={selectedId}
              onPoint={setPointedId}
              onShowOnMap={setSelectedId}
            />
          </div>
          {hotels.length > 0 && (
            <DestinationMap
              latitude={destination.latitude}
              longitude={destination.longitude}
              places={hotels}
              selectedId={selectedId}
              pointedId={pointedId}
              onSelect={selectFromMap}
              destinationName={destination.name}
            />
          )}
        </div>
      </section>

      <HotelShowcase
        hotels={SHOWCASE_HOTELS}
        title="Worth a trip of their own"
        intro="A Dutch palace in Kochi, a railway hotel in London, a lodge between two lakes in the Andes."
      />
      <PlacesCredit places={SHOWCASE_HOTELS} />
    </div>
  );
}
