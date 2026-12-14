import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingState } from "./UXStates";

/** Pages that need an account. Signed-out visitors go to sign-in, then come back here. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingState />;
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />;
}

/** Sign-in and sign-up. Once signed in, continues to the page the visitor first asked for. */
export function PublicOnlyRoute() {
  const { user, loading } = useAuth();
  const { state } = useLocation();

  if (loading) return <LoadingState />;
  return user ? <Navigate to={state?.from || "/home"} state={state?.from?.state} replace /> : <Outlet />;
}
