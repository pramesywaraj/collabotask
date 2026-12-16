// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  type Config,
  type Hues,
  checkTokens,
  evaluate,
  normaliseColour,
  normaliseShadow,
  variableName,
} from "./check-tokens.ts";

// ---------------------------------------------------------------------------
// A tiny export, tiny tokens.css and tiny hues that agree with each other.
// Each test breaks one thing and expects the check to say so.
// ---------------------------------------------------------------------------

const token = (value: unknown, type: string) => ({
  $value: value,
  $type: type,
});
const color = (value: string) => token(value, "color");
const size = (value: string) => token(value, "sizing");

/** One box-shadow layer, as the export writes it */
const layer = (offsetY: string, blur: string, shade: string) => ({
  offsetX: "0",
  offsetY,
  blur,
  spread: "0",
  color: shade,
  inset: false,
});

function makeExport(extraColors: Record<string, unknown> = {}) {
  const theme = (dark: boolean) => ({
    color: {
      background: color(dark ? "#0C0A09" : "#FFFFFF"),
      border: color(dark ? "#44403C" : "#E7E5E4"),
      primary: color(dark ? "#A78BD9" : "#6B4E9E"),
      ring: color("{color.primary}"),
      scrim: color(dark ? "rgba(0, 0, 0, 0.6)" : "rgba(12, 10, 9, 0.32)"),
      identity: {
        brick: { mark: color(dark ? "#FFABA2" : "#7D3D38") },
      },
      ...extraColors,
    },
    shadow: {
      overlay: token(
        dark
          ? [layer("4", "12", "#00000080")]
          : [layer("4", "12", "#1C19171A"), layer("2", "4", "#1C191714")],
        "shadow",
      ),
    },
  });
  return {
    base: {
      size: {
        "list-max-height": size(
          "{size.control-height} * 7.5 + {spacing.list-gap} * 7",
        ),
      },
      spacing: { "list-gap": token("4", "spacing") },
    },
    "theme-light": theme(false),
    "theme-dark": theme(true),
    "density-fine": { size: { "control-height": size("36") } },
    "density-coarse": { size: { "control-height": size("44") } },
  };
}

const CSS = `
/* a comment, which the check ignores */
:root {
  --background: #FFFFFF;
  --border: #E7E5E4;
  --primary: #6B4E9E;
  --ring: var(--primary);
  --scrim: rgb(12 10 9 / 0.32);
  --shadow-overlay: 0 4px 12px 0 #1C19171A, 0 2px 4px 0 #1C191714;
  --control-height: 36px;
  --list-max-height: calc(var(--control-height) * 7.5 + 4px * 7);
}
:root.dark {
  --background: #0C0A09;
  --border: #44403C;
  --primary: #A78BD9;
  --ring: var(--primary);
  --scrim: rgb(0 0 0 / 0.6);
  --shadow-overlay: 0 4px 12px 0 #00000080;
}
:root[data-density="coarse"] {
  --control-height: 44px;
}
@theme inline {
  --color-background: var(--background);
  --color-border: var(--border);
  --color-primary: var(--primary);
  --color-ring: var(--ring);
  --color-scrim: var(--scrim);
  --shadow-overlay: var(--shadow-overlay);
}
`;

const HUES: Hues = {
  brick: { light: { mark: "#7D3D38" }, dark: { mark: "#FFABA2" } },
};

/** Replaces `from` with `to`, and fails the test if `from` isn't there to replace */
function change(text: string, from: string, to: string) {
  if (!text.includes(from)) throw new Error(`fixture has no "${from}"`);
  return text.replace(from, to);
}

const config: Config = {
  deliberate: [],
  mappings: [],
  fixedVariables: [],
  radiusSteps: [],
};

const run = (
  overrides: {
    tokens?: unknown;
    css?: string;
    hues?: Hues;
    config?: Config;
  } = {},
) =>
  checkTokens(
    {
      tokens: overrides.tokens ?? makeExport(),
      css: overrides.css ?? CSS,
      hues: overrides.hues ?? HUES,
    },
    overrides.config ?? config,
  );

// ---------------------------------------------------------------------------

