import { useEffect } from "react";
import { isAxiosError } from "axios";
import { useNavigate, useSearchParams } from "react-router";

import { profileQuery } from "@/lib/session";
import { queryClient } from "@/lib/query-client";
import { safeNext } from "@/lib/safe-next";

// Login and Register draw at once and ask the server in the background (ADR-064 §6).
// Always a fresh request, never the cache: an expired session still has a cached profile,
// and trusting it would bounce 2.13's Sign in straight back to 2.13.
export function useRedirectIfSignedIn() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");

  useEffect(() => {
    let unmounted = false;
    queryClient
      // No retry: the form is already showing, so a second try would only delay the answer.
      .fetchQuery({ ...profileQuery, staleTime: 0, retry: false })
      .then(() => {
        if (!unmounted) navigate(safeNext(next), { replace: true });
      })
      .catch((err: unknown) => {
        // Signed out: drop the stale profile so the guard cannot let you through on it.
        // Any other failure (server down, timeout) leaves the form where you can retry.
        if (!unmounted && isAxiosError(err) && err.response?.status === 401) {
          queryClient.removeQueries({ queryKey: profileQuery.queryKey });
        }
      });
    return () => {
      unmounted = true;
    };
  }, [navigate, next]);
}
