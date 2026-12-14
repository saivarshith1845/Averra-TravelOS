import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import PhotoFrame from "../PhotoFrame";
import { photoAt } from "../../lib/photos.js";
import { getRatesUrl } from "../../services/hotelService.js";

/** Hotels as a list of names beside one large photo, which changes with the name that's chosen. */
export default function HotelShowcase({ hotels, title, intro }) {
  const [chosenId, setChosenId] = useState(hotels[0].id);
  const hotel = hotels.find((item) => item.id === chosenId);

  return (
    <section className="hotel-showcase">
      <div className="showcase">
        <header className="showcase-header">
          <h2>{title}</h2>
          <p>{intro}</p>
        </header>
        <div className="hotel-showcase-layout">
          <ul>
            {hotels.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={item.id === chosenId}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setChosenId(item.id)}
                  onClick={() => setChosenId(item.id)}
                >
                  <strong>{item.name}</strong>
                  <span>{item.destination}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="hotel-showcase-photo">
            <PhotoFrame src={photoAt(hotel.photo.url, 1280)} />
            <div key={hotel.id} className="hotel-showcase-words" aria-live="polite">
              <p>{hotel.description.match(/^.+?[.!?](?=\s[A-Z]|$)/)?.[0] || hotel.description}</p>
              <div className="dest-actions">
                <a className="button-primary" href={getRatesUrl(hotel, hotel.destination)} target="_blank" rel="noopener noreferrer">
                  Check rates <ExternalLink size={15} aria-hidden="true" />
                </a>
                <Link className="button-secondary" to={`/hotels?destination=${hotel.destination_id}`}>All hotels in {hotel.destination}</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
