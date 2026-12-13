import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import DeleteTripDialog from "../components/DeleteTripDialog";
import ItineraryEditor from "../components/itinerary/ItineraryEditor";
import { EmptyState, ErrorState, LoadingState } from "../components/UXStates";
import { getDestinationById } from "../data/travelData";
import { buildStarterDays, normalizeDays } from "../lib/starterItinerary.js";
import { withDays } from "../lib/tripDraft.js";
import { countTripDays, getDefaultTripDates, isDatabaseTripId, parseAmount } from "../lib/tripUtils.js";
import { tripService } from "../services/tripService";

/** Turns a saved trip into the shape the editor works on, drafting days if it has none. */
function prepareTrip(saved) {
  const destination = getDestinationById(saved.destination_id || saved.destination);
  const name = saved.destination || destination?.name || "Your trip";
  const startDate = saved.startDate || getDefaultTripDates().startDate;
  const interests = Array.isArray(saved.interests) ? saved.interests : [];
  const savedDays = normalizeDays(saved.itinerary || saved.days, { name, startDate });
  const days = savedDays.length
    ? savedDays
    : buildStarterDays({
        destination,
        name,
        startDate,
        dayCount: countTripDays(startDate, saved.endDate) || 3,
        preferences: interests
      });

  return withDays(
    {
      id: saved.id,
      title: saved.title || `${name} trip`,
      destination: name,
      destination_id: saved.destination_id || null,
      country: saved.country || destination?.country || "",
      startDate,
      endDate: saved.endDate,
      travelers: parseInt(saved.travelers, 10) || 1,
      budget: parseAmount(saved.budget ?? saved.approxBudget),
      travelStyle: saved.travelStyle || "Culture",
      interests,
      is_public: Boolean(saved.is_public),
      share_token: saved.share_token || null,
      image: saved.image || ""
    },
    days
  );
}

async function loadTrip(id) {
  const saved = isDatabaseTripId(id) ? await tripService.getTripById(id) : tripService.getLocalTrip(id);
  return saved ? prepareTrip(saved) : null;
}

export default function TripDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [status, setStatus] = useState("loading");
  const [trip, setTrip] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [notice] = useState(state?.notice);

  // Shown once: without this the browser keeps the message and repeats it after a reload
  useEffect(() => {
    if (notice) navigate(".", { replace: true, state: null });
  }, []);

  useEffect(() => {
    let isCurrent = true;
    setStatus("loading");
    loadTrip(id)
      .then((loaded) => {
        if (!isCurrent) return;
        setTrip(loaded);
        setStatus(loaded ? "ready" : "missing");
      })
      .catch((error) => {
        console.error("Couldn't load the trip:", error);
        if (isCurrent) setStatus("error");
      });
    return () => {
      isCurrent = false;
    };
  }, [id, attempt]);

  const saveTrip = async (draft) => {
    const changes = {
      title: draft.title,
      startDate: draft.startDate,
      endDate: draft.endDate,
      travelers: draft.travelers,
      budget: draft.budget,
      travelStyle: draft.travelStyle,
      interests: draft.interests,
      days: draft.days
    };
    if (isDatabaseTripId(id)) {
      await tripService.updateTrip(id, changes);
    } else if (!tripService.updateLocalTrip(id, { ...changes, itinerary: draft.days })) {
      throw new Error("This trip is no longer saved in this browser");
    }
  };

  if (status === "loading") return <LoadingState title="Loading your trip…" />;
  if (status === "error") {
    return (
      <ErrorState
        title="This trip didn't load"
        description="Check your connection and try again."
        onRetry={() => setAttempt((count) => count + 1)}
      />
    );
  }
  if (status === "missing") {
    return (
      <EmptyState
        title="We can't find that trip"
        description="It may have been deleted, or it belongs to another account."
        actionLabel="Go to My trips"
        actionLink="/trips"
      />
    );
  }

  return (
    <ItineraryEditor
      key={trip.id}
      trip={trip}
      notice={notice}
      onSave={saveTrip}
      renderDeleteDialog={(onClose) => (
        <DeleteTripDialog trip={trip} onDeleted={() => navigate("/trips")} onClose={onClose} />
      )}
    />
  );
}
