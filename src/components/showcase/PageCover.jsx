import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Pause, Play } from "lucide-react";
import PhotoFrame from "../PhotoFrame";
import { prefersLessMotion } from "../../lib/motion.js";
import { photoAt } from "../../lib/photos.js";

const SLIDE_MS = 6000;

/**
 * The top of a section: words on the dark ground, with photos of real places coming out of it on the right.
 * The photos change on their own until someone pauses them, and the link below always names the one shown.
 */
export default function PageCover({ title, intro, places, children }) {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => !prefersLessMotion());
  const place = places[index];

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setTimeout(() => setIndex((shown) => (shown + 1) % places.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, index, places.length]);

  return (
    <header className="page-cover">
      <PhotoFrame className="page-cover-photo" src={photoAt(place.photo.url, 1280)} />
      <div className="page-cover-words">
        <h1>{title}</h1>
        <p>{intro}</p>
        {children}
      </div>
      <p className="page-cover-place">
        <Link to={`/destination/${place.destination_id}`}>{place.name}, {place.destination}</Link>
        <button type="button" onClick={() => setIsPlaying(!isPlaying)} aria-label={isPlaying ? "Pause the photos" : "Play the photos"}>
          {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
        <button type="button" onClick={() => setIndex((index + 1) % places.length)} aria-label="Next photo">
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </p>
    </header>
  );
}
