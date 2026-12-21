import { useEffect } from "react";
import { isAxiosError } from "axios";
import { Outlet, redirect, type LoaderFunctionArgs } from "react-router";

import { profileQuery } from "@/lib/session";
import { queryClient } from "@/lib/query-client";
import { useUiStore } from "@/lib/ui-store";
import { useWsStore } from "@/lib/ws-store";

export async function loader({ request }: LoaderFunctionArgs) {
  try {
    await queryClient.ensureQueryData(profileQuery);
  } catch (err) {
    if (isAxiosError(err) && err.response?.status === 401) {
      // Keep the address, so signing in lands on it (ADR-064 §5). "/" has nothing to keep.
      const { pathname, search } = new URL(request.url);
      throw redirect(
        pathname === "/"
          ? "/login"
          : `/login?next=${encodeURIComponent(pathname + search)}`,
      );
    }
    throw err;
  }
  return null;
}

export function Component() {
  const sessionEnded = useUiStore((s) => s.sessionEnded);
  // StrictMode runs this twice in dev, so the WebSocket step must make connect() safe to call twice.
  // Never clear the flag here: sign-in does.
  useEffect(() => {
    useWsStore.getState().connect();
  }, []);

  if (sessionEnded) {
    return (
      <main>
        <h1>Session ended</h1>
        <p>The sign-in screen for an ended session (2.13) comes later.</p>
      </main>
    );
  }
  return <Outlet />;
}
