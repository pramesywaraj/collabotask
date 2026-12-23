import { useMutation } from "@tanstack/react-query";

import { register } from "@/features/auth/api";
import { useFinishSignIn } from "@/features/auth/hooks/use-finish-sign-in";

export function useRegister() {
  const finish = useFinishSignIn();
  return useMutation({ mutationFn: register, onSuccess: finish });
}
