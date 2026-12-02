import { describe, it, expect } from "vitest";
import { addMonths, dayKind, monthGrid, monthOf } from "../calendar";

describe("monthGrid", () => {
  it("is Monday-first and pads with nulls", () => {
    // June 2026 starts on a Monday and has 30 days
    const weeks = monthGrid("2026-06");
    expect(weeks[0][0]).toBe("2026-06-01");
    expect(weeks).toHaveLength(5);
    expect(weeks[4]).toEqual(["2026-06-29", "2026-06-30", null, null, null, null, null]);
  });

  it("offsets the first day by weekday (Aug 2026 starts on a Saturday)", () => {
    const weeks = monthGrid("2026-08");
    expect(weeks[0]).toEqual([null, null, null, null, null, "2026-08-01", "2026-08-02"]);
  });

  it("handles leap-year February", () => {
    const days = monthGrid("2028-02").flat().filter(Boolean);
    expect(days).toHaveLength(29);
  });
});

describe("addMonths / monthOf", () => {
  it("rolls over year boundaries", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
  });
  it("extracts the month", () => {
    expect(monthOf("2026-06-20")).toBe("2026-06");
  });
});

describe("dayKind", () => {
  const schedule = { "2026-06-20": "a", "2026-06-22": "b" };
  it("classifies days", () => {
    expect(dayKind("2026-06-20", "2026-06-21", schedule)).toBe("playable");
    expect(dayKind("2026-06-21", "2026-06-21", schedule)).toBe("none");
    expect(dayKind("2026-06-22", "2026-06-21", schedule)).toBe("future");
    expect(dayKind("2026-06-22", "2026-06-22", schedule)).toBe("playable");
  });
});
