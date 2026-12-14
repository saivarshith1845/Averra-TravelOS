import React from "react";
import CaptionedPhoto from "./CaptionedPhoto";

/** A panel with a photo down its side, or along its top on narrow screens. */
export default function PhotoPanel({ as: Panel = "div", photo, caption, className = "", children }) {
  return (
    <Panel className={`photo-panel ${className}`}>
      {photo && <CaptionedPhoto url={photo} width={960} caption={caption} />}
      <div>{children}</div>
    </Panel>
  );
}
