import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { checkPasswordRules } from "@/features/auth/password-rules";

import { PasswordChecklist } from "./password-checklist";

const rows = () => within(screen.getByRole("list")).getAllByRole("listitem");

describe("PasswordChecklist", () => {
  it("shows the four rows of ADR-032 §7, always, with nothing met on an empty password", () => {
    render(
      <PasswordChecklist
        id="rules"
        rules={checkPasswordRules("")}
        missed={false}
      />,
    );
    const labels = [
      "At least 8 characters",
      "At least one uppercase letter (A-Z) and one lowercase letter (a-z)",
      "At least one number (0-9)",
      "At least one symbol (e.g., ! @ # $ % ^ & *)",
    ];
    expect(rows()).toHaveLength(4);
    rows().forEach((row, i) => {
      expect(row).toHaveTextContent(`${labels[i]} not met yet`);
    });
  });

  it("ticks the rows that are met, and row 2 needs both letter cases", () => {
    const view = render(
      <PasswordChecklist
        id="rules"
        rules={checkPasswordRules("abcde1!x")}
        missed={false}
      />,
    );
    const status = () =>
      rows().map((r) => /\bnot met yet\b/.test(r.textContent!));
    // 8 chars, no uppercase, a number, a symbol
    expect(status()).toEqual([false, true, false, false]);
    view.rerender(
      <PasswordChecklist
        id="rules"
        rules={checkPasswordRules("Abcde1!x")}
        missed={false}
      />,
    );
    expect(status()).toEqual([false, false, false, false]);
  });

  it("turns only the rows not yet met to rose after a failed press, and back as they are met", () => {
    const view = render(
      <PasswordChecklist id="rules" rules={checkPasswordRules("abc")} missed />,
    );
    // length, upper+lower, symbol missed; number missed too: all four
    expect(
      rows().every((r) => r.className.includes("text-destructive-text")),
    ).toBe(true);
    view.rerender(
      <PasswordChecklist
        id="rules"
        rules={checkPasswordRules("Abcdefg1")}
        missed
      />,
    );
    const [length, letters, number, symbol] = rows();
    expect(length).toHaveClass("text-done");
    expect(letters).toHaveClass("text-done");
    expect(number).toHaveClass("text-done");
    expect(symbol).toHaveClass("text-destructive-text");
  });

  it("hides the glyphs from screen readers", () => {
    render(
      <PasswordChecklist
        id="rules"
        rules={checkPasswordRules("")}
        missed={false}
      />,
    );
    for (const row of rows()) {
      expect(row.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    }
  });
});
