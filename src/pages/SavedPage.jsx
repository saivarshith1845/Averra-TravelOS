import React from "react";
import DestinationCard from "../components/DestinationCard";
import { EmptyState, SkeletonCard } from "../components/UXStates";
import { useAuth } from "../context/AuthContext";
import { getDestinationById } from "../services/catalogService.js";

export default function SavedPage() {
  const { favorites, loadingUserData } = useAuth();
  const places = favorites.map(getDestinationById).filter(Boolean);

  return (
    <div className="dest-page">
      <header className="explore-header">
        <h1>Saved places</h1>
      </header>
      {places.length > 0 && (
        <div className="place-grid">
          {places.map((place) => <DestinationCard key={place.id} destination={place} />)}
        </div>
      )}
      {places.length === 0 && loadingUserData && <SkeletonCard />}
      {places.length === 0 && !loadingUserData && (
        <EmptyState
          title="Nothing saved yet"
          description="Use the heart on any destination to keep it here."
          actionLabel="Explore destinations"
          actionLink="/explore"
        />
      )}
    </div>
  );
}
