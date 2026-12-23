import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { PasswordInput } from "./password-input";

it("shows and hides the password, keeps its value, and never submits the form", async () => {
  const onSubmit = vi.fn((e: React.SubmitEvent) => e.preventDefault());
  const user = userEvent.setup();
  render(
    <form onSubmit={onSubmit}>
      <PasswordInput aria-label="Password" />
    </form>,
  );
  const input = screen.getByLabelText("Password");
  await user.type(input, "Password1!");
  expect(input).toHaveAttribute("type", "password");

  await user.click(screen.getByRole("button", { name: "Show password" }));
  expect(input).toHaveAttribute("type", "text");
  expect(input).toHaveAttribute("spellcheck", "false");
  expect(input).toHaveValue("Password1!");

  await user.click(screen.getByRole("button", { name: "Hide password" }));
  expect(input).toHaveAttribute("type", "password");
  expect(input).toHaveValue("Password1!");
  expect(onSubmit).not.toHaveBeenCalled();
});