describe("checkTokens", () => {
  it("says nothing when the code matches the export", () => {
    expect(run()).toEqual([]);
  });

  it("names a token whose value is wrong, and the theme it's in", () => {
    const css = change(CSS, "--border: #E7E5E4;", "--border: #D6D3D1;");
    expect(run({ css })).toEqual([
      "color.border: file #E7E5E4, code #D6D3D1 (theme-light)",
    ]);
  });

  it("names a Dark value that's wrong, though Light is right", () => {
    const css = change(CSS, "--primary: #A78BD9;", "--primary: #A78BD8;");
    expect(run({ css })).toEqual([
      "color.primary: file #A78BD9, code #A78BD8 (theme-dark)",
      "color.ring: file #A78BD9, code #A78BD8 (theme-dark)",
    ]);
  });

  it("names a Coarse value, and the calc() worked out from it", () => {
    const css = change(
      CSS,
      "--control-height: 44px;",
      "--control-height: 40px;",
    );
    expect(run({ css })).toEqual([
      "size.control-height: file 44px, code 40px (density-coarse)",
      "size.list-max-height: file 358px, code 328px (base, with density-coarse)",
    ]);
  });

  it("names a token the code has no variable for", () => {
    const css = change(CSS, "  --border: #E7E5E4;\n", "");
    expect(run({ css })).toContain(
      "color.border: file #E7E5E4, code has no --border (theme-light)",
    );
  });

  it("compares shadows layer by layer", () => {
    const css = change(CSS, "0 4px 12px 0 #1C19171A", "0 4px 10px 0 #1C19171A");
    expect(run({ css })).toEqual([
      "shadow.overlay: file 0 4px 12px 0 #1C19171A + 0 2px 4px 0 #1C191714, code 0 4px 10px 0 #1C19171A + 0 2px 4px 0 #1C191714 (theme-light)",
    ]);
  });

  it("reports a variable that no token explains", () => {
    const css = change(
      CSS,
      "--control-height: 36px;",
      "--control-height: 36px;\n  --brand-glow: #FF00FF;",
    );
    expect(run({ css })).toEqual([
      "--brand-glow: declared in :root, but no token or mapping explains it",
    ]);
  });

  it("reports a value declared in the wrong block", () => {
    const css = change(
      CSS,
      "--control-height: 44px;",
      "--control-height: 44px;\n  --border: #44403C;",
    );
    expect(run({ css })).toEqual([
      '--border: declared in :root[data-density="coarse"], but color.border belongs in :root and :root.dark',
    ]);
  });

  it("reports a Tailwind colour that points at the wrong variable", () => {
    const css = change(
      CSS,
      "--color-border: var(--border);",
      "--color-border: var(--primary);",
    );
    expect(run({ css })).toEqual([
      "--color-border: should be var(--border), but is var(--primary)",
    ]);
  });

  it("reports a variable Tailwind was never told about", () => {
    const css = change(CSS, "  --color-scrim: var(--scrim);\n", "");
    expect(run({ css })).toEqual([
      "--scrim: no --color-scrim in @theme inline, so Tailwind has no utility for it",
    ]);
  });

  it("reports a variable declared twice in one block", () => {
    const css = change(
      CSS,
      "--primary: #6B4E9E;",
      "--primary: #6B4E9E;\n  --primary: #6B4E9F;",
    );
    expect(run({ css })[0]).toBe("--primary: declared twice in :root");
  });

  it("refuses an export that is missing a set", () => {
    const tokens: Record<string, unknown> = makeExport();
    delete tokens["density-coarse"];
    expect(() => run({ tokens })).toThrow(
      'the export has no "density-coarse" set',
    );
  });
});

describe("a deliberate difference", () => {
  const accent: Config = {
    ...config,
    deliberate: [
      {
        token: "color.accent",
        code: "transparent",
        adr: "ADR-051 §8 rule 1",
        why: "nothing fills on hover",
      },
    ],
  };
  const withAccent = () => makeExport({ accent: color("#F5F5F4") });
  const cssWithAccent = (value: string) =>
    change(
      change(
        CSS,
        "--control-height: 36px;",
        `--control-height: 36px;\n  --accent: ${value};`,
      ),
      "--color-scrim: var(--scrim);",
      "--color-scrim: var(--scrim);\n  --color-accent: var(--accent);",
    );

  it("is accepted, though the file and the code differ", () => {
    expect(
      run({
        tokens: withAccent(),
        css: cssWithAccent("transparent"),
        config: accent,
      }),
    ).toEqual([]);
  });

  it("is not accepted once the code stops doing what the list says", () => {
    const lines = run({
      tokens: withAccent(),
      css: cssWithAccent("#F5F5F4"),
      config: accent,
    });
    expect(lines).toEqual([
      "color.accent: deliberately differs from the file (ADR-051 §8 rule 1, nothing fills on hover): code should be transparent, but --accent is #F5F5F4 (theme-light)",
      "color.accent: deliberately differs from the file (ADR-051 §8 rule 1, nothing fills on hover): code should be transparent, but --accent is #F5F5F4 (theme-dark)",
    ]);
  });

  it("can mean the code has no variable, and then must not have one", () => {
    const noVariable: Config = {
      ...config,
      deliberate: [
        {
          token: "shadow.overlay",
          code: null,
          adr: "ADR-036",
          why: "a border instead",
        },
      ],
    };
    const css = change(
      CSS,
      "  --shadow-overlay: 0 4px 12px 0 #1C19171A, 0 2px 4px 0 #1C191714;\n",
      "",
    )
      .replace("  --shadow-overlay: 0 4px 12px 0 #00000080;\n", "")
      .replace("  --shadow-overlay: var(--shadow-overlay);\n", "");
    expect(run({ css, config: noVariable })).toEqual([]);
    expect(run({ config: noVariable })).toContain(
      "shadow.overlay: deliberately has no variable (ADR-036, a border instead), but tokens.css declares --shadow-overlay (theme-light)",
    );
  });

  it("is reported when the export no longer has the token", () => {
    expect(run({ config: accent })).toEqual([
      "color.accent: listed as a deliberate difference (ADR-051 §8 rule 1), but theme-light has no such token",
      "color.accent: listed as a deliberate difference (ADR-051 §8 rule 1), but theme-dark has no such token",
    ]);
  });
});

