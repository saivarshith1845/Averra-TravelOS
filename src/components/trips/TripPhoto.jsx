import React from "react";
import CaptionedPhoto from "../CaptionedPhoto";
import PlacePhoto from "../PlacePhoto";
import { photoAt } from "../../lib/photos.js";
import { usePictures } from "../../lib/usePictures.js";
import { getDestinationById } from "../../services/catalogService.js";

/** A trip's photo. One without a photo shows a sight from where it goes, with its name. */
export default function TripPhoto({ trip, width, main = false }) {
  const destination = getDestinationById(trip.destination_id || trip.destination);
  const { sights } = usePictures(destination);
  const url = trip.image || destination?.image;
  if (url) return <PlacePhoto src={photoAt(url, width)} preview={main ? photoAt(url, 960) : undefined} main={main} />;
  return sights[0] ? <CaptionedPhoto url={sights[0].photo.url} width={width} caption={sights[0].name} /> : null;
}
