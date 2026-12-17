import { useQuery } from "@tanstack/react-query";

import { profileQuery } from "@/lib/session";

export const useCurrentUser = () => useQuery(profileQuery);
