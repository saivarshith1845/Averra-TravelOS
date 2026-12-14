import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LogOut } from "lucide-react";
import PhotoFrame from "./PhotoFrame";
import { useAuth } from "../context/AuthContext";
import { photoAt } from "../lib/photos.js";
import { tripService } from "../services/tripService";

function countTrips(trips) {
  return {
    trips: trips.length,
    days: trips.reduce((total, trip) => total + (trip.durationDays || trip.days?.length || 1), 0),
    countries: new Set(trips.map((trip) => trip.country).filter(Boolean)).size
  };
}

/** Who's traveling, kept up to date while the settings beside it change. `place` is the destination that suits them best. */
export default function TravelerCard({ name, place, onSignOut }) {
  const { user, favorites } = useAuth();
  const [totals, setTotals] = useState(null);
  const joined = user?.created_at && new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  useEffect(() => {
    let isCurrent = true;
    tripService
      .getUserTrips()
      .then((trips) => isCurrent && setTotals(countTrips([...trips, ...tripService.getLocalTrips()])))
      .catch((error) => console.error("Couldn't count the trips:", error));
    return () => {
      isCurrent = false;
    };
  }, []);

  const numbers = [
    ["Trips", totals?.trips, "/trips"],
    ["Days planned", totals?.days, "/trips"],
    ["Countries", totals?.countries, "/trips"],
    ["Saved places", favorites.length, "/saved"]
  ];

  return (
    <aside className="traveler-card">
      <div className="traveler-photo">
        <PhotoFrame src={photoAt(place.image, 960)} />
        <Link to={`/destination/${place.id}`}>{place.name}, {place.country}</Link>
      </div>
      <div className="traveler-words">
        <h2>{name.trim() || "Your name"}</h2>
        <p>{user?.email}</p>
        {joined && <p>With Averra since {joined}</p>}
        <dl>
          {numbers.map(([label, count, path]) => (
            <Link key={label} to={path}>
              <dt>{label}</dt>
              <dd>{count ?? "–"}</dd>
            </Link>
          ))}
        </dl>
        <button type="button" onClick={onSignOut}>
          <LogOut size={17} aria-hidden="true" /> Sign out
        </button>
      </div>
    </aside>
  );
}
