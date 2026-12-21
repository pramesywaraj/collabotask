import { Link, useSearchParams } from "react-router";

import { focusRing } from "@/lib/styles";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { LoginForm } from "@/features/auth/components/login-form";
import { useRedirectIfSignedIn } from "@/features/auth/hooks/use-redirect-if-signed-in";

export function Component() {
  // Drawn at once; the server is asked in the background (ADR-064 §6).
  useRedirectIfSignedIn();
  const [params] = useSearchParams();
  const next = params.get("next");

  return (
    <AuthLayout
      heading="Sign in"
      headline="Plan your team’s work on one board."
      line="Everyone sees each change the moment it happens."
      drawing="login"
    >
      <LoginForm />
      <p className="text-muted-foreground text-sm">
        Don’t have an account yet?{" "}
        <Link
          // `next` crosses to the other screen (ADR-064 §6).
          to={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className={`text-primary rounded-sm underline ${focusRing}`}
        >
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
