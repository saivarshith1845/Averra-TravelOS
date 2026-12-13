import React, { useState } from "react";
import { Plus, RefreshCw, Trash2 } from "lucide-react";
import AiRequestDialog from "./AiRequestDialog";
import ItineraryActivity from "./ItineraryActivity";
import { moveItem, sumCosts } from "../../lib/tripDraft.js";
import { normalizeDays } from "../../lib/starterItinerary.js";
import { aiItineraryService } from "../../services/aiItineraryService.js";

export default function ItineraryDay({
  day,
  dayIndex,
  trip,
  onChange,
  onDelete,
  onOpenActivity,
  onActivitiesChange,
  onMoveToDay
}) {
  const [isReplanOpen, setIsReplanOpen] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const { activities } = day;
  const cost = sumCosts(activities);

  const replanDay = async (request) => {
    const planned = await aiItineraryService.planDay({
      destination: trip.destination,
      country: trip.country,
      day_number: day.day,
      travelers: trip.travelers,
      travel_style: trip.travelStyle,
      interests: trip.interests,
      custom_request: request,
      avoid: trip.days.flatMap((item) => item.activities.map((activity) => activity.name))
    });
    if (!planned) return false;
    const [normalized] = normalizeDays([{ activities: planned }], { name: trip.destination });
    onChange({ activities: normalized.activities.map((item) => ({ ...item, id: `act_${crypto.randomUUID()}` })) });
    return true;
  };

  const handleDrop = (targetIndex) => {
    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      onActivitiesChange((items) => moveItem(items, draggedIndex, targetIndex));
    }
    setDraggedIndex(null);
  };

  return (
    <section className="trip-day" id={`day-${day.day}`} aria-label={`Day ${day.day}`}>
      <div className="trip-day-side">
        <h2>Day {day.day}</h2>
        <p>{day.date}</p>
        {cost > 0 && <p>${cost.toLocaleString("en-US")} planned</p>}
        <div className="guide-actions">
          <button
            type="button"
            onClick={() => setIsReplanOpen(true)}
            aria-label={`Re-plan day ${day.day} with AI`}
            title="Re-plan this day with AI"
          >
            <RefreshCw size={17} aria-hidden="true" />
          </button>
          {onDelete && (
            <button type="button" onClick={onDelete} aria-label={`Delete day ${day.day}`} title="Delete this day">
              <Trash2 size={17} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div>
        <input
          className="trip-day-title"
          value={day.title}
          placeholder="Name this day"
          aria-label={`Title for day ${day.day}`}
          onChange={(event) => onChange({ title: event.target.value })}
        />
        <textarea
          className="trip-day-notes"
          value={day.notes}
          rows={1}
          placeholder="Add notes"
          aria-label={`Notes for day ${day.day}`}
          onChange={(event) => onChange({ notes: event.target.value })}
        />
        <ol className="trip-activities">
          {activities.map((activity, index) => (
            <ItineraryActivity
              key={activity.id}
              activity={activity}
              index={index}
              activityCount={activities.length}
              dayIndex={dayIndex}
              trip={trip}
              isDragging={draggedIndex === index}
              onDragStart={() => setDraggedIndex(index)}
              onDragEnd={() => setDraggedIndex(null)}
              onDrop={() => handleDrop(index)}
              onEdit={() => onOpenActivity(index)}
              onChange={(updated) =>
                onActivitiesChange((items) => items.map((item, position) => (position === index ? updated : item)))
              }
              onDelete={() => onActivitiesChange((items) => items.filter((_, position) => position !== index))}
              onDuplicate={() =>
                onActivitiesChange((items) => {
                  const copy = { ...activity, id: `act_${crypto.randomUUID()}` };
                  return [...items.slice(0, index + 1), copy, ...items.slice(index + 1)];
                })
              }
              onMove={(offset) => onActivitiesChange((items) => moveItem(items, index, index + offset))}
              onMoveToDay={(targetDay) => onMoveToDay(index, targetDay)}
            />
          ))}
        </ol>
        {activities.length === 0 && <p className="dest-text">Nothing planned yet.</p>}
        <button type="button" className="button-secondary" onClick={() => onOpenActivity()}>
          <Plus size={16} aria-hidden="true" /> Add an activity
        </button>
      </div>

      {isReplanOpen && (
        <AiRequestDialog
          title={`Re-plan day ${day.day}`}
          description="AI replaces this day's activities. The other days stay as they are."
          submitLabel="Re-plan day"
          onSubmit={replanDay}
          onClose={() => setIsReplanOpen(false)}
        />
      )}
    </section>
  );
}
