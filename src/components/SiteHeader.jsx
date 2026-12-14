import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const MAIN_LINKS = [
  ["/explore", "Explore"],
  ["/hotels", "Hotels"],
  ["/flights", "Flights"],
  ["/trips", "My trips"]
];

/** Header for every page. Links depend on whether someone is signed in. */
export default function SiteHeader({ isOverPhoto = false }) {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const links = user
    ? [...MAIN_LINKS, ["/saved", "Saved"], ["/settings", "Settings"]]
    : MAIN_LINKS;

  const handleSignOut = async () => {
    // Leave first: signing out on a private page would redirect to sign-in
    navigate("/");
    await signOut();
  };

  return (
    <header className={isOverPhoto ? "site-header is-over-photo" : "site-header"}>
      <div className="site-header-inner">
        <Link className="wordmark" to={user ? "/home" : "/"}>Averra</Link>
        <button
          type="button"
          className="site-menu-button"
          aria-expanded={isOpen}
          aria-controls="site-nav"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          {isOpen ? "Close" : "Menu"}
        </button>
        <nav id="site-nav" className={isOpen ? "site-nav is-open" : "site-nav"} aria-label="Main">
          {links.map(([path, label]) => <NavLink key={path} to={path}>{label}</NavLink>)}
          {user ? (
            <button type="button" onClick={handleSignOut}>Sign out</button>
          ) : (
            <NavLink to="/login">Sign in</NavLink>
          )}
          <Link className="button-primary" to="/plan">Plan a trip</Link>
        </nav>
      </div>
    </header>
  );
}
