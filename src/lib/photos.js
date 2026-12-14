/** The same photo at another width. Wikimedia Commons serves 330, 500, 960, 1280, 1920 and 3840. */
export function photoAt(url, width) {
  if (!url) return url;
  if (url.includes("images.unsplash.com")) return url.replace(/([?&]w=)\d+/, `$1${width}`);
  // A photo is never larger than the size it was saved with
  return url.replace(/\/(\d+)px-([^/]+)$/, (_, saved, file) => `/${Math.min(width, Number(saved))}px-${file}`);
}
