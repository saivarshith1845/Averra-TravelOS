import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import Dialog from "../Dialog.jsx";
import { tripService } from "../../services/tripService";
import { isDatabaseTripId } from "../../lib/tripUtils.js";

export default function ShareTripModal({ trip, onClose, onTripUpdated }) {
  const [shareToken, setShareToken] = useState(trip.is_public ? trip.share_token : null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState("");

  const shareUrl = shareToken ? `${window.location.origin}/shared-trip/${shareToken}` : "";
  const canShare = isDatabaseTripId(trip.id);

  const setSharing = async (isPublic) => {
    setIsUpdating(true);
    setError("");
    try {
      const updated = await tripService.shareTrip(trip.id, isPublic);
      setShareToken(updated.is_public ? updated.share_token : null);
      setIsCopied(false);
      onTripUpdated({ id: trip.id, is_public: updated.is_public, share_token: updated.share_token });
    } catch (shareError) {
      console.error("Couldn't change sharing:", shareError);
      setError("The sharing setting didn't change. Try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setIsCopied(true);
    } catch {
      setError("The link wasn't copied. Select it and copy it yourself.");
    }
  };

  return (
    <Dialog title="Share this trip" onClose={onClose}>
      {!canShare && <p>This trip is only saved in this browser, so it can't be shared.</p>}
      {canShare && !shareUrl && <p>Only you can see this trip. Create a link to let other people view it.</p>}
      {shareUrl && (
        <>
          <p>Anyone with this link can view the trip. They can't change it.</p>
          <label>
            Link
            <input type="text" readOnly value={shareUrl} onFocus={(event) => event.target.select()} />
          </label>
        </>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button type="button" className="button-secondary" onClick={onClose}>Close</button>
        {shareUrl && (
          <button type="button" className="button-secondary" disabled={isUpdating} onClick={() => setSharing(false)}>
            Stop sharing
          </button>
        )}
        {shareUrl && (
          <button type="button" className="button-primary" onClick={copyLink}>
            {isCopied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {isCopied ? "Copied" : "Copy link"}
          </button>
        )}
        {canShare && !shareUrl && (
          <button type="button" className="button-primary" disabled={isUpdating} onClick={() => setSharing(true)}>
            Create link
          </button>
        )}
      </div>
    </Dialog>
  );
}
