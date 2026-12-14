import React, { useEffect, useState } from "react";
import { CloudSun } from "lucide-react";
import PhotoPanel from "./PhotoPanel";
import { getWeatherForDestination } from "../services/weatherService.js";

/** Parsed as local midnight, so the weekday doesn't shift with the visitor's time zone. */
const formatDay = (date, index) =>
  index === 0 ? "Today" : new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short" });

export default function DestinationWeather({ destination }) {
  const [weather, setWeather] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setWeather(null);
    setHasFailed(false);
    getWeatherForDestination(destination)
      .then((data) => isCurrent && setWeather(data))
      .catch((error) => {
        console.error("Couldn't load weather:", error);
        if (isCurrent) setHasFailed(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [destination]);

  return (
    <>
      <h2 className="dest-heading">Weather this week</h2>
      {hasFailed && <p className="stays-message">The forecast isn't available right now.</p>}
      {!hasFailed && !weather && <p className="stays-message" role="status">Loading the forecast…</p>}
      {weather && (
        <>
          <PhotoPanel className="weather-panel" photo={destination.image} caption={destination.name}>
            <p className="weather-now">
              <strong>{weather.current.temperature}°C</strong> {weather.current.condition}. Feels like {weather.current.feelsLike}°C.
            </p>
            <ol className="weather-days">
              {weather.forecast.map(({ icon: Icon = CloudSun, ...day }, index) => (
                <li key={day.date}>
                  <span>{formatDay(day.date, index)}</span>
                  <Icon size={22} role="img" aria-label={day.condition} />
                  <span>
                    <strong>{day.high}°</strong> {day.low}°
                  </span>
                </li>
              ))}
            </ol>
          </PhotoPanel>
          <p className="stays-credit">
            Forecast by{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>
          </p>
        </>
      )}
    </>
  );
}
