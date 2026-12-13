import React, { useState } from "react";

export const MIN_PASSWORD_LENGTH = 6;

export default function PasswordField({ label, isNew = false, value, onChange }) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <label>
      {label}
      <span className="password-field">
        <input
          type={isVisible ? "text" : "password"}
          required
          minLength={isNew ? MIN_PASSWORD_LENGTH : undefined}
          autoComplete={isNew ? "new-password" : "current-password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button type="button" aria-label={isVisible ? "Hide password" : "Show password"} onClick={() => setIsVisible(!isVisible)}>
          {isVisible ? "Hide" : "Show"}
        </button>
      </span>
      {isNew && <small>At least {MIN_PASSWORD_LENGTH} characters</small>}
    </label>
  );
}
