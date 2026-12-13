import React, { useEffect, useRef, useState } from "react";
import { escapeHtml } from "../lib/html.js";
import { loadLeaflet } from "../lib/loadLeaflet.js";

const START_ZOOM = 12;
const SELECTED_ZOOM = 14;
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_OPTIONS = {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
};

export default function DestinationMap({ latitude, longitude, places, selectedId, onSelect, destinationName }) {
  const containerRef = useRef(null);
  const markersRef = useRef(new Map());
  const [map, setMap] = useState(null);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    let instance = null;
    setStatus("loading");
    loadLeaflet()
      .then((L) => {
        if (!isCurrent) return;
        instance = L.map(containerRef.current, { scrollWheelZoom: false }).setView([latitude, longitude], START_ZOOM);
        L.tileLayer(TILE_URL, TILE_OPTIONS).addTo(instance);
        setMap(instance);
        setStatus("ready");
      })
      .catch((error) => {
        console.error("Couldn't load the map:", error);
        if (isCurrent) setStatus("error");
      });
    return () => {
      isCurrent = false;
      setMap(null);
      instance?.remove();
    };
  }, [latitude, longitude, attempt]);

  useEffect(() => {
    if (!map) return undefined;
    const { L } = window;
    const markers = new Map();
    places.forEach((place) => {
      const marker = L.marker([place.latitude, place.longitude], {
        alt: place.name,
        icon: L.divIcon({ className: "map-pin", iconSize: [18, 18] })
      })
        .bindTooltip(escapeHtml(place.name), { direction: "top", offset: [0, -10] })
        .on("click", () => onSelect(place.id))
        .addTo(map);
      markers.set(place.id, marker);
    });
    markersRef.current = markers;
    if (markers.size > 1) {
      map.fitBounds(L.featureGroup([...markers.values()]).getBounds(), { padding: [40, 40], maxZoom: SELECTED_ZOOM });
    }
    // The map may already be gone when the page closes
    return () => markers.forEach((marker) => marker.remove());
  }, [map, places, onSelect]);

  useEffect(() => {
    if (!map) return;
    markersRef.current.forEach((marker, id) => {
      const isSelected = id === selectedId;
      marker.getElement()?.classList.toggle("is-selected", isSelected);
      if (isSelected) {
        map.setView(marker.getLatLng(), Math.max(map.getZoom(), SELECTED_ZOOM));
        marker.openTooltip();
      } else {
        marker.closeTooltip();
      }
    });
  }, [map, selectedId, places]);

  return (
    <div className="dest-map">
      <div ref={containerRef} className="dest-map-canvas" role="region" aria-label={`Map of ${destinationName}`} />
      {status !== "ready" && (
        <div className="dest-map-message" role="status">
          {status === "loading" ? (
            "Loading the map…"
          ) : (
            <>
              <p>The map didn't load.</p>
              <button type="button" className="stays-button" onClick={() => setAttempt((count) => count + 1)}>
                Try again
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
