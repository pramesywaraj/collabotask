import type { CSSProperties } from "react";
import type { IdentityHue } from "@/shared/identity-hues";

interface BoardMarkProps {
  hue: IdentityHue;
  size: 16 | 20;
}

// The straight mark's geometry, from brand/favicon.svg (ADR-049 §2); Logo draws it too.
// The Light/Dark pair goes in as custom properties and CSS picks one, as in avatar.tsx.
export default function BoardMark({ hue, size }: BoardMarkProps) {
  const fill = "fill-[var(--mark-light)] dark:fill-[var(--mark-dark)]";
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      className="shrink-0"
      style={
        {
          "--mark-light": hue.light.mark,
          "--mark-dark": hue.dark.mark,
        } as CSSProperties
      }
    >
      <rect className={fill} x="4" y="4" width="9" height="24" rx="1.5" />
      <rect className={fill} x="15" y="4" width="13" height="9" rx="1.5" />
      <rect className={fill} x="15" y="19" width="13" height="9" rx="1.5" />
    </svg>
  );
}
