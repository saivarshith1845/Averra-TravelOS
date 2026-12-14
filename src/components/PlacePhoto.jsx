import React, { useState } from "react";

/**
 * A photo of a place. Without one, shows a short note, or nothing for the `main` photo of a page.
 * `preview` is a smaller version, usually loaded already, that shows until the full one arrives.
 */
export default function PlacePhoto({ src, preview, className, main = false }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (src && src !== failedSrc) {
    return (
      <img
        className={className}
        src={src}
        alt=""
        loading={main ? "eager" : "lazy"}
        style={preview && { backgroundImage: `url("${preview}")` }}
        onError={() => setFailedSrc(src)}
      />
    );
  }
  return main ? null : <span className="no-photo">No photo yet</span>;
}
