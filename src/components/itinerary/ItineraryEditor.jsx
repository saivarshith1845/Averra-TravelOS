import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FileDown, Pencil, Plus, RefreshCw, Share2, Trash2 } from "lucide-react";
import ActionMenu from "../ActionMenu";
import ActivityEditor from "./ActivityEditor";
import AiRequestDialog from "./AiRequestDialog";
import ConfirmDialog from "../ConfirmDialog";
import DayPlan from "./DayPlan";
import DayRibbon from "./DayRibbon";
import EditTripDetailsModal from "./EditTripDetailsModal";
import ShareTripModal from "./ShareTripModal";
import TripCover from "./TripCover";
import TripOverview from "./TripOverview";
import { insertByTime } from "../../lib/dayPlan.js";
import { scrollBehavior } from "../../lib/motion.js";
import { placeToStop, planDayFromGuide } from "../../lib/planner.js";
import { buildStarterDays, normalizeDays } from "../../lib/starterItinerary.js";
import { createDay, describeTrip, moveItem, pluralize, resizeDays, sumCosts, withDays } from "../../lib/tripDraft.js";
import { useGuide } from "../../lib/useGuide.js";
import { aiItineraryService } from "../../services/aiItineraryService.js";
import { pdfExportService } from "../../services/pdfExportService";

const newId = () => `act_${crypto.randomUUID()}`;

