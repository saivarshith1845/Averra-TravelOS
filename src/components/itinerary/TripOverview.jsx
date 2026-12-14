import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import DestinationMap from "../DestinationMap";
import CaptionedPhoto from "../CaptionedPhoto";
import PlacePhoto from "../PlacePhoto";
import PlacesCredit from "../PlacesCredit";
import { dayPhotos } from "../../lib/pictures.js";
import { photoAt } from "../../lib/photos.js";
import { pluralize } from "../../lib/tripDraft.js";
import { splitTripDay } from "../../lib/tripUtils.js";
import { useTripDays } from "../../lib/useGuide.js";

function describeSeason(destination, startDate) {
  const month = Number(startDate?.split("-")[1]);
  const usual = destination?.climate?.[month - 1];
  if (!usual) return null;
  const name = new Date(2000, month - 1).toLocaleDateString("en-US", { month: "long" });
  return { name, ...usual };
}

function DayTile({ day, index, startDate, plan, onOpen }) {
  const photos = dayPhotos(plan);
  const date = splitTripDay(startDate, index);
  const names = plan.stops.map((stop) => stop.activity.name);

  return (
    <li className="day-tile">
      <button type="button" onClick={onOpen}>
        {photos.length > 0 && (
          <span className="day-tile-photos" data-count={photos.length}>
            {photos.map(({ url, caption }) => <CaptionedPhoto key={url} url={url} width={960} caption={caption} />)}
          </span>
        )}
        <span className="day-tile-words">
          <span className="day-tile-date">{date ? `${date.longWeekday}, ${date.day} ${date.longMonth}` : `Day ${index + 1}`}</span>
          <strong>{day.title || "Nothing planned yet"}</strong>
          <span className="day-tile-stops">{names.length ? names.join(", ") : "Open this day to add to it."}</span>
        </span>
      </button>
    </li>
  );
}

/** Every day at a glance, where they are on the map, and what's worth knowing before leaving. */
export default function TripOverview({ trip, guide, cost, onOpenDay, isReadOnly }) {
  const { destination } = guide;
  const days = useTripDays(trip.days, guide);
  const allStops = days.flatMap((day) => day.stops);
  const pins = useMemo(
    () =>
      days.flatMap(({ stops }, dayIndex) =>
        stops
          .filter((stop) => stop.place)
          .map(({ activity, place }) => ({ id: activity.id, dayIndex, name: place.name, latitude: place.latitude, longitude: place.longitude, label: dayIndex + 1 }))
      ),
    [days]
  );
  const openPin = useMemo(() => (id) => onOpenDay(pins.find((pin) => pin.id === id).dayIndex), [pins, onOpenDay]);

  const season = describeSeason(destination, trip.startDate);
  const stay = allStops.find((stop) => stop.place?.kind === "stay")?.place;
  const meals = allStops.filter((stop) => stop.kind === "meal").length;
  const visits = allStops.filter((stop) => stop.kind === "visit").length;

  return (
    <div className="trip-overview">
      <ol className="day-tiles" data-count={trip.days.length}>
        {trip.days.map((day, index) => (
          <DayTile key={index} day={day} index={index} startDate={trip.startDate} plan={days[index]} onOpen={() => onOpenDay(index)} />
        ))}
      </ol>

      <section className="trip-facts">
        {pins.length > 0 && (
          <DestinationMap
            latitude={guide.base.latitude}
            longitude={guide.base.longitude}
            places={pins}
            onSelect={openPin}
            destinationName={trip.destination}
          />
        )}
        <div className="trip-facts-words">
          <h2>Before you go</h2>
          {season && (
            <div className="trip-fact">
              <h3>{season.name} in {destination.name}</h3>
              <p>
                Usually {season.low} to {season.high} °C{season.rain != null && `, with about ${season.rain} mm of rain over the month`}.
              </p>
            </div>
          )}
          <div className="trip-fact">
            <h3>Where you're staying</h3>
            {stay ? (
              <div className="trip-stay">
                {stay.photo && <PlacePhoto src={photoAt(stay.photo.url, 330)} />}
                <p>
                  <strong>{stay.name}</strong>
                  {stay.address}
                </p>
              </div>
            ) : (
              <p>
                No hotel in the plan yet.{" "}
                {!isReadOnly && destination && !destination.isCountryView && (
                  <Link to={`/hotels?destination=${destination.id}`}>See hotels in {destination.name}</Link>
                )}
              </p>
            )}
          </div>
          <div className="trip-fact">
            <h3>What's planned</h3>
            <p>
              {pluralize(visits, "place")} to see and {pluralize(meals, "meal")} out
              {cost > 0 && `, with about $${cost.toLocaleString("en-US")} of costs entered so far`}.
            </p>
          </div>
        </div>
      </section>
      <PlacesCredit places={[...new Set([...allStops.flatMap((stop) => [stop.place, stop.from]), ...days.map((day) => day.spare?.from)].filter(Boolean))]} />
    </div>
  );
}
