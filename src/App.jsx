import React, { Suspense, lazy } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute, PublicOnlyRoute } from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import CatalogGate from "./components/CatalogGate";
import { LoadingState, NotFoundPage } from "./components/UXStates";
import LandingPage from "./pages/LandingPage";

// Every other page loads when it's first opened, so the landing page stays light
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const SharedTripPage = lazy(() => import("./pages/SharedTripPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ExplorePage = lazy(() => import("./pages/ExplorePage"));
const DestinationDetailPage = lazy(() => import("./pages/DestinationDetailPage"));
const PlanTripPage = lazy(() => import("./pages/PlanTripPage"));
const TripDetailPage = lazy(() => import("./pages/TripDetailPage"));
const TripsPage = lazy(() => import("./pages/TripsPage"));
const SavedPage = lazy(() => import("./pages/SavedPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const HotelDiscoveryPage = lazy(() => import("./pages/HotelDiscoveryPage"));
const FlightDiscoveryPage = lazy(() => import("./pages/FlightDiscoveryPage"));

export default function App() {
  return (
    <AuthProvider>
      <CatalogGate>
        <Suspense fallback={<LoadingState />}>
          <Routes>
            {/* Public landing page & shared trips */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/shared-trip/:shareToken" element={<SharedTripPage />} />

            {/* The emailed reset link signs the visitor in, so this can't be a signed-out-only route */}
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Public-only auth routes (redirects to /home if authenticated) */}
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
            </Route>

            {/* Protected routes requiring authentication */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/home" element={<DashboardPage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/destination/:id" element={<DestinationDetailPage />} />
                <Route path="/hotels" element={<HotelDiscoveryPage />} />
                <Route path="/flights" element={<FlightDiscoveryPage />} />
                <Route path="/plan" element={<PlanTripPage />} />
                <Route path="/trip/:id" element={<TripDetailPage />} />
                <Route path="/trips" element={<TripsPage />} />
                <Route path="/saved" element={<SavedPage />} />
                <Route path="/profile" element={<Navigate to="/settings" replace />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </CatalogGate>
    </AuthProvider>
  );
}
