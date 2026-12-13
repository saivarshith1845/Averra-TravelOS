import React from "react";
import { ErrorState } from "./UXStates";

/** Shows a message in place of a page that crashed. Give it a key that changes with the page to reset it. */
export default class ErrorBoundary extends React.Component {
  state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  componentDidCatch(error) {
    console.error("This page crashed:", error);
  }

  render() {
    if (!this.state.hasFailed) return this.props.children;
    return (
      <ErrorState
        title="This page isn't working"
        description="Reload it, or go to another page from the menu."
        onRetry={() => window.location.reload()}
      />
    );
  }
}
