import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import LandingDay from "../components/LandingDay";
import LandingHero from "../components/LandingHero";
import LandingTools from "../components/LandingTools";
import PlacesCredit from "../components/PlacesCredit";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import DestinationPanels from "../components/showcase/DestinationPanels";
import ExperienceRow from "../components/showcase/ExperienceRow";
import HotelShowcase from "../components/showcase/HotelShowcase";
import SightMosaic from "../components/showcase/SightMosaic";
import { ErrorState } from "../components/UXStates";
import { SHOWCASE_EXPERIENCES, SHOWCASE_HOTELS, SHOWCASE_SIGHTS } from "../data/showcase.js";
import { getDestinations, isCatalogLoaded, loadCatalog } from "../services/catalogService.js";

const CREDITED = [...SHOWCASE_SIGHTS, ...SHOWCASE_EXPERIENCES, ...SHOWCASE_HOTELS];

/** The list of destinations, loaded after the page has drawn. */
function useCatalog() {
  const [status, setStatus] = useState(() => (isCatalogLoaded() ? "ready" : "loading"));

  const load = () => {
    setStatus("loading");
    loadCatalog()
      .then(() => setStatus("ready"))
      .catch(() => setStatus("error"));
  };
  useEffect(() => {
    if (!isCatalogLoaded()) load();
  }, []);

  return { status, retry: load };
}

export default function LandingPage() {
  const { status, retry } = useCatalog();
  const isReady = status === "ready";

  return (
    <div className="site landing">
      <SiteHeader isOverPhoto />
      <main>
        <LandingHero />
        {isReady && (
          <DestinationPanels
            title="Explore destinations"
            destinations={getDestinations()}
            link={<Link to="/explore">See all {getDestinations().length}</Link>}
          />
        )}
        {status === "loading" && <div className="panels-waiting" aria-hidden="true" />}
        {status === "error" && (
          <ErrorState title="The destinations didn't load" description="Check your connection and try again." onRetry={retry} />
        )}

        <SightMosaic sights={SHOWCASE_SIGHTS} title="Sights worth the journey" intro="Open one for a guide to everything around it." />
        <ExperienceRow experiences={SHOWCASE_EXPERIENCES} title="Things to do when you're there" />
        <HotelShowcase
          hotels={SHOWCASE_HOTELS}
          title="Explore hotels"
          intro="A Dutch palace in Kochi, a railway hotel in London, a lodge between two lakes in the Andes. Rates open on Google Hotels."
        />
        <LandingDay />
        <LandingTools />

        <section className="checked">
          <h2>Every place has two sources</h2>
          <div>
            <p>
              The places in our guides come from Wikivoyage and Wikipedia, and each one is checked against a second source.
              Restaurants and hotels have to be in <a href="https://overturemaps.org/">Overture Maps</a>, a worldwide
              record of businesses, and not marked as closed. Sights have to be there or on{" "}
              <a href="https://www.wikidata.org/">Wikidata</a>. Nothing is sponsored.
            </p>
            <PlacesCredit places={CREDITED} />
          </div>
        </section>

        <section className="closing">
          <div className="closing-photo">
            <img src="https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=2000&q=80" alt="" loading="lazy" />
          </div>
          <div className="closing-words">
            <h2>Where to next?</h2>
            <Link className="button-primary" to="/plan">Plan a trip</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
