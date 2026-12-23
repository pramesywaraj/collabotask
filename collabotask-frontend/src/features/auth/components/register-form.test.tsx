import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { profileQuery } from "@/lib/session";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { useUiStore } from "@/lib/ui-store";
import { answer } from "@/test/adapter";
import { wrapperAt } from "@/test/wrapper";

import { RegisterForm } from "./register-form";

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

function setup(url = "/register") {
  render(<RegisterForm />, { wrapper: wrapperAt(url) });
  return {
    user: userEvent.setup(),
    name: screen.getByLabelText("Name"),
    email: screen.getByLabelText("Email"),
    password: screen.getByLabelText("Password"),
    confirm: screen.getByLabelText("Confirm password"),
    button: screen.getByRole("button", { name: "Create account" }),
  };
}

type Fields = ReturnType<typeof setup>;
async function fillValid({ user, name, email, password, confirm }: Fields) {
  await user.type(name, "Ada Lovelace");
  await user.type(email, "ada@example.com");
  await user.type(password, "Password1!");
  await user.type(confirm, "Password1!");
}

const rows = () => screen.getAllByRole("listitem");
const unmet = () => rows().filter((r) => /not met yet/.test(r.textContent!));

describe("RegisterForm", () => {
  it("has a show-password button in each password field", () => {
    setup();
    for (const name of ["Show password", "Show password confirmation"])
      expect(screen.getByRole("button", { name })).toBeVisible();
  });

  it("has the autocomplete hints of ADR-032 §8, the placeholders of ADR-066 §2, and a 255 limit on the name", () => {
    const { name, email, password, confirm } = setup();
    expect(name).toHaveAttribute("autocomplete", "name");
    expect(email).toHaveAttribute("autocomplete", "email");
    expect(password).toHaveAttribute("autocomplete", "new-password");
    expect(confirm).toHaveAttribute("autocomplete", "new-password");
    expect(name).toHaveAttribute("placeholder", "Enter your name");
    expect(email).toHaveAttribute("placeholder", "Enter your email address");
    expect(password).toHaveAttribute("placeholder", "Enter password");
    expect(confirm).toHaveAttribute("placeholder", "Enter password again");
    expect(name).toHaveAttribute("maxlength", "255");
  });

  it("shows the checklist from the start, nothing rose, and ticks rows as you type", async () => {
    const { user, password } = setup();
    expect(rows()).toHaveLength(4);
    expect(unmet()).toHaveLength(4);
    expect(password).toHaveAccessibleDescription(/At least 8 characters/);
    await user.type(password, "abcde1!x");
    // length, number and symbol are met; the letters row needs an uppercase too
    expect(unmet()).toHaveLength(1);
    expect(password).not.toHaveAttribute("aria-invalid", "true");
    expect(rows().some((r) => r.className.includes("destructive"))).toBe(false);
    await user.type(password, "Q");
    expect(unmet()).toHaveLength(0);
  });

  it("shows no error before the button is pressed, even after typing", async () => {
    const { user, email, confirm } = setup();
    await user.type(email, "ada@");
    await user.type(confirm, "x");
    expect(screen.queryByText("Enter a valid email address.")).toBeNull();
    expect(screen.queryByText("Passwords don’t match.")).toBeNull();
  });

  it("on a press with nothing typed, words name, email and confirm, and focuses Name", async () => {
    const { user, button, name, password } = setup();
    await user.click(button);
    expect(await screen.findByText("Enter your name.")).toBeVisible();
    expect(screen.getByText("Enter your email address.")).toBeVisible();
    expect(screen.getByText("Confirm your password.")).toBeVisible();
    expect(name).toHaveFocus();
    // The checklist is the password's message: rows turn rose, the box too, no error line.
    expect(password).toHaveAttribute("aria-invalid", "true");
    expect(
      rows().every((r) => r.className.includes("text-destructive-text")),
    ).toBe(true);
    expect(screen.queryByText("Password does not meet the rules.")).toBeNull();
  });

  it("focuses Password, not Email, when only the password is weak", async () => {
    const { user, button, name, email, password, confirm } = setup();
    await user.type(name, "Ada");
    await user.type(email, "ada@example.com");
    await user.type(password, "abc");
    await user.type(confirm, "abc");
    await user.click(button);
    await waitFor(() => expect(password).toHaveFocus());
    // all four rows are missed, and the password's description is still the list
    expect(password).toHaveAccessibleDescription(/At least 8 characters/);
  });

  it("turns missed rows back to ticks as they are met, and the box to stone at the end", async () => {
    const { user, button, password } = setup();
    await user.click(button);
    await waitFor(() =>
      expect(password).toHaveAttribute("aria-invalid", "true"),
    );
    await user.type(password, "Abcdefg1");
    // only the symbol row is still missed
    await waitFor(() =>
      expect(
        rows().filter((r) => r.className.includes("text-destructive-text")),
      ).toHaveLength(1),
    );
    expect(password).toHaveAttribute("aria-invalid", "true");
    await user.type(password, "!");
    await waitFor(() =>
      expect(password).not.toHaveAttribute("aria-invalid", "true"),
    );
    expect(unmet()).toHaveLength(0);
  });

  it("words an empty confirm and a mismatch, and the mismatch goes as the two match", async () => {
    const { user, button, name, email, password, confirm } = setup();
    await user.type(name, "Ada");
    await user.type(email, "ada@example.com");
    await user.type(password, "Password1!");
    await user.click(button);
    expect(await screen.findByText("Confirm your password.")).toBeVisible();
    expect(confirm).toHaveFocus();
    await user.type(confirm, "Password1?");
    expect(await screen.findByText("Passwords don’t match.")).toBeVisible();
    await user.clear(confirm);
    await user.type(confirm, "Password1!");
    await waitFor(() =>
      expect(screen.queryByText("Passwords don’t match.")).toBeNull(),
    );
  });

  it("drops the mismatch when the password is changed to match the confirm", async () => {
    const { user, button, name, email, password, confirm } = setup();
    await user.type(name, "Ada");
    await user.type(email, "ada@example.com");
    await user.type(password, "Password1");
    await user.type(confirm, "Password1!");
    await user.click(button);
    expect(await screen.findByText("Passwords don’t match.")).toBeVisible();
    await user.type(password, "!");
    await waitFor(() =>
      expect(screen.queryByText("Passwords don’t match.")).toBeNull(),
    );
  });

  it("says a mismatch even while the password still misses a rule", async () => {
    const { user, button, name, email, password, confirm } = setup();
    await user.type(name, "Ada");
    await user.type(email, "ada@example.com");
    await user.type(password, "abc");
    await user.type(confirm, "abd");
    await user.click(button);
    expect(await screen.findByText("Passwords don’t match.")).toBeVisible();
  });

  it("says the password is too long as its own error line, and not through the rows", async () => {
    const { user, button, name, email, password, confirm } = setup();
    await user.type(name, "Ada");
    await user.type(email, "ada@example.com");
    await user.type(password, "a".repeat(80));
    await user.type(confirm, "a".repeat(80));
    await user.click(button);
    const line = await screen.findByText(
      "This password is too long, maximum 72 characters.",
    );
    expect(line).toBeVisible();
    expect(password).toHaveFocus();
    expect(password).toHaveAttribute("aria-invalid", "true");
    expect(password).toHaveAccessibleDescription(
      /At least 8 characters.*This password is too long/,
    );
    // the limit is the only error: no row is turned rose beside it
    expect(
      rows().some((r) => r.className.includes("text-destructive-text")),
    ).toBe(false);
  });

  it("sends name, email and password only, then clears the old session and goes on", async () => {
    let sent = "";
    api.defaults.adapter = (config) => {
      sent = String(config.data);
      return answer(201)(config);
    };
    queryClient.setQueryData(profileQuery.queryKey, { id: "old" });
    useUiStore.getState().setSessionEnded(true);
    const fields = setup("/register?next=%2Fworkspaces");
    await fillValid(fields);
    await fields.user.click(fields.button);
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/workspaces"));
    expect(JSON.parse(sent)).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "Password1!",
    });
    expect(useUiStore.getState().sessionEnded).toBe(false);
    expect(queryClient.getQueryData(profileQuery.queryKey)).toBeUndefined();
  });

  it("a 409 goes under Email, moves focus there, and goes away when the email changes", async () => {
    api.defaults.adapter = answer(409);
    const fields = setup();
    await fillValid(fields);
    await fields.user.click(fields.button);
    const line = await screen.findByText(
      "An account with this email already exists.",
    );
    expect(line).toBeVisible();
    await waitFor(() => expect(fields.email).toHaveFocus());
    expect(fields.email).toHaveAttribute("aria-invalid", "true");
    // not a form message: it belongs to one field
    expect(screen.queryByRole("alert")).toBeNull();
    // every value is kept, the passwords too
    expect(fields.password).toHaveValue("Password1!");
    expect(fields.confirm).toHaveValue("Password1!");
    await fields.user.type(fields.email, "m");
    await waitFor(() => expect(line).not.toBeInTheDocument());
  });

  it("shows other failures as the form message, keeps the values, and clears it on a change", async () => {
    api.defaults.adapter = answer(500);
    const fields = setup();
    await fillValid(fields);
    await fields.user.click(fields.button);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Something went wrong on our side. Try again.",
    );
    expect(fields.button).toHaveFocus(); // ADR-066 §3
    expect(fields.name).toHaveValue("Ada Lovelace");
    expect(navigate).not.toHaveBeenCalled();
    await fields.user.type(fields.name, "x");
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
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
            status: 201,
            statusText: "",
            headers: {},
            config,
          });
      });
    };
    const fields = setup();
    await fillValid(fields);
    await fields.user.click(fields.button);
    const busy = await screen.findByRole("button", {
      name: "Creating account…",
    });
    expect(busy).toHaveAttribute("aria-busy", "true");
    await fields.user.click(busy);
    expect(calls).toBe(1);
    release();
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/"));
  });
});
