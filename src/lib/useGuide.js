import { useEffect, useMemo, useState } from "react";
import { createPlaceFinder, readStops } from "./dayPlan.js";
import { addPhotos } from "./pictures.js";
import { findBase } from "./planner.js";
import { usePictures } from "./usePictures.js";
import { getDestinationById, getPlaces } from "../services/catalogService.js";

const NO_PLACES = [];

/** The guide to where a trip goes: its places, where its center is, and how to find an activity's place. */
export function useGuide(trip) {
  const destination = useMemo(() => getDestinationById(trip.destination_id || trip.destination), [trip.destination_id, trip.destination]);
  const [loaded, setLoaded] = useState({ id: null, places: NO_PLACES });
  const id = destination && !destination.isCountryView ? destination.id : null;

  useEffect(() => {
    if (!id) return undefined;
    let isCurrent = true;
    getPlaces(id)
      .then((places) => isCurrent && setLoaded({ id, places }))
      .catch((error) => {
        // The plan still reads well without photos and a map
        console.error("Couldn't load the places in this trip:", error);
        if (isCurrent) setLoaded({ id, places: NO_PLACES });
      });
    return () => {
      isCurrent = false;
    };
  }, [id]);

  const country = usePictures(destination);
  const places = loaded.id === id ? loaded.places : NO_PLACES;
  return useMemo(() => {
    const photographed = places.filter((place) => place.photo && ["sight", "activity"].includes(place.kind));
    // A whole country has no guide of its own, but its best known sights can be added to a trip
    const sights = destination?.isCountryView ? country.sights.filter((sight) => sight.country_id === destination.id) : NO_PLACES;
    return {
      destination,
      places,
      sights,
      // In a city, its own sights are closer to the trip than the rest of the country's
      pictures: { sights: photographed.length ? photographed : id && loaded.id !== id ? NO_PLACES : country.sights, dishes: country.dishes },
      isLoading: Boolean(id) && loaded.id !== id,
      findPlace: createPlaceFinder([...sights, ...places]),
      base: destination && places.length ? findBase(places, destination) : destination
    };
  }, [destination, places, country, id, loaded.id]);
}

/** Every day's stops, each with its place in the guide and a photo. */
export function useTripDays(days, guide) {
  return useMemo(() => addPhotos(days.map((day) => readStops(day.activities, guide.findPlace)), guide.pictures), [days, guide]);
}
