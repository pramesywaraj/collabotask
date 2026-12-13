/**
 * `pnpm check:tokens`: proofreads the code's design tokens against the Penpot export
 * (step 5 of the scaffold plan; ADR-061, "Also settled").
 *
 * It reads three things and prints one line per difference, then exits 1.
 * Silence and exit 0 means they match.
 * - docs/architecture/tokens/collabotask-tokens.json: the design file's tokens
 * - src/styles/tokens.css: the CSS variables (the code's copy)
 * - src/shared/identity-hues.ts: the eight board and person colours (the code's copy)
 *
 * What it checks:
 * 1. Every Light, Dark, Fine and Coarse token has a variable with the same value,
 *    found by the naming rule (ADR-051 §8 rule 2). Values are compared after
 *    normalising how they're written: hex case, rgba() against rgb( / ), px,
 *    var(--x) references and calc() arithmetic.
 * 2. The base tokens that follow density (--list-max-height, ADR-062, and
 *    --workspace-tile-skeleton-height, ADR-059) match the export's arithmetic at
 *    both densities.
 * 3. Every identity hue tone matches color.identity.* in both themes.
 * 4. Nothing in tokens.css is invented: every variable is explained by a token
 *    or by one of the mappings below.
 * 5. The @theme inline block gives Tailwind a colour or shadow for every variable,
 *    each one pointing at its own variable, and the radius steps come out right.
 *
 * Not checked: Poppins and the type scale, the easing curves and --text-heading.
 * They aren't theme or density values, and Tailwind's built-in steps carry the rest.
 *
 * To record a new deliberate difference, add it to CONFIG.deliberate below with its ADR
 * and the reason. The check then keeps the difference itself honest.
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { IDENTITY_HUES } from "../src/shared/identity-hues.ts";

// ---------------------------------------------------------------------------
// What the code does on purpose, and the variables the export has no token for
// ---------------------------------------------------------------------------

/**
 * A theme token the code treats differently from the file. Both themes have it.
 * `code` is what the variable must be instead, or null when the code has no
 * variable at all.
 */
export interface Deliberate {
  token: string;
  code: string | null;
  adr: string;
  why: string;
}

/** A variable shadcn needs that the export has no token for. It must equal one. */
export interface Mapping {
  variable: string;
  equals: { token: string } | { value: string };
  adr: string;
}

/** A variable built from a fixed (base) token. */
export interface FixedVariable {
  variable: string;
  token: string;
  adr: string;
}

export interface Config {
  deliberate: Deliberate[];
  mappings: Mapping[];
  /** Declared in :root, not in a theme or a density */
  fixedVariables: FixedVariable[];
  /** Declared in @theme inline: Tailwind's rounded-sm, -md and -lg */
  radiusSteps: FixedVariable[];
}

