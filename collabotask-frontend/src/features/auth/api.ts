import { api, type ApiEnvelope } from "@/lib/api.ts";

export type User = {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  system_role: string;
};

export async function fetchProfile() {
  const res = await api.get<ApiEnvelope<User>>("/user/profile");
  return res.data.data!;
}

// The key and the fetch, written once: the route loader passes this to ensureQueryData.
export const profileQuery = {
  queryKey: ["profile"],
  queryFn: fetchProfile,
  // No profile edit in Phase 1; sign-in and logout clear the cache.
  staleTime: Infinity,
} as const;
