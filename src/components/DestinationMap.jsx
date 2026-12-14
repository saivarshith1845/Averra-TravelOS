import React, { useEffect, useRef, useState } from "react";
import { escapeHtml } from "../lib/html.js";
import { loadLeaflet } from "../lib/loadLeaflet.js";
import { prefersLessMotion } from "../lib/motion.js";

const START_ZOOM = 12;
const SELECTED_ZOOM = 14;
const ROUTE_ZOOM = 16;
const FLIGHT_SECONDS = 1.1;
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_OPTIONS = {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
};

/**
 * Places on a street map. A place's `label` is written in its pin, and `hasRoute` joins the pins in order.
 * The map keeps its position while the center stays the same, so changing the places glides to them.
 */
export default function DestinationMap({ latitude, longitude, places, selectedId, pointedId, onSelect, destinationName, hasRoute = false }) {
  const containerRef = useRef(null);
  const markersRef = useRef(new Map());
  const hasFramedRef = useRef(false);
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
        hasFramedRef.current = false;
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
        icon: place.label
          ? L.divIcon({ className: "map-pin is-numbered", iconSize: [28, 28], html: `<span>${Number(place.label)}</span>` })
          : L.divIcon({ className: "map-pin", iconSize: [18, 18] })
      })
        .bindTooltip(escapeHtml(place.name), { direction: "top", offset: [0, -10] })
        .on("click", () => onSelect(place.id))
        .addTo(map);
      markers.set(place.id, marker);
    });
    markersRef.current = markers;
    const points = places.map((place) => [place.latitude, place.longitude]);
    const route = hasRoute && points.length > 1 ? L.polyline(points, { className: "map-route", interactive: false }).addTo(map) : null;
    if (points.length > 1) {
      const isMoving = hasFramedRef.current && !prefersLessMotion();
      map.fitBounds(points, { padding: [48, 48], maxZoom: hasRoute ? ROUTE_ZOOM : SELECTED_ZOOM, animate: isMoving });
      hasFramedRef.current = true;
    } else if (points.length === 1) {
      map.setView(points[0], SELECTED_ZOOM);
    }
    // The map may already be gone when the page closes
    return () => {
      markers.forEach((marker) => marker.remove());
      route?.remove();
    };
  }, [map, places, onSelect, hasRoute]);

  useEffect(() => {
    if (!map) return;
    markersRef.current.forEach((marker, id) => {
      const isSelected = id === selectedId;
      marker.getElement()?.classList.toggle("is-selected", isSelected);
      if (isSelected) {
        map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), SELECTED_ZOOM), {
          animate: !prefersLessMotion(),
          duration: FLIGHT_SECONDS
        });
        marker.openTooltip();
      } else {
        marker.closeTooltip();
      }
    });
  }, [map, selectedId, places]);

  useEffect(() => {
    markersRef.current.forEach((marker, id) => marker.getElement()?.classList.toggle("is-pointed", id === pointedId));
  }, [pointedId]);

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
