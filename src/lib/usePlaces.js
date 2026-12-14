import { useCallback, useEffect, useState } from "react";
import { getPlaces } from "../services/catalogService.js";

/** Places in a destination, limited to the given kinds. `kinds` must be a constant list. Without an id there are none. */
export function usePlaces(destinationId, kinds) {
  const [result, setResult] = useState({ status: "loading", places: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!destinationId) {
      setResult({ status: "ready", places: [] });
      return undefined;
    }
    let isCurrent = true;
    setResult({ status: "loading", places: [] });
    getPlaces(destinationId)
      .then((all) => isCurrent && setResult({ status: "ready", places: all.filter((place) => kinds.includes(place.kind)) }))
      .catch((error) => {
        console.error("Couldn't load places:", error);
        if (isCurrent) setResult({ status: "error", places: [] });
      });
    return () => {
      isCurrent = false;
    };
  }, [destinationId, kinds, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...result, retry };
}
