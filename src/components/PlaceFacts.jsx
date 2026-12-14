import React from "react";

/** Short facts about a place. Anything we don't know is simply not shown. */
export default function PlaceFacts({ facts }) {
  if (!facts) return null;
  const items = [
    facts.unesco && "UNESCO World Heritage Site",
    facts.since && `Dates from ${/century/.test(facts.since) ? "the " : ""}${facts.since}`,
    facts.architect && `Designed by ${facts.architect}`,
    facts.height && `${facts.height} m high`,
    facts.cuisine
  ].filter(Boolean);
  if (items.length === 0) return null;
  return <ul className="place-facts">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}
