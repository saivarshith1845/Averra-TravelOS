import React, { useCallback, useMemo, useState } from "react";
import { ExternalLink, Plus, RefreshCw, Trash2 } from "lucide-react";
import ActionMenu from "../ActionMenu";
import DayStop from "./DayStop";
import DestinationMap from "../DestinationMap";
import CaptionedPhoto from "../CaptionedPhoto";
import PhotoCards from "../PhotoCards";
import PlacePhoto from "../PlacePhoto";
import PlacesCredit from "../PlacesCredit";
import { describeDay, splitDay, toPins } from "../../lib/dayPlan.js";
import { describeLeg, directionsUrl, distanceKm } from "../../lib/geo.js";
import { scrollBehavior } from "../../lib/motion.js";
import { photoAt } from "../../lib/photos.js";
import { dayPhotos, photosForPlaces } from "../../lib/pictures.js";
import { sumCosts } from "../../lib/tripDraft.js";
import { splitTripDay } from "../../lib/tripUtils.js";
import { useTripDays } from "../../lib/useGuide.js";

const NEARBY_COUNT = 8;
const NEARBY_KM = 6;

/** Places from the guide near the day's stops that the trip doesn't go to yet. */
function findNearby(places, usedIds, stops) {
  const visited = stops.filter((stop) => stop.place).map((stop) => stop.place);
  if (visited.length === 0) return places.filter((place) => place.kind !== "stay" && !usedIds.has(place.id)).slice(0, NEARBY_COUNT);
  return places
    .filter((place) => place.kind !== "stay" && !usedIds.has(place.id))
    .map((place) => ({ place, km: Math.min(...visited.map((stop) => distanceKm(stop, place))) }))
    .filter(({ km }) => km <= NEARBY_KM)
    .sort((a, b) => Number(Boolean(b.place.photo)) - Number(Boolean(a.place.photo)) || a.km - b.km)
    .slice(0, NEARBY_COUNT)
    .map(({ place }) => place);
}

