import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Dialog from "./Dialog.jsx";
import { tripService } from "../services/tripService";
import { countTripDays, splitTripDay } from "../lib/tripUtils.js";

const countDays = (trip) =>
  trip.days?.length || trip.itinerary?.length || countTripDays(trip.startDate, trip.endDate) || 1;

function nameDay(trip, index) {
  const date = splitTripDay(trip.startDate, index);
  return date ? `${date.weekday} ${date.day} ${date.month}` : `Day ${index + 1}`;
}

export default function AddToTripModal({ place, onClose, onSuccess }) {
  const [trips, setTrips] = useState(null);
  const [tripId, setTripId] = useState("");
  const [dayIndex, setDayIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    tripService
      .getUserTrips()
      .then((found) => {
        if (!isCurrent) return;
        setTrips(found);
        setTripId(found[0]?.id || "");
      })
      .catch((loadError) => {
        console.error("Couldn't load trips:", loadError);
        if (isCurrent) setError("Your trips didn't load. Close this and try again.");
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  const trip = trips?.find((item) => item.id === tripId);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    const result = await tripService.addPlaceToTrip(tripId, dayIndex, place);
    setIsSaving(false);
    if (result.success) {
      onSuccess(`${place.name} added to ${nameDay(trip, dayIndex)}.`);
      onClose();
    } else {
      setError(result.error || "That place wasn't added. Try again.");
    }
  };

  return (
    <Dialog title={`Add ${place.name} to a trip`} onClose={onClose}>
      {error && <p className="form-error" role="alert">{error}</p>}
      {!trips && !error && <p role="status">Loading your trips…</p>}
      {trips?.length === 0 && <p>You don't have any trips yet.</p>}
      {trip && (
        <form id="add-to-trip-form" onSubmit={handleSubmit}>
          <label>
            Trip
            <select
              value={tripId}
              onChange={(event) => {
                setTripId(event.target.value);
                setDayIndex(0);
              }}
            >
              {trips.map((item) => (
                <option key={item.id} value={item.id}>{item.title || item.destination}</option>
              ))}
            </select>
          </label>
          <label>
            Day
            <select value={dayIndex} onChange={(event) => setDayIndex(Number(event.target.value))}>
              {Array.from({ length: countDays(trip) }, (_, index) => (
                <option key={index} value={index}>{nameDay(trip, index)}</option>
              ))}
            </select>
          </label>
        </form>
      )}
      <div className="dialog-actions">
        <button type="button" className="button-secondary" onClick={onClose}>Cancel</button>
        {trips?.length === 0 && <Link className="button-primary" to="/plan">Plan a trip</Link>}
        {trip && (
          <button type="submit" form="add-to-trip-form" className="button-primary" disabled={isSaving}>
            {isSaving ? "Adding…" : "Add"}
          </button>
        )}
      </div>
    </Dialog>
  );
}
