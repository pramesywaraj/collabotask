import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { api } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { answer } from "@/test/adapter";
import { wrapperAt } from "@/test/wrapper";

import { Component } from "./login";

const original = api.defaults.adapter;
beforeEach(() => {
  queryClient.clear();
  // The background "signed in?" check: signed out, so the form stays.
  api.defaults.adapter = answer(401);
});
afterEach(() => {
  api.defaults.adapter = original;
});

describe("Login page", () => {
  it("draws the form at once, with the heading and the scene's words", () => {
    render(<Component />, { wrapper: wrapperAt("/login") });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Sign in",
    );
    expect(screen.getByLabelText("Email")).toBeVisible();
    expect(
      screen.getByText("Plan your team’s work on one board."),
    ).toBeInTheDocument();
  });

  it("links to Register, carrying the address you were headed for", () => {
    render(<Component />, {
      wrapper: wrapperAt("/login?next=%2Fworkspaces%2Fabc%3Fview%3Dx"),
    });
    expect(screen.getByRole("link", { name: "Create one" })).toHaveAttribute(
      "href",
      "/register?next=%2Fworkspaces%2Fabc%3Fview%3Dx",
    );
  });

  it("links to plain /register when there is no next", () => {
    render(<Component />, { wrapper: wrapperAt("/login") });
    expect(screen.getByRole("link", { name: "Create one" })).toHaveAttribute(
      "href",
      "/register",
    );
  });
});
