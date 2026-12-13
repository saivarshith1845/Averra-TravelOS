import React, { useState } from "react";
import Dialog from "../Dialog.jsx";
import { parseAmount } from "../../lib/tripUtils.js";

const CATEGORIES = ["Sightseeing", "Food", "Culture", "Nature", "Shopping", "Nightlife", "Adventure", "Transport"];

const EMPTY = { name: "", time: "10:00 AM", duration: "2 hours", category: CATEGORIES[0], location: "", cost: "", description: "", notes: "" };

/** Adds an activity, or edits the one passed in. */
export default function ActivityEditor({ activity, onSave, onClose }) {
  const [form, setForm] = useState(() => ({ ...EMPTY, ...activity, cost: activity?.cost || "" }));
  const categories = CATEGORIES.includes(form.category) ? CATEGORIES : [form.category, ...CATEGORIES];

  const field = (key) => ({
    value: form[key],
    onChange: (event) => setForm({ ...form, [key]: event.target.value })
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = form.name.trim();
    if (!name) return;
    const description = form.description.trim();
    onSave({
      ...form,
      id: form.id || `act_${crypto.randomUUID()}`,
      name,
      title: name,
      description,
      desc: description,
      notes: form.notes.trim(),
      cost: parseAmount(form.cost) ?? 0,
      is_custom: true
    });
  };

  return (
    <Dialog title={activity ? "Edit activity" : "Add an activity"} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <label>
          Name
          <input type="text" required autoFocus {...field("name")} />
        </label>
        <div className="dialog-row">
          <label>
            Start time
            <input type="text" {...field("time")} />
          </label>
          <label>
            Duration
            <input type="text" {...field("duration")} />
          </label>
        </div>
        <label>
          Location or address
          <input type="text" {...field("location")} />
        </label>
        <div className="dialog-row">
          <label>
            Category
            <select {...field("category")}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label>
            Cost in USD (optional)
            <input type="number" min="0" step="any" {...field("cost")} />
          </label>
        </div>
        <label>
          Description
          <textarea rows={2} {...field("description")} />
        </label>
        <label>
          Notes
          <input type="text" {...field("notes")} />
        </label>
        <div className="dialog-actions">
          <button type="button" className="button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button-primary">{activity ? "Update activity" : "Add activity"}</button>
        </div>
      </form>
    </Dialog>
  );
}
