import React, { useState } from "react";
import Dialog from "./Dialog.jsx";
import { tripService } from "../services/tripService";
import { isDatabaseTripId } from "../lib/tripUtils.js";

export default function DeleteTripDialog({ trip, onDeleted, onClose }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setIsDeleting(true);
    setError("");
    try {
      if (isDatabaseTripId(trip.id)) await tripService.deleteTrip(trip.id);
      else tripService.removeLocalTrip(trip.id);
      onDeleted();
    } catch {
      setError("This trip wasn't deleted. Try again.");
      setIsDeleting(false);
    }
  };

  return (
    <Dialog title="Delete this trip?" onClose={onClose}>
      <p>{trip.title} and everything planned in it will be deleted. You can't undo this.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button type="button" className="button-secondary" onClick={onClose}>Keep trip</button>
        <button type="button" className="button-danger" disabled={isDeleting} onClick={handleDelete}>
          {isDeleting ? "Deleting…" : "Delete trip"}
        </button>
      </div>
    </Dialog>
  );
}
