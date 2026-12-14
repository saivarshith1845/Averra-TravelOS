import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import WorldMap, { MapPlace } from "./WorldMap";
import { greatCircle, toPath } from "../lib/projection.js";

const CLOSEST = 3;
const LABEL_PX = 120; // room for a city name at each end

const middle = (values) => (Math.min(...values) + Math.max(...values)) / 2;
const spread = (values) => Math.max(...values) - Math.min(...values) || 1;

/** The shortest way between two places, drawn on the world and sized to fit the space. */
export default function RouteMap({ from, to }) {
  const frameRef = useRef(null);
  const [size, setSize] = useState(null);
  const points = useMemo(() => greatCircle(from, to), [from, to]);
  const path = toPath(points);
  const [xs, ys] = [points.map((point) => point.x), points.map((point) => point.y)];

  useLayoutEffect(() => {
    const measure = () => setSize([frameRef.current.clientWidth, frameRef.current.clientHeight]);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  const fitZoom = ([width, height]) => {
    const margin = Math.min(LABEL_PX, width * 0.33);
    return Math.min(CLOSEST, (width - 2 * margin) / spread(xs), (height - margin) / spread(ys));
  };
  const isGoingWest = points.at(-1).x < points[0].x;

  return (
    <div className="route-map" ref={frameRef}>
      {size && (
        <WorldMap
          className="is-zooming"
          zoom={fitZoom(size)}
          center={{ x: middle(xs), y: middle(ys) }}
          label={`Map of the route from ${from.city} to ${to.city}`}
        >
          <g key={path}>
            <path className="route-ahead" d={path} />
            <path className="route-travelled" d={path} pathLength="1" />
            <MapPlace place={{ name: from.city }} at={points[0]} isActive labelSide={isGoingWest ? "right" : "left"} />
            <MapPlace place={{ name: to.city }} at={points.at(-1)} isActive labelSide={isGoingWest ? "left" : "right"} />
            <circle className="route-traveler" style={{ offsetPath: `path("${path}")` }} />
          </g>
        </WorldMap>
      )}
    </div>
  );
}
