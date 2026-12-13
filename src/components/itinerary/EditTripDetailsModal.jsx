import React, { useState } from "react";
import Dialog from "../Dialog.jsx";
import { pluralize, TRAVEL_STYLES } from "../../lib/tripDraft.js";
import { countTripDays, parseAmount } from "../../lib/tripUtils.js";

export default function EditTripDetailsModal({ trip, onSave, onClose }) {
  const [form, setForm] = useState({
    title: trip.title,
    startDate: trip.startDate,
    endDate: trip.endDate,
    travelers: trip.travelers,
    budget: trip.budget ?? "",
    interests: trip.interests
  });
  const dayCount = countTripDays(form.startDate, form.endDate);
  const removedDays = trip.days.length - dayCount;

  const set = (changes) => setForm({ ...form, ...changes });
  const toggleInterest = (style) =>
    set({
      interests: form.interests.includes(style)
        ? form.interests.filter((item) => item !== style)
        : [...form.interests, style]
    });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (dayCount === 0 || !form.title.trim()) return;
    onSave(
      {
        title: form.title.trim(),
        startDate: form.startDate,
        endDate: form.endDate,
        travelers: Math.max(1, Number(form.travelers) || 1),
        budget: parseAmount(form.budget),
        interests: form.interests,
        travelStyle: form.interests[0] || trip.travelStyle
      },
      dayCount
    );
  };

  return (
    <Dialog title="Edit trip details" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <label>
          Trip name
          <input type="text" required value={form.title} onChange={(event) => set({ title: event.target.value })} />
        </label>
        <div className="dialog-row">
          <label>
            Start date
            <input type="date" required value={form.startDate} onChange={(event) => set({ startDate: event.target.value })} />
          </label>
          <label>
            End date
            <input
              type="date"
              required
              min={form.startDate}
              value={form.endDate}
              onChange={(event) => set({ endDate: event.target.value })}
            />
          </label>
        </div>
        {dayCount > 0 && removedDays > 0 && (
          <p className="form-error" role="alert">
            This shortens the trip. The last {pluralize(removedDays, "day")} will be removed, with everything planned in them.
          </p>
        )}
        <div className="dialog-row">
          <label>
            Travelers
            <input
              type="number"
              min="1"
              max="30"
              required
              value={form.travelers}
              onChange={(event) => set({ travelers: event.target.value })}
            />
          </label>
          <label>
            Budget in USD (optional)
            <input type="number" min="0" step="any" value={form.budget} onChange={(event) => set({ budget: event.target.value })} />
          </label>
        </div>
        <fieldset className="choice-field">
          <legend>Interests</legend>
          <div className="filter-row">
            {TRAVEL_STYLES.map((style) => (
              <button
                key={style}
                type="button"
                aria-pressed={form.interests.includes(style)}
                onClick={() => toggleInterest(style)}
              >
                {style}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="dialog-actions">
          <button type="button" className="button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button-primary" disabled={dayCount === 0}>Update details</button>
        </div>
      </form>
    </Dialog>
  );
}
