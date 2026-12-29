import type { Stats } from "@/hooks/use-statistics";
import type { Guess } from "@/lib/guess";
import { CalculateGuesses } from "@/lib/utils";

const currentStatsVersion = 2;

// Puzzle for 17 December 2026. Before this day every win raised maxStreak.
const firstAccurateMaxStreakDay = 1445;

/**
 * Lowers a max streak saved while every win raised it. The real value was never
 * stored, so this uses the longest run the player's totals guarantee.
 */
export function repairStats(stats: Stats, dayId: number): Stats {
  if (stats.statsVersion !== undefined) return stats;

  const repaired = { ...stats, statsVersion: currentStatsVersion };
  const accuratePuzzles = dayId - firstAccurateMaxStreakDay + 1;
  // Anyone with this few games could have started after the fix.
  if (stats.played <= accuratePuzzles) return repaired;

  const losses = stats.played - stats.wins;
  const guaranteedStreak =
    losses === 0
      ? stats.wins
      : Math.max(
          stats.currentStreak,
          Math.ceil((stats.wins - stats.currentStreak) / losses),
        );

  return {
    ...repaired,
    maxStreak: guaranteedStreak,
    legacyMaxStreak: stats.maxStreak,
  };
}

/** The current streak to show, which ends once a puzzle has been missed. */
export function getCurrentStreak(stats: Stats, dayId: number): number {
  const missedPuzzle =
    stats.lastCompletedDay !== undefined && stats.lastCompletedDay < dayId - 1;

  return missedPuzzle ? 0 : stats.currentStreak;
}

export function recordGameResult(
  stats: Stats,
  answers: Guess[],
  won: boolean,
  dayId: number,
): Stats {
  if (stats.lastCompletedDay !== undefined && dayId <= stats.lastCompletedDay) {
    return stats;
  }

  const currentStreak = won ? getCurrentStreak(stats, dayId) + 1 : 0;

  return {
    ...stats,
    played: stats.played + 1,
    wins: won ? stats.wins + 1 : stats.wins,
    currentStreak,
    maxStreak: Math.max(stats.maxStreak, currentStreak),
    guesses: CalculateGuesses(answers, stats.guesses),
    lastCompletedDay: dayId,
  };
}
