import React from "react";
import { Link } from "react-router-dom";

/** Layout for sign-in, sign-up and password reset. */
export default function AuthPage({ title, intro, children }) {
  return (
    <div className="auth-page">
      <main>
        <Link className="wordmark" to="/">Averra</Link>
        <div className="auth-panel">
          <h1>{title}</h1>
          {intro && <p>{intro}</p>}
          {children}
        </div>
      </main>
      <img src="/images/bali-adventure.jpg" alt="" />
    </div>
  );
}
