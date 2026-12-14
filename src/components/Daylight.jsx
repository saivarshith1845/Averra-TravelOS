import React, { useEffect, useState } from "react";
import { nightPath, sunPosition } from "../lib/daylight.js";

const MINUTE = 60_000;
// Dusk, from the sun touching the horizon to full night. Each step is a little darker.
const TWILIGHT = Array.from({ length: 16 }, (_, step) => step * 1.2);

/** Night as it is right now, laid over the world map. */
export default function Daylight() {
  const [sun, setSun] = useState(() => sunPosition());

  useEffect(() => {
    const timer = setInterval(() => setSun(sunPosition()), MINUTE);
    return () => clearInterval(timer);
  }, []);

  return (
    <g className="world-night">
      {TWILIGHT.map((depth) => <path key={depth} d={nightPath(sun, depth)} />)}
    </g>
  );
}
