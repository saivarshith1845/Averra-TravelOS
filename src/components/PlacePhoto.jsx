import React, { useState } from "react";

/** A photo of a place. Without one, shows a short note, or nothing for the `main` photo of a page. */
export default function PlacePhoto({ src, className, main = false }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (src && src !== failedSrc) {
    return <img className={className} src={src} alt="" loading={main ? "eager" : "lazy"} onError={() => setFailedSrc(src)} />;
  }
  return main ? null : <span className="no-photo">No photo yet</span>;
}
