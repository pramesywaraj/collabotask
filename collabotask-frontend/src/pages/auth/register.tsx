import { Link, useSearchParams } from "react-router";

import { focusRing } from "@/lib/styles";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { RegisterForm } from "@/features/auth/components/register-form";
import { useRedirectIfSignedIn } from "@/features/auth/hooks/use-redirect-if-signed-in";

export function Component() {
  // Drawn at once; the server is asked in the background (ADR-064 §6).
  useRedirectIfSignedIn();
  const [params] = useSearchParams();
  const next = params.get("next");

  return (
    <AuthLayout
      heading="Create an account"
      headline="Bring your team onto one board."
      line="Create an account, make a workspace, and invite the people you work with."
      drawing="register"
    >
      <RegisterForm />
      <p className="text-muted-foreground text-sm">
        Already have an account?{" "}
        <Link
          // `next` crosses to the other screen (ADR-064 §6).
          to={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className={`text-primary rounded-sm underline ${focusRing}`}
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
