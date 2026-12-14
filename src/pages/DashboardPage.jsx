import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PlacesCredit from "../components/PlacesCredit";
import DestinationPanels from "../components/showcase/DestinationPanels";
import HotelShowcase from "../components/showcase/HotelShowcase";
import PageCover from "../components/showcase/PageCover";
import WhenToGo from "../components/showcase/WhenToGo";
import NextTrip from "../components/trips/NextTrip";
import { useAuth } from "../context/AuthContext";
import { SHOWCASE_HOTELS, SHOWCASE_SIGHTS } from "../data/showcase.js";
import { readInterests, suggestDestinations } from "../lib/suggestions.js";
import { getDestinations } from "../services/catalogService.js";
import { tripService } from "../services/tripService";

export default function DashboardPage() {
  const { profile, preferences } = useAuth();
  const [trip, setTrip] = useState(null);
  const [status, setStatus] = useState("loading");
  const interests = useMemo(() => readInterests(preferences, profile), [preferences, profile]);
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
    <div className="dest-page home-page">
      {status === "loading" && <div className="next-trip is-loading" role="status" aria-label="Loading your next trip" />}
      {status === "ready" && trip && (
        <NextTrip trip={trip} heading="h1" menu={<Link className="button-secondary" to="/trips">All my trips</Link>} />
      )}
      {status !== "loading" && !trip && (
        <>
          <PageCover title="Where are you going next?" intro="Pick a place and your dates, and you'll have a plan to work from." places={SHOWCASE_SIGHTS}>
            <div className="dest-actions">
              <Link className="button-primary" to="/plan">Plan a trip</Link>
              <Link className="button-on-photo" to="/explore">Explore first</Link>
            </div>
          </PageCover>
          {status === "error" && (
            <p className="trip-message" role="alert">
              Your trips didn't load.{" "}
              <button type="button" className="button-secondary" onClick={loadTrip}>Try again</button>
            </p>
          )}
        </>
      )}

      <DestinationPanels
        title={interests.length ? "Places that match your interests" : "Places to start with"}
        destinations={suggestions}
        link={<Link to="/explore">Explore destinations</Link>}
        first={null}
      />
      <WhenToGo destinations={getDestinations()} />
      <HotelShowcase hotels={SHOWCASE_HOTELS} title="Hotels to plan a trip around" intro="Choose one to see it, then check its rates or the others nearby." />
      <PlacesCredit places={SHOWCASE_HOTELS} />
    </div>
  );
}
