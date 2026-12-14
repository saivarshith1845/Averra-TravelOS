import React, { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import ErrorBoundary from "./ErrorBoundary";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import { LoadingState } from "./UXStates";

export default function AppLayout() {
  const { pathname } = useLocation();

  return (
    <div className="site">
      <SiteHeader />
      <main className="site-main">
        {/* Keeps the header in place while the next page loads */}
        <Suspense fallback={<LoadingState />}>
          <ErrorBoundary key={pathname}>
            <div className="page">
              <Outlet />
            </div>
          </ErrorBoundary>
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
