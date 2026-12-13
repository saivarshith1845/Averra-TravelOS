import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthPage from "../components/AuthPage";
import Dialog from "../components/Dialog";
import PasswordField from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";

/** PublicOnlyRoute moves the visitor on as soon as they're signed in. */
export default function LoginPage() {
  const { signIn } = useAuth();
  const { state } = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    const result = await signIn(email.trim(), password);
    setError(result.error || "");
    setIsSubmitting(false);
  };

  return (
    <AuthPage title="Sign in">
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <PasswordField label="Password" value={password} onChange={setPassword} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="button-primary" disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p>
        <button type="button" className="text-button" onClick={() => setIsResetOpen(true)}>Forgot your password?</button>
      </p>
      <p>
        New to Averra? <Link to="/signup" state={state}>Create an account</Link>
      </p>
      {isResetOpen && <ResetRequestDialog initialEmail={email} onClose={() => setIsResetOpen(false)} />}
    </AuthPage>
  );
}

function ResetRequestDialog({ initialEmail, onClose }) {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    const result = await resetPassword(email.trim());
    setError(result.error || "");
    setStatus(result.error ? "idle" : "sent");
  };

  if (status === "sent") {
    return (
      <Dialog title="Check your email" onClose={onClose}>
        <p>If {email} has an account, a link to choose a new password is on its way.</p>
        <div className="dialog-actions">
          <button type="button" className="button-primary" onClick={onClose}>Done</button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title="Reset your password" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <p>We'll email you a link to choose a new one.</p>
        <label>
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button-primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send link"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
