import { useNavigate, useSearchParams } from "react-router";

import { queryClient } from "@/lib/query-client";
import { safeNext } from "@/lib/safe-next";
import { useUiStore } from "@/lib/ui-store";

// What Login and Register both do once the server has said yes (ADR-064 §6): forget the old
// session's flag and data, then go where the person was headed. One place, so they cannot drift.
export function useFinishSignIn() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");
  return () => {
    useUiStore.getState().setSessionEnded(false);
    queryClient.clear();
    navigate(safeNext(next));
  };
}
