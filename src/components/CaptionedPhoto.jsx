import React from "react";
import PlacePhoto from "./PlacePhoto";
import { photoAt } from "../lib/photos.js";

/** A photo that names what it shows when that isn't the thing it stands beside. */
export default function CaptionedPhoto({ url, width, caption, className = "" }) {
  return (
    <span className={`captioned-photo ${className}`}>
      <PlacePhoto src={photoAt(url, width)} />
      {caption && <span className="photo-caption">{caption}</span>}
    </span>
  );
}
