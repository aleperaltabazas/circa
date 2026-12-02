import { describe, it, expect } from "vitest";
import { statusFor } from "../previousPuzzles";
import { GameState } from "../types";

function stateWith(outcome: GameState["outcome"], guessCount: number): GameState {
  return {
    puzzle: {} as GameState["puzzle"],
    guesses: Array(guessCount).fill({ year: 2000, bucket: "far", distanceRatio: 1, direction: "later" }),
    outcome,
    hintsRevealed: 1,
  };
}

describe("statusFor", () => {
  it("returns notStarted when there is no history entry", () => {
    expect(statusFor("2026-07-01", {})).toBe("notStarted");
  });

  it("returns won when the entry's outcome is won", () => {
    const history = { "2026-07-01": stateWith("won", 2) };
    expect(statusFor("2026-07-01", history)).toBe("won");
  });

  it("returns lost when the entry's outcome is lost", () => {
    const history = { "2026-07-01": stateWith("lost", 5) };
    expect(statusFor("2026-07-01", history)).toBe("lost");
  });

  it("returns inProgress when playing with at least one guess", () => {
    const history = { "2026-07-01": stateWith("playing", 1) };
    expect(statusFor("2026-07-01", history)).toBe("inProgress");
  });

  it("returns notStarted when playing with zero guesses", () => {
    const history = { "2026-07-01": stateWith("playing", 0) };
    expect(statusFor("2026-07-01", history)).toBe("notStarted");
  });
});
