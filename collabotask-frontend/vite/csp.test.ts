// @vitest-environment node
import { describe, expect, it } from "vitest";

import { cspPolicy } from "./csp.ts";

const local = {
  VITE_API_URL: "http://localhost:8080/api/v1",
  VITE_WS_URL: "ws://localhost:8080/ws",
};

describe("cspPolicy", () => {
  it("returns the exact policy for the .env.example values", () => {
    expect(cspPolicy(local)).toBe(
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' http://localhost:8080 ws://localhost:8080; base-uri 'self'; form-action 'self'",
    );
  });

  it("lists the origins of the production URLs, paths dropped", () => {
    const policy = cspPolicy({
      VITE_API_URL: "https://api.example.com/api/v1",
      VITE_WS_URL: "wss://api.example.com/ws",
    });
    expect(policy).toContain(
      "connect-src 'self' https://api.example.com wss://api.example.com;",
    );
  });

  it("lists a shared origin once", () => {
    const policy = cspPolicy({
      VITE_API_URL: "http://x",
      VITE_WS_URL: "http://x/ws",
    });
    expect(policy).toContain("connect-src 'self' http://x;");
  });

  it("throws, naming the variable, when one is missing, empty or not an absolute URL", () => {
    expect(() => cspPolicy({ VITE_WS_URL: local.VITE_WS_URL })).toThrow(
      "VITE_API_URL",
    );
    expect(() => cspPolicy({ ...local, VITE_WS_URL: "" })).toThrow(
      "VITE_WS_URL",
    );
    expect(() =>
      cspPolicy({ ...local, VITE_API_URL: "localhost:8080/api" }),
    ).toThrow("VITE_API_URL");
    expect(() => cspPolicy({ ...local, VITE_API_URL: "/api/v1" })).toThrow(
      "VITE_API_URL",
    );
    expect(() =>
      cspPolicy({ ...local, VITE_API_URL: "api.example.com/api" }),
    ).toThrow("VITE_API_URL");
  });
});
