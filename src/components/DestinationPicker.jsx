import React, { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import PlacePhoto from "./PlacePhoto";
import { scrollBehavior } from "../lib/motion.js";
import { photoAt } from "../lib/photos.js";

/** A row of destination photos to choose from. */
export default function DestinationPicker({ destinations, chosenId, onPick }) {
  const rowRef = useRef(null);

  // A place can also be chosen by typing or on the map, so bring its photo into view
  useEffect(() => {
    const row = rowRef.current;
    const photo = row.querySelector('[aria-pressed="true"]');
    if (!photo) return;
    const isInView = photo.offsetLeft >= row.scrollLeft && photo.offsetLeft + photo.offsetWidth <= row.scrollLeft + row.clientWidth;
    if (!isInView) row.scrollTo({ left: photo.offsetLeft - (row.clientWidth - photo.offsetWidth) / 2, behavior: scrollBehavior() });
  }, [chosenId]);

  return (
    <div className="destination-picker" ref={rowRef} role="group" aria-label="Destinations with a guide">
      {destinations.map((item) => (
        <button key={item.id} type="button" aria-pressed={item.id === chosenId} onClick={() => onPick(item)}>
          <span>
            <PlacePhoto src={photoAt(item.image, 330)} />
            <Check size={16} strokeWidth={3} aria-hidden="true" />
          </span>
          {item.name}
        </button>
      ))}
    </div>
  );
}
