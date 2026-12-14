import React from "react";

const SOURCES = [
  ["wikipedia.org", "Wikipedia"],
  ["wikivoyage.org", "Wikivoyage"],
  ["wikidata.org", "Wikidata"],
  ["overturemaps.org", "Overture Maps"]
];

/** The site a place's description comes from. */
export const sourceName = (url) => SOURCES.find(([host]) => url.includes(host))?.[1] || "Source";

/** Credits that the licenses of the texts and photos ask for, one line per place. */
export default function PlacesCredit({ places }) {
  if (places.length === 0) return null;
  return (
    <details className="places-credit">
      <summary>Text and photo credits</summary>
      <p>
        Text is shortened and shared under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
        Places are checked against <a href="https://overturemaps.org/">Overture Maps</a> and{" "}
        <a href="https://www.wikidata.org/">Wikidata</a>.
      </p>
      <ul>
        {places.map(({ id, name, source_url: url, photo }) => (
          <li key={id}>
            {name}: text from <a href={url}>{sourceName(url)}</a>
            {photo && (
              <>
                , photo by <a href={photo.pageUrl}>{photo.author}</a>,{" "}
                {photo.licenseUrl ? <a href={photo.licenseUrl}>{photo.license}</a> : photo.license}
              </>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}