/** Edits a copy of the trip. Nothing is stored until the traveler saves. */
export default function ItineraryEditor({ trip, notice, onSave, renderDeleteDialog }) {
  const [saved, setSaved] = useState(trip);
  const [draft, setDraft] = useState(trip);
  const [dialog, setDialog] = useState(null);
  const [dragged, setDragged] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState(notice ? { text: notice } : null);
  const [searchParams, setSearchParams] = useSearchParams();
  const planRef = useRef(null);
  const guide = useGuide(draft);

  const isDirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);
  const details = describeTrip(draft);
  const plannedCost = draft.days.reduce((total, day) => total + sumCosts(day.activities), 0);
  const closeDialog = () => setDialog(null);

  // The open day is part of the address, so it survives a reload and the back button
  const requestedDay = Number(searchParams.get("day"));
  const openDay = requestedDay >= 1 && requestedDay <= draft.days.length ? requestedDay - 1 : null;
  const showDay = useCallback(
    (dayIndex) => {
      setSearchParams(dayIndex === null ? {} : { day: dayIndex + 1 }, { replace: true });
      const top = planRef.current.getBoundingClientRect().top + window.scrollY;
      // Up to the start of the day, but never down past the cover
      if (window.scrollY > top) window.scrollTo({ top, behavior: scrollBehavior() });
    },
    [setSearchParams]
  );

  const usedIds = useMemo(
    () => new Set(draft.days.flatMap((day) => day.activities.map((activity) => guide.findPlace(activity)?.id)).filter(Boolean)),
    [draft.days, guide]
  );
  const couldUseGuide = guide.places.length > 0 && usedIds.size === 0;

  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const setDays = (update) => setDraft((current) => withDays(current, update(current.days)));
  const changeDay = (dayIndex, changes) =>
    setDays((days) => days.map((day, index) => (index === dayIndex ? { ...day, ...changes } : day)));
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
    showDay(dayIndex === 0 ? null : dayIndex - 1);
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
        ? insertByTime(activities, activity)
        : activities.map((item, index) => (index === activityIndex ? activity : item))
    );
    closeDialog();
  };

  const moveToDay = (dayIndex, activityIndex, targetDay) =>
    setDays((days) => {
      const moved = days[dayIndex].activities[activityIndex];
      return days.map((day, index) => {
        if (index === dayIndex) {
          return { ...day, activities: day.activities.filter((_, position) => position !== activityIndex) };
        }
        return index === targetDay ? { ...day, activities: insertByTime(day.activities, moved) } : day;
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

  const planFromGuide = () => {
    setDays(() =>
      buildStarterDays({
        places: guide.places,
        destination: guide.destination,
        name: draft.destination,
        startDate: draft.startDate,
        dayCount: draft.days.length,
        preferences: draft.interests
      })
    );
    setMessage({ text: `Here's a new plan from our guide to ${draft.destination}. Save it to keep it, or discard it to go back.` });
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
    if (plan?.days.length === draft.days.length) {
      const days = normalizeDays(plan.days, { name: draft.destination, startDate: draft.startDate });
      setDays(() => days);
      setMessage({ text: "Here's a new plan. Save it to keep it, or discard it to go back." });
    } else {
      if (guide.places.length === 0) return false;
      planFromGuide();
    }
    showDay(null);
    return true;
  };

  const replanDay = async (dayIndex, request) => {
    const planned = await aiItineraryService.planDay({
      destination: draft.destination,
      country: draft.country,
      day_number: dayIndex + 1,
      travelers: draft.travelers,
      travel_style: draft.travelStyle,
      interests: draft.interests,
      custom_request: request,
      avoid: draft.days.flatMap((day) => day.activities.map((activity) => activity.name))
    });
    if (planned) {
      const [{ activities }] = normalizeDays([{ activities: planned }], { name: draft.destination });
      changeDay(dayIndex, { activities: activities.map((activity) => ({ ...activity, id: newId() })) });
      return true;
    }
    const day = guide.places.length > 0 && planDayFromGuide({ ...guide, usedIds, origin: guide.destination, interests: draft.interests });
    if (!day) return false;
    changeDay(dayIndex, day);
    return true;
  };

  const editDay = (dayIndex) => ({
    onChange: (changes) => changeDay(dayIndex, changes),
    onAdd: () => setDialog({ type: "activity", dayIndex }),
    onAddPlace: (place) => setActivities(dayIndex, (activities) => insertByTime(activities, placeToStop(place))),
    onReplan: () => setDialog({ type: "replan-day", dayIndex }),
    onDelete: draft.days.length > 1 ? () => handleDeleteDay(dayIndex) : null,
    forStop: (index) => ({
      dayIndex,
      count: draft.days[dayIndex].activities.length,
      isDragged: dragged?.index === index,
      canDrop: dragged !== null,
      onDragStart: () => setDragged({ dayIndex, index }),
      onDragEnd: () => setDragged(null),
      onDrop: () => {
        if (dragged) setActivities(dayIndex, (activities) => moveItem(activities, dragged.index, index));
        setDragged(null);
      },
      onEdit: () => setDialog({ type: "activity", dayIndex, activityIndex: index }),
      onChange: (updated) =>
        setActivities(dayIndex, (activities) => activities.map((item, position) => (position === index ? updated : item))),
      onDelete: () => setActivities(dayIndex, (activities) => activities.filter((_, position) => position !== index)),
      onDuplicate: () =>
        setActivities(dayIndex, (activities) => activities.toSpliced(index + 1, 0, { ...activities[index], id: newId() })),
      onMove: (offset) => setActivities(dayIndex, (activities) => moveItem(activities, index, index + offset)),
      onMoveToDay: (targetDay) => moveToDay(dayIndex, index, targetDay)
    })
  });

  const editedActivity = dialog?.type === "activity" && draft.days[dialog.dayIndex].activities[dialog.activityIndex];

  return (
    <div className="trip-page">
      <TripCover
        trip={draft}
        back={<p className="trip-back"><Link to="/trips">My trips</Link></p>}
        facts={[
          ["Dates", details.dates],
          ["Length", pluralize(draft.days.length, "day")],
          ["Going", details.travelers],
          details.approxBudget && ["Budget", details.approxBudget]
        ].filter(Boolean)}
      >
        <button type="button" className="button-primary" onClick={() => setDialog({ type: "share" })}>
          <Share2 size={16} aria-hidden="true" /> Share
        </button>
        <button type="button" className="button-on-photo" onClick={() => setDialog({ type: "details" })}>
          <Pencil size={16} aria-hidden="true" /> Edit details
        </button>
        <button type="button" className="button-on-photo" onClick={() => pdfExportService.exportTripToPdf(details)}>
          <FileDown size={16} aria-hidden="true" /> Print or save PDF
        </button>
        <ActionMenu
          label="More for this trip"
          items={[
            { label: "Re-plan the whole trip", icon: RefreshCw, onSelect: () => setDialog({ type: "replan" }) },
            { label: "Delete trip", icon: Trash2, onSelect: () => setDialog({ type: "delete" }), isDanger: true }
          ]}
        />
      </TripCover>

      <div ref={planRef} className="trip-plan">
        <DayRibbon
          days={draft.days}
          startDate={draft.startDate}
          openDay={openDay}
          onOpen={showDay}
          isDragging={dragged !== null}
          onDropStop={(targetDay) => {
            if (dragged && dragged.dayIndex !== targetDay) moveToDay(dragged.dayIndex, dragged.index, targetDay);
            setDragged(null);
          }}
        />

        {message && (
          <p className={message.isError ? "trip-message form-error" : "trip-message"} role={message.isError ? "alert" : "status"}>
            {message.text}
          </p>
        )}
        {couldUseGuide && (
          <div className="trip-message">
            <p>This plan doesn't name any places yet. We can draw up one from our guide to {draft.destination}.</p>
            <button type="button" className="button-secondary" onClick={planFromGuide}>Plan it from the guide</button>
          </div>
        )}

        {openDay === null ? (
          <TripOverview trip={draft} guide={guide} cost={plannedCost} onOpenDay={showDay} />
        ) : (
          <DayPlan key={openDay} trip={draft} dayIndex={openDay} guide={guide} usedIds={usedIds} edit={editDay(openDay)} onOpenDay={showDay} />
        )}

        {openDay === null && (
          <button
            type="button"
            className="button-secondary"
            onClick={() => {
              setDays((days) => [...days, createDay()]);
              showDay(draft.days.length);
            }}
          >
            <Plus size={16} aria-hidden="true" /> Add a day
          </button>
        )}
      </div>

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
          description="You'll get a new plan for every day, to look over before you save it."
          submitLabel="Re-plan trip"
          onSubmit={replanTrip}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === "replan-day" && (
        <AiRequestDialog
          title="Re-plan this day"
          description="Everything on this day is replaced. The other days stay as they are."
          submitLabel="Re-plan day"
          onSubmit={(request) => replanDay(dialog.dayIndex, request)}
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
          title="Remove this day?"
          description="Everything planned on it goes too, and later days move up."
          cancelLabel="Keep day"
          confirmLabel="Remove day"
          onConfirm={() => deleteDay(dialog.dayIndex)}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
