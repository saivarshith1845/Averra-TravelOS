import React from "react";
import { usePhotoSwap } from "../lib/usePhotoSwap.js";

/** A framed photo that wipes to the next one when `src` changes. */
export default function PhotoFrame({ src, className = "" }) {
  const photos = usePhotoSwap(src);
  return (
    <span className={`photo-frame ${className}`} aria-hidden="true">
      {photos.map((photo, index) => <img key={photo} className={index > 0 ? "is-arriving" : ""} src={photo} alt="" />)}
    </span>
  );
}
