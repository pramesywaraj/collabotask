import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { safeStorage } from "@/lib/safeStorage.ts";

type UiState = {
  sessionEnded: boolean;
  setSessionEnded: (v: boolean) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sessionEnded: false,
      setSessionEnded: (sessionEnded) => set({ sessionEnded }),
      sidebarOpen: true,
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    }),
    {
      name: "collabotask-ui",
      partialize: (s) => ({ sidebarOpen: s.sidebarOpen }),
      // persist saves after every set and doesn't catch a failed save, so a throwing
      // localStorage would make setSessionEnded throw inside the 401 handler.
      storage: createJSONStorage(() => safeStorage),
    },
  ),
);
