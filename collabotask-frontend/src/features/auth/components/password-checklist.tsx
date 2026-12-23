import { cn } from "cn";

import { CheckIcon, CircleIcon, XIcon } from "@/components/common/icons";
import type { PasswordRules } from "@/features/auth/password-rules";

// ADR-032 §4 and §7. Four rows from SRS UC-01's five checks: row 2 is both letter cases.
const ROWS: { label: string; met: (r: PasswordRules) => boolean }[] = [
  { label: "At least 8 characters", met: (r) => r.length },
  {
    label: "At least one uppercase letter (A-Z) and one lowercase letter (a-z)",
    met: (r) => r.upper && r.lower,
  },
  { label: "At least one number (0-9)", met: (r) => r.number },
  {
    label: "At least one symbol (e.g., ! @ # $ % ^ & *)",
    met: (r) => r.symbol,
  },
];

// The three looks of the Penpot part "Password rule" (ADR-032 §4, §9).
const LOOKS = {
  met: { Glyph: CheckIcon, colour: "text-done" },
  missed: { Glyph: XIcon, colour: "text-destructive-text" },
  unmet: { Glyph: CircleIcon, colour: "text-muted-foreground" },
};

interface PasswordChecklistProps {
  id: string;
  rules: PasswordRules;
  // True after a press that failed on the rules: a row not yet met turns to a rose cross.
  missed: boolean;
}

// Always shown. The password input points at it with aria-describedby, so a screen reader reads
// it when focus lands there. The glyph's shape, not its colour, carries the state (ADR-032 §4).
export function PasswordChecklist({
  id,
  rules,
  missed,
}: PasswordChecklistProps) {
  return (
    <ul id={id} className="flex flex-col gap-1">
      {ROWS.map(({ label, met }) => {
        const isMet = met(rules);
        const { Glyph, colour } =
          LOOKS[isMet ? "met" : missed ? "missed" : "unmet"];
        return (
          <li
            key={label}
            className={cn("flex items-start gap-2 text-xs", colour)}
          >
            <Glyph aria-hidden className="size-4 shrink-0" />
            <span>
              {label}
              <span className="sr-only"> {isMet ? "met" : "not met yet"}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
