import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthPage from "../components/AuthPage";
import PasswordField from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";

/** PublicOnlyRoute moves the visitor on as soon as they're signed in. */
export default function SignupPage() {
  const { signUp } = useAuth();
  const { state } = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    const result = await signUp(email.trim(), password, name.trim());
    setError(result.error || "");
    setNeedsConfirmation(Boolean(result.requireEmailConfirmation));
    setIsSubmitting(false);
  };

  if (needsConfirmation) {
    return (
      <AuthPage title="Check your email" intro={`We sent a link to ${email.trim()}. Open it to finish creating your account.`}>
        <Link className="button-primary" to="/login" state={state}>Go to sign in</Link>
      </AuthPage>
    );
  }

  return (
    <AuthPage title="Create an account" intro="It's free, and it keeps your trips on every device.">
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Name
          <input type="text" required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <PasswordField label="Password" isNew value={password} onChange={setPassword} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="button-primary" disabled={isSubmitting}>
          {isSubmitting ? "Creating your account…" : "Create account"}
        </button>
      </form>
      <p>
        Already have an account? <Link to="/login" state={state}>Sign in</Link>
      </p>
    </AuthPage>
  );
}
