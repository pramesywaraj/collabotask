import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "../App";

describe("App.tsx smoke test", () => {
  it("renders CollaboTask text", () => {
    render(<App />);

    const textElement = screen.getByText("CollaboTask");
    expect(textElement).toBeInTheDocument();
  });
});