/** Adds a hue after the ones the export already has, in both themes */
function addHue(
  tokens: ReturnType<typeof makeExport>,
  hue: string,
  light: string,
  dark: string,
) {
  const identity = (set: "theme-light" | "theme-dark") =>
    tokens[set].color.identity as Record<string, unknown>;
  identity("theme-light")[hue] = { mark: color(light) };
  identity("theme-dark")[hue] = { mark: color(dark) };
}

describe("identity hues", () => {
  it("names the order when two hues are swapped, and is silent when it matches", () => {
    const tokens = makeExport();
    addHue(tokens, "ochre", "#A57543", "#BC854C");
    const brick = HUES.brick;
    const ochre = {
      light: { mark: "#A57543" },
      dark: { mark: "#BC854C" },
    };
    expect(run({ tokens, hues: { brick, ochre } })).toEqual([]);
    expect(run({ tokens, hues: { ochre, brick } })).toEqual([
      "identity-hues.ts lists the hues as ochre, brick but the file's order is brick, ochre (ADR-052 §3)",
    ]);
  });

  it("follows a reference, as it does for every other colour", () => {
    const tokens = makeExport();
    tokens["theme-light"].color.identity.brick.mark = color("{color.primary}");
    const hues: Hues = {
      brick: { light: { mark: "#6B4E9E" }, dark: { mark: "#FFABA2" } },
    };
    expect(run({ tokens, hues })).toEqual([]);
  });

  it("names a tone that differs", () => {
    const hues: Hues = {
      brick: { light: { mark: "#7D3D38" }, dark: { mark: "#FFABA3" } },
    };
    expect(run({ hues })).toEqual([
      "color.identity.brick.mark: file #FFABA2, code #FFABA3 (theme-dark)",
    ]);
  });

  it("names a tone the code is missing, and one the file doesn't have", () => {
    const hues: Hues = {
      brick: { light: { tint: "#FFEBE8" }, dark: { mark: "#FFABA2" } },
    };
    expect(run({ hues })).toEqual([
      "color.identity.brick.mark: file #7D3D38, identity-hues.ts has no brick.light.mark (theme-light)",
      "identity-hues.ts has brick.light.tint, but the file has no color.identity.brick.tint (theme-light)",
    ]);
  });
});

describe("how values are written", () => {
  it("treats rgba() and rgb( / ) as one colour, and hex case as nothing", () => {
    expect(normaliseColour("rgba(12, 10, 9, 0.32)")).toBe(
      normaliseColour("rgb(12 10 9 / 0.32)"),
    );
    expect(normaliseColour("#e7e5e4")).toBe("#E7E5E4");
  });

  it("reads a shadow without its blur and spread", () => {
    expect(normaliseShadow("2px 4px #000000")).toBe("2px 4px 0 0 #000000");
    expect(normaliseShadow("inset 0 -2px 0 0 rgb(0 0 0 / 0.5)")).toBe(
      "inset 0 -2px 0 0 rgba(0, 0, 0, 0.5)",
    );
  });

  it("gives variables the names the ADRs use", () => {
    expect(variableName("color.scene.side")).toBe("--scene-side");
    expect(variableName("size.control-height")).toBe("--control-height");
    expect(variableName("spacing.card-gap")).toBe("--card-gap");
    expect(variableName("shadow.overlay")).toBe("--shadow-overlay");
  });
});

describe("evaluate", () => {
  it("does arithmetic with the usual order and brackets", () => {
    expect(evaluate("36 * 7.5 + 4 * 7")).toBe(298);
    expect(evaluate("(2 + 3) * 4 - 6 / 3")).toBe(18);
  });

  it("allows a leading minus", () => {
    expect(evaluate("(1) * -1")).toBe(-1);
    expect(evaluate("-(2 + 3)")).toBe(-5);
  });

  it("refuses anything that isn't arithmetic", () => {
    expect(() => evaluate("2 + abc")).toThrow();
    expect(() => evaluate("2 +")).toThrow();
    expect(() => evaluate("(2 + 3")).toThrow();
    expect(() => evaluate("2 ** 3")).toThrow();
  });
});
