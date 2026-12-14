import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PlacePhoto from "../PlacePhoto";
import { photoAt } from "../../lib/photos.js";

const SHOWN = 6;
const MONTHS = Array.from({ length: 12 }, (_, month) => {
  const date = new Date(2000, month);
  return { short: date.toLocaleDateString("en-US", { month: "short" }), long: date.toLocaleDateString("en-US", { month: "long" }) };
});

// Warm days without much rain. Each is worth about as much as the other.
const IDEAL_HIGH = 25;
const MM_PER_DEGREE = 14;
const discomfort = ({ high, rain }) => Math.abs(high - IDEAL_HIGH) + rain / MM_PER_DEGREE;

/** The places with the most comfortable weather in a month, from their monthly averages. */
export default function WhenToGo({ destinations, title = "Good weather in" }) {
  const [month, setMonth] = useState(() => (new Date().getMonth() + 1) % 12);
  const ranked = useMemo(
    () =>
      destinations
        .filter((item) => item.climate?.[month]?.rain != null)
        .sort((a, b) => discomfort(a.climate[month]) - discomfort(b.climate[month]))
        .slice(0, SHOWN),
    [destinations, month]
  );

  return (
    <section className="when showcase">
      <header className="showcase-header">
        <h2>{title} {MONTHS[month].long}</h2>
      </header>
      <div className="month-row" role="group" aria-label="Month" style={{ "--chosen": month }}>
        {MONTHS.map(({ short, long }, index) => (
          <button key={short} type="button" aria-pressed={month === index} aria-label={long} onClick={() => setMonth(index)}>{short}</button>
        ))}
      </div>
      <ol key={month}>
        {ranked.map((item) => {
          const { high, low, rain } = item.climate[month];
          return (
            <li key={item.id}>
              <Link to={`/destination/${item.id}`}>
                <PlacePhoto src={photoAt(item.image, 500)} />
                <span>
                  <strong>{item.name}</strong>
                  <span>{low} to {high} °C, {rain} mm of rain</span>
                </span>
                <span className="when-high" aria-hidden="true">{high}°</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="stays-credit">Monthly averages from Wikivoyage</p>
    </section>
  );
}
