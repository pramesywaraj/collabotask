import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormMessage } from "@/components/forms/form-message";
import { clearFormMessageOnChange } from "@/lib/clear-form-message";
import { PasswordChecklist } from "@/features/auth/components/password-checklist";
import { PasswordInput } from "@/features/auth/components/password-input";
import { checkPasswordRules } from "@/features/auth/password-rules";
import { describeSignInError } from "@/features/auth/sign-in-error";
import { useRegister } from "@/features/auth/hooks/use-register";
import {
  HIDDEN_WEAK_PASSWORD,
  registerSchema,
  type RegisterValues,
} from "@/features/auth/schemas";

// ADR-032 §8: errors on the press, then a field's error goes as its value passes (ADR-064 §1).
export function RegisterForm() {
  const registration = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    control,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { name: "", email: "", password: "", confirm: "" },
  });

  const password = useWatch({ control, name: "password" });
  const clearMessage = clearFormMessageOnChange(registration);

  // A password that missed the rules fails with a message nobody reads: the checklist is the
  // message, so its rows turn rose and the box with them (ADR-032 §4). The limit has a line.
  const passwordMessage = errors.password?.message;
  const missedRules = passwordMessage === HIDDEN_WEAK_PASSWORD;
  const passwordLine = missedRules ? undefined : passwordMessage;
  const failure = registration.isError
    ? describeSignInError(registration.error)
    : null;

  return (
    // noValidate: the browser's own bubbles would replace ADR-032 §7's wordings.
    <form
      noValidate
      onSubmit={handleSubmit(({ name, email, password }) =>
        // The confirmation is never sent (ADR-032 §8 rule 13).
        registration.mutate(
          { name, email, password },
          {
            onError: (err) => {
              const { field, message } = describeSignInError(err);
              // A taken email belongs under its field, with focus there (ADR-032 §2).
              if (field === "email") {
                setError("email", { message });
                setFocus("email");
              }
            },
          },
        ),
      )}
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="register-name">Name</FieldLabel>
          <Input
            id="register-name"
            autoComplete="name"
            maxLength={255} // so its too-long error can never appear (ADR-032 §8 rule 7)
            placeholder="Enter your name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "register-name-error" : undefined}
            {...register("name", clearMessage)}
          />
          <FieldError id="register-name-error">
            {errors.name?.message}
          </FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="register-email">Email</FieldLabel>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            {...register("email", clearMessage)}
          />
          <FieldError id="register-email-error">
            {errors.email?.message}
          </FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="register-password">Password</FieldLabel>
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            placeholder="Enter password"
            aria-invalid={!!errors.password}
            aria-describedby={
              passwordLine
                ? "register-password-rules register-password-error"
                : "register-password-rules"
            }
            // deps: after a press, changing the password re-checks the mismatch too (ADR-032 §8 rule 12).
            {...register("password", { ...clearMessage, deps: "confirm" })}
          />
          <PasswordChecklist
            id="register-password-rules"
            rules={checkPasswordRules(password)}
            missed={missedRules}
          />
          <FieldError id="register-password-error">{passwordLine}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="register-confirm">Confirm password</FieldLabel>
          <PasswordInput
            id="register-confirm"
            toggles="password confirmation"
            autoComplete="new-password"
            placeholder="Enter password again"
            aria-invalid={!!errors.confirm}
            aria-describedby={
              errors.confirm ? "register-confirm-error" : undefined
            }
            {...register("confirm", clearMessage)}
          />
          <FieldError id="register-confirm-error">
            {errors.confirm?.message}
          </FieldError>
        </Field>
        <FormMessage>{failure?.field ? null : failure?.message}</FormMessage>
        <Button type="submit" busy={registration.isPending}>
          {registration.isPending ? "Creating account…" : "Create account"}
        </Button>
      </FieldGroup>
    </form>
  );
}
