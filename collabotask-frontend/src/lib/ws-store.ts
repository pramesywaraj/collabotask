import { create } from "zustand";

// The shape only. Socket and reconnect come later: see "WebSocket lifecycle" in docs/architecture/frontend-architecture.md.
// It delivers frames through subscribe(); each feature applies its own and this file never imports one (ADR-063 §5).
export type PresenceUser = { id: string; name: string; avatar_url?: string };

type WsState = {
  status: "idle" | "connecting" | "connected" | "reconnecting";
  joinedRooms: Set<string>;
  presence: Map<string, PresenceUser[]>;
  connect: () => void;
  disconnect: () => void;
};

export const useWsStore = create<WsState>()(() => ({
  status: "idle",
  joinedRooms: new Set(),
  presence: new Map(),
  connect: () => {},
  disconnect: () => {},
}));
