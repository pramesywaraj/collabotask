// ADR-061 §6: the Content Security Policy as a <meta> tag, in production builds only.
// Development has none, because Vite's dev server needs an inline script for live reload.
import type { Plugin } from "vite";

function originOf(env: Record<string, string | undefined>, name: string) {
  const value = env[name];
  if (!value) throw new Error(`${name} is missing or empty; the CSP needs it`);
  // "localhost:8080/api" parses, with "localhost:" as its scheme, so its origin is "null".
  if (!URL.canParse(value) || new URL(value).origin === "null")
    throw new Error(
      `${name} must be an absolute URL, such as http://host:port: ${value}`,
    );
  return new URL(value).origin;
}

export function cspPolicy(env: Record<string, string | undefined>): string {
  const origins = new Set([
    originOf(env, "VITE_API_URL"),
    originOf(env, "VITE_WS_URL"),
  ]);
  return [
    "default-src 'self'",
    "script-src 'self'",
    // 'unsafe-inline' is for the <style> tags Sonner and Radix inject (ADR-061 §6). Scripts stay strict.
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data:",
    `connect-src 'self' ${[...origins].join(" ")}`,
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

export function csp(): Plugin {
  let content = "";
  return {
    name: "collabotask-csp",
    apply: "build",
    configResolved(config) {
      content = cspPolicy(config.env);
    },
    transformIndexHtml() {
      return [
        {
          tag: "meta",
          attrs: { "http-equiv": "Content-Security-Policy", content },
          injectTo: "head-prepend",
        },
      ];
    },
  };
}
