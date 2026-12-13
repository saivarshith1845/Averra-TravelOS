import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FileDown, Pencil, Plus, Share2, RefreshCw, Trash2 } from "lucide-react";
import ActivityEditor from "./ActivityEditor";
import AiRequestDialog from "./AiRequestDialog";
import EditTripDetailsModal from "./EditTripDetailsModal";
import ItineraryDay from "./ItineraryDay";
import ShareTripModal from "./ShareTripModal";
import { createDay, describeTrip, pluralize, resizeDays, sumCosts, withDays } from "../../lib/tripDraft.js";
import { normalizeDays } from "../../lib/starterItinerary.js";
import { aiItineraryService } from "../../services/aiItineraryService.js";
import { pdfExportService } from "../../services/pdfExportService";
import ConfirmDialog from "../ConfirmDialog";
import PlacePhoto from "../PlacePhoto";

/** Edits a copy of the trip. Nothing is stored until the traveler saves. */
export default function ItineraryEditor({ trip, notice, onSave, renderDeleteDialog }) {
  const [saved, setSaved] = useState(trip);
  const [draft, setDraft] = useState(trip);
  const [dialog, setDialog] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState(notice ? { text: notice } : null);

  const isDirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);
  const details = describeTrip(draft);
  const plannedCost = draft.days.reduce((total, day) => total + sumCosts(day.activities), 0);
  const closeDialog = () => setDialog(null);

  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const setDays = (update) => setDraft((current) => withDays(current, update(current.days)));
  const setActivities = (dayIndex, update) =>
    setDays((days) =>
      days.map((day, index) => (index === dayIndex ? { ...day, activities: update(day.activities) } : day))
    );

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      await onSave(draft);
      setSaved(draft);
      setMessage({ text: "Changes saved." });
    } catch (error) {
      console.error("Couldn't save the trip:", error);
      setMessage({
        isError: true,
        text: "Your changes weren't saved. They're still here, so check your connection and try again."
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    setDraft(saved);
    setMessage(null);
    closeDialog();
  };

  const deleteDay = (dayIndex) => {
    setDays((days) => days.filter((_, index) => index !== dayIndex));
    closeDialog();
  };

  const handleDeleteDay = (dayIndex) => {
    if (draft.days[dayIndex].activities.length === 0) deleteDay(dayIndex);
    else setDialog({ type: "delete-day", dayIndex });
  };

  const handleSaveActivity = (activity) => {
    const { dayIndex, activityIndex } = dialog;
    setActivities(dayIndex, (activities) =>
      activityIndex === undefined
        ? [...activities, activity]
        : activities.map((item, index) => (index === activityIndex ? activity : item))
    );
    closeDialog();
  };

  const handleMoveToDay = (dayIndex, activityIndex, targetDay) =>
    setDays((days) => {
      const moved = days[dayIndex].activities[activityIndex];
      return days.map((day, index) => {
        if (index === dayIndex) {
          return { ...day, activities: day.activities.filter((_, position) => position !== activityIndex) };
        }
        return index === targetDay ? { ...day, activities: [...day.activities, moved] } : day;
      });
    });

  const handleSaveDetails = (changes, dayCount) => {
    setDraft((current) => withDays({ ...current, ...changes }, resizeDays(current.days, dayCount)));
    closeDialog();
  };

  const handleShareChange = (changes) => {
    setDraft((current) => ({ ...current, ...changes }));
    setSaved((current) => ({ ...current, ...changes }));
  };

  const replanTrip = async (request) => {
    const plan = await aiItineraryService.planTrip({
      destination: draft.destination,
      country: draft.country,
      start_date: draft.startDate,
      end_date: draft.endDate,
      duration: draft.days.length,
      travelers: draft.travelers,
      travel_style: draft.travelStyle,
      interests: draft.interests,
      custom_request: request
    });
    if (plan?.days.length !== draft.days.length) return false;
    const days = normalizeDays(plan.days, { name: draft.destination, startDate: draft.startDate });
    setDays(() => days);
    setMessage({ text: "Here's a new plan. Save it to keep it, or discard it to go back." });
    return true;
  };

  const editedActivity = dialog?.type === "activity" && draft.days[dialog.dayIndex].activities[dialog.activityIndex];

  return (
    <div className="dest-page">
      <header className="trip-header">
        <PlacePhoto src={draft.image} optional />
        <div>
          <p className="trip-back"><Link to="/trips">My trips</Link></p>
          <h1>{draft.title}</h1>
          <p className="trip-meta">
            {details.dates}, {pluralize(draft.days.length, "day")}, {details.travelers}
            {details.approxBudget && `, ${details.approxBudget} budget`}
          </p>
          {plannedCost > 0 && (
            <p className="trip-meta">Activity costs entered so far: ${plannedCost.toLocaleString("en-US")}</p>
          )}
          <div className="dest-actions">
            <button type="button" className="button-secondary" onClick={() => setDialog({ type: "details" })}>
              <Pencil size={16} aria-hidden="true" /> Edit details
            </button>
            <button type="button" className="button-secondary" onClick={() => setDialog({ type: "replan" })}>
              <RefreshCw size={16} aria-hidden="true" /> Re-plan with AI
            </button>
            <button type="button" className="button-secondary" onClick={() => setDialog({ type: "share" })}>
              <Share2 size={16} aria-hidden="true" /> Share
            </button>
            <button type="button" className="button-secondary" onClick={() => pdfExportService.exportTripToPdf(details)}>
              <FileDown size={16} aria-hidden="true" /> Print or save PDF
            </button>
            <button type="button" className="button-secondary" onClick={() => setDialog({ type: "delete" })}>
              <Trash2 size={16} aria-hidden="true" /> Delete
            </button>
          </div>
        </div>
      </header>

      {message && (
        <p className={message.isError ? "trip-message form-error" : "trip-message"} role={message.isError ? "alert" : "status"}>
          {message.text}
        </p>
      )}

      {draft.days.length > 1 && (
        <nav className="trip-day-nav" aria-label="Days">
          {draft.days.map((day) => (
            <a key={day.day} href={`#day-${day.day}`}>Day {day.day}</a>
          ))}
        </nav>
      )}

      {draft.days.map((day, dayIndex) => (
        <ItineraryDay
          key={dayIndex}
          day={day}
          dayIndex={dayIndex}
          trip={draft}
          onChange={(changes) =>
            setDays((days) => days.map((item, index) => (index === dayIndex ? { ...item, ...changes } : item)))
          }
          onDelete={draft.days.length > 1 ? () => handleDeleteDay(dayIndex) : null}
          onOpenActivity={(activityIndex) => setDialog({ type: "activity", dayIndex, activityIndex })}
          onActivitiesChange={(update) => setActivities(dayIndex, update)}
          onMoveToDay={(activityIndex, targetDay) => handleMoveToDay(dayIndex, activityIndex, targetDay)}
        />
      ))}

      <button type="button" className="button-secondary" onClick={() => setDays((days) => [...days, createDay()])}>
        <Plus size={16} aria-hidden="true" /> Add a day
      </button>

      {isDirty && (
        <div className="trip-save-bar" role="region" aria-label="Unsaved changes">
          <span>You have unsaved changes</span>
          <button type="button" className="button-secondary" onClick={() => setDialog({ type: "discard" })} disabled={isSaving}>Discard</button>
          <button type="button" className="button-primary" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving…" : "Save"}
          </button>
        </div>
      )}

      {dialog?.type === "details" && (
        <EditTripDetailsModal trip={draft} onSave={handleSaveDetails} onClose={closeDialog} />
      )}
      {dialog?.type === "activity" && (
        <ActivityEditor activity={editedActivity} onSave={handleSaveActivity} onClose={closeDialog} />
      )}
      {dialog?.type === "share" && (
        <ShareTripModal trip={details} onClose={closeDialog} onTripUpdated={handleShareChange} />
      )}
      {dialog?.type === "replan" && (
        <AiRequestDialog
          title="Re-plan the whole trip"
          description="AI writes a new plan for every day. You can look it over before saving."
          submitLabel="Re-plan trip"
          onSubmit={replanTrip}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === "delete" && renderDeleteDialog(closeDialog)}
      {dialog?.type === "discard" && (
        <ConfirmDialog
          title="Discard your changes?"
          description="The trip goes back to how you last saved it."
          cancelLabel="Keep editing"
          confirmLabel="Discard changes"
          onConfirm={handleDiscard}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === "delete-day" && (
        <ConfirmDialog
          title={`Delete day ${dialog.dayIndex + 1}?`}
          description="Everything planned on this day goes with it."
          cancelLabel="Keep day"
          confirmLabel="Delete day"
          onConfirm={() => deleteDay(dialog.dayIndex)}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
