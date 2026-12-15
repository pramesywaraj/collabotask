import { useEffect } from "react";
import { isAxiosError } from "axios";
import { Outlet, redirect } from "react-router";

import { profileQuery } from "@/features/auth/api.ts";
import { queryClient } from "@/lib/queryClient.ts";
import { useUiStore } from "@/lib/uiStore.ts";
import { useWsStore } from "@/lib/wsStore.ts";

export async function loader() {
  try {
    await queryClient.ensureQueryData(profileQuery);
  } catch (err) {
    if (isAxiosError(err) && err.response?.status === 401) {
      throw redirect("/login");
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
