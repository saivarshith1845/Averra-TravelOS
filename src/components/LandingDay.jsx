import React, { useEffect, useRef, useState } from "react";
import PhotoCredit from "./PhotoCredit";
import { MAP_SIZE, RIVERS, STOPS } from "../data/kyotoDay.js";

/** A curve between two stops, always bending to the same side so the way there and back don't overlap. */
function curve(from, to) {
  const bend = 0.16;
  const x = (from.x + to.x) / 2 + (to.y - from.y) * bend;
  const y = (from.y + to.y) / 2 - (to.x - from.x) * bend;
  return `M${from.x} ${from.y}Q${x.toFixed(1)} ${y.toFixed(1)} ${to.x} ${to.y}`;
}

const LEGS = STOPS.slice(1).map((stop, index) => curve(STOPS[index], stop));
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** One sample day. Scrolling through its stops draws the route between them on the map. */
export default function LandingDay() {
  const stepsRef = useRef([]);
  const legsRef = useRef([]);
  const travelerRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = 0;
      const focus = window.innerHeight * 0.6;
      const centers = stepsRef.current.map((step) => {
        const box = step.getBoundingClientRect();
        return box.top + box.height / 2;
      });
      // 0 at the first stop, 1 at the second and so on, with everything in between
      let progress = 0;
      for (let i = 0; i < centers.length - 1; i += 1) {
        progress += clamp((focus - centers[i]) / (centers[i + 1] - centers[i]), 0, 1);
      }
      legsRef.current.forEach((leg, index) => {
        leg.style.strokeDashoffset = 1 - clamp(progress - index, 0, 1);
      });
      const index = Math.min(Math.floor(progress), LEGS.length - 1);
      const leg = legsRef.current[index];
      const point = leg.getPointAtLength(leg.getTotalLength() * (progress - index));
      travelerRef.current.setAttribute("transform", `translate(${point.x} ${point.y})`);
      setActive(Math.round(progress));
    };
    const requestDraw = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", requestDraw, { passive: true });
    window.addEventListener("resize", requestDraw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestDraw);
      window.removeEventListener("resize", requestDraw);
    };
  }, []);

  return (
    <section className="day">
      <div className="day-map">
        <svg viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`} role="img" aria-label="Map of Kyoto with the four stops of the day">
          {RIVERS.map((river) => (
            <path key={river.name} id={river.name.replace(/ /g, "-")} className="day-river" d={river.path} />
          ))}
          {LEGS.map((path, index) => (
            <path
              key={path}
              ref={(element) => {
                legsRef.current[index] = element;
              }}
              className="day-leg"
              d={path}
              pathLength="1"
            />
          ))}
          {STOPS.map((stop, index) => (
            <g key={stop.name} className={index === active ? "day-stop is-active" : "day-stop"} transform={`translate(${stop.x} ${stop.y})`}>
              <circle r="9" />
              <text x={index === 1 ? -22 : 22} y="9" textAnchor={index === 1 ? "end" : "start"}>{stop.name.replace(" Taisha", "")}</text>
            </g>
          ))}
          <g ref={travelerRef} className="day-traveler">
            <circle r="17" />
          </g>
        </svg>
        <p>Kyoto, with rivers from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a></p>
      </div>
      <div className="day-words">
        <header>
          <h2>One day in Kyoto</h2>
          <p>This is what a plan looks like. Move a stop, swap it or add your own, then share the plan with a link or print it.</p>
        </header>
        <ol>
          {STOPS.map((stop, index) => (
            <li
              key={stop.name}
              ref={(element) => {
                stepsRef.current[index] = element;
              }}
              className={index === active ? "is-active" : ""}
            >
              <p className="day-time">{stop.time}</p>
              <h3>{stop.name}</h3>
              <p>{stop.note}</p>
              {stop.photo && (
                <figure>
                  <img src={stop.photo.url} alt={stop.photo.alt} loading="lazy" />
                  <PhotoCredit photo={stop.photo} />
                </figure>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
