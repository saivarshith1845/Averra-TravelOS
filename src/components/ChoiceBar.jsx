import React, { useId } from "react";

/** One choice out of a few, side by side. The marker slides to whichever is chosen. */
export default function ChoiceBar({ legend, options, value, onChange }) {
  const name = useId();
  return (
    <fieldset className="choice-field">
      <legend>{legend}</legend>
      <div className="choice-bar" style={{ "--count": options.length, "--chosen": options.indexOf(value) }}>
        {options.map((option) => (
          <label key={option}>
            <input type="radio" name={name} value={option} checked={option === value} onChange={() => onChange(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
