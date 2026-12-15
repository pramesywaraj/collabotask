import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router/dom";

import { IconContext } from "@/shared/icons.ts";

import "@/index.css";
import { Toaster } from "@/components/ui/sonner.tsx";
import { applyDensity } from "@/lib/density.ts";
import { queryClient } from "@/lib/queryClient.ts";
import { router } from "@/router.tsx";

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
