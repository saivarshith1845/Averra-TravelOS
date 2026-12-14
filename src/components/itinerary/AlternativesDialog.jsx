import React, { useMemo, useState } from "react";
import Dialog from "../Dialog.jsx";
import PlacePhoto from "../PlacePhoto";
import { describeLeg } from "../../lib/geo.js";
import { photoAt } from "../../lib/photos.js";
import { createPicturePicker, photosForPlaces } from "../../lib/pictures.js";
import { findAlternatives, placeToStop } from "../../lib/planner.js";
import { parseAmount } from "../../lib/tripUtils.js";
import { aiItineraryService, AiLimitError } from "../../services/aiItineraryService.js";

/** Keeps only the fields a suggestion may replace. */
const toActivityChanges = (suggestion, activity) => ({
  name: suggestion.name,
  title: suggestion.name,
  description: suggestion.description || "",
  desc: suggestion.description || "",
  location: suggestion.location || activity.location,
  category: suggestion.category || activity.category,
  duration: suggestion.duration || activity.duration,
  cost: parseAmount(suggestion.cost) ?? 0,
  notes: suggestion.notes || "",
  place_id: undefined
});

/** Nearby places of the same kind from the guide, then AI ideas for anyone who asks for them. */
export default function AlternativesDialog({ activity, place, trip, guide, onChoose, onClose }) {
  const [suggestions, setSuggestions] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const nearby = useMemo(() => {
    if (guide.places.length === 0 && guide.sights.length === 0) return [];
    const usedIds = new Set(trip.days.flatMap((day) => day.activities.map((item) => guide.findPlace(item)?.id)).filter(Boolean));
    const isMeal = /dining|food/i.test(activity.category);
    return findAlternatives({ places: guide.places.length ? guide.places : guide.sights, usedIds, place: place || { ...guide.base, kind: isMeal ? "food" : "sight" } });
  }, []);

  const photos = useMemo(() => photosForPlaces(nearby.map((option) => option.place), guide.pictures), [nearby, guide.pictures]);
  const ideaPhotos = useMemo(() => {
    const picker = createPicturePicker(guide.pictures);
    return suggestions.map(({ name, category }) => (/dining|food/i.test(category) ? picker.forMeal() : picker.forText(`${name} ${category}`))?.photo);
  }, [suggestions, guide.pictures]);

  const askForIdeas = async () => {
    setStatus("loading");
    setError("");
    try {
      const result = await aiItineraryService.suggestAlternatives({
        destination: trip.destination,
        country: trip.country,
        travel_style: trip.travelStyle,
        activity
      });
      if (result) setSuggestions(result);
      else setError("AI suggestions aren't available right now.");
    } catch (requestError) {
      console.error("Couldn't load suggestions:", requestError);
      setError(requestError instanceof AiLimitError ? requestError.message : "The suggestions didn't load. Try again later.");
    }
    setStatus("asked");
  };

  return (
    <Dialog title={`Instead of ${activity.name}`} onClose={onClose}>
      <ul className="swap-list">
        {nearby.map(({ place: other }) => (
          <li key={other.id}>
            <button type="button" onClick={() => onChoose({ ...placeToStop(other, activity), id: activity.id })}>
              {photos.get(other.id) ? <PlacePhoto src={photoAt(photos.get(other.id).photo.url, 330)} /> : <span className="swap-blank" />}
              <span>
                <strong>{other.name}</strong>
                {place ? describeLeg(place, other).text : other.address}
              </span>
            </button>
          </li>
        ))}
        {suggestions.map((suggestion, index) => (
          <li key={suggestion.name}>
            <button type="button" onClick={() => onChoose(toActivityChanges(suggestion, activity))}>
              {ideaPhotos[index] ? <PlacePhoto src={photoAt(ideaPhotos[index].url, 330)} /> : <span className="swap-blank" />}
              <span>
                <strong>{suggestion.name}</strong>
                {suggestion.description}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {nearby.length === 0 && status === "idle" && <p>We don't have other places like this one in our guide.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button type="button" className="button-secondary" onClick={onClose}>Keep it as it is</button>
        {status !== "asked" && (
          <button type="button" className="button-secondary" onClick={askForIdeas} disabled={status === "loading"}>
            {status === "loading" ? "Looking for ideas…" : "Ask AI for ideas"}
          </button>
        )}
      </div>
    </Dialog>
  );
}
