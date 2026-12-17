import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router/dom";

import { IconContext } from "@/components/common/icons";

import "@/index.css";
import { Toaster } from "@/components/ui/sonner";
import { applyDensity } from "@/lib/density";
import { queryClient } from "@/lib/query-client";
import { router } from "@/app/router";

import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";

// Before the first render, so the first paint already has the right density.
applyDensity();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <IconContext.Provider value={{ size: 16, weight: "regular" }}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster />
      </QueryClientProvider>
    </IconContext.Provider>
  </StrictMode>,
);
