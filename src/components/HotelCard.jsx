import React from "react";
import { ExternalLink } from "lucide-react";
import PlacePhoto from "./PlacePhoto.jsx";
import { photoAt } from "../lib/photos.js";
import { getRatesUrl } from "../services/hotelService.js";

/**
 * A hotel and how far it is from the nearest sight. One we have no photo of shows that sight instead, and says so.
 */
export default function HotelCard({ hotel, nearby, destinationName, onPlan, isSelected, onPoint, onShowOnMap }) {
  const address = hotel.address || hotel.area;
  const photo = hotel.photo || nearby?.sight.photo;
  const classes = ["stay-card", isSelected && "is-selected"].filter(Boolean).join(" ");

  return (
    <article id={hotel.id} className={classes} onPointerEnter={() => onPoint?.(hotel.id)} onPointerLeave={() => onPoint?.(null)}>
      {photo && (
        <div className="stay-card-photo">
          <PlacePhoto src={photoAt(photo.url, 960)} />
          {!hotel.photo && <span>{nearby.caption}</span>}
        </div>
      )}
      <div className="stay-card-words">
        <h3>{hotel.name}</h3>
        {address && <p className="stay-card-address">{address}</p>}
        <p>{hotel.description}</p>
        {nearby && <p className="stay-card-near">{nearby.text}</p>}
        <div className="stay-card-links">
          <a className="button-primary" href={getRatesUrl(hotel, destinationName)} target="_blank" rel="noopener noreferrer">
            Check rates <ExternalLink size={14} aria-hidden="true" />
          </a>
          {onPlan && <button type="button" className="button-secondary" onClick={() => onPlan(hotel)}>Plan a trip here</button>}
          {hotel.website && <a href={hotel.website} target="_blank" rel="noopener noreferrer">Website</a>}
          {onShowOnMap && <button type="button" className="text-button" onClick={() => onShowOnMap(hotel.id)}>Show on the map</button>}
        </div>
      </div>
    </article>
  );
}
