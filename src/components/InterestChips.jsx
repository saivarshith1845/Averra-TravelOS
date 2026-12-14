import React from "react";
import { Check } from "lucide-react";
import PlacePhoto from "./PlacePhoto";
import { photoAt } from "../lib/photos.js";
import { getDestinationById } from "../services/catalogService.js";

// A place that shows what each interest is about
const PICTURED = {
  Culture: "kyoto",
  Food: "bangkok",
  Nature: "patagonia",
  Adventure: "swiss-alps",
  Relaxation: "zanzibar",
  Shopping: "tokyo",
  Romantic: "santorini",
  Luxury: "amalfi"
};

/** Any number of interests, as photos that stay chosen. */
export default function InterestChips({ legend, options, chosen, onToggle }) {
  return (
    <fieldset className="choice-field">
      <legend>{legend}</legend>
      <div className="interest-tiles">
        {options.map((option) => {
          const photo = getDestinationById(PICTURED[option])?.image;
          return (
            <button key={option} type="button" aria-pressed={chosen.includes(option)} onClick={() => onToggle(option)}>
              {photo && <PlacePhoto src={photoAt(photo, 500)} />}
              <span>{option}</span>
              <Check size={16} strokeWidth={3} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
