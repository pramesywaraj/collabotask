import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import jsxA11y from "eslint-plugin-jsx-a11y";
import eslintConfigPrettier from "eslint-config-prettier";

export default defineConfig([
  globalIgnores(["dist"]),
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
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message:
            "Renders text as HTML, the one way around React’s escaping. If it is truly needed, sanitise the HTML and disable this line with a reason (ADR-061 §6).",
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "lucide-react",
              message: "Icons come from @/shared/icons (Phosphor)",
            },
          ],
          patterns: [
            {
              group: ["@phosphor-icons/react", "@phosphor-icons/react/*"],
              message:
                "Import icons from @/shared/icons, so the list and the import path stay in one place.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/shared/icons.ts"],
    rules: { "no-restricted-imports": "off" },
  },
  {
    // shadcn's button.tsx exports buttonVariants beside Button
    files: ["src/components/ui/**"],
    rules: { "react-refresh/only-export-components": "off" },
  },
  {
    // A route module exports Component, ErrorBoundary and loader (data mode).
    files: ["src/routes/**"],
    rules: {
      "react-refresh/only-export-components": [
        "error",
        { allowConstantExport: true, allowExportNames: ["loader"] },
      ],
    },
  },
]);
