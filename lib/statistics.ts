import type { Stats } from "@/hooks/use-statistics";
import type { Guess } from "@/lib/guess";
import { CalculateGuesses } from "@/lib/utils";

export function recordGameResult(
  stats: Stats,
  answers: Guess[],
  won: boolean,
): Stats {
  const currentStreak = won ? stats.currentStreak + 1 : 0;

  return {
    played: stats.played + 1,
    wins: won ? stats.wins + 1 : stats.wins,
    currentStreak,
    maxStreak: Math.max(stats.maxStreak, currentStreak),
    guesses: CalculateGuesses(answers, stats.guesses),
  };
}
