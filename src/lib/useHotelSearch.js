import { useCallback, useEffect, useState } from "react";
import { searchHotels } from "../services/hotelService.js";

/** Searches whenever the place changes and ignores answers that arrive after a newer search. */
export function useHotelSearch(place, country) {
  const [result, setResult] = useState({ status: "loading", hotels: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!place) return undefined;
    let isCurrent = true;
    setResult({ status: "loading", hotels: [] });
    searchHotels({ place, country })
      .then((hotels) => isCurrent && setResult({ status: "ready", hotels }))
      .catch((error) => {
        console.error("Hotel search failed:", error);
        if (isCurrent) setResult({ status: "error", hotels: [] });
      });
    return () => {
      isCurrent = false;
    };
  }, [place, country, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...result, retry };
}
