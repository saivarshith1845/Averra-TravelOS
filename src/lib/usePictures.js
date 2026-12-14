import { useEffect, useState } from "react";
import { SHOWCASE_SIGHTS } from "../data/showcase.js";
import { getDestinations, getPictures } from "../services/catalogService.js";

const NONE = { sights: [], dishes: [] };
let anywhere = null;

/** For trips to places we don't know: well-known sights and cities from around the world. */
function getAnywhere() {
  anywhere ||= { sights: [...SHOWCASE_SIGHTS, ...getDestinations().filter((place) => place.photo)], dishes: [] };
  return anywhere;
}

/** Photos of a country's sights and dishes, for what has no photo of its own. Empty until they've loaded. */
export function usePictures(destination) {
  const id = destination ? (destination.isCountryView ? destination.id : destination.country_id) : null;
  const [loaded, setLoaded] = useState({ id: null, pictures: NONE });

  useEffect(() => {
    if (!id) return undefined;
    let isCurrent = true;
    getPictures(id)
      .catch((error) => {
        console.error("Couldn't load this country's photos:", error);
        return getAnywhere();
      })
      .then((pictures) => isCurrent && setLoaded({ id, pictures: pictures.sights.length ? pictures : { ...getAnywhere(), dishes: pictures.dishes } }));
    return () => {
      isCurrent = false;
    };
  }, [id]);

  if (!id) return getAnywhere();
  return loaded.id === id ? loaded.pictures : NONE;
}
