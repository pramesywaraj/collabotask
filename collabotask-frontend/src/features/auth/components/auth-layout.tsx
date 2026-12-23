import type { ReactNode } from "react";

import { Logo } from "@/components/common/logo";

interface AuthLayoutProps {
  heading: string;
  headline: string;
  line: string;
  drawing: "login" | "register";
  children: ReactNode;
}

// The split screen of ADR-050, as ADR-051 §1 and §9 changed it. From 1024 up: the form in a
// 560 column and the pale picture side beside it, both starting 136 from the top. Below 1024:
// the form alone, centred. Fixed sizes are Tailwind values, not variables (ADR-051 §8 rule 3).
export function AuthLayout({
  heading,
  headline,
  line,
  drawing,
  children,
}: AuthLayoutProps) {
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[560px_1fr]">
      <main className="bg-background flex min-h-svh items-center justify-center px-4 py-6 lg:items-start lg:pt-[136px]">
        <div className="flex w-full max-w-[400px] flex-col gap-6">
          <Logo size={32} />
          <h1 className="text-heading text-title font-semibold">{heading}</h1>
          {children}
        </div>
      </main>
      {/* After the form in the page, so the keyboard and a screen reader reach the form first. */}
      <aside className="bg-scene-side hidden p-6 lg:block lg:pt-[136px]">
        <div className="mx-auto max-w-[720px]">
          <p className="text-scene-heading text-xl font-semibold tracking-[-0.2px]">
            {headline}
          </p>
          <p className="text-scene-text mt-2 text-base">{line}</p>
          {/* Decorative: the headline and the line carry the meaning (ADR-050 §3 rule 5). */}
          <img
            src={`/illustrations/${drawing}.svg`}
            alt=""
            width={1536}
            height={1024}
            loading="lazy"
            className="mt-6 h-auto w-full"
          />
        </div>
      </aside>
    </div>
  );
}
