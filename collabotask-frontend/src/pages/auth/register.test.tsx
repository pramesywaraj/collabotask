import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

import { api } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { answer } from "@/test/adapter";
import { wrapperAt } from "@/test/wrapper";

import { Component } from "./register";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("react-router", async (orig) => ({
  ...(await orig<typeof import("react-router")>()),
  useNavigate: () => navigate,
}));

const original = api.defaults.adapter;
beforeEach(() => {
  queryClient.clear();
  navigate.mockReset();
  // The background "signed in?" check: signed out, so the form stays.
  api.defaults.adapter = answer(401);
});
afterEach(() => {
  api.defaults.adapter = original;
});

describe("Register page", () => {
  it("draws the form at once, with the heading and the scene's words", () => {
    render(<Component />, { wrapper: wrapperAt("/register") });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Create an account",
    );
    expect(screen.getByLabelText("Name")).toBeVisible();
    expect(
      screen.getByText("Bring your team onto one board."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Create an account, make a workspace, and invite the people you work with.",
      ),
    ).toBeInTheDocument();
  });

  it("uses Register's own drawing", () => {
    const { container } = render(<Component />, {
      wrapper: wrapperAt("/register"),
    });
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "/illustrations/register.svg",
    );
  });

  it("links to Sign in, carrying the address you were headed for", () => {
    render(<Component />, {
      wrapper: wrapperAt("/register?next=%2Fworkspaces%2Fabc%3Fview%3Dx"),
    });
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login?next=%2Fworkspaces%2Fabc%3Fview%3Dx",
    );
  });

  it("links to plain /login when there is no next", () => {
    render(<Component />, { wrapper: wrapperAt("/register") });
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("sends a person who is already signed in on, with replace", async () => {
    api.defaults.adapter = answer(200, {
      data: { id: "1", name: "Ada", email: "ada@example.com" },
    });
    render(<Component />, { wrapper: wrapperAt("/register") });
    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith("/", { replace: true }),
    );
  });
});
