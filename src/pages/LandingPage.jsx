import React from "react";
import { Link } from "react-router-dom";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import PlacePhoto from "../components/PlacePhoto";
import { getDestinationById } from "../services/catalogService.js";

const FEATURED_IDS = ["kyoto", "rome", "paris", "bali", "new-york", "goa"];

// An example of the plans people build, using places from the Kyoto guide
const EXAMPLE_DAY = [
  ["8:00 AM", "Fushimi Inari Taisha", "Walk up through the vermilion gates before the crowds arrive."],
  ["12:30 PM", "Nishiki Market", "Lunch from the stalls: seafood, pickles and sweets."],
  ["3:00 PM", "Kinkaku-ji", "The gold-leafed temple above its pond."],
  ["6:30 PM", "Gion", "An evening walk past the wooden teahouses."]
];

const FEATURES = [
  [
    "A draft you can argue with",
    "Give Averra your dates and what you like. It suggests a day-by-day plan, and you move, swap or delete anything in it."
  ],
  ["Maps and weather in the same place", "Every destination has a map and a five-day forecast, so you can plan around the rain."],
  ["Easy to pass around", "Send the plan to whoever's coming with one link, or print it for the flight."]
];

export default function LandingPage() {
  const featured = FEATURED_IDS.map(getDestinationById).filter(Boolean);
  return (
    <div className="site">
      <SiteHeader />
      <main>
        <section className="landing-intro">
          <h1>Plan the trip you keep talking about</h1>
          <div>
            <p>Choose a place and your dates. Averra gives you a plan for each day, and you make it yours.</p>
            <div className="dest-actions">
              <Link className="button-primary" to="/signup">Start planning</Link>
              <Link className="button-secondary" to="/explore">Look at destinations</Link>
            </div>
          </div>
        </section>
        <figure className="landing-photo">
          <img src="/images/santorini-hero.jpg" width="1600" height="1109" alt="White and pastel houses stepping down a hillside to the sea at dusk" />
          <figcaption>Oia, Santorini</figcaption>
        </figure>

        <section className="landing-section">
          <div className="section-head">
            <h2>Places to start with</h2>
            <Link to="/explore">See all destinations</Link>
          </div>
          <ul className="landing-places">
            {featured.map((place) => (
              <li key={place.id}>
                <Link to={`/destination/${place.id}`}>
                  <PlacePhoto src={place.image} />
                  <h3>{place.name}</h3>
                  <p>{place.country}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="landing-example">
          <div>
            <h2>One day in Kyoto</h2>
            <p>This is what a plan looks like. Times, places and notes are all yours to change.</p>
            <ol className="trip-activities">
              {EXAMPLE_DAY.map(([time, name, note]) => (
                <li key={name} className="trip-activity is-readonly">
                  <p className="trip-activity-time">{time}</p>
                  <div className="trip-activity-body">
                    <h3>{name}</h3>
                    <p>{note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="landing-section landing-features">
          {FEATURES.map(([title, text]) => (
            <div key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </div>
          ))}
        </section>

        <section className="landing-section landing-close">
          <h2>Got somewhere in mind?</h2>
          <Link className="button-primary" to="/signup">Start planning</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
