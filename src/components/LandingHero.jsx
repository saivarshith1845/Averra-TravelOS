import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Daylight from "./Daylight";
import PhotoFrame from "./PhotoFrame";
import WorldMap, { MapPlace } from "./WorldMap";
import { FIRST_STOP, TOUR } from "../data/heroTour.js";
import { prefersLessMotion } from "../lib/motion.js";
import { greatCircle, toPath } from "../lib/projection.js";
import { getDestinations, loadCatalog } from "../services/catalogService.js";

const ROUTE = TOUR.slice(1).flatMap((place, index) => greatCircle(TOUR[index], place).slice(index ? 1 : 0));
const ROUTE_PATH = toPath(ROUTE);

/** How far along the whole route each stop is, from 0 to 1. */
const REACHED = (() => {
  const distances = [0];
  ROUTE.slice(1).forEach((point, i) => distances.push(distances[i] + Math.hypot(point.x - ROUTE[i].x, point.y - ROUTE[i].y)));
  const pointsPerLeg = (ROUTE.length - 1) / (TOUR.length - 1);
  return TOUR.map((_, index) => distances[index * pointsPerLeg] / distances.at(-1));
})();

const isOnTour = (destination) => TOUR.some((stop) => stop.id === destination.id);

/** The world, with one trip drawn across it. Choosing a stop travels there. */
export default function LandingHero() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(() => (prefersLessMotion() ? FIRST_STOP : 0));
  const [guides, setGuides] = useState([]);
  const current = TOUR[index];

  // The page opens by making the first part of the trip
  useEffect(() => {
    const timer = setTimeout(() => setIndex((shown) => shown || FIRST_STOP), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let isCurrent = true;
    loadCatalog()
      .then(() => isCurrent && setGuides(getDestinations().filter((item) => !isOnTour(item))))
      .catch(() => {}); // the list of places further down the page reports this
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <section className="hero">
      <WorldMap className="hero-map" focus={current}>
        <Daylight />
        <path className="route-ahead" d={ROUTE_PATH} />
        <path className="route-travelled" d={ROUTE_PATH} pathLength="1" style={{ strokeDashoffset: 1 - REACHED[index] }} />
        {guides.map((place) => (
          <MapPlace key={place.id} place={place} isQuiet onPick={() => navigate(`/destination/${place.id}`)} />
        ))}
        {TOUR.map((place, stop) => (
          <MapPlace
            key={place.id}
            place={place}
            isActive={stop === index}
            isAhead={stop > index}
            labelSide={place.id === "bali" ? "left" : "right"}
            onPick={() => setIndex(stop)}
          />
        ))}
        <circle
          className="route-traveler"
          style={{ offsetPath: `path("${ROUTE_PATH}")`, offsetDistance: `${(REACHED[index] * 100).toFixed(2)}%` }}
        />
      </WorldMap>

      <div className="hero-content">
        <div className="hero-words">
          <h1>
            <span className="hero-line"><span>Plan the trip you</span></span>{" "}
            <span className="hero-line"><span>keep talking about</span></span>
          </h1>
          <p>Choose a place and your dates. Averra gives you a plan for each day, and you make it yours.</p>
          <div className="dest-actions">
            <Link className="button-primary" to="/signup">Start planning</Link>
            <Link className="button-on-photo" to="/explore">See all the places</Link>
          </div>
          <p className="hero-daylight">The dark side of the map is where it's night right now.</p>
        </div>
        <div className="hero-side">
          <Link className="hero-postcard" to={`/destination/${current.id}`}>
            <PhotoFrame src={current.src} />
            <span>See {current.name}</span>
          </Link>
          <ol className="hero-places" aria-label="Stops on the map">
            {TOUR.map((place, stop) => (
              <li key={place.id}>
                <button type="button" aria-pressed={stop === index} onClick={() => setIndex(stop)}>{place.name}</button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
