import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import HotelResults from "../components/HotelResults.jsx";
import { usePlaces } from "../lib/usePlaces.js";
import { getDestinationById, getDestinations } from "../services/catalogService.js";

const KINDS = ["stay"];

export default function HotelDiscoveryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [keyword, setKeyword] = useState("");
  const destinations = getDestinations();
  const requested = getDestinationById(searchParams.get("destination"));
  const destination = requested && !requested.isCountryView ? requested : destinations[0];
  const { status, places, retry } = usePlaces(destination.id, KINDS);

  const query = keyword.trim().toLowerCase();
  const hotels = places.filter(
    (hotel) => !query || [hotel.name, hotel.address, hotel.area, hotel.description].some((text) => text?.toLowerCase().includes(query))
  );

  const changeDestination = (id) => {
    setKeyword("");
    setSearchParams({ destination: id }, { replace: true });
  };

  return (
    <div className="stays-page">
      <header className="stays-header">
        <h1>Hotels and stays</h1>
        <p>Find somewhere to stay, then check prices on the hotel's own site or Google Hotels.</p>
      </header>

      <div className="stays-filters">
        <label>
          Destination
          <select value={destination.id} onChange={(event) => changeDestination(event.target.value)}>
            {destinations.map((item) => <option key={item.id} value={item.id}>{item.name}, {item.country}</option>)}
          </select>
        </label>
        <label>
          Name, area or feature
          <input type="search" value={keyword} placeholder="Pool, hostel, old town" onChange={(event) => setKeyword(event.target.value)} />
        </label>
      </div>

      {status === "ready" && hotels.length > 0 && (
        <p className="stays-count">
          {hotels.length} {hotels.length === 1 ? "stay" : "stays"} in {destination.name}
        </p>
      )}
      <HotelResults
        status={status}
        hotels={hotels}
        destination={destination}
        onPlan={(stay) => navigate(`/plan?destination=${destination.id}`, { state: { stay } })}
        onRetry={retry}
        emptyMessage={
          query ? "No stays match. Clear the search to see the rest." : `We don't have any stays listed for ${destination.name} yet.`
        }
      />
    </div>
  );
}
