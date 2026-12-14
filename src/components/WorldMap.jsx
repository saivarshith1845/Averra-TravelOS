import React, { memo } from "react";
import { WORLD_LAND } from "../data/worldLand.js";
import { MAP_WIDTH, project } from "../lib/projection.js";

const SHEET = { left: -400, top: -700, width: MAP_WIDTH + 800, height: 1500 };

const range = (from, to, step) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);

/** Lines of latitude and longitude every fifteen degrees, carried past the edges of the land. */
const GRID = [
  ...range(-75, 75, 15).map((latitude) => `M${-MAP_WIDTH} ${project(latitude, 0).y.toFixed(1)}h${MAP_WIDTH * 3}`),
  ...range(-540, 540, 15).map((longitude) => `M${project(0, longitude).x.toFixed(1)} ${SHEET.top * 2}v${SHEET.height * 2}`)
].join("");

// Siberia crosses the edge of the map. The copies either side complete it, and this hides the join.
const JOIN = [0, MAP_WIDTH].map((x) => `M${x} ${project(68.9, 0).y.toFixed(1)}V${project(65.2, 0).y.toFixed(1)}`).join("");

// Never changes, so moving the map doesn't draw the coastlines again
const Land = memo(() => (
  <>
    <path className="world-grid" d={GRID} />
    {[-MAP_WIDTH, 0, MAP_WIDTH].map((shift) => (
      <path key={shift} className="world-land" d={WORLD_LAND} transform={`translate(${shift})`} />
    ))}
    <path className="world-join" d={JOIN} />
  </>
));

/**
 * The world, with `focus` at the point the stylesheet picks (--at-x, --at-y) and at its size (--zoom).
 * `center` does the same for a spot in map units, and `zoom` sets the size from code. A new focus glides there. Children are SVG, in the units that project() returns.
 */
export default function WorldMap({ focus, center, zoom, className = "", label, children }) {
  const { x, y } = center || project(focus.latitude, focus.longitude);
  return (
    <div
      className={`world ${className}`}
      style={zoom && { "--zoom": zoom.toFixed(3) }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg
        className="world-sheet"
        viewBox={`${SHEET.left} ${SHEET.top} ${SHEET.width} ${SHEET.height}`}
        style={{ "--x": (x - SHEET.left).toFixed(1), "--y": (y - SHEET.top).toFixed(1) }}
      >
        <Land />
        {children}
      </svg>
    </div>
  );
}

/** A place on the map. The name shows when it's chosen, or pointed at if it can be picked. */
export function MapPlace({ place, at, isActive, isQuiet, isAhead, labelSide = "right", onPick }) {
  const { x, y } = at || project(place.latitude, place.longitude);
  const classes = ["map-place", isActive && "is-active", isQuiet && "is-quiet", isAhead && "is-ahead", onPick && "is-pickable"].filter(Boolean).join(" ");
  return (
    <g className={classes} data-side={labelSide} style={{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` }} onClick={onPick}>
      {onPick && <circle className="map-place-target" />}
      <circle className="map-place-dot" />
      <text>{place.name}</text>
    </g>
  );
}