export const CONFIG: Config = {
  deliberate: [
    {
      token: "color.accent",
      code: "transparent",
      adr: "ADR-051 §8 rule 1",
      why: "nothing in the app fills on hover, so shadcn's accent is transparent",
    },
    ...(["top", "right", "bottom", "left"] as const).map((side) => ({
      token: `shadow.rule-${side}`,
      code: null,
      adr: "ADR-036",
      why: "the code draws one-sided rules as borders",
    })),
    {
      token: "shadow.focus-ring",
      code: null,
      adr: "ADR-024",
      why: "the code draws the focus ring with Tailwind's ring-*",
    },
    {
      token: "shadow.avatar-ring",
      code: null,
      adr: "ADR-031",
      why: "the code draws the avatar ring with Tailwind's ring-*",
    },
    {
      token: "shadow.tab-current",
      code: null,
      adr: "ADR-057 §1",
      why: "the current tab is drawn as a border-b-2",
    },
  ],
  mappings: [
    {
      variable: "--sidebar-foreground",
      equals: { token: "color.foreground" },
      adr: "ADR-034 §14",
    },
    {
      variable: "--sidebar-border",
      equals: { token: "color.border" },
      adr: "ADR-034 §14",
    },
    {
      variable: "--sidebar-primary",
      equals: { token: "color.primary" },
      adr: "ADR-034 §14",
    },
    {
      variable: "--sidebar-primary-foreground",
      equals: { token: "color.primary-foreground" },
      adr: "ADR-034 §14",
    },
    {
      variable: "--sidebar-accent",
      equals: { value: "transparent" },
      adr: "ADR-034 §14, ADR-051 §8 rule 1",
    },
    {
      variable: "--sidebar-accent-foreground",
      equals: { token: "color.foreground" },
      adr: "ADR-034 §14",
    },
    {
      variable: "--sidebar-ring",
      equals: { token: "color.ring" },
      adr: "ADR-034 §14",
    },
  ],
  fixedVariables: [
    {
      variable: "--sidebar-width",
      token: "size.sidebar-width",
      // shadcn's Sidebar reads it, which is why it stays a variable
      adr: "ADR-034 §10.5, ADR-051 §8 rule 3",
    },
    { variable: "--radius", token: "radius.base", adr: "ADR-017 §5" },
  ],
  radiusSteps: [
    { variable: "--radius-sm", token: "radius.badge", adr: "ADR-017 §5" },
    { variable: "--radius-md", token: "radius.control", adr: "ADR-017 §5" },
    { variable: "--radius-lg", token: "radius.surface", adr: "ADR-017 §5" },
  ],
};

// ---------------------------------------------------------------------------
// Reading the export
// ---------------------------------------------------------------------------

interface RawToken {
  $value: unknown;
  $type: string;
}

/** token name ("color.scene.side") to its token */
type TokenMap = Map<string, RawToken>;

type Kind = "color" | "shadow" | "number";

const SET_NAMES = [
  "base",
  "theme-light",
  "theme-dark",
  "density-fine",
  "density-coarse",
] as const;

function isToken(node: unknown): node is RawToken {
  return typeof node === "object" && node !== null && "$value" in node;
}

/** The export nests tokens in groups: {color: {scene: {side: {$value}}}} */
function flatten(
  node: unknown,
  prefix: string[] = [],
  into: TokenMap = new Map(),
): TokenMap {
  if (typeof node !== "object" || node === null) return into;
  for (const [key, child] of Object.entries(node)) {
    if (isToken(child)) into.set([...prefix, key].join("."), child);
    else flatten(child, [...prefix, key], into);
  }
  return into;
}

function loadSets(json: unknown): Map<string, TokenMap> {
  const sets = new Map<string, TokenMap>();
  for (const name of SET_NAMES) {
    const node = (json as Record<string, unknown> | null)?.[name];
    if (typeof node !== "object" || node === null) {
      throw new Error(`the export has no "${name}" set`);
    }
    sets.set(name, flatten(node));
  }
  return sets;
}

function setOf(sets: Map<string, TokenMap>, name: string): TokenMap {
  const set = sets.get(name);
  if (!set) throw new Error(`the export has no "${name}" set`);
  return set;
}

function merge(...maps: TokenMap[]): TokenMap {
  return new Map(maps.flatMap((m) => [...m]));
}

const NUMERIC_TYPES = ["sizing", "spacing", "borderRadius"];

function kindOf(type: string): Kind {
  if (type === "color") return "color";
  if (type === "shadow") return "shadow";
  if (NUMERIC_TYPES.includes(type)) return "number";
  throw new Error(`no way to compare tokens of type "${type}"`);
}

/** The naming rule, ADR-051 §8 rule 2 */
export function variableName(token: string): string {
  const [group, ...rest] = token.split(".");
  const tail = rest.join("-");
  if (group === "color" || group === "size" || group === "spacing") {
    return `--${tail}`;
  }
  if (group === "shadow") return `--shadow-${tail}`;
  throw new Error(`there is no naming rule for ${token}`);
}

