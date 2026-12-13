import React, { useState } from "react";

/** A photo of a place. Without one, shows a short note, or nothing when `optional` is set. */
export default function PlacePhoto({ src, className, optional = false }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (src && src !== failedSrc) {
    return <img className={className} src={src} alt="" loading="lazy" onError={() => setFailedSrc(src)} />;
  }
  return optional ? null : <span className="no-photo">No photo yet</span>;
}
