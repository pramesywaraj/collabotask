import { useMutation } from "@tanstack/react-query";

import { login } from "@/features/auth/api";
import { useFinishSignIn } from "@/features/auth/hooks/use-finish-sign-in";

export function useLogin() {
  const finish = useFinishSignIn();
  return useMutation({ mutationFn: login, onSuccess: finish });
}
