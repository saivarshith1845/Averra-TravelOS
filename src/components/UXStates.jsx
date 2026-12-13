import React from "react";
import { Link } from "react-router-dom";

export function LoadingState({ title = "Loading…" }) {
  return <p className="page-message" role="status">{title}</p>;
}

export function SkeletonCard({ count = 3 }) {
  return (
    <div className="place-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => <div key={index} className="skeleton-tile" />)}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, actionLink, onAction }) {
  return (
    <div className="page-message">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {actionLink && <Link className="button-primary" to={actionLink}>{actionLabel}</Link>}
      {!actionLink && onAction && (
        <button type="button" className="button-primary" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", description, onRetry }) {
  return (
    <div className="page-message" role="alert">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {onRetry && <button type="button" className="button-secondary" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="page-message">
      <h1>We can't find that page</h1>
      <p>The link may be old, or the address may have a typo.</p>
      <div className="dest-actions">
        <Link className="button-primary" to="/explore">Explore destinations</Link>
        <Link className="button-secondary" to="/home">Go to Home</Link>
      </div>
    </div>
  );
}
