import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import PlacePhoto from "../components/PlacePhoto";
import RouteMap from "../components/RouteMap";
import { scrollBehavior } from "../lib/motion.js";
import { photoAt } from "../lib/photos.js";
import { pluralize } from "../lib/tripDraft.js";
import { getDefaultTripDates } from "../lib/tripUtils.js";
import { getDestinationById } from "../services/catalogService.js";
import { estimateRoute, findAirport, getAirports, getFlightSearchUrl } from "../services/flightService.js";

export default function FlightDiscoveryPage() {
  const [searchParams] = useSearchParams();
  const [from, setFrom] = useState(() => findAirport(searchParams.get("origin"))?.code || "JFK");
  const [to, setTo] = useState(() => findAirport(searchParams.get("destination"))?.code || "CDG");
  const [isRoundTrip, setIsRoundTrip] = useState(true);
  const [dates, setDates] = useState(getDefaultTripDates);

  const route = from === to ? null : estimateRoute(findAirport(from), findAirport(to));
  const returnDate = isRoundTrip ? dates.endDate : null;

  const changeDeparture = (startDate) =>
    setDates((current) => ({ startDate, endDate: startDate > current.endDate ? startDate : current.endDate }));

  const reach = useMemo(() => {
    const start = findAirport(from);
    return getAirports()
      .filter((airport) => airport.code !== from)
      .map((airport) => ({ airport, hours: estimateRoute(start, airport).hours }))
      .sort((a, b) => a.hours - b.hours);
  }, [from]);
  const longest = reach.at(-1).hours;

  const showRoute = (code) => {
    setTo(code);
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const airportOptions = getAirports().map((airport) => (
    <option key={airport.code} value={airport.code}>
      {airport.city} ({airport.code})
    </option>
  ));

  return (
    <div className="dest-page flights-page">
      <header className="flight-cover">
        {route && <RouteMap from={findAirport(from)} to={findAirport(to)} />}
        <div className="flight-cover-words">
          <h1>Flights</h1>
          {route ? (
            <>
              <h2>About {pluralize(route.hours, "hour")} nonstop</h2>
              <p>
                {findAirport(from).city} to {findAirport(to).city} is {route.distanceKm.toLocaleString("en-US")} km in a straight line.
                Not every route has a nonstop flight, and connections take longer.
              </p>
              <a
                className="button-primary"
                href={getFlightSearchUrl({ from, to, departureDate: dates.startDate, returnDate })}
                target="_blank"
                rel="noopener noreferrer"
              >
                See flights and fares <ExternalLink size={16} aria-hidden="true" />
              </a>
            </>
          ) : (
            <p role="alert">You're already in {findAirport(from).city}. Choose somewhere else to fly to.</p>
          )}
        </div>
      </header>

      <div className={`trip-starter flight-form is-overlapping${isRoundTrip ? "" : " is-one-way"}`}>
        <label>
          From
          <select value={from} onChange={(event) => setFrom(event.target.value)}>{airportOptions}</select>
        </label>
        <label>
          To
          <select value={to} onChange={(event) => setTo(event.target.value)}>{airportOptions}</select>
        </label>
        <label>
          Trip
          <select value={isRoundTrip ? "round" : "one-way"} onChange={(event) => setIsRoundTrip(event.target.value === "round")}>
            <option value="round">Round trip</option>
            <option value="one-way">One way</option>
          </select>
        </label>
        <label>
          Departure
          <input type="date" value={dates.startDate} onChange={(event) => changeDeparture(event.target.value)} />
        </label>
        {isRoundTrip && (
          <label>
            Return
            <input
              type="date"
              min={dates.startDate}
              value={dates.endDate}
              onChange={(event) => setDates({ ...dates, endDate: event.target.value })}
            />
          </label>
        )}
      </div>

      <section className="dest-section flight-reach">
        <header className="showcase-header">
          <h2>How far from {findAirport(from).city}?</h2>
          <p>Hours in the air if you flew straight there. Choose one to see it on the map.</p>
        </header>
        <ol>
          {reach.map(({ airport, hours }) => (
            <li key={airport.code}>
              <button type="button" aria-pressed={airport.code === to} onClick={() => showRoute(airport.code)}>
                <PlacePhoto src={photoAt(getDestinationById(airport.destinationId)?.image, 330)} />
                <span className="flight-reach-city">{airport.city}</span>
                <span className="flight-reach-line" style={{ "--share": hours / longest }} aria-hidden="true" />
                <span>{pluralize(hours, "hour")}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
