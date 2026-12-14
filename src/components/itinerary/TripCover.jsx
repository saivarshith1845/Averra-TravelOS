import React from "react";
import TripPhoto from "../trips/TripPhoto";
import { daysUntil } from "../../lib/tripUtils.js";

function describeStart(startDate, endDate) {
  const days = daysUntil(startDate);
  if (Number.isNaN(days)) return null;
  if (days > 1) return [String(days), "days to go"];
  if (days === 1) return ["1", "day to go"];
  return daysUntil(endDate) >= 0 ? ["Now", "on this trip"] : null;
}

/** The top of a trip: where it goes, when, and what can be done with it. */
export default function TripCover({ trip, facts, back, children }) {
  const { title, startDate, endDate } = trip;
  const start = describeStart(startDate, endDate);
  return (
    <header className="trip-cover">
      <TripPhoto trip={trip} width={1920} main />
      <div className="trip-cover-words">
        {back}
        <h1>{title}</h1>
        <dl>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="trip-cover-actions">{children}</div>
      </div>
      {start && (
        <p className="trip-countdown">
          <strong>{start[0]}</strong> {start[1]}
        </p>
      )}
    </header>
  );
}
