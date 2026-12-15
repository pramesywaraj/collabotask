import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// persist saves after every set and doesn't catch a failed save, so a throwing
// localStorage would make setSessionEnded throw inside the 401 handler.
const safeStorage = {
  getItem: (name: string) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      /* a failed save is not worth a crash */
    }
  },
  removeItem: (name: string) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* same */
    }
  },
};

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
      storage: createJSONStorage(() => safeStorage),
    },
  ),
);
