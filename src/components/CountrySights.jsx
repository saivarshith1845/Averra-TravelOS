import React from "react";
import PhotoCards from "./PhotoCards";
import PlacesCredit from "./PlacesCredit";
import { usePictures } from "../lib/usePictures.js";

const SIGHTS_SHOWN = 12;
const DISHES_SHOWN = 4;

/** A country's best known sights, to add to a trip, and what to eat there. */
export default function CountrySights({ country, onAddToTrip }) {
  const pictures = usePictures(country);
  // Photos from elsewhere stand in when there are none, and they don't belong here
  const sights = pictures.sights.filter((sight) => sight.country_id === country.id).slice(0, SIGHTS_SHOWN);
  const dishes = pictures.dishes.slice(0, DISHES_SHOWN);

  return (
    <>
      {sights.length > 0 && (
        <section className="dest-section">
          <h2 className="dest-heading">What to see</h2>
          <PhotoCards
            places={sights}
            onPick={(sight) => onAddToTrip({ ...sight, category: "Sightseeing", destination: country.name })}
            labelFor={(sight) => `Add ${sight.name} to a trip`}
          />
        </section>
      )}
      {dishes.length > 0 && (
        <section className="dest-section">
          <h2 className="dest-heading">What to eat</h2>
          <PhotoCards places={dishes} />
        </section>
      )}
      <PlacesCredit places={[...sights, ...dishes]} />
    </>
  );
}
