import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import CountryIndex from "../components/CountryIndex";
import DestinationCard from "../components/DestinationCard";
import PlacesCredit from "../components/PlacesCredit";
import ExperienceRow from "../components/showcase/ExperienceRow";
import PageCover from "../components/showcase/PageCover";
import SightMosaic from "../components/showcase/SightMosaic";
import WhenToGo from "../components/showcase/WhenToGo";
import { SHOWCASE_EXPERIENCES, SHOWCASE_SIGHTS } from "../data/showcase.js";
import { moveCards } from "../lib/viewTransition.js";
import { getDestinations, searchCatalog } from "../services/catalogService.js";

const ALL = "All";
const CREDITED = [...SHOWCASE_SIGHTS, ...SHOWCASE_EXPERIENCES];

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("search") || "";
  const [category, setCategory] = useState(ALL);

  const categories = useMemo(() => [ALL, ...[...new Set(getDestinations().flatMap((item) => item.categories))].sort()], []);
  const found = useMemo(() => searchCatalog(query), [query]);
  const destinations = found.destinations.filter((item) => category === ALL || item.categories.includes(category));
  const isSearching = query.trim() !== "";

  // A new search looks everywhere, not just in the category that was open
  const changeQuery = (value) => {
    if (!isSearching) setCategory(ALL);
    setSearchParams(value ? { search: value } : {}, { replace: true });
  };

  return (
    <div className="dest-page explore-page">
      <PageCover title="Explore" intro="Cities, coasts and mountains with a full guide, and every country in the world." places={SHOWCASE_SIGHTS}>
        <label className="explore-search">
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            value={query}
            placeholder="City, country or region"
            aria-label="Search destinations and countries"
            onChange={(event) => changeQuery(event.target.value)}
          />
        </label>
      </PageCover>

      <section className="explore-grid">
        <header className="showcase-header">
          <h2>{isSearching ? `Results for "${query.trim()}"` : "Popular destinations"}</h2>
        </header>
        <div className="filter-row" role="group" aria-label="Filter destinations">
          {categories.map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => moveCards(() => setCategory(name))}>
              {name}
            </button>
          ))}
        </div>
        {destinations.length > 0 ? (
          <div className="place-grid">
            {destinations.map((item) => <DestinationCard key={item.id} destination={item} />)}
          </div>
        ) : (
          <p className="stays-message">
            {isSearching
              ? `No destination guides match "${query.trim()}"${category === ALL ? "" : ` in ${category}`} yet.`
              : "No destinations match that filter."}
          </p>
        )}
      </section>

      {!isSearching && (
        <>
          <WhenToGo destinations={getDestinations()} />
          <SightMosaic sights={SHOWCASE_SIGHTS} title="Sights worth the journey" intro="Open one for a guide to everything around it." />
          <ExperienceRow experiences={SHOWCASE_EXPERIENCES} title="Things to do when you're there" />
        </>
      )}
      {found.countries.length > 0 && <CountryIndex countries={found.countries} />}
      {!isSearching && <PlacesCredit places={CREDITED} />}
    </div>
  );
}
