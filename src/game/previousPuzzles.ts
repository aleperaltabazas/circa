import { GameState } from "./types";

export type PuzzleStatus = "won" | "lost" | "inProgress" | "notStarted";

export function statusFor(date: string, history: Record<string, GameState>): PuzzleStatus {
  const entry = history[date];
  if (!entry) return "notStarted";
  if (entry.outcome === "won") return "won";
  if (entry.outcome === "lost") return "lost";
  if (entry.guesses.length > 0) return "inProgress";
  return "notStarted";
}
