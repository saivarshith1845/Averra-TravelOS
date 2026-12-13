import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Snowflake, Sun } from "lucide-react";
import { getDestinationCoordinates } from "./mapService.js";

const CACHE_MS = 15 * 60 * 1000;
const FORECAST_DAYS = 5;
const cache = new Map();

/** Conditions for WMO weather codes. The first range containing the code wins. */
const CONDITIONS = [
  [0, 0, "Clear sky", Sun],
  [1, 2, "Mostly sunny", CloudSun],
  [3, 3, "Overcast", Cloud],
  [45, 48, "Foggy", CloudFog],
  [51, 67, "Rain", CloudRain],
  [71, 77, "Snow", Snowflake],
  [80, 82, "Rain showers", CloudRain],
  [85, 86, "Snow showers", Snowflake],
  [95, 99, "Thunderstorm", CloudLightning]
];

function describeCode(code) {
  const [, , condition, icon] = CONDITIONS.find(([from, to]) => code >= from && code <= to) || [0, 0, "Cloudy", Cloud];
  return { condition, icon };
}

/** Live weather from Open-Meteo. Throws when there isn't a forecast. */
export async function getWeatherForDestination(destination) {
  const cached = cache.get(destination.id);
  if (cached && Date.now() - cached.loadedAt < CACHE_MS) return cached.weather;

  const coordinates = getDestinationCoordinates(destination);
  if (!coordinates) throw new Error(`No coordinates for ${destination.name}`);

  const query = new URLSearchParams({
    latitude: coordinates.lat,
    longitude: coordinates.lng,
    current: "temperature_2m,apparent_temperature,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    forecast_days: FORECAST_DAYS,
    timezone: "auto"
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`);
  if (!response.ok) throw new Error(`Weather request failed (${response.status})`);
  const { current, daily } = await response.json();

  const weather = {
    current: {
      temperature: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      ...describeCode(current.weather_code)
    },
    forecast: daily.time.map((date, index) => ({
      date,
      high: Math.round(daily.temperature_2m_max[index]),
      low: Math.round(daily.temperature_2m_min[index]),
      ...describeCode(daily.weather_code[index])
    }))
  };
  cache.set(destination.id, { loadedAt: Date.now(), weather });
  return weather;
}
