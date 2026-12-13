import React, { useState } from "react";
import { Link } from "react-router-dom";
import AuthPage from "../components/AuthPage";
import PasswordField from "../components/PasswordField";
import { LoadingState } from "../components/UXStates";
import { useAuth } from "../context/AuthContext";

/** Opened from the emailed link, which signs the visitor in. */
export default function ResetPasswordPage() {
  const { user, loading, updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("saving");
    const result = await updatePassword(password);
    setError(result.error || "");
    setStatus(result.error ? "idle" : "saved");
  };

  if (loading) return <LoadingState />;
  if (!user) {
    return (
      <AuthPage title="This link has expired" intro="Ask for a new one from the sign-in page.">
        <Link className="button-primary" to="/login">Go to sign in</Link>
      </AuthPage>
    );
  }
  if (status === "saved") {
    return (
      <AuthPage title="Password changed" intro="You're signed in. Use the new password next time.">
        <Link className="button-primary" to="/home">Continue</Link>
      </AuthPage>
    );
  }
  return (
    <AuthPage title="Choose a new password">
      <form className="form" onSubmit={handleSubmit}>
        <PasswordField label="New password" isNew value={password} onChange={setPassword} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="button-primary" disabled={status === "saving"}>
          {status === "saving" ? "Saving…" : "Save password"}
        </button>
      </form>
    </AuthPage>
  );
}
