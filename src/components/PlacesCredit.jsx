import React from "react";

const articleName = (url) => decodeURIComponent(url.split("/wiki/")[1]).replace(/_/g, " ");

/** Credit that Wikivoyage's license asks for, linking each article the text came from. */
export default function PlacesCredit({ places }) {
  const articles = [...new Set(places.map((place) => place.source_url))].sort();
  if (articles.length === 0) return null;
  return (
    <details className="places-credit">
      <summary>From Wikivoyage, shortened</summary>
      <p>
        Text by Wikivoyage contributors, under{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Articles:{" "}
        {articles.map((url, index) => (
          <React.Fragment key={url}>
            {index > 0 && ", "}
            <a href={url}>{articleName(url)}</a>
          </React.Fragment>
        ))}
        .
      </p>
    </details>
  );
}
