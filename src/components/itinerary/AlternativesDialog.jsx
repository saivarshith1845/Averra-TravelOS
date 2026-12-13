import React, { useEffect, useState } from "react";
import Dialog from "../Dialog.jsx";
import { aiItineraryService, AiLimitError } from "../../services/aiItineraryService.js";
import { parseAmount } from "../../lib/tripUtils.js";

/** Keeps only the fields a suggestion may replace. */
const toActivityChanges = (suggestion, activity) => ({
  name: suggestion.name,
  title: suggestion.name,
  description: suggestion.description || "",
  desc: suggestion.description || "",
  location: suggestion.location || activity.location,
  category: suggestion.category || activity.category,
  duration: suggestion.duration || activity.duration,
  cost: parseAmount(suggestion.cost) ?? 0,
  notes: suggestion.notes || ""
});

export default function AlternativesDialog({ activity, trip, onChoose, onClose }) {
  const [suggestions, setSuggestions] = useState(null);
  const [error, setError] = useState("");

  // Runs once when the dialog opens, so one click never spends more than one AI request
  useEffect(() => {
    let isCurrent = true;
    // Deferred so React's development double-mount doesn't send the request twice
    const timer = setTimeout(() => {
      aiItineraryService
        .suggestAlternatives({
          destination: trip.destination,
          country: trip.country,
          travel_style: trip.travelStyle,
          activity
        })
        .then((result) => {
          if (!isCurrent) return;
          if (result) setSuggestions(result);
          else setError("AI suggestions aren't available right now. You can still edit this activity yourself.");
        })
        .catch((requestError) => {
          console.error("Couldn't load suggestions:", requestError);
          if (!isCurrent) return;
          setError(requestError instanceof AiLimitError ? requestError.message : "The suggestions didn't load. Try again later.");
        });
    });
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <Dialog title={`Instead of ${activity.name}`} onClose={onClose}>
      {!suggestions && !error && <p role="status">Looking for ideas…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {suggestions && (
        <ul className="guide-list">
          {suggestions.map((suggestion) => (
            <li key={suggestion.name}>
              <div>
                <h3>{suggestion.name}</h3>
                <p>{suggestion.description}</p>
              </div>
              <button
                type="button"
                className="button-secondary"
                onClick={() => onChoose(toActivityChanges(suggestion, activity))}
              >
                Use this
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="dialog-actions">
        <button type="button" className="button-secondary" onClick={onClose}>Close</button>
      </div>
    </Dialog>
  );
}