function refsOf(value: unknown): string[] {
  if (typeof value !== "string") return [];
  return [...value.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
}

function lookup(env: TokenMap, ref: string, trail: string[]): RawToken {
  if (trail.includes(ref)) {
    throw new Error(`circular reference ${[...trail, ref].join(" → ")}`);
  }
  const token = env.get(ref);
  if (!token) throw new Error(`the export has no token {${ref}}`);
  return token;
}

/** A number, a reference, or arithmetic over them: "{size.control-height} * 7.5 + 4" */
function exportNumber(
  value: unknown,
  env: TokenMap,
  trail: string[] = [],
): number {
  if (typeof value === "number") return value;
  if (typeof value !== "string") {
    throw new Error(`${JSON.stringify(value)} is not a number`);
  }
  const expression = value.replace(/\{([^}]+)\}/g, (_, ref: string) => {
    const token = lookup(env, ref, trail);
    return `(${exportNumber(token.$value, env, [...trail, ref])})`;
  });
  return evaluate(expression);
}

function exportColour(
  value: unknown,
  env: TokenMap,
  trail: string[] = [],
): string {
  const ref = typeof value === "string" ? value.match(/^\{([^}]+)\}$/) : null;
  if (ref) {
    const token = lookup(env, ref[1], trail);
    return exportColour(token.$value, env, [...trail, ref[1]]);
  }
  return normaliseColour(String(value));
}

interface ExportLayer {
  offsetX: unknown;
  offsetY: unknown;
  blur: unknown;
  spread: unknown;
  color: unknown;
  inset?: boolean;
}

function exportShadow(value: unknown, env: TokenMap) {
  const layers = (Array.isArray(value) ? value : [value]) as ExportLayer[];
  return layers
    .map((layer) =>
      layerText({
        inset: layer.inset === true,
        lengths: [layer.offsetX, layer.offsetY, layer.blur, layer.spread].map(
          (length) => exportNumber(length, env),
        ),
        colour: exportColour(layer.color, env),
      }),
    )
    .join(" + ");
}

function exportValue(token: RawToken, env: TokenMap): string {
  const kind = kindOf(token.$type);
  if (kind === "color") return exportColour(token.$value, env);
  if (kind === "shadow") return exportShadow(token.$value, env);
  return px(exportNumber(token.$value, env));
}

// ---------------------------------------------------------------------------
// Reading tokens.css
// ---------------------------------------------------------------------------

/** Where a variable is declared */
type Scope = "root" | "dark" | "coarse" | "theme";

const SCOPE_LABEL: Record<Scope, string> = {
  root: ":root",
  dark: ":root.dark",
  coarse: ':root[data-density="coarse"]',
  theme: "@theme inline",
};

type Report = (line: string) => void;

type Css = Record<Scope, Map<string, string>>;

