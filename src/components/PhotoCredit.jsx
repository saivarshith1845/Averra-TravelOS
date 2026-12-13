import React from "react";

/** Names the photographer and license, as Wikimedia Commons licenses require. */
export default function PhotoCredit({ photo }) {
  if (!photo?.pageUrl) return null;
  return (
    <p className="photo-credit">
      Photo: <a href={photo.pageUrl}>{photo.author}</a>,{" "}
      {photo.licenseUrl ? <a href={photo.licenseUrl}>{photo.license}</a> : photo.license}
    </p>
  );
}
