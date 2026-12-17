import { safeStorage } from "@/lib/safe-storage";

const key = (userId: string) => `collabotask:last-workspace:${userId}`;

export const readLastWorkspace = (userId: string): string | null =>
  safeStorage.getItem(key(userId));

export const writeLastWorkspace = (userId: string, wsId: string): void =>
  safeStorage.setItem(key(userId), wsId);
