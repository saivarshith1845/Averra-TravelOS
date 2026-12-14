import React, { useEffect, useState } from "react";
import PhotoFrame from "./PhotoFrame";
import WorldMap, { MapPlace } from "./WorldMap";
import { photoAt } from "../lib/photos.js";
import { pluralize } from "../lib/tripDraft.js";
import { formatDateRange, formatTripDay } from "../lib/tripUtils.js";
import { getDestinations, getPlaces } from "../services/catalogService.js";

const OVERVIEW = { latitude: 20, longitude: 10 };

const COUNTED = [
  ["Things to do", ["sight", "activity"]],
  ["Places to eat", ["food"]],
  ["Places to stay", ["stay"]]
];

/** How many places the guide to a destination has, or null until they've loaded. */
function usePlaceCounts(destination) {
  const [counts, setCounts] = useState(null);
  const id = destination && !destination.isCountryView ? destination.id : null;

  useEffect(() => {
    setCounts(null);
    if (!id) return undefined;
    let isCurrent = true;
    getPlaces(id)
      .then((places) => {
        const found = COUNTED.map(([label, kinds]) => [label, places.filter((place) => kinds.includes(place.kind)).length]);
        if (isCurrent) setCounts(found.filter(([, count]) => count > 0));
      })
      .catch(() => {}); // the plan works without these
    return () => {
      isCurrent = false;
    };
  }, [id]);

  return counts;
}

/** Usual weather in the month the trip starts. */
function describeWeather(destination, startDate) {
  const month = Number(startDate?.split("-")[1]);
  const usual = destination?.climate?.[month - 1];
  if (!usual) return null;
  const name = new Date(2000, month - 1).toLocaleDateString("en-US", { month: "long" });
  return [`Usually in ${name}`, `${usual.low} to ${usual.high} °C`];
}

const shortDay = (startDate, offset) => formatTripDay(startDate, offset).replace(/, \d{4}$/, "");

/** The trip so far, drawn as it's filled in: where it goes on the map, and a stop for each day. */
export default function TripPreview({ destination, startDate, endDate, dayCount, travelers, isPlanning, onPick }) {
  const counts = usePlaceCounts(destination);
  const facts = [["Travelers", travelers], describeWeather(destination, startDate), ...(counts || [])].filter(Boolean);

  return (
    <aside className="trip-preview" aria-label="Your trip so far">
      <div className="trip-preview-map">
        <WorldMap className={destination ? "is-zooming" : "is-zooming is-overview"} focus={destination || OVERVIEW}>
          {getDestinations().map((place) => (
            <MapPlace
              key={place.id}
              place={place}
              isQuiet={place.id !== destination?.id}
              isActive={place.id === destination?.id}
              onPick={() => onPick(place)}
            />
          ))}
          {destination?.isCountryView && <MapPlace place={destination} isActive />}
        </WorldMap>
        {destination?.image && <PhotoFrame src={photoAt(destination.image, 500)} />}
      </div>

      <div className={destination?.image ? "trip-preview-words has-photo" : "trip-preview-words"}>
        <h2 key={destination?.id}>{destination ? destination.name : "Your trip"}</h2>
        <p>
          {destination
            ? formatDateRange(startDate, endDate)
            : "Pick a place on the map, choose a photo, or type a city or country."}
        </p>

        {dayCount > 0 && (
          <div className={isPlanning ? "day-line is-planning" : "day-line"}>
            <ol aria-hidden="true">{Array.from({ length: dayCount }, (_, index) => <li key={index} />)}</ol>
            <p>
              <span>{shortDay(startDate, 0)}</span>
              <strong>{pluralize(dayCount, "day")}</strong>
              <span>{shortDay(startDate, dayCount - 1)}</span>
            </p>
          </div>
        )}

        {destination && (
          <dl>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </aside>
  );
}
