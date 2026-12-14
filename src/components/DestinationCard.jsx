import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PlacePhoto from "./PlacePhoto";
import { photoAt } from "../lib/photos.js";
import { openWithPhoto } from "../lib/viewTransition.js";

export default function DestinationCard({ destination }) {
  const { isFavorite, toggleFavorite } = useAuth();
  const navigate = useNavigate();
  const isSaved = isFavorite(destination.id);
  const path = `/destination/${destination.id}`;

  return (
    <article className="place-card" data-card={destination.id}>
      <Link to={path} onClick={(event) => openWithPhoto(event, navigate, path)}>
        <PlacePhoto src={photoAt(destination.image, 960)} />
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
        <Heart className="heart" size={18} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
      </button>
    </article>
  );
}
