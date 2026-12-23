import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { api } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { useUiStore } from "@/lib/ui-store";
import { answer } from "@/test/adapter";
import { wrapperAt } from "@/test/wrapper";

import { LoginForm } from "./login-form";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("react-router", async (orig) => ({
  ...(await orig<typeof import("react-router")>()),
  useNavigate: () => navigate,
}));

const original = api.defaults.adapter;
beforeEach(() => {
  queryClient.clear();
  navigate.mockReset();
  useUiStore.getState().setSessionEnded(false);
});
afterEach(() => {
  api.defaults.adapter = original;
});

function setup() {
  render(<LoginForm />, { wrapper: wrapperAt("/login") });
  return {
    user: userEvent.setup(),
    email: screen.getByLabelText("Email"),
    password: screen.getByLabelText("Password"),
    button: screen.getByRole("button", { name: "Sign in" }),
  };
}

describe("LoginForm", () => {
  it("has a show-password button", () => {
    setup();
    expect(screen.getByRole("button", { name: "Show password" })).toBeVisible();
  });

  it("shows no error before the button is pressed, even after typing", async () => {
    const { user, email } = setup();
    await user.type(email, "ada@");
    expect(screen.queryByText("Enter a valid email address.")).toBeNull();
  });

  it("on a press with nothing typed, words both fields and focuses Email", async () => {
    const { user, button, email } = setup();
    await user.click(button);
    expect(await screen.findByText("Enter your email address.")).toBeVisible();
    expect(screen.getByText("Enter your password.")).toBeVisible();
    expect(email).toHaveFocus();
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Enter your email address.");
  });

  it("focuses Password when only the password is missing", async () => {
    const { user, button, email, password } = setup();
    await user.type(email, "ada@example.com");
    await user.click(button);
    expect(await screen.findByText("Enter your password.")).toBeVisible();
    expect(password).toHaveFocus();
  });

  it("clears a field's error as soon as its value passes", async () => {
    const { user, button, email } = setup();
    await user.click(button);
    await screen.findByText("Enter your email address.");
    await user.type(email, "ada@example.com");
    await waitFor(() =>
      expect(screen.queryByText("Enter your email address.")).toBeNull(),
    );
    expect(screen.getByText("Enter your password.")).toBeVisible();
  });

  it("uses the autocomplete hints of ADR-032 §8, and the placeholders", () => {
    const { email, password } = setup();
    expect(email).toHaveAttribute("autocomplete", "email");
    expect(password).toHaveAttribute("autocomplete", "current-password");
    expect(email).toHaveAttribute("placeholder", "Enter your email address");
    expect(password).toHaveAttribute("placeholder", "Enter password");
  });

  it("a 401 shows the form message, keeps the values, and does not end the session", async () => {
    api.defaults.adapter = answer(401);
    const { user, button, email, password } = setup();
    await user.type(email, "ada@example.com");
    await user.type(password, "wrong");
    await user.click(button);
    const message = await screen.findByRole("alert");
    expect(message).toHaveTextContent("Wrong email or password.");
    expect(email).toHaveValue("ada@example.com");
    expect(password).toHaveValue("wrong");
    expect(useUiStore.getState().sessionEnded).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("the form message goes away when a field changes", async () => {
    api.defaults.adapter = answer(401);
    const { user, button, email, password } = setup();
    await user.type(email, "ada@example.com");
    await user.type(password, "wrong");
    await user.click(button);
    await screen.findByRole("alert");
    await user.type(password, "x");
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  });

  it("the form message goes away on the next press", async () => {
    api.defaults.adapter = answer(401);
    const { user, button, email, password } = setup();
    await user.type(email, "ada@example.com");
    await user.type(password, "wrong");
    await user.click(button);
    await screen.findByRole("alert");
    api.defaults.adapter = () => new Promise(() => {}); // the server never answers
    await user.click(button);
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  });

  it("says it can't reach the server when there is no answer", async () => {
    api.defaults.adapter = () =>
      Promise.reject({ isAxiosError: true, config: {} });
    const { user, button, email, password } = setup();
    await user.type(email, "ada@example.com");
    await user.type(password, "x");
    await user.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Can’t reach CollaboTask. Check your connection and try again.",
    );
  });

  it("typing while the request is out keeps it busy, and its failure still shows", async () => {
    let fail!: () => void;
    api.defaults.adapter = (config) =>
      new Promise((_, reject) => {
        fail = () =>
          reject({
            isAxiosError: true,
            config,
            response: {
              data: {},
              status: 401,
              statusText: "",
              headers: {},
              config,
            },
          });
      });
    const { user, button, email, password } = setup();
    await user.type(email, "ada@example.com");
    await user.type(password, "wrong");
    await user.click(button);
    await screen.findByRole("button", { name: "Signing in…" });
    await user.type(password, "x");
    expect(screen.getByRole("button", { name: "Signing in…" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    fail();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Wrong email or password.",
    );
  });

  it("goes busy while the request is out, and a second press sends nothing more", async () => {
    let calls = 0;
    let release!: () => void;
    api.defaults.adapter = (config) => {
      calls++;
      return new Promise((resolve) => {
        release = () =>
          resolve({
            data: {},
            status: 200,
            statusText: "",
            headers: {},
            config,
          });
      });
    };
    const { user, button, email, password } = setup();
    await user.type(email, "ada@example.com");
    await user.type(password, "x");
    await user.click(button);
    const busy = await screen.findByRole("button", { name: "Signing in…" });
    expect(busy).toHaveAttribute("aria-busy", "true");
    await user.click(busy);
    expect(calls).toBe(1);
    release();
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/"));
  });
});
