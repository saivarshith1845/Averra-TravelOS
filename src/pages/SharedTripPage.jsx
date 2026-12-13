import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FileDown } from "lucide-react";
import { ErrorState, LoadingState } from "../components/UXStates";
import { pluralize } from "../lib/tripDraft.js";
import { pdfExportService } from "../services/pdfExportService";
import { tripService } from "../services/tripService";
import PlacePhoto from "../components/PlacePhoto";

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
    <div className="shared-page">
      <header className="shared-brand">
        <Link className="wordmark" to="/">Averra</Link>
      </header>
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
  );
}

function SharedTrip({ trip }) {
  const days = trip.itinerary || [];
  return (
    <main className="dest-page">
      <header className="trip-header">
        <PlacePhoto src={trip.image} optional />
        <div>
          <h1>{trip.title}</h1>
          <p className="trip-meta">{trip.fullDestination}</p>
          <p className="trip-meta">
            {trip.dates}, {pluralize(days.length, "day")}, {trip.travelers}
          </p>
          <div className="dest-actions">
            <button type="button" className="button-secondary" onClick={() => pdfExportService.exportTripToPdf(trip)}>
              <FileDown size={16} aria-hidden="true" /> Print or save PDF
            </button>
            <Link className="button-primary" to={trip.destination_id ? `/plan?destination=${trip.destination_id}` : "/plan"}>
              Plan a trip like this
            </Link>
          </div>
        </div>
      </header>

      {days.map((day) => (
        <section key={day.day} className="trip-day" aria-label={`Day ${day.day}`}>
          <div className="trip-day-side">
            <h2>Day {day.day}</h2>
            <p>{day.date}</p>
          </div>
          <div>
            <h3 className="shared-day-title">{day.title}</h3>
            {day.notes && <p className="dest-text">{day.notes}</p>}
            <ol className="trip-activities">
              {day.activities.map((activity) => (
                <li key={activity.id} className="trip-activity is-readonly">
                  <p className="trip-activity-time">
                    {activity.time}
                    <span>{activity.duration}</span>
                  </p>
                  <div className="trip-activity-body">
                    <h3>{activity.name}</h3>
                    {activity.description && <p>{activity.description}</p>}
                    <p className="guide-address">{activity.location}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ))}
    </main>
  );
}
