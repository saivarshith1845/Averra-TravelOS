import React, { useId } from "react";
import { Minus, Plus } from "lucide-react";

/** A number that can be typed or changed one at a time. */
export default function NumberStepper({ label, value, min, max, onChange }) {
  const id = useId();
  const step = (amount) => onChange(Math.min(max, Math.max(min, (Number(value) || min) + amount)));
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className="stepper">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={Number(value) <= min} onClick={() => step(-1)}>
          <Minus size={16} aria-hidden="true" />
        </button>
        <input id={id} type="number" required min={min} max={max} value={value} onChange={(event) => onChange(event.target.value)} />
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={Number(value) >= max} onClick={() => step(1)}>
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
