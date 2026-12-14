import { toPlainText } from "./wikitext.mjs";

/** The photographer's name, out of a credit that often holds links and notes. */
function readAuthor(html) {
  const text = toPlainText(html.replace(/<[^>]+>/g, " "))
    .replace(/[[(<]?[\w.+-]+@[\w-]+\.[\w.]+[\])>]?/g, "")
    .replace(/No machine-readable author provided\.\s*/i, "")
    .replace(/\s+assumed \(based on.*$/i, "")
    .replace(/^The original uploader was\s+/i, "")
    .replace(/\s*\(?original text.*$/i, "")
    .replace(/^(?:photo(?:graph)?(?: taken)? by|by)\s+/i, "")
    .trim();
  return text.length > 80 ? `${text.slice(0, 77).trim()}…` : text || "Author on Wikimedia Commons";
}

/** A Commons photo in the form the site keeps it, or null when the file isn't a picture. */
export function toPhoto(photo) {
  if (!photo || !/jpeg|png|webp|tiff/.test(photo.mime)) return null;
  const author = readAuthor(photo.author);
  return { url: photo.url, author, license: photo.license, licenseUrl: photo.licenseUrl, pageUrl: photo.pageUrl };
}
