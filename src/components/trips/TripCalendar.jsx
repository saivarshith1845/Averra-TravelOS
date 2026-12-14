import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import TripPhoto from "./TripPhoto";
import { toDateInputValue } from "../../lib/tripUtils.js";

const MONTHS_SHOWN = 12;
const DAY_MS = 86_400_000;
// The least room a trip's name needs, as a share of the whole year
const LABEL_SHARE = 24;

const toTime = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

/** Lays trips out on the next twelve months, on as many lines as it takes to keep their names apart. */
function layOut(trips, today) {
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const months = Array.from({ length: MONTHS_SHOWN }, (_, index) => new Date(first.getFullYear(), first.getMonth() + index, 1));
  const start = toTime(first);
  const length = toTime(new Date(first.getFullYear(), first.getMonth() + MONTHS_SHOWN, 1)) - start;
  const share = (time) => ((time - start) / length) * 100;

  const lineEnds = [];
  const bars = trips
    .filter((trip) => trip.startDate && trip.endDate)
    .map((trip) => ({ trip, left: share(Date.parse(trip.startDate)), right: share(Date.parse(trip.endDate) + DAY_MS) }))
    .filter(({ left, right }) => right > 0 && left < 100)
    .sort((a, b) => a.left - b.left)
    .map((bar) => {
      const left = Math.max(0, bar.left);
      const free = lineEnds.findIndex((end) => end <= left);
      const line = free === -1 ? lineEnds.length : free;
      lineEnds[line] = Math.max(bar.right, left + LABEL_SHARE);
      return { ...bar, left, width: Math.min(100, bar.right) - left, line };
    });
  return {
    months: months.map((month) => ({ month, left: share(toTime(month)) })),
    bars,
    lines: lineEnds.length,
    now: share(Date.parse(toDateInputValue(today)))
  };
}

/** The year ahead, with each trip where it falls. */
export default function TripCalendar({ trips }) {
  const { months, bars, lines, now } = useMemo(() => layOut(trips, new Date()), [trips]);
  if (bars.length === 0) return null;

  return (
    <section className="trip-calendar">
      <h2>Your year ahead</h2>
      <div className="trip-calendar-scroll">
        <div className="trip-calendar-sheet" style={{ "--lines": lines }}>
          {months.map(({ month, left }, index) => (
            <span key={left} className="trip-calendar-month" style={{ left: `${left}%` }}>
              {month.toLocaleDateString("en-US", { month: "short" })}
              {(index === 0 || month.getMonth() === 0) && ` ${month.getFullYear()}`}
            </span>
          ))}
          <span className="trip-calendar-now" style={{ left: `${now}%` }}>Today</span>
          {bars.map(({ trip, left, width, line }) => (
            <Link
              key={trip.id}
              to={`/trip/${trip.id}`}
              className={left > 100 - LABEL_SHARE ? "trip-calendar-trip is-late" : "trip-calendar-trip"}
              style={{ left: `${left}%`, "--share": width, "--line": line }}
            >
              <span className="trip-calendar-bar" />
              <span className="trip-calendar-words">
                <TripPhoto trip={trip} width={330} />
                <strong>{trip.destination}</strong>
                <span>{trip.dates.replace(/, \d{4}/g, "")}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
