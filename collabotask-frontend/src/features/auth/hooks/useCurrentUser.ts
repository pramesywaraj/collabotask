import { useQuery } from "@tanstack/react-query";

import { profileQuery } from "@/features/auth/api.ts";

export const useCurrentUser = () => useQuery(profileQuery);
