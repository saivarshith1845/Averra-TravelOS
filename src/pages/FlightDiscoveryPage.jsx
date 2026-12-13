import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { getDefaultTripDates } from "../lib/tripUtils.js";
import { estimateRoute, findAirport, getAirports, getFlightSearchUrl } from "../services/flightService.js";

export default function FlightDiscoveryPage() {
  const [searchParams] = useSearchParams();
  const [from, setFrom] = useState(() => findAirport(searchParams.get("origin"))?.code || "JFK");
  const [to, setTo] = useState(() => findAirport(searchParams.get("destination"))?.code || "CDG");
  const [isRoundTrip, setIsRoundTrip] = useState(true);
  const [dates, setDates] = useState(getDefaultTripDates);

  const isSameAirport = from === to;
  const route = isSameAirport ? null : estimateRoute(findAirport(from), findAirport(to));
  const returnDate = isRoundTrip ? dates.endDate : null;

  const changeDeparture = (startDate) =>
    setDates((current) => ({ startDate, endDate: startDate > current.endDate ? startDate : current.endDate }));

  const airportOptions = getAirports().map((airport) => (
    <option key={airport.code} value={airport.code}>
      {airport.city} ({airport.code})
    </option>
  ));

  return (
    <div className="stays-page">
      <header className="stays-header">
        <h1>Flights</h1>
        <p>Pick a route and dates, then see schedules and fares on Google Flights.</p>
      </header>

      <div className="stays-filters">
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

      {isSameAirport ? (
        <p className="stays-message" role="alert">Choose two different airports.</p>
      ) : (
        <div className="flight-route">
          <p className="flight-route-time">About {route.hours} hours nonstop</p>
          <p>
            {route.distanceKm.toLocaleString("en-US")} km in a straight line. Not every route has a nonstop flight, and
            connections take longer.
          </p>
          <a
            className="button-primary"
            href={getFlightSearchUrl({ from, to, departureDate: dates.startDate, returnDate })}
            target="_blank"
            rel="noopener noreferrer"
          >
            See flights <ExternalLink size={16} aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
