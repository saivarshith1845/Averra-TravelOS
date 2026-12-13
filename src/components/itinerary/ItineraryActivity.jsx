import React, { useState } from "react";
import { ArrowDown, ArrowUp, Copy, GripVertical, Pencil, RefreshCw, Trash2 } from "lucide-react";
import AlternativesDialog from "./AlternativesDialog";
import { parseAmount } from "../../lib/tripUtils.js";

const mapsUrl = (activity, trip) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activity.name}, ${activity.location || trip.destination}`)}`;

export default function ItineraryActivity({
  activity,
  index,
  activityCount,
  dayIndex,
  trip,
  isDragging,
  onDragStart,
  onDragEnd,
  onDrop,
  onEdit,
  onChange,
  onDelete,
  onDuplicate,
  onMove,
  onMoveToDay
}) {
  const [showAlternatives, setShowAlternatives] = useState(false);
  const cost = parseAmount(activity.cost);
  const { name } = activity;

  return (
    <li
      className={isDragging ? "trip-activity is-dragging" : "trip-activity"}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
    >
      <GripVertical className="trip-activity-grip" size={18} aria-hidden="true" />
      <p className="trip-activity-time">
        {activity.time}
        {activity.duration && <span>{activity.duration}</span>}
      </p>
      <div className="trip-activity-body">
        <h3>{name}</h3>
        {activity.description && <p>{activity.description}</p>}
        {activity.notes && activity.notes !== activity.description && <p>{activity.notes}</p>}
        <p className="guide-address">
          {activity.location && (
            <a href={mapsUrl(activity, trip)} target="_blank" rel="noopener noreferrer">{activity.location}</a>
          )}
          {cost > 0 && <span>${cost.toLocaleString("en-US")}</span>}
        </p>
      </div>
      <div className="trip-activity-actions">
        <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label={`Move ${name} up`} title="Move up">
          <ArrowUp size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={index === activityCount - 1}
          aria-label={`Move ${name} down`}
          title="Move down"
        >
          <ArrowDown size={16} aria-hidden="true" />
        </button>
        <button type="button" onClick={onEdit} aria-label={`Edit ${name}`} title="Edit">
          <Pencil size={16} aria-hidden="true" />
        </button>
        <button type="button" onClick={onDuplicate} aria-label={`Duplicate ${name}`} title="Duplicate">
          <Copy size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setShowAlternatives(true)}
          aria-label={`Suggest something else for ${name}`}
          title="Suggest something else"
        >
          <RefreshCw size={16} aria-hidden="true" />
        </button>
        <button type="button" onClick={onDelete} aria-label={`Delete ${name}`} title="Delete">
          <Trash2 size={16} aria-hidden="true" />
        </button>
        {trip.days.length > 1 && (
          <select
            value={dayIndex}
            aria-label={`Move ${name} to another day`}
            onChange={(event) => onMoveToDay(Number(event.target.value))}
          >
            {trip.days.map((day, position) => (
              <option key={day.day} value={position}>Day {day.day}</option>
            ))}
          </select>
        )}
      </div>

      {showAlternatives && (
        <AlternativesDialog
          activity={activity}
          trip={trip}
          onChoose={(suggestion) => {
            onChange({ ...activity, ...suggestion });
            setShowAlternatives(false);
          }}
          onClose={() => setShowAlternatives(false)}
        />
      )}
    </li>
  );
}
