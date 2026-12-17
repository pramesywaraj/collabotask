import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

// Defaults, not decisions.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // The WebSocket keeps data fresh (ADR-012).
      refetchOnWindowFocus: false,
      // Retry once, never a 4xx: a 401 reaches the sign-in redirect without a 1s delay.
      retry: (count, err) =>
        count < 1 &&
        !(isAxiosError(err) && err.response && err.response.status < 500),
    },
    // A repeat of a refused change must not happen.
    mutations: { retry: 0 },
  },
});
