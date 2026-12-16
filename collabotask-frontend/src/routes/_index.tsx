import { redirect } from "react-router";

import { profileQuery } from "@/features/auth/api.ts";
import { readLastWorkspace } from "@/lib/lastWorkspace.ts";
import { queryClient } from "@/lib/queryClient.ts";

export async function loader() {
  // Calls ensureQueryData itself: React Router runs parent and child loaders at the same time, and TanStack Query shares the one request.
  const user = await queryClient.ensureQueryData(profileQuery);
  const ws = readLastWorkspace(user.id);
  return redirect(ws ? `/workspaces/${ws}` : "/workspaces");
}

// Never renders: the loader always redirects.
export function Component() {
  return null;
}
