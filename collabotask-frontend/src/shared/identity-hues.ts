/**
 * The eight colours a board or a person can have, each with five shades for Light
 * and five for Dark (ADR-052, ADR-053).
 *
 * Copied by hand from color.identity.* in the Penpot export
 * (docs/architecture/tokens/collabotask-tokens.json). `pnpm check:tokens` will
 * complain if the two drift apart.
 *
 * These aren't CSS variables because the colour depends on which board or person
 * you're looking at, so the code looks it up here instead (ADR-017 §9).
 *
 * Don't reorder the list. A person's colour is hash(id) % 8 into it, and a new board
 * gets the first colour nobody in the workspace is using yet, in this order (ADR-052 §3).
 *
 * What each shade is for:
 * - mark: the board's little logo mark, and the ring around an avatar. The Light mark
 *   is also what the backend stores as the board's colour (ADR-052 §6).
 * - tint: an avatar's background, and the text on a name tag
 * - ink: an avatar's initials, and the background of a name tag
 * - ground: the board's canvas
 * - column: the board's columns
 */

export const HUE_NAMES = [
  "brick",
  "ochre",
  "olive",
  "moss",
  "teal",
  "lake",
  "indigo",
  "mulberry",
] as const;

export type HueName = (typeof HUE_NAMES)[number];
export type HueTone = "mark" | "tint" | "ink" | "ground" | "column";
export type HueTones = Readonly<Record<HueTone, string>>;
export type IdentityHue = Readonly<{ light: HueTones; dark: HueTones }>;

export const IDENTITY_HUES = {
  brick: {
    light: {
      mark: "#7D3D38",
      tint: "#FFEBE8",
      ink: "#6E332F",
      ground: "#EDBDB8",
      column: "#FCEFEE",
    },
    dark: {
      mark: "#FFABA2",
      tint: "#4C2B28",
      ink: "#F8D9D5",
      ground: "#1F0B09",
      column: "#211A19",
    },
  },
  ochre: {
    light: {
      mark: "#A57543",
      tint: "#FBEEE1",
      ink: "#663D07",
      ground: "#E4C4A5",
      column: "#F9F1E9",
    },
    dark: {
      mark: "#BC854C",
      tint: "#473018",
      ink: "#F2DDC9",
      ground: "#1C0E02",
      column: "#201B16",
    },
  },
  olive: {
    light: {
      mark: "#554F01",
      tint: "#F2F1E1",
      ink: "#4F4901",
      ground: "#D0CDA4",
      column: "#F4F3E9",
    },
    dark: {
      mark: "#CFC879",
      tint: "#3A3716",
      ink: "#E5E3C9",
      ground: "#141201",
      column: "#1D1C16",
    },
  },
  moss: {
    light: {
      mark: "#629565",
      tint: "#E7F4E8",
      ink: "#25542A",
      ground: "#B4D5B6",
      column: "#EDF5ED",
    },
    dark: {
      mark: "#6FA973",
      tint: "#243C26",
      ink: "#D3E8D4",
      ground: "#071608",
      column: "#181D18",
    },
  },
  teal: {
    light: {
      mark: "#1F857C",
      tint: "#E1F5F2",
      ink: "#00544D",
      ground: "#A2D7D0",
      column: "#E9F6F4",
    },
    dark: {
      mark: "#88E5DA",
      tint: "#0F3E39",
      ink: "#C8E9E5",
      ground: "#001614",
      column: "#161E1D",
    },
  },
  lake: {
    light: {
      mark: "#237293",
      tint: "#E2F3FC",
      ink: "#024F6A",
      ground: "#A6D2E8",
      column: "#E9F4FA",
    },
    dark: {
      mark: "#95DCFF",
      tint: "#163A4A",
      ink: "#CBE6F4",
      ground: "#00141E",
      column: "#161D20",
    },
  },
  indigo: {
    light: {
      mark: "#2C4678",
      tint: "#E9F1FF",
      ink: "#2E4775",
      ground: "#B7CBEF",
      column: "#EDF3FC",
    },
    dark: {
      mark: "#7698D6",
      tint: "#27354F",
      ink: "#D5E2F9",
      ground: "#091121",
      column: "#191C21",
    },
  },
  mulberry: {
    light: {
      mark: "#6F3757",
      tint: "#FCEBF3",
      ink: "#683351",
      ground: "#E6BDD2",
      column: "#FAEFF4",
    },
    dark: {
      mark: "#C892AF",
      tint: "#482B3B",
      ink: "#F4D8E6",
      ground: "#1C0B15",
      column: "#201A1D",
    },
  },
} as const satisfies Readonly<Record<HueName, IdentityHue>>;
