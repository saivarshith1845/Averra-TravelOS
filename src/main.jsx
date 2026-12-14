import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles/site.css";
import "./styles/map.css";
import "./styles/landing.css";
import "./styles/pages.css";
import "./styles/showcase.css";
import "./styles/stays.css";
import "./styles/trips.css";
import "./styles/plan.css";
import "./styles/photos.css";
import "./styles/journey.css";
import "./styles/settings.css";
import "./styles/effects.css";

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
}
