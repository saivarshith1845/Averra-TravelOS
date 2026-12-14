import React from "react";
import { Link } from "react-router-dom";
import TripPhoto from "./TripPhoto";
import { pluralize } from "../../lib/tripDraft.js";
import { daysUntil } from "../../lib/tripUtils.js";

function describeWhen(trip) {
  const days = daysUntil(trip.startDate);
  if (Number.isNaN(days)) return "";
  if (daysUntil(trip.endDate) < 0) return "";
  if (days <= 0) return "Happening now";
  if (days < 60) return `In ${pluralize(days, "day")}`;
  return `In ${Math.round(days / 30.4)} months`;
}

/** A trip as a wide card: its photo, when it is, and the days with the best names. */
export default function TripCard({ trip, menu }) {
  const days = trip.days || [];
  const stops = days.reduce((count, day) => count + day.activities.length, 0);
  // The first and last days are mostly travel, so the middle ones say more
  const highlights = (days.length > 2 ? days.slice(1, -1) : days).map((day) => day.title).filter(Boolean).slice(0, 2);

  return (
    <article className="trip-card">
      <Link to={`/trip/${trip.id}`}>
        <span className="trip-card-photo">
          <TripPhoto trip={trip} width={960} />
        </span>
        <span className="trip-card-words">
          <span className="trip-card-when">{describeWhen(trip)}</span>
          <h3>{trip.title || trip.destination}</h3>
          <span>{trip.dates}</span>
          {highlights.length > 0 && <span className="trip-card-highlights">{highlights.join("; ")}</span>}
          <span className="trip-card-counts">
            <span>{pluralize(days.length || trip.durationDays || 1, "day")}</span>
            <span>{trip.travelers}</span>
            {stops > 0 && <span>{pluralize(stops, "stop")}</span>}
          </span>
        </span>
      </Link>
      {menu}
    </article>
  );
}
