import React, { useState } from "react";
import Dialog from "../Dialog.jsx";
import { AiLimitError } from "../../services/aiItineraryService.js";

/** Asks for an optional request, then runs an AI plan. onSubmit resolves to false when AI isn't available. */
export default function AiRequestDialog({ title, description, submitLabel, onSubmit, onClose }) {
  const [request, setRequest] = useState("");
  const [isPlanning, setIsPlanning] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsPlanning(true);
    setError("");
    try {
      if (await onSubmit(request)) {
        onClose();
        return;
      }
      setError("AI planning isn't available right now. Nothing has changed.");
    } catch (planError) {
      console.error("AI planning failed:", planError);
      setError(planError instanceof AiLimitError ? planError.message : "Planning didn't finish. Nothing has changed.");
    }
    setIsPlanning(false);
  };

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <p>{description}</p>
        <label>
          Anything to focus on? (optional)
          <input
            type="text"
            value={request}
            maxLength={200}
            placeholder="A slower pace, more food markets"
            onChange={(event) => setRequest(event.target.value)}
          />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button-primary" disabled={isPlanning}>
            {isPlanning ? "Planning…" : submitLabel}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
