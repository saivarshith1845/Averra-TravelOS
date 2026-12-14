import React, { useEffect, useState } from "react";
import { isCatalogLoaded, loadCatalog } from "../services/catalogService.js";
import { ErrorState, LoadingState } from "./UXStates";

/** Waits for the list of countries and destinations, which every page looks things up in. */
export default function CatalogGate({ children }) {
  const [status, setStatus] = useState(() => (isCatalogLoaded() ? "ready" : "loading"));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (isCatalogLoaded()) return undefined;
    let isCurrent = true;
    setStatus("loading");
    loadCatalog()
      .then(() => isCurrent && setStatus("ready"))
      .catch((error) => {
        console.error("Couldn't load the catalog:", error);
        if (isCurrent) setStatus("error");
      });
    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  if (status === "loading") return <LoadingState />;
  if (status === "error") {
    return (
      <ErrorState
        title="Averra didn't load"
        description="Check your connection and try again."
        onRetry={() => setAttempt((count) => count + 1)}
      />
    );
  }
  return children;
}
