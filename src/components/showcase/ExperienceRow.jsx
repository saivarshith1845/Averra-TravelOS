import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PlacePhoto from "../PlacePhoto";
import { scrollBehavior } from "../../lib/motion.js";
import { photoAt } from "../../lib/photos.js";

/** Things to do, in a row that runs off the page. Moved by swiping, scrolling or the arrows. */
export default function ExperienceRow({ experiences, title }) {
  const listRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const list = listRef.current;
    const update = () =>
      setEdges({ start: list.scrollLeft < 8, end: list.scrollLeft + list.clientWidth > list.scrollWidth - 8 });
    update();
    list.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      list.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const move = (direction) => listRef.current.scrollBy({ left: direction * listRef.current.clientWidth * 0.7, behavior: scrollBehavior() });

  return (
    <section className="strip">
      <header>
        <h2>{title}</h2>
        <div className="strip-arrows">
          <button type="button" onClick={() => move(-1)} disabled={edges.start} aria-label="Earlier">
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => move(1)} disabled={edges.end} aria-label="More">
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      </header>
      <ul ref={listRef}>
        {experiences.map((place) => (
          <li key={place.id}>
            <Link to={`/destination/${place.destination_id}`}>
              <span className="strip-photo"><PlacePhoto src={photoAt(place.photo.url, 960)} /></span>
              <h3>{place.title}</h3>
              <p>{place.destination}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