function scopesOf(selector: string): Scope[] {
  return selector.split(",").map((part) => {
    const one = part.trim().replace(/\s+/g, " ").replace(/'/g, '"');
    if (one === ":root") return "root";
    if (one === ":root.dark" || one === ".dark") return "dark";
    if (one === ':root[data-density="coarse"]') return "coarse";
    if (one === "@theme inline") return "theme";
    throw new Error(`a selector this check doesn't know: ${one}`);
  });
}

function parseCss(source: string, report: Report): Css {
  const css: Css = {
    root: new Map(),
    dark: new Map(),
    coarse: new Map(),
    theme: new Map(),
  };
  const text = source.replace(/\/\*[\s\S]*?\*\//g, "");
  const block = /([^{}]+)\{([^{}]*)\}/g;

  for (const match of text.matchAll(block)) {
    let scopes: Scope[];
    try {
      scopes = scopesOf(match[1]);
    } catch (error) {
      report(`tokens.css: ${messageOf(error)}`);
      continue;
    }
    for (const declaration of match[2].split(";")) {
      if (!declaration.trim()) continue;
      const colon = declaration.indexOf(":");
      const name = declaration.slice(0, colon).trim();
      const value = declaration
        .slice(colon + 1)
        .replace(/\s+/g, " ")
        .trim();
      if (colon < 0 || !name.startsWith("--")) {
        report(`tokens.css: can't read "${declaration.trim()}"`);
        continue;
      }
      for (const scope of scopes) {
        if (css[scope].has(name)) {
          report(`${name}: declared twice in ${SCOPE_LABEL[scope]}`);
        }
        css[scope].set(name, value);
      }
    }
  }

  const leftover = text.replace(block, "").trim();
  if (leftover) report(`tokens.css: can't read "${leftover.slice(0, 40)}"`);
  return css;
}

/** What an element sees: the scopes that apply to it, later ones winning */
function cssContext(css: Css, ...scopes: Scope[]): Map<string, string> {
  return new Map(scopes.flatMap((scope) => [...css[scope]]));
}

/** Replaces every var(--x) with what --x holds in this context */
function substituteVars(
  value: string,
  ctx: Map<string, string>,
  trail: string[] = [],
): string {
  return value.replace(/var\(\s*(--[\w-]+)\s*\)/g, (_, name: string) => {
    if (trail.includes(name)) {
      throw new Error(`circular var() ${[...trail, name].join(" → ")}`);
    }
    const held = ctx.get(name);
    if (held === undefined) throw new Error(`var(${name}) is not declared`);
    return substituteVars(held, ctx, [...trail, name]);
  });
}

/** "36px", or calc() over px values and plain numbers, as a number */
function cssNumber(value: string): number {
  const expression = value.replace(/calc\(/g, "(").replace(/(\d)px\b/g, "$1");
  return evaluate(expression);
}

function codeValue(kind: Kind, raw: string, ctx: Map<string, string>) {
  return normalise(kind, substituteVars(raw, ctx));
}

function normalise(kind: Kind, value: string): string {
  if (kind === "color") return normaliseColour(value);
  if (kind === "shadow") return normaliseShadow(value);
  return px(cssNumber(value));
}

// ---------------------------------------------------------------------------
// Writing one value one way, so two ways of writing it compare equal
// ---------------------------------------------------------------------------

const round = (n: number) => Math.round(n * 1e6) / 1e6;
const px = (n: number) => `${round(n)}px`;
const length = (n: number) => (n === 0 ? "0" : px(n));

export function normaliseColour(raw: string): string {
  const value = raw.trim();
  if (/^#[0-9a-f]+$/i.test(value) && [7, 9].includes(value.length)) {
    return value.toUpperCase();
  }
  const fn = value.match(/^rgba?\(([^)]*)\)$/i);
  if (fn) {
    const parts = fn[1].split(/[\s,/]+/).filter(Boolean);
    const numbers = parts.map(Number);
    if (
      [3, 4].includes(numbers.length) &&
      numbers.every((n) => !Number.isNaN(n))
    ) {
      const [r, g, b, a = 1] = numbers.map(round);
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }
  }
  return value.toLowerCase();
}

interface Layer {
  inset: boolean;
  /** x, y, blur, spread */
  lengths: number[];
  colour: string;
}

function layerText({ inset, lengths, colour }: Layer): string {
  return [inset ? "inset" : "", ...lengths.map(length), colour]
    .filter(Boolean)
    .join(" ");
}

/** Splits on `separator`, except inside brackets: rgb(12 10 9 / 0.3) stays whole */
function splitOutsideBrackets(text: string, separator: RegExp): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of text) {
    if (char === "(") depth++;
    if (char === ")") depth--;
    if (depth === 0 && separator.test(char)) {
      parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts.map((p) => p.trim()).filter(Boolean);
}

/**
 * A box-shadow written one way: "0 4px 12px 0 #1C19171A + 0 2px 4px 0 #1C191714".
 * The layers are joined with " + " instead of CSS's comma, so a message reads
 * "file A, code B" and not "file A, A2, code B, B2".
 */
export function normaliseShadow(raw: string): string {
  return splitOutsideBrackets(raw, /,/)
    .map((layer) => {
      const words = splitOutsideBrackets(layer, /\s/);
      const lengths = words.filter((w) =>
        /^[-+]?(\d+\.?\d*|\.\d+)(px)?$/.test(w),
      );
      const others = words.filter((w) => !lengths.includes(w) && w !== "inset");
      if (lengths.length < 2 || lengths.length > 4 || others.length !== 1) {
        throw new Error(`can't read the shadow "${layer}"`);
      }
      const [x, y, blur = 0, spread = 0] = lengths.map((w) => cssNumber(w));
      return layerText({
        inset: words.includes("inset"),
        lengths: [x, y, blur, spread],
        colour: normaliseColour(others[0]),
      });
    })
    .join(" + ");
}

/**
 * Arithmetic on numbers: + - * / and brackets, with a leading minus allowed.
 * Written by hand so the script never needs eval.
 */
export function evaluate(expression: string): number {
  const parts = expression.match(/\d+\.?\d*|\.\d+|[-+*/()]/g) ?? [];
  if (parts.join("") !== expression.replace(/\s+/g, "")) {
    throw new Error(`can't work out "${expression.trim()}"`);
  }
  let at = 0;

  const factor = (): number => {
    const part = parts[at++];
    if (part === "-") return -factor();
    if (part === "+") return factor();
    if (part === "(") {
      const inner = sum();
      if (parts[at++] !== ")") throw new Error(`unbalanced "${expression}"`);
      return inner;
    }
    if (part === undefined || Number.isNaN(Number(part))) {
      throw new Error(`can't work out "${expression.trim()}"`);
    }
    return Number(part);
  };

  const product = (): number => {
    let total = factor();
    while (parts[at] === "*" || parts[at] === "/") {
      const operator = parts[at++];
      const next = factor();
      total = operator === "*" ? total * next : total / next;
    }
    return total;
  };

  const sum = (): number => {
    let total = product();
    while (parts[at] === "+" || parts[at] === "-") {
      const operator = parts[at++];
      const next = product();
      total = operator === "+" ? total + next : total - next;
    }
    return total;
  };

  const result = sum();
  if (at !== parts.length) {
    throw new Error(`can't work out "${expression.trim()}"`);
  }
  return result;
}

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

// ---------------------------------------------------------------------------
// The comparison
// ---------------------------------------------------------------------------

export type Hues = Readonly<
  Record<
    string,
    Readonly<Record<"light" | "dark", Readonly<Record<string, string>>>>
  >
>;

export interface CheckInput {
  /** The parsed collabotask-tokens.json */
  tokens: unknown;
  /** The text of tokens.css */
  css: string;
  /** IDENTITY_HUES from identity-hues.ts */
  hues: Hues;
}

/** A variable the check expects, and where it may be declared */
interface Known {
  owner: string;
  scopes: Scope[];
}

/** Compares one variable with the value the export expects for it */
function checkVariable(
  report: Report,
  args: {
    label: string;
    setName: string;
    variable: string;
    kind: Kind;
    ctx: Map<string, string>;
    expected: () => string;
  },
) {
  const { label, setName, variable, kind, ctx } = args;
  try {
    const expected = args.expected();
    const raw = ctx.get(variable);
    if (raw === undefined) {
      report(
        `${label}: file ${expected}, code has no ${variable} (${setName})`,
      );
      return;
    }
    const actual = codeValue(kind, raw, ctx);
    if (actual !== expected) {
      report(`${label}: file ${expected}, code ${actual} (${setName})`);
    }
  } catch (error) {
    report(`${label}: ${messageOf(error)} (${setName})`);
  }
}

function checkDeliberate(
  report: Report,
  d: Deliberate,
  setName: string,
  variable: string,
  kind: Kind,
  ctx: Map<string, string>,
) {
  const raw = ctx.get(variable);
  if (d.code === null) {
    if (raw !== undefined) {
      report(
        `${d.token}: deliberately has no variable (${d.adr}, ${d.why}), but tokens.css declares ${variable} (${setName})`,
      );
    }
    return;
  }
  try {
    const want = normalise(kind, d.code);
    const actual =
      raw === undefined ? "no variable" : codeValue(kind, raw, ctx);
    if (actual !== want) {
      report(
        `${d.token}: deliberately differs from the file (${d.adr}, ${d.why}): code should be ${want}, but ${variable} is ${actual} (${setName})`,
      );
    }
  } catch (error) {
    report(`${d.token}: ${messageOf(error)} (${setName})`);
  }
}

/** Does this base token's value follow a density token, directly or through others? */
function followsDensity(
  name: string,
  base: TokenMap,
  densityNames: Set<string>,
  trail: string[] = [],
): boolean {
  if (trail.includes(name)) return false;
  return refsOf(base.get(name)?.$value).some(
    (ref) =>
      densityNames.has(ref) ||
      followsDensity(ref, base, densityNames, [...trail, name]),
  );
}

/** Reports each name `from` has and `to` lacks */
function missingFrom(
  report: Report,
  from: [string, TokenMap],
  to: [string, TokenMap],
) {
  for (const name of from[1].keys()) {
    if (!to[1].has(name)) report(`${name}: in ${from[0]} but not in ${to[0]}`);
  }
}

export function checkTokens(
  input: CheckInput,
  config: Config = CONFIG,
): string[] {
  const lines: string[] = [];
  const report: Report = (line) => lines.push(line);

  const sets = loadSets(input.tokens);
  const base = setOf(sets, "base");
  const css = parseCss(input.css, report);

  /** Every variable the export or a mapping explains */
  const known = new Map<string, Known>();
  const explain = (variable: string, owner: string, scopes: Scope[]) => {
    const earlier = known.get(variable);
    if (earlier && earlier.owner !== owner) {
      report(`${variable}: both ${earlier.owner} and ${owner} would use it`);
    }
    known.set(variable, { owner, scopes });
  };
  /** Variables the code deliberately doesn't have */
  const absent = new Set<string>();
  /** The @theme inline entries Tailwind needs: its name, and the variable it points at */
  const aliases = new Map<string, string>();

  const names = (setName: string): [string, TokenMap] => [
    setName,
    setOf(sets, setName),
  ];
  for (const [a, b] of [
    ["theme-light", "theme-dark"],
    ["theme-dark", "theme-light"],
    ["density-fine", "density-coarse"],
    ["density-coarse", "density-fine"],
  ]) {
    missingFrom(report, names(a), names(b));
  }

  // Light and Dark
  for (const theme of ["light", "dark"] as const) {
    const setName = `theme-${theme}`;
    const set = setOf(sets, setName);
    const env = merge(base, set);
    const scopes: Scope[] = theme === "dark" ? ["root", "dark"] : ["root"];
    const ctx = cssContext(css, ...scopes);

    for (const [name, token] of set) {
      if (name.startsWith("color.identity.")) continue; // identity-hues.ts, below
      const variable = variableName(name);
      const kind = kindOf(token.$type);
      const deliberate = config.deliberate.find((d) => d.token === name);

      if (deliberate?.code === null) {
        absent.add(variable);
      } else {
        explain(variable, name, ["root", "dark"]);
        aliases.set(
          kind === "color" ? `--color-${variable.slice(2)}` : variable,
          variable,
        );
      }

      if (deliberate) {
        checkDeliberate(report, deliberate, setName, variable, kind, ctx);
        continue;
      }
      checkVariable(report, {
        label: name,
        setName,
        variable,
        kind,
        ctx,
        expected: () => exportValue(token, env),
      });
    }

    for (const d of config.deliberate) {
      if (!set.has(d.token)) {
        report(
          `${d.token}: listed as a deliberate difference (${d.adr}), but ${setName} has no such token`,
        );
      }
    }

    for (const mapping of config.mappings) {
      explain(mapping.variable, mapping.variable, ["root", "dark"]);
      aliases.set(`--color-${mapping.variable.slice(2)}`, mapping.variable);
      const target = "token" in mapping.equals ? mapping.equals.token : null;
      checkVariable(report, {
        label: `${mapping.variable} (${mapping.adr})`,
        setName,
        variable: mapping.variable,
        kind: "color",
        ctx,
        expected: () => {
          if (target === null) {
            return normaliseColour((mapping.equals as { value: string }).value);
          }
          const token = lookup(env, target, []);
          return exportValue(token, env);
        },
      });
    }
  }

  // Fine and Coarse, then the base tokens that follow density
  const densityNames = new Set(
    ["density-fine", "density-coarse"].flatMap((n) => [
      ...setOf(sets, n).keys(),
    ]),
  );
  for (const density of ["fine", "coarse"] as const) {
    const setName = `density-${density}`;
    const set = setOf(sets, setName);
    const env = merge(base, set);
    const scopes: Scope[] =
      density === "coarse" ? ["root", "coarse"] : ["root"];
    const ctx = cssContext(css, ...scopes);

    for (const [name, token] of set) {
      const variable = variableName(name);
      explain(variable, name, ["root", "coarse"]);
      checkVariable(report, {
        label: name,
        setName,
        variable,
        kind: kindOf(token.$type),
        ctx,
        expected: () => exportValue(token, env),
      });
    }

    for (const [name, token] of base) {
      if (!NUMERIC_TYPES.includes(token.$type)) continue;
      if (!followsDensity(name, base, densityNames)) continue;
      const variable = variableName(name);
      explain(variable, name, ["root"]);
      checkVariable(report, {
        label: name,
        setName: `base, with ${setName}`,
        variable,
        kind: "number",
        ctx,
        expected: () => exportValue(token, env),
      });
    }
  }

  // Fixed values a vendored component reads
  const rootCtx = cssContext(css, "root");
  for (const fixed of config.fixedVariables) {
    explain(fixed.variable, fixed.token, ["root"]);
    checkVariable(report, {
      label: `${fixed.token} (${fixed.adr})`,
      setName: "base",
      variable: fixed.variable,
      kind: "number",
      ctx: rootCtx,
      expected: () => exportValue(lookup(base, fixed.token, []), base),
    });
  }

  // Nothing in :root, :root.dark or the coarse block that nothing explains
  for (const scope of ["root", "dark", "coarse"] as const) {
    for (const variable of css[scope].keys()) {
      if (absent.has(variable)) continue; // checkDeliberate says it
      const owner = known.get(variable);
      if (!owner) {
        report(
          `${variable}: declared in ${SCOPE_LABEL[scope]}, but no token or mapping explains it`,
        );
      } else if (!owner.scopes.includes(scope)) {
        report(
          `${variable}: declared in ${SCOPE_LABEL[scope]}, but ${owner.owner} belongs in ${owner.scopes.map((s) => SCOPE_LABEL[s]).join(" and ")}`,
        );
      }
    }
  }

  // @theme inline: a Tailwind colour or shadow for each variable, and the radius steps
  for (const [alias, variable] of aliases) {
    const value = css.theme.get(alias);
    if (value === undefined) {
      report(
        `${variable}: no ${alias} in @theme inline, so Tailwind has no utility for it`,
      );
    } else if (value.replace(/\s+/g, "") !== `var(${variable})`) {
      report(`${alias}: should be var(${variable}), but is ${value}`);
    }
  }
  const radiusNames = new Set(config.radiusSteps.map((r) => r.variable));
  for (const alias of css.theme.keys()) {
    if (/^--(color|shadow)-/.test(alias) && !aliases.has(alias)) {
      report(
        `${alias}: in @theme inline, but no colour or shadow variable explains it`,
      );
    }
    if (/^--radius-/.test(alias) && !radiusNames.has(alias)) {
      report(`${alias}: in @theme inline, but no radius token explains it`);
    }
  }
  const themeCtx = cssContext(css, "root", "theme");
  for (const step of config.radiusSteps) {
    checkVariable(report, {
      label: `${step.token} (${step.adr})`,
      setName: "base",
      variable: step.variable,
      kind: "number",
      ctx: themeCtx,
      expected: () => exportValue(lookup(base, step.token, []), base),
    });
  }

  checkHues(report, sets, base, input.hues);
  return lines;
}

function checkHues(
  report: Report,
  sets: Map<string, TokenMap>,
  base: TokenMap,
  hues: Hues,
) {
  // The order matters: a person's hue is hash(id) % 8 into the list, and a new
  // board takes the first free hue in it (ADR-052 §3). The export lists them in
  // that order, and JSON.parse keeps it.
  const fileOrder = [
    ...new Set(
      [...setOf(sets, "theme-light").keys()]
        .filter((name) => name.startsWith("color.identity."))
        .map((name) => name.split(".")[2]),
    ),
  ];
  const codeOrder = Object.keys(hues);
  if (fileOrder.join() !== codeOrder.join()) {
    report(
      `identity-hues.ts lists the hues as ${codeOrder.join(", ")} but the file's order is ${fileOrder.join(", ")} (ADR-052 §3)`,
    );
  }

  for (const theme of ["light", "dark"] as const) {
    const setName = `theme-${theme}`;
    const set = setOf(sets, setName);
    const env = merge(base, set);
    const named = new Set<string>();

    for (const [name, token] of set) {
      if (!name.startsWith("color.identity.")) continue;
      const [, , hue, tone] = name.split(".");
      named.add(`${hue}.${tone}`);
      const code = hues[hue]?.[theme]?.[tone];
      try {
        const expected = exportColour(token.$value, env);
        if (code === undefined) {
          report(
            `${name}: file ${expected}, identity-hues.ts has no ${hue}.${theme}.${tone} (${setName})`,
          );
        } else if (normaliseColour(code) !== expected) {
          report(
            `${name}: file ${expected}, code ${normaliseColour(code)} (${setName})`,
          );
        }
      } catch (error) {
        report(`${name}: ${messageOf(error)} (${setName})`);
      }
    }

    for (const [hue, byTheme] of Object.entries(hues)) {
      for (const tone of Object.keys(byTheme[theme] ?? {})) {
        if (!named.has(`${hue}.${tone}`)) {
          report(
            `identity-hues.ts has ${hue}.${theme}.${tone}, but the file has no color.identity.${hue}.${tone} (${setName})`,
          );
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Running it
// ---------------------------------------------------------------------------

function main() {
  const frontend = path.resolve(import.meta.dirname, "..");
  const files = {
    tokens: path.resolve(
      frontend,
      "../docs/architecture/tokens/collabotask-tokens.json",
    ),
    css: path.resolve(frontend, "src/styles/tokens.css"),
  };

  try {
    const lines = checkTokens({
      tokens: JSON.parse(readFileSync(files.tokens, "utf8")),
      css: readFileSync(files.css, "utf8"),
      hues: IDENTITY_HUES,
    });
    if (lines.length > 0) {
      for (const line of lines) console.error(line);
      console.error(
        `\ncheck:tokens: ${lines.length} difference${lines.length === 1 ? "" : "s"} between the export and the code`,
      );
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`check:tokens: ${messageOf(error)}`);
    process.exitCode = 1;
  }
}

if (import.meta.main) main();
