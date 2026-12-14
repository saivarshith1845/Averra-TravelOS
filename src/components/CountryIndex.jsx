import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { photoAt } from "../lib/photos.js";

function groupByContinent(countries) {
  const groups = new Map();
  [...countries]
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((country) => {
      groups.set(country.continent, [...(groups.get(country.continent) || []), country]);
    });
  return [...groups].sort(([a], [b]) => a.localeCompare(b));
}

/** Every country by continent. On wide screens, pointing at a name shows its photo beside the list. */
export default function CountryIndex({ countries }) {
  const groups = useMemo(() => groupByContinent(countries), [countries]);
  const [shown, setShown] = useState([]);
  const current = shown.at(-1) || groups[0][1].find((country) => country.image);

  const show = (country) => {
    if (country.image && country.id !== current?.id) setShown([current, country].filter(Boolean));
  };

  return (
    <section className="dest-section country-index">
      <div>
        <h2 className="dest-heading">Countries</h2>
        {groups.map(([continent, items]) => (
          <div key={continent} className="country-group">
            <h3>{continent}</h3>
            <ul>
              {items.map((country) => (
                <li key={country.id}>
                  <Link to={`/destination/${country.id}`} onPointerEnter={() => show(country)} onFocus={() => show(country)}>
                    {country.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {current && (
        <figure className="country-preview" aria-hidden="true">
          <div>
            {(shown.length ? shown : [current]).map((country, index) => (
              <img key={country.id} className={index > 0 ? "is-arriving" : ""} src={photoAt(country.image, 960)} alt="" loading="lazy" />
            ))}
          </div>
          <figcaption>{current.name}</figcaption>
        </figure>
      )}
    </section>
  );
}
