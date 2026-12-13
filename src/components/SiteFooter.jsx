import React from "react";
import { Link } from "react-router-dom";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <Link className="wordmark" to="/">Averra</Link>
        <nav aria-label="Footer">
          <Link to="/explore">Explore</Link>
          <Link to="/hotels">Hotels</Link>
          <Link to="/flights">Flights</Link>
          <Link to="/plan">Plan a trip</Link>
        </nav>
        <p>
          Maps by <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, weather
          by <a href="https://open-meteo.com/">Open-Meteo</a>, photos from <a href="https://unsplash.com/">Unsplash</a>.
        </p>
      </div>
    </footer>
  );
}
