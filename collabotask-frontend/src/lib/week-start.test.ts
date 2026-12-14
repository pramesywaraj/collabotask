import { afterEach, describe, expect, it, vi } from "vitest";
import { weekStart } from "./week-start";

// Node's own week data would make this a test of the machine's ICU, so the locale is faked.
function fakeLocale(info: object) {
  vi.stubGlobal("Intl", {
    ...Intl,
    Locale: function () {
      return info;
    },
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("weekStart", () => {
  it.each([
    [1, 1],
    [7, 0],
    [6, 6],
  ])("Intl's firstDay %i is react-day-picker's %i", (firstDay, expected) => {
    fakeLocale({ getWeekInfo: () => ({ firstDay }) });
    expect(weekStart("xx")).toBe(expected);
  });

  it("reads Safari's weekInfo property too", () => {
    fakeLocale({ weekInfo: { firstDay: 7 } });
    expect(weekStart("xx")).toBe(0);
  });

  it("falls back to Monday without week info (Firefox)", () => {
    fakeLocale({});
    expect(weekStart("xx")).toBe(1);
  });
});