/** One day: its stops along a timeline, beside a map of the way between them. `edit` is missing on shared trips. */
export default function DayPlan({ trip, dayIndex, guide, usedIds, edit, onOpenDay }) {
  const [selectedId, setSelectedId] = useState(null);
  const [pointedId, setPointedId] = useState(null);
  const day = trip.days[dayIndex];
  const { places, sights, base } = guide;

  const days = useTripDays(trip.days, guide);
  const { stops } = days[dayIndex];
  const pins = useMemo(() => toPins(stops), [stops]);
  const nearby = useMemo(() => {
    if (!edit) return [];
    if (places.length > 0) return findNearby(places, usedIds, stops);
    return sights.filter((sight) => !usedIds.has(sight.id)).slice(0, NEARBY_COUNT);
  }, [edit, places, sights, usedIds, stops]);
  const nearbyPhotos = useMemo(() => photosForPlaces(nearby, guide.pictures), [nearby, guide.pictures]);
  const date = splitTripDay(trip.startDate, dayIndex);
  const cost = sumCosts(day.activities);
  const summary = [day.summary, describeDay(stops.filter((stop) => stop.place && stop.kind !== "base").map((stop) => stop.place), base)].filter(Boolean)[0];
  const leadId = stops.find((stop) => stop.kind === "visit" && stop.photo)?.activity.id;
  const next = trip.days[dayIndex + 1];
  const nextDate = splitTripDay(trip.startDate, dayIndex + 1);
  const [nextPhoto] = next ? dayPhotos(days[dayIndex + 1], 1) : [];

  // Without places to put on a map, a sight that isn't on this day yet takes its spot
  const onThisDay = new Set(stops.flatMap((stop) => [stop.place?.id, stop.from?.id]));
  const otherSights = pins.length === 0 ? guide.pictures.sights.filter((sight) => !onThisDay.has(sight.id)) : [];
  const view = otherSights.filter((sight) => sight.theme === "nature")[dayIndex] || otherSights[0];

  const selectFromMap = useCallback((id) => {
    setSelectedId(id);
    document.getElementById(id)?.scrollIntoView({ block: "center", behavior: scrollBehavior() });
  }, []);

  const legTo = (stop) => {
    const from = stops.slice(0, stop.index).findLast((earlier) => earlier.place);
    return from && stop.place && stop.index - from.index === 1 ? describeLeg(from.place, stop.place) : null;
  };

  return (
    <div className="day-plan">
      <div className="day-plan-main">
        <section className="day-plan-words" aria-label={day.date}>
          <header className="day-plan-header">
            <p className="day-plan-date">{date ? `${date.longWeekday}, ${date.day} ${date.longMonth}` : `Day ${dayIndex + 1}`}</p>
            {edit ? (
              <textarea
                className="day-plan-title"
                rows={1}
                value={day.title}
                placeholder="Name this day"
                aria-label="Title for this day"
                onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
                onChange={(event) => edit.onChange({ title: event.target.value })}
              />
            ) : (
              <h2 className="day-plan-title">{day.title}</h2>
            )}
            {summary && <p className="day-plan-summary">{summary}</p>}
            {edit ? (
              <textarea
                className="day-plan-notes"
                rows={1}
                value={day.notes}
                placeholder="Add a note for this day"
                aria-label="Notes for this day"
                onChange={(event) => edit.onChange({ notes: event.target.value })}
              />
            ) : (
              day.notes && <p className="day-plan-notes">{day.notes}</p>
            )}
            {edit && (
              <ActionMenu
                className="day-plan-menu"
                label="Change this day"
                items={[
                  { label: "Re-plan this day", icon: RefreshCw, onSelect: edit.onReplan },
                  edit.onDelete && { label: "Remove this day", icon: Trash2, onSelect: edit.onDelete, isDanger: true }
                ]}
              />
            )}
          </header>

          {splitDay(stops).map((section, sectionIndex) => (
            <section key={`${section.name}-${sectionIndex}`} className="day-part">
              <h3>{section.name}</h3>
              <ol>
                {section.stops.map((stop) => (
                  <DayStop
                    key={stop.activity.id}
                    stop={stop}
                    leg={legTo(stop)}
                    isLead={stop.activity.id === leadId}
                    isSelected={stop.activity.id === selectedId}
                    trip={trip}
                    guide={guide}
                    edit={edit?.forStop(stop.index)}
                    onPoint={setPointedId}
                  />
                ))}
              </ol>
            </section>
          ))}
          {stops.length === 0 && (
            <p className="day-plan-empty">
              {edit ? "Nothing planned yet. Pick a place below, or add something of your own." : "Nothing planned."}
            </p>
          )}

          <div className="day-plan-actions">
            {edit && (
              <button type="button" className="button-secondary" onClick={edit.onAdd}>
                <Plus size={16} aria-hidden="true" /> Add something of your own
              </button>
            )}
            {pins.length > 1 && (
              <a className="button-secondary" href={directionsUrl(pins)} target="_blank" rel="noopener noreferrer">
                Open the route in Google Maps <ExternalLink size={15} aria-hidden="true" />
              </a>
            )}
            {cost > 0 && <p>${cost.toLocaleString("en-US")} planned today</p>}
          </div>
        </section>

        {pins.length > 0 && (
          <DestinationMap
            latitude={base.latitude}
            longitude={base.longitude}
            places={pins}
            hasRoute
            selectedId={selectedId}
            pointedId={pointedId}
            onSelect={selectFromMap}
            destinationName={`${day.date}: ${day.title}`}
          />
        )}
        {view && <CaptionedPhoto className="day-view" url={view.photo.url} width={960} caption={view.name} />}
      </div>

      {nearby.length > 0 && (
        <section className="day-nearby">
          <h3>
            {places.length === 0 ? `Sights to add from ${trip.destination}` : stops.some((stop) => stop.place) ? "Close by, and not in your trip yet" : `From our guide to ${trip.destination}`}
          </h3>
          <PhotoCards places={nearby} photos={nearbyPhotos} onPick={edit.onAddPlace} labelFor={(place) => `Add ${place.name} to this day`} />
        </section>
      )}

      <PlacesCredit places={[...new Set([...stops.flatMap((stop) => [stop.place, stop.from]), view, ...nearby, ...[...nearbyPhotos.values()].map((shown) => shown?.from)].filter(Boolean))]} />

      {next && (
        <button type="button" className="next-day" onClick={() => onOpenDay(dayIndex + 1)}>
          {nextPhoto && <PlacePhoto src={photoAt(nextPhoto.url, 1280)} />}
          <span>
            <span>{nextDate ? `${nextDate.longWeekday}, ${nextDate.day} ${nextDate.longMonth}` : "Next day"}</span>
            <strong>{next.title || "Nothing planned yet"}</strong>
          </span>
        </button>
      )}
    </div>
  );
}
