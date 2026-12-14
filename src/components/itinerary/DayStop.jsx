import React, { useRef, useState } from "react";
import { ArrowDown, ArrowUp, CalendarDays, Copy, GripVertical, Pencil, Shuffle, Trash2 } from "lucide-react";
import ActionMenu from "../ActionMenu";
import AlternativesDialog from "./AlternativesDialog";
import CaptionedPhoto from "../CaptionedPhoto";
import PlaceFacts from "../PlaceFacts";
import { splitTime } from "../../lib/dayPlan.js";
import { parseAmount, splitTripDay } from "../../lib/tripUtils.js";

const mapsUrl = (activity, destination) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activity.name}, ${activity.location || destination}`)}`;

/** One stop of a day. `edit` holds what the owner can do with it; without it the stop is read-only. */
export default function DayStop({ stop, leg, isLead, isSelected, trip, guide, edit, onPoint }) {
  const { activity, place, kind, number, index, photo, caption } = stop;
  const ref = useRef(null);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [isOver, setIsOver] = useState(false);
  const { clock, period } = splitTime(activity.time);
  const cost = parseAmount(activity.cost);
  const { name } = activity;
  const classes = ["stop", `is-${kind}`, photo && "has-photo", isLead && photo && "is-lead", isSelected && "is-selected", isOver && "is-over", edit?.isDragged && "is-dragging"];

  return (
    <li
      ref={ref}
      id={activity.id}
      className={classes.filter(Boolean).join(" ")}
      onPointerEnter={() => onPoint(activity.id)}
      onPointerLeave={() => onPoint(null)}
      onDragOver={(event) => {
        if (!edit?.canDrop) return;
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        edit?.onDrop();
      }}
    >
      {leg && <p className={leg.isWalk ? "stop-leg is-walk" : "stop-leg"}>{leg.text}</p>}
      <p className="stop-time">
        <strong>{clock}</strong> {period}
      </p>
      <span className="stop-mark" aria-hidden="true">{number}</span>

      <div className="stop-card">
        {photo && <CaptionedPhoto className="stop-photo" url={photo.url} width={isLead ? 1280 : 960} caption={caption} />}
        <div className="stop-words">
          <h4>{name}</h4>
          <PlaceFacts facts={place?.facts} />
          {activity.description && <p>{activity.description}</p>}
          {activity.notes && activity.notes !== activity.description && <p className="stop-note">{activity.notes}</p>}
          <p className="stop-details">
            {activity.duration && kind !== "base" && <span>Allow {activity.duration}</span>}
            {cost > 0 && <span>${cost.toLocaleString("en-US")}</span>}
            <a href={mapsUrl(activity, trip.destination)} target="_blank" rel="noopener noreferrer">Directions</a>
            {place?.website && <a href={place.website} target="_blank" rel="noopener noreferrer">Website</a>}
          </p>
        </div>

        {edit && (
          <div className="stop-tools">
            <span
              className="stop-grip"
              draggable
              title="Drag to reorder, or onto a date to move it"
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", name);
                event.dataTransfer.setDragImage(ref.current, 24, 24);
                edit.onDragStart();
              }}
              onDragEnd={edit.onDragEnd}
            >
              <GripVertical size={18} aria-hidden="true" />
            </span>
            <ActionMenu
              label={`Change ${name}`}
              items={[
                { label: "Edit", icon: Pencil, onSelect: edit.onEdit },
                { label: "Swap for something else", icon: Shuffle, onSelect: () => setShowAlternatives(true) },
                { label: "Duplicate", icon: Copy, onSelect: edit.onDuplicate },
                { label: "Move up", icon: ArrowUp, onSelect: () => edit.onMove(-1), isDisabled: index === 0 },
                { label: "Move down", icon: ArrowDown, onSelect: () => edit.onMove(1), isDisabled: index === edit.count - 1 },
                { label: "Remove", icon: Trash2, onSelect: edit.onDelete, isDanger: true },
                trip.days.length > 1 && { heading: "Move to another day" },
                ...trip.days.flatMap((day, dayIndex) => {
                  if (dayIndex === edit.dayIndex) return [];
                  const date = splitTripDay(trip.startDate, dayIndex);
                  return [{ label: date ? `${date.weekday} ${date.day} ${date.month}` : `Day ${dayIndex + 1}`, icon: CalendarDays, onSelect: () => edit.onMoveToDay(dayIndex) }];
                })
              ]}
            />
          </div>
        )}
      </div>

      {showAlternatives && (
        <AlternativesDialog
          activity={activity}
          place={place}
          trip={trip}
          guide={guide}
          onChoose={(changes) => {
            edit.onChange({ ...activity, ...changes });
            setShowAlternatives(false);
          }}
          onClose={() => setShowAlternatives(false)}
        />
      )}
    </li>
  );
}
