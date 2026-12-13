import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ALL_DESTINATIONS } from "../data/travelData";
import { useAuth } from "../context/AuthContext";
import { formatDateRange } from "../lib/tripUtils.js";
import { tripService } from "../services/tripService";
import DestinationCard from "../components/DestinationCard";
import { ErrorState, LoadingState } from "../components/UXStates";
import PlacePhoto from "../components/PlacePhoto";

const SUGGESTION_COUNT = 8;

const toWords = (value) =>
  (Array.isArray(value) ? value : String(value || "").split(",")).map((word) => word.trim().toLowerCase()).filter(Boolean);

/** Destinations sharing the most categories with the traveler's interests; ties keep catalog order. */
function suggestDestinations(interests) {
  const score = ({ category, categories = [] }) =>
    [category, ...categories].filter((name) => interests.includes(name?.toLowerCase())).length;
  return [...ALL_DESTINATIONS].sort((a, b) => score(b) - score(a)).slice(0, SUGGESTION_COUNT);
}

export default function DashboardPage() {
  const { profile, preferences } = useAuth();
  const [trip, setTrip] = useState(null);
  const [status, setStatus] = useState("loading");

  const interests = useMemo(
    () => [
      ...toWords(preferences?.interests || profile?.interests),
      ...toWords(preferences?.travel_style || profile?.travel_style)
    ],
    [preferences, profile]
  );
  const suggestions = useMemo(() => suggestDestinations(interests), [interests]);

  const loadTrip = useCallback(async () => {
    setStatus("loading");
    try {
      setTrip(await tripService.getUpcomingTrip());
      setStatus("ready");
    } catch (error) {
      console.error("Couldn't load the next trip:", error);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadTrip();
  }, [loadTrip]);

  return (
    <div className="dest-page">
      {status === "loading" && <LoadingState title="Loading your trips…" />}
      {status === "error" && (
        <ErrorState title="Your trips didn't load" description="Check your connection and try again." onRetry={loadTrip} />
      )}
      {status === "ready" && trip && (
        <section className="home-trip">
          <PlacePhoto src={trip.image} optional />
          <div>
            <p className="dest-text">Your next trip</p>
            <h1>{trip.title}</h1>
            <p className="trip-meta">{formatDateRange(trip.startDate, trip.endDate)}</p>
            <div className="dest-actions">
              <Link className="button-primary" to={`/trip/${trip.id}`}>Open the plan</Link>
              <Link className="button-secondary" to="/trips">All my trips</Link>
            </div>
          </div>
        </section>
      )}
      {status === "ready" && !trip && (
        <section className="home-trip">
          <img src="/images/bali-adventure.jpg" alt="" />
          <div>
            <h1>Where are you going next?</h1>
            <p className="dest-text">Pick a place and your dates, and you'll have a plan to work from.</p>
            <div className="dest-actions">
              <Link className="button-primary" to="/plan">Plan a trip</Link>
              <Link className="button-secondary" to="/explore">Look around first</Link>
            </div>
          </div>
        </section>
      )}

      <section className="dest-section">
        <div className="section-head">
          <h2 className="dest-heading">{interests.length ? "Places that match your interests" : "Places to start with"}</h2>
          <Link to="/explore">See all destinations</Link>
        </div>
        <div className="place-grid">
          {suggestions.map((item) => <DestinationCard key={item.id} destination={item} />)}
        </div>
      </section>
    </div>
  );
}
