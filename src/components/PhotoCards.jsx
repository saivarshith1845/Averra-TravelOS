import React from "react";
import { Plus } from "lucide-react";
import CaptionedPhoto from "./CaptionedPhoto";

/** Places as photos to pick from. `photos` maps a place's id to the photo it shows. */
export default function PhotoCards({ places, photos, onPick, labelFor }) {
  return (
    <ul className="photo-cards">
      {places.map((place) => {
        const { photo, caption } = photos?.get(place.id) || place;
        const words = (
          <span className="photo-card-words">
            <strong>{place.name}</strong>
            <span>{place.description}</span>
          </span>
        );
        return (
          <li key={place.id}>
            {photo && <CaptionedPhoto url={photo.url} width={500} caption={caption} />}
            {onPick ? (
              <button type="button" onClick={() => onPick(place)} aria-label={labelFor(place)}>
                {words}
                <Plus size={18} aria-hidden="true" />
              </button>
            ) : (
              <a href={place.source_url} target="_blank" rel="noopener noreferrer">{words}</a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
