import React, { useEffect, useRef, useState } from "react";
import { scrollBehavior } from "../../lib/motion.js";
import { splitTripDay } from "../../lib/tripUtils.js";

/** The trip's dates along a line. Picking one opens it; a stop can be dropped on one to move it there. */
export default function DayRibbon({ days, startDate, openDay, onOpen, onDropStop, isDragging }) {
  const listRef = useRef(null);
  const [overDay, setOverDay] = useState(null);
  const current = openDay === null ? 0 : openDay + 1;

  useEffect(() => {
    const list = listRef.current;
    const item = list.children[current];
    list.scrollTo({ left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2, behavior: scrollBehavior() });
  }, [current]);

  return (
    <nav className={isDragging ? "day-ribbon is-receiving" : "day-ribbon"} aria-label="Days of the trip">
      <ol ref={listRef} style={{ "--at": current }}>
        <li>
          <button type="button" aria-current={openDay === null} onClick={() => onOpen(null)}>
            <span>The whole</span>
            <strong>Trip</strong>
          </button>
        </li>
        {days.map((day, index) => {
          const date = splitTripDay(startDate, index);
          return (
            <li key={index}>
              <button
                type="button"
                className={overDay === index ? "is-over" : undefined}
                aria-current={openDay === index}
                aria-label={`${day.date}: ${day.title || "nothing planned"}`}
                onClick={() => onOpen(index)}
                onDragOver={(event) => {
                  if (!isDragging) return;
                  event.preventDefault();
                  setOverDay(index);
                }}
                onDragLeave={() => setOverDay(null)}
                onDrop={(event) => {
                  event.preventDefault();
                  setOverDay(null);
                  onDropStop?.(index);
                }}
              >
                <span>{date?.weekday || "Day"}</span>
                <strong>{date?.day || index + 1}</strong>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
