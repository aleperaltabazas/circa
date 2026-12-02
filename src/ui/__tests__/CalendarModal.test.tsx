import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CalendarModal } from "../CalendarModal";
import { GameState, Puzzle } from "../../game/types";

const puzzles = [
  { id: "a", hints: { es: ["pista A1", "", "", "", ""] } },
  { id: "b", hints: { es: ["pista B1", "", "", "", ""] } },
  { id: "c", hints: { es: ["pista C1", "", "", "", ""] } },
] as unknown as Puzzle[];
const schedule = { "2026-07-03": "a", "2026-07-05": "b", "2026-07-09": "c" };
const history = {
  "2026-07-03": { puzzle: { answer: { year: 1 } }, guesses: [{}], outcome: "won", hintsRevealed: 1 },
} as unknown as Record<string, GameState>;

function setup(onSelect = vi.fn()) {
  render(
    <CalendarModal
      todayIso="2026-07-06"
      initialDate="2026-07-06"
      schedule={schedule}
      puzzles={puzzles}
      history={history}
      locale="es"
      onSelect={onSelect}
      onClose={() => {}}
    />,
  );
  return onSelect;
}

describe("CalendarModal", () => {
  it("shows the first hint when hovering a day with a puzzle", async () => {
    setup();
    await userEvent.hover(screen.getByRole("button", { name: /^3 —/ }));
    expect(screen.getByText(/pista A1/)).toBeInTheDocument();
  });

  it("says there is no puzzle on days without one", async () => {
    setup();
    await userEvent.hover(screen.getByRole("button", { name: /^4 —/ }));
    expect(screen.getByText("No hay puzzle este día")).toBeInTheDocument();
  });

  it("does not leak the hint of a future puzzle", async () => {
    setup();
    await userEvent.hover(screen.getByRole("button", { name: /^9 —/ }));
    expect(screen.getByText("Todavía no disponible")).toBeInTheDocument();
    expect(screen.queryByText(/pista C1/)).not.toBeInTheDocument();
  });

  it("selects a playable day but ignores unavailable ones", async () => {
    const onSelect = setup();
    await userEvent.click(screen.getByRole("button", { name: /^4 —/ }));
    await userEvent.click(screen.getByRole("button", { name: /^9 —/ }));
    expect(onSelect).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: /^5 —/ }));
    expect(onSelect).toHaveBeenCalledWith("2026-07-05");
  });

  it("cannot navigate past the current month or before the first puzzle's month", () => {
    setup();
    expect(screen.getByRole("button", { name: "Mes siguiente" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Mes anterior" })).toBeDisabled();
  });
});

describe("CalendarModal markdown", () => {
  it("renders markdown in the hovered hint", async () => {
    const md = [{ id: "a", hints: { es: ["una **negrita** aquí", "", "", "", ""] } }] as unknown as Puzzle[];
    render(
      <CalendarModal todayIso="2026-07-06" initialDate="2026-07-06" schedule={{ "2026-07-03": "a" }}
        puzzles={md} history={{}} locale="es" onSelect={() => {}} onClose={() => {}} />,
    );
    await userEvent.hover(screen.getByRole("button", { name: /^3 —/ }));
    expect(screen.getByText("negrita").tagName).toBe("STRONG");
  });
});
