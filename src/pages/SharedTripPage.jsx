import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FileDown } from "lucide-react";
import { ErrorState, LoadingState } from "../components/UXStates";
import { pluralize } from "../lib/tripDraft.js";
import { pdfExportService } from "../services/pdfExportService";
import { tripService } from "../services/tripService";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import DayPlan from "../components/itinerary/DayPlan";
import DayRibbon from "../components/itinerary/DayRibbon";
import TripCover from "../components/itinerary/TripCover";
import TripOverview from "../components/itinerary/TripOverview";
import { scrollBehavior } from "../lib/motion.js";
import { useGuide } from "../lib/useGuide.js";

export default function SharedTripPage() {
  const { shareToken } = useParams();
  const [trip, setTrip] = useState(null);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    setStatus("loading");
    tripService
      .getSharedTrip(shareToken)
      .then((found) => {
        if (!isCurrent) return;
        setTrip(found);
        setStatus(found ? "ready" : "missing");
      })
      .catch((error) => {
        console.error("Couldn't load the shared trip:", error);
        if (isCurrent) setStatus("error");
      });
    return () => {
      isCurrent = false;
    };
  }, [shareToken, attempt]);

  return (
    <div className="site">
      <SiteHeader />
      <div className="site-main">
      {status === "loading" && <LoadingState title="Loading the trip…" />}
      {status === "error" && (
        <ErrorState
          title="This trip didn't load"
          description="Check your connection and try again."
          onRetry={() => setAttempt((count) => count + 1)}
        />
      )}
      {status === "missing" && (
        <div className="page-message">
          <h1>This trip isn't available</h1>
          <p>The owner may have stopped sharing it, or the link may be incomplete. Ask them for a new link.</p>
        </div>
      )}
      {status === "ready" && <SharedTrip trip={trip} />}
      </div>
      <SiteFooter />
    </div>
  );
}

const NONE_USED = new Set();

function SharedTrip({ trip: shared }) {
  const trip = useMemo(() => ({ ...shared, days: shared.itinerary || [] }), [shared]);
  const guide = useGuide(trip);
  const [openDay, setOpenDay] = useState(null);
  const planRef = useRef(null);

  const showDay = useCallback((dayIndex) => {
    setOpenDay(dayIndex);
    const top = planRef.current.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > top) window.scrollTo({ top, behavior: scrollBehavior() });
  }, []);

  return (
    <main className="trip-page">
      <TripCover
        trip={trip}
        facts={[
          ["Where", trip.fullDestination],
          ["Dates", trip.dates],
          ["Length", pluralize(trip.days.length, "day")],
          ["Going", trip.travelers]
        ]}
      >
        <Link className="button-primary" to={trip.destination_id ? `/plan?destination=${trip.destination_id}` : "/plan"}>
          Plan a trip like this
        </Link>
        <button type="button" className="button-on-photo" onClick={() => pdfExportService.exportTripToPdf(trip)}>
          <FileDown size={16} aria-hidden="true" /> Print or save PDF
        </button>
      </TripCover>
      <div ref={planRef} className="trip-plan">
        <DayRibbon days={trip.days} startDate={trip.startDate} openDay={openDay} onOpen={showDay} />
        {openDay === null ? (
          <TripOverview trip={trip} guide={guide} cost={0} onOpenDay={showDay} isReadOnly />
        ) : (
          <DayPlan key={openDay} trip={trip} dayIndex={openDay} guide={guide} usedIds={NONE_USED} onOpenDay={showDay} />
        )}
      </div>
    </main>
  );
}
