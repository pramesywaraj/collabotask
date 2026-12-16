/// <reference types="vitest/config" />
import { defineConfig } from "vite";

import react from "@vitejs/plugin-react";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";

import { csp } from "./vite/csp.ts";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), csp()],
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
  },
});
