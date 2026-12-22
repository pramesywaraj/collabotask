import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import jsxA11y from "eslint-plugin-jsx-a11y";
import eslintConfigPrettier from "eslint-config-prettier";
import { existsSync, readdirSync } from "node:fs";

// ESLint never merges one rule's options across blocks: a later block replaces them. So every block
// below builds its no-restricted-imports from these, plus its own layer's ban (ADR-063 §1, §8).
const iconPaths = [
  {
    name: "lucide-react",
    message: "Icons come from @/components/common/icons (Phosphor)",
  },
];
const iconPatterns = [
  {
    group: ["@phosphor-icons/react", "@phosphor-icons/react/*"],
    message:
      "Import icons from @/components/common/icons, so the list and the import path stay in one place.",
  },
];
// Inside src/ only: Node runs the scripts and config outside it, and Node needs the extension.
const pathPatterns = [
  {
    regex: "^\\.\\./",
    message:
      "Use an @/ path; ./ is only for a file in the same folder (ADR-063 §7).",
  },
  {
    regex: "^[.@].*\\.tsx?$",
    message: "Leave the extension off the import path (ADR-063 §7).",
  },
];
const restrict = (...patterns) => [
  "error",
  {
    paths: iconPaths,
    patterns: [...iconPatterns, ...pathPatterns, ...patterns],
  },
];
const layerBan = (layers, who) => ({
  regex: `^@/(${layers})/`,
  message: `${who} may not import @/${layers.split("|").join(", @/")} (ADR-063 §1).`,
});
const features = existsSync("src/features")
  ? readdirSync("src/features", { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
  : [];
const noInnerHtml = {
  selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
  message:
    "Renders text as HTML, the one way around React’s escaping. If it is truly needed, sanitise the HTML and disable this line with a reason (ADR-061 §6).",
};

export default defineConfig([
  globalIgnores(["dist", "playwright-report", "test-results"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      jsxA11y.flatConfigs.recommended,
      eslintConfigPrettier,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      "no-restricted-syntax": ["error", noInnerHtml],
      "no-restricted-imports": [
        "error",
        { paths: iconPaths, patterns: iconPatterns },
      ],
    },
  },
  {
    // Config files outside src/ keep the default export their tools read.
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        noInnerHtml,
        {
          selector: "ExportDefaultDeclaration",
          message: "Use a named export (ADR-063 §7).",
        },
      ],
      "no-restricted-imports": restrict(),
    },
  },
  {
    files: ["src/pages/**"],
    rules: {
      "no-restricted-imports": restrict(layerBan("app|pages", "A page")),
    },
  },
  ...features.map((name) => ({
    files: [`src/features/${name}/**`],
    rules: {
      "no-restricted-imports": restrict(layerBan("app|pages", "A feature"), {
        regex: `^@/features/(?!${name}/)`,
        message:
          "A feature may not import another feature; a page puts them together (ADR-063 §1).",
      }),
    },
  })),
  {
    files: ["src/components/**", "src/hooks/**", "src/lib/**"],
    rules: {
      "no-restricted-imports": restrict(
        layerBan("app|pages|features", "Shared code"),
      ),
    },
  },
  {
    files: ["src/components/common/icons.ts"],
    rules: { "no-restricted-imports": "off" },
  },
  {
    // Playwright passes each fixture a function named use; it is not a React hook.
    files: ["e2e/**"],
    rules: { "react-hooks/rules-of-hooks": "off" },
  },
  {
    // shadcn's button.tsx exports buttonVariants beside Button
    files: ["src/components/ui/**"],
    rules: { "react-refresh/only-export-components": "off" },
  },
  {
    // A route module exports Component, ErrorBoundary and loader (data mode).
    files: ["src/app/**", "src/pages/**"],
    rules: {
      "react-refresh/only-export-components": [
        "error",
        { allowConstantExport: true, allowExportNames: ["loader"] },
      ],
    },
  },
]);
