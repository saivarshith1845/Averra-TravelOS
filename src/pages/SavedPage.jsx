import React from "react";
import { Link } from "react-router-dom";
import DestinationCard from "../components/DestinationCard";
import DestinationPanels from "../components/showcase/DestinationPanels";
import WhenToGo from "../components/showcase/WhenToGo";
import { SkeletonCard } from "../components/UXStates";
import { useAuth } from "../context/AuthContext";
import { pluralize } from "../lib/tripDraft.js";
import { getDestinationById, getDestinations } from "../services/catalogService.js";

const ENOUGH_TO_COMPARE = 2;

export default function SavedPage() {
  const { favorites, loadingUserData } = useAuth();
  const places = favorites.map(getDestinationById).filter(Boolean);
  const comparable = places.filter((place) => place.climate);

  if (places.length === 0 && loadingUserData) {
    return (
      <div className="dest-page saved-page">
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div className="dest-page saved-page">
      <header className="explore-header">
        <div>
          <h1>Saved places</h1>
          <p>
            {places.length > 0
              ? `${pluralize(places.length, "place")} you might go next.`
              : "Nothing here yet. Press the heart on any place and it waits for you on this page."}
          </p>
        </div>
      </header>
      {places.length > 0 ? (
        <div className="place-grid">
          {places.map((place) => <DestinationCard key={place.id} destination={place} />)}
        </div>
      ) : (
        <DestinationPanels
          title="Somewhere to start"
          destinations={getDestinations()}
          link={<Link to="/explore">Explore destinations</Link>}
        />
      )}
      {comparable.length >= ENOUGH_TO_COMPARE && <WhenToGo destinations={comparable} title="Best of your saved places in" />}
    </div>
  );
}
