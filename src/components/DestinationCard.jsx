import React from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PlacePhoto from "./PlacePhoto";

export default function DestinationCard({ destination }) {
  const { isFavorite, toggleFavorite } = useAuth();
  const isSaved = isFavorite(destination.id);

  return (
    <article className="place-card">
      <Link to={`/destination/${destination.id}`}>
        <PlacePhoto src={destination.image} />
        <h3>{destination.name}</h3>
        <p>{destination.country}</p>
      </Link>
      <button
        type="button"
        className="place-card-save"
        aria-pressed={isSaved}
        aria-label={`Save ${destination.name}`}
        onClick={() => toggleFavorite(destination.id)}
      >
        <Heart size={18} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
      </button>
    </article>
  );
}
