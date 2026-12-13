import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { IconContext } from "@/shared/icons.ts";

import App from "@/App.tsx";
import "@/index.css";
import { applyDensity } from "@/lib/density.ts";

import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";

// Before the first render, so the first paint already has the right density.
applyDensity();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <IconContext.Provider value={{ size: 16, weight: "regular" }}>
      <App />
    </IconContext.Provider>
  </StrictMode>,
);
