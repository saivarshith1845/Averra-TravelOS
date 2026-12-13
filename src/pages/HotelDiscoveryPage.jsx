import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import HotelResults from "../components/HotelResults.jsx";
import { useHotelSearch } from "../lib/useHotelSearch.js";
import { GLOBAL_COUNTRIES, getRegionsForCountry } from "../data/globalLocationData.js";
import { getDestinationById } from "../data/travelData.js";

export default function HotelDiscoveryPage() {
  const navigate = useNavigate();
  const [country, setCountry] = useState("India");
  const [region, setRegion] = useState("Goa");
  const [propertyType, setPropertyType] = useState("");
  const [keyword, setKeyword] = useState("");
  const { status, hotels, retry } = useHotelSearch(region, country);

  const regions = useMemo(() => {
    const names = getRegionsForCountry(country);
    return names.length > 0 ? names : [country];
  }, [country]);
  const propertyTypes = useMemo(
    () => [...new Set(hotels.map((hotel) => hotel.propertyType))].sort(),
    [hotels]
  );
  const visibleHotels = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return hotels
      .filter((hotel) => !propertyType || hotel.propertyType === propertyType)
      .filter((hotel) => !query || `${hotel.name} ${hotel.address}`.toLowerCase().includes(query))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [hotels, propertyType, keyword]);

  const changeRegion = (nextRegion) => {
    setRegion(nextRegion);
    setPropertyType("");
    setKeyword("");
  };
  const changeCountry = (nextCountry) => {
    setCountry(nextCountry);
    changeRegion(getRegionsForCountry(nextCountry)[0] || nextCountry);
  };

  const planWithStay = (stay) => {
    const destination = [stay.city, stay.state, region].map((name) => name && getDestinationById(name)).find(Boolean);
    navigate(destination ? `/plan?destination=${destination.id}` : "/plan", { state: { stay } });
  };

  const isFiltered = Boolean(propertyType || keyword.trim());

  return (
    <div className="stays-page">
      <header className="stays-header">
        <h1>Hotels and stays</h1>
        <p>Find somewhere to stay, then check prices on the hotel's own site or Google Hotels.</p>
      </header>

      <div className="stays-filters">
        <label>
          Country
          <select value={country} onChange={(event) => changeCountry(event.target.value)}>
            {GLOBAL_COUNTRIES.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>
          State or region
          <select value={region} onChange={(event) => changeRegion(event.target.value)}>
            {regions.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>
          Type
          <select
            value={propertyType}
            onChange={(event) => setPropertyType(event.target.value)}
            disabled={propertyTypes.length < 2}
          >
            <option value="">Any</option>
            {propertyTypes.map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
        <label>
          Name or address
          <input type="search" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
        </label>
      </div>

      {status === "ready" && visibleHotels.length > 0 && (
        <p className="stays-count">
          {visibleHotels.length} {visibleHotels.length === 1 ? "stay" : "stays"} in {region}
        </p>
      )}
      <HotelResults
        status={status}
        hotels={visibleHotels}
        placeName={region}
        onPlan={planWithStay}
        onRetry={retry}
        emptyMessage={
          isFiltered
            ? "No stays match. Clear the type or name to see the rest."
            : `We don't have any stays listed for ${region} yet. Try another region.`
        }
      />
    </div>
  );
}
