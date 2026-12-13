import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { ALL_COUNTRIES, ALL_DESTINATIONS, searchGlobal } from "../data/travelData";
import DestinationCard from "../components/DestinationCard";

const ALL = "All";
const CATEGORIES = [ALL, ...[...new Set(ALL_DESTINATIONS.flatMap((item) => item.categories || []))].sort()];

function groupByContinent(countries) {
  const groups = new Map();
  [...countries]
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((country) => {
      const continent = country.continent || country.region;
      groups.set(continent, [...(groups.get(continent) || []), country]);
    });
  return [...groups].sort(([a], [b]) => a.localeCompare(b));
}

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("search") || "";
  const [category, setCategory] = useState(ALL);

  const { matchedDestinations, matchedCountries } = useMemo(() => searchGlobal(query), [query]);
  const destinations = useMemo(
    () => matchedDestinations.filter((item) => category === ALL || item.categories?.includes(category)),
    [matchedDestinations, category]
  );
  const countryGroups = useMemo(
    () => groupByContinent(query.trim() ? matchedCountries : ALL_COUNTRIES),
    [query, matchedCountries]
  );

  const changeQuery = (value) => setSearchParams(value ? { search: value } : {}, { replace: true });

  return (
    <div className="dest-page">
      <header className="explore-header">
        <h1>Explore</h1>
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
      </header>

      <section>
        <div className="filter-row" role="group" aria-label="Filter destinations">
          {CATEGORIES.map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>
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
            {query.trim()
              ? `No destination guides match "${query.trim()}"${category === ALL ? "" : ` in ${category}`} yet.`
              : "No destinations match that filter."}
          </p>
        )}
      </section>

      {countryGroups.length > 0 && (
        <section className="dest-section">
          <h2 className="dest-heading">Countries</h2>
          {countryGroups.map(([continent, countries]) => (
            <div key={continent} className="country-group">
              <h3>{continent}</h3>
              <ul>
                {countries.map((country) => (
                  <li key={country.id}>
                    <Link to={`/destination/${country.id}`}>{country.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
