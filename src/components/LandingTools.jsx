import React, { useState } from "react";
import { Link } from "react-router-dom";
import PlacePhoto from "./PlacePhoto";
import RouteMap from "./RouteMap";
import { TOUR } from "../data/heroTour.js";
import { pluralize } from "../lib/tripDraft.js";
import { estimateRoute, findAirport } from "../services/flightService.js";

const ROUTES = [["JFK", "HND"], ["LHR", "SYD"], ["DEL", "FCO"]];
const SHARED = TOUR.find((stop) => stop.id === "bali");
const FAN = ["santorini", "kyoto", "marrakech"].map((id) => TOUR.find((stop) => stop.id === id));

/** What an account keeps in one place: trips, flight times, and places to come back to. */
export default function LandingTools() {
  const [routeIndex, setRouteIndex] = useState(0);
  const [from, to] = ROUTES[routeIndex].map(findAirport);
  const route = estimateRoute(from, to);

  return (
    <section className="tools showcase">
      <header className="showcase-header">
        <h2>Everything about the trip, in one place</h2>
      </header>
      <div className="tools-grid">
        <Link className="tool tool-trips" to="/trips">
          <span className="tool-fan" aria-hidden="true">
            {FAN.map((stop) => <PlacePhoto key={stop.id} src={stop.src} />)}
          </span>
          <span className="tool-words">
            <strong>My trips</strong>
            <span>Your next trip counts down, the rest sit on a calendar, and past ones stay for next time.</span>
          </span>
        </Link>
        <div className="tool tool-flights">
          <RouteMap from={from} to={to} />
          <div className="tool-words">
            <Link to={`/flights?origin=${from.code}&destination=${to.code}`}><strong>Flights</strong></Link>
            <span>
              {from.city} to {to.city} is about {pluralize(route.hours, "hour")} in the air.{" "}
              <button type="button" onClick={() => setRouteIndex((routeIndex + 1) % ROUTES.length)}>Try another route</button>
            </span>
          </div>
        </div>
        <Link className="tool tool-share" to="/signup">
          <PlacePhoto src={SHARED.src} />
          <span className="tool-words">
            <strong>Share the plan</strong>
            <span>Send one link and everyone on the trip sees each day, the map and the addresses. No account needed to look.</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
