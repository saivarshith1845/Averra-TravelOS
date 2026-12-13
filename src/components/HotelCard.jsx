import React from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { getRatesUrl } from "../services/hotelService.js";

export default function HotelCard({ hotel, destinationName, onPlan }) {
  const address = hotel.address || hotel.area;
  return (
    <article className="stay-card">
      <h3 className="stay-card-name">{hotel.name}</h3>
      {address && (
        <p className="stay-card-address">
          <MapPin size={15} aria-hidden="true" />
          <span>{address}</span>
        </p>
      )}
      <p className="stay-card-text">{hotel.description}</p>
      <div className="stay-card-links">
        {hotel.website && (
          <a href={hotel.website} target="_blank" rel="noopener noreferrer">
            Website <ExternalLink size={13} aria-hidden="true" />
          </a>
        )}
        <a href={getRatesUrl(hotel, destinationName)} target="_blank" rel="noopener noreferrer">
          Check rates <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
      {onPlan && (
        <button type="button" className="stay-card-plan" onClick={() => onPlan(hotel)}>
          Plan a trip with this stay
        </button>
      )}
    </article>
  );
}
