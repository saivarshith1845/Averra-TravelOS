import React from "react";
import Dialog from "./Dialog.jsx";

export default function ConfirmDialog({ title, description, cancelLabel, confirmLabel, onConfirm, onClose }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p>{description}</p>
      <div className="dialog-actions">
        <button type="button" className="button-secondary" onClick={onClose}>{cancelLabel}</button>
        <button type="button" className="button-danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Dialog>
  );
}
