import React, { useEffect, useId, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";

/**
 * A button that opens a short list of actions.
 * `items` are { label, icon, onSelect, isDanger, isDisabled }; an item with `heading` starts a group instead.
 */
export default function ActionMenu({ label, items, className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    ref.current.querySelector("[role=menuitem]:not(:disabled)")?.focus();
    const closeOutside = (event) => !ref.current?.contains(event.target) && setIsOpen(false);
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    ref.current.querySelector("button").focus();
  };

  const handleKeyDown = (event) => {
    if (!isOpen) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    }
    if (event.key === "Tab") setIsOpen(false);
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const buttons = [...ref.current.querySelectorAll("[role=menuitem]:not(:disabled)")];
    buttons.at((buttons.indexOf(document.activeElement) + step) % buttons.length).focus();
  };

  return (
    <div ref={ref} className={`menu ${className}`} onKeyDown={handleKeyDown}>
      <button
        type="button"
        className="menu-button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? id : undefined}
        aria-label={label}
        title={label}
        onClick={() => setIsOpen(!isOpen)}
      >
        <MoreHorizontal size={20} aria-hidden="true" />
      </button>
      {isOpen && (
        <div id={id} className="menu-list" role="menu" aria-label={label}>
          {items.filter(Boolean).map(({ heading, label: name, icon: Icon, onSelect, isDanger, isDisabled }) =>
            heading ? (
              <p key={heading}>{heading}</p>
            ) : (
              <button
                key={name}
                type="button"
                role="menuitem"
                className={isDanger ? "is-danger" : undefined}
                disabled={isDisabled}
                onClick={() => {
                  close();
                  onSelect();
                }}
              >
                {Icon && <Icon size={17} aria-hidden="true" />}
                {name}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
