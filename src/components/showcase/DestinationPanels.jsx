import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PlacePhoto from "../PlacePhoto";
import { photoAt } from "../../lib/photos.js";
import { openWithPhoto } from "../../lib/viewTransition.js";

const PANEL_COUNT = 6;

const MOODS = [
  ["Beach", "By the sea"],
  ["Cities", "Big cities"],
  ["History", "Historic"],
  ["Nature", "Open country"],
  ["Food", "Good food"]
];

const firstSentence = (text) => text.match(/^.+?[.!?](?=\s[A-Z]|$)/)?.[0] || text;

/** A row of tall photos. The one pointed at opens up and says more; the moods change which places are shown. */
export default function DestinationPanels({ destinations, title, link, first = "Beach" }) {
  const navigate = useNavigate();
  const [mood, setMood] = useState(first);
  const [openIndex, setOpenIndex] = useState(0);
  const shown = useMemo(
    () => (mood ? destinations.filter((item) => item.categories.includes(mood)) : destinations).slice(0, PANEL_COUNT),
    [destinations, mood]
  );

  return (
    <section className="panels showcase">
      <header className="showcase-header">
        <h2>{title}</h2>
        {link}
      </header>
      {first && (
        <div className="mood-row" role="group" aria-label="What kind of place">
          {MOODS.map(([name, label]) => (
            <button
              key={name}
              type="button"
              aria-pressed={mood === name}
              onClick={() => {
                setMood(name);
                setOpenIndex(0);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <ul key={mood}>
        {shown.map((item, index) => (
          <li
            key={item.id}
            className={index === openIndex ? "is-open" : undefined}
            style={{ "--order": index }}
            onPointerEnter={(event) => event.pointerType === "mouse" && setOpenIndex(index)}
            onFocus={() => setOpenIndex(index)}
          >
            <Link to={`/destination/${item.id}`} onClick={(event) => openWithPhoto(event, navigate, `/destination/${item.id}`)}>
              <PlacePhoto src={photoAt(item.image, 1280)} />
              <span className="panel-words">
                <strong>{item.name}</strong>
                <span className="panel-more">
                  <span>{item.country}</span>
                  <span>{firstSentence(item.description)}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
