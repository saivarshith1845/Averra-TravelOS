import React from "react";
import { Link } from "react-router-dom";
import PlacePhoto from "../PlacePhoto";
import { photoAt } from "../../lib/photos.js";

const firstFact = ({ facts }) => {
  if (facts?.since) return /century/.test(facts.since) ? `From the ${facts.since}` : `Since ${facts.since}`;
  return "";
};

/** Well-known sights as one wall of photos. Pointing at one tells its story. */
export default function SightMosaic({ sights, title, intro }) {
  return (
    <section className="mosaic">
      <div className="showcase">
        <header className="showcase-header">
          <h2>{title}</h2>
          <p>{intro}</p>
        </header>
        <ul>
          {sights.map((sight, index) => (
            <li key={sight.id}>
              <Link to={`/destination/${sight.destination_id}`}>
                <PlacePhoto src={photoAt(sight.photo.url, index === 0 ? 1280 : 960)} />
                <span className="mosaic-words">
                  <strong>{sight.name}</strong>
                  <span>{[sight.destination, firstFact(sight)].filter(Boolean).join(". ")}</span>
                  <span className="mosaic-story">{sight.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
