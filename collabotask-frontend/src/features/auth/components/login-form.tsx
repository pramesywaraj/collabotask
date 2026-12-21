import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormMessage } from "@/components/forms/form-message";
import { describeSignInError } from "@/features/auth/sign-in-error";
import { useLogin } from "@/features/auth/hooks/use-login";
import { loginSchema, type LoginValues } from "@/features/auth/schemas";

// ADR-032 §8: errors on the press, then a field's error goes as its value passes (ADR-064 §1).
export function LoginForm() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  // The form message goes away when any field changes (ADR-032 §8 rule 5); the next press clears it too.
  // Only when one shows: reset() mid-request would also drop Busy and lose the answer (ADR-018 §5).
  const clearMessage = {
    onChange: () => {
      if (login.isError) login.reset();
    },
  };

  return (
    // noValidate: the browser's own bubbles would replace ADR-032 §7's wordings.
    <form noValidate onSubmit={handleSubmit((values) => login.mutate(values))}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="login-email">Email</FieldLabel>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email", clearMessage)}
          />
          <FieldError id="login-email-error">
            {errors.email?.message}
          </FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="login-password">Password</FieldLabel>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter password"
            aria-invalid={!!errors.password}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            {...register("password", clearMessage)}
          />
          <FieldError id="login-password-error">
            {errors.password?.message}
          </FieldError>
        </Field>
        <FormMessage>
          {login.isError ? describeSignInError(login.error).message : null}
        </FormMessage>
        <Button type="submit" busy={login.isPending}>
          {login.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </FieldGroup>
    </form>
  );
}
