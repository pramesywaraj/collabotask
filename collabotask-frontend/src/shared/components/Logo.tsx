interface LogoProps {
  size: 32 | 28 | 20 | 16;
}

// Not a link: whoever uses it wraps it in one. At 32 and 28 the name labels that link; at 20 and 16 there's no name, so the link needs an aria-label.
export default function Logo({ size }: LogoProps) {
  if (size < 24) {
    // The straight mark, from brand/favicon.svg (ADR-049 §2, §5). Also drawn in BoardMark.
    return (
      <svg
        viewBox="0 0 32 32"
        width={size}
        height={size}
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          className="fill-logo-still"
          x="4"
          y="4"
          width="9"
          height="24"
          rx="1.5"
        />
        <rect
          className="fill-logo-still"
          x="15"
          y="4"
          width="13"
          height="9"
          rx="1.5"
        />
        <rect
          className="fill-logo-moving"
          x="15"
          y="19"
          width="13"
          height="9"
          rx="1.5"
        />
      </svg>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      {/* The full mark, from brand/logo-mark.svg (ADR-049 §1). */}
      <svg
        viewBox="0 0 32 32"
        width={size}
        height={size}
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          className="fill-logo-still"
          x="5"
          y="5"
          width="8"
          height="22"
          rx="1.3333"
        />
        <rect
          className="fill-logo-still"
          x="15"
          y="5"
          width="12"
          height="8"
          rx="1.3333"
        />
        <rect
          className="fill-logo-moving"
          x="15"
          y="19"
          width="12"
          height="8"
          rx="1.3333"
          transform="rotate(-8 21 23) translate(1.5 0)"
        />
      </svg>
      <span
        className={`text-logo-name font-semibold ${size === 32 ? "text-xl" : "text-[17.5px]/7"}`}
      >
        CollaboTask
      </span>
    </span>
  );
}
