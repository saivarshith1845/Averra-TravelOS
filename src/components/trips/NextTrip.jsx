import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import PlacePhoto from "../PlacePhoto";
import TripPhoto from "./TripPhoto";
import { photoAt } from "../../lib/photos.js";
import { dayPhotos } from "../../lib/pictures.js";
import { daysUntil, splitTripDay } from "../../lib/tripUtils.js";
import { useGuide, useTripDays } from "../../lib/useGuide.js";

const DAYS_SHOWN = 4;
const NO_DAYS = [];

/** Where the traveler is in a trip: before it, or on one of its days. */
function readProgress(trip) {
  const before = daysUntil(trip.startDate);
  if (Number.isNaN(before)) return { count: null, firstDay: 0 };
  if (before > 0) return { count: before, text: before === 1 ? "day to go" : "days to go", firstDay: 0 };
  return { count: 1 - before, text: `of ${trip.durationDays} days`, isOngoing: true, firstDay: -before };
}

/** The next trip: its photo and countdown beside its first few days. */
export default function NextTrip({ trip, heading: Heading = "h2", menu }) {
  const guide = useGuide(trip);
  const progress = readProgress(trip);
  const plans = useTripDays(trip.days || NO_DAYS, guide);
  const days = useMemo(
    () =>
      (trip.days || []).slice(progress.firstDay, progress.firstDay + DAYS_SHOWN).map((day, offset) => {
        const index = progress.firstDay + offset;
        return { day, index, date: splitTripDay(trip.startDate, index), photo: dayPhotos(plans[index], 1)[0] };
      }),
    [trip, plans, progress.firstDay]
  );

  return (
    <article className="next-trip">
      <Link className="next-trip-photo" to={`/trip/${trip.id}`} tabIndex={-1} aria-hidden="true">
        <TripPhoto trip={trip} width={1280} main />
      </Link>
      <div className="next-trip-words">
        {progress.count !== null && (
          <p className="next-trip-count">
            <strong>{progress.isOngoing ? `Day ${progress.count}` : progress.count}</strong> {progress.text}
          </p>
        )}
        <Heading>{trip.title}</Heading>
        <p className="next-trip-meta">{trip.dates}, {trip.travelers}</p>
        <div className="dest-actions">
          <Link className="button-primary" to={`/trip/${trip.id}`}>Open the plan</Link>
          {menu}
        </div>
      </div>
      {days.length > 0 && (
        <ol className="next-trip-days">
          {days.map(({ day, index, date, photo }) => (
            <li key={index}>
              <Link to={`/trip/${trip.id}?day=${index + 1}`}>
                {photo ? <PlacePhoto src={photoAt(photo.url, 330)} /> : <span className="next-trip-blank" />}
                <span>
                  <span>{date ? `${date.weekday} ${date.day} ${date.month}` : `Day ${index + 1}`}</span>
                  <strong>{day.title || "Nothing planned yet"}</strong>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
