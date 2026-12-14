import { useEffect, useState } from "react";

/**
 * The photos to stack in a frame: the one that was there, then the new one once it has downloaded.
 * The stylesheet wipes `.is-arriving` over the photo below it.
 */
export function usePhotoSwap(src) {
  const [photos, setPhotos] = useState(() => (src ? [src] : []));

  useEffect(() => {
    if (!src) {
      setPhotos([]);
      return undefined;
    }
    let isCurrent = true;
    const image = new Image();
    image.src = src;
    image
      .decode()
      .then(() => isCurrent && setPhotos((shown) => (shown.at(-1) === src ? shown : [...shown.slice(-1), src])))
      .catch(() => {}); // keep the photo that's already there
    return () => {
      isCurrent = false;
    };
  }, [src]);

  return photos;
}
