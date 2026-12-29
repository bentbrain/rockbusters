import type { Stats } from "@/hooks/use-statistics";
import { maxGuesses } from "./config";
import { createInitialGuess, processGuess } from "./guess";
import type { Guess } from "./guess";
import { getCurrentStreak, recordGameResult, repairStats } from "./statistics";
import { ConcealAnswer } from "./utils";

const answer = "Lou Reed";
const today = 1458;

function emptyStats(): Stats {
  return {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    guesses: { "0": 0, "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
  };
}

function playGame(guesses: string[]): Guess[] {
  const answers = [createInitialGuess(ConcealAnswer(answer))];

  for (const guess of guesses) {
    const latest = answers[answers.length - 1];
    answers.push(
      processGuess({
        guess,
        answer,
        answerProgress: latest.updatedAnswer,
        currentProgress: latest.progress,
        guessNumber: latest.guessNumber,
      }),
    );
  }

  return answers;
}

const winOnFirstGuess = () => playGame(["loureed"]);
const winOnThirdGuess = () => playGame(["zzzzzzz", "zzzzzzz", "loureed"]);
const loss = () => playGame(Array.from({ length: maxGuesses }, () => "zzzzzzz"));

describe("recordGameResult", () => {
  test("records a first-guess win", () => {
    expect(recordGameResult(emptyStats(), winOnFirstGuess(), true, today)).toEqual({
      played: 1,
      wins: 1,
      currentStreak: 1,
      maxStreak: 1,
      guesses: { "0": 0, "1": 1, "2": 0, "3": 0, "4": 0, "5": 0 },
      lastCompletedDay: today,
    });
  });

  test("records the guess number a later win landed on", () => {
    expect(
      recordGameResult(emptyStats(), winOnThirdGuess(), true, today).guesses,
    ).toEqual({ "0": 0, "1": 0, "2": 0, "3": 1, "4": 0, "5": 0 });
  });

  test("records a loss as a miss and resets the current streak", () => {
    const stats: Stats = { ...emptyStats(), played: 3, wins: 3, currentStreak: 3, maxStreak: 3 };

    expect(recordGameResult(stats, loss(), false, today)).toEqual({
      played: 4,
      wins: 3,
      currentStreak: 0,
      maxStreak: 3,
      guesses: { "0": 1, "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
      lastCompletedDay: today,
    });
  });

  test("keeps the best streak when a new streak starts after a loss", () => {
    const results: [Guess[], boolean][] = [
      [winOnFirstGuess(), true],
      [winOnThirdGuess(), true],
      [loss(), false],
      [winOnFirstGuess(), true],
    ];

    const stats = results.reduce(
      (current, [answers, won], index) =>
        recordGameResult(current, answers, won, today + index),
      emptyStats(),
    );

    expect(stats).toMatchObject({
      played: 4,
      wins: 3,
      currentStreak: 1,
      maxStreak: 2,
    });
  });

  test("raises the best streak once the current streak passes it", () => {
    const stats: Stats = { ...emptyStats(), played: 4, wins: 3, currentStreak: 2, maxStreak: 2 };

    expect(recordGameResult(stats, winOnFirstGuess(), true, today)).toMatchObject({
      currentStreak: 3,
      maxStreak: 3,
    });
  });

  test("extends the streak when the previous day was completed", () => {
    const stats: Stats = { ...emptyStats(), currentStreak: 4, maxStreak: 4, lastCompletedDay: today - 1 };

    expect(recordGameResult(stats, winOnFirstGuess(), true, today)).toMatchObject({
      currentStreak: 5,
      maxStreak: 5,
    });
  });

  test("restarts the streak at one after a skipped day", () => {
    const stats: Stats = { ...emptyStats(), currentStreak: 4, maxStreak: 4, lastCompletedDay: today - 2 };

    expect(recordGameResult(stats, winOnFirstGuess(), true, today)).toMatchObject({
      currentStreak: 1,
      maxStreak: 4,
    });
  });

  test("continues a streak saved before completed days were stored", () => {
    const stats: Stats = { ...emptyStats(), currentStreak: 4, maxStreak: 6 };

    expect(recordGameResult(stats, winOnFirstGuess(), true, today)).toMatchObject({
      currentStreak: 5,
      maxStreak: 6,
      lastCompletedDay: today,
    });
  });

  test("counts each day once", () => {
    const stats = recordGameResult(emptyStats(), winOnFirstGuess(), true, today);

    expect(recordGameResult(stats, winOnFirstGuess(), true, today)).toBe(stats);
  });
});

describe("getCurrentStreak", () => {
  test.each([
    ["today", today, 4],
    ["yesterday", today - 1, 4],
    ["two days ago", today - 2, 0],
    ["an unknown day", undefined, 4],
  ])("last completed %s", (_label, lastCompletedDay, expected) => {
    const stats: Stats = { ...emptyStats(), currentStreak: 4, lastCompletedDay };

    expect(getCurrentStreak(stats, today)).toBe(expected);
  });
});

describe("repairStats", () => {
  test("lowers an inflated max streak and keeps the original", () => {
    const stats: Stats = { ...emptyStats(), played: 100, wins: 70, currentStreak: 2, maxStreak: 70 };

    expect(repairStats(stats, today)).toEqual({
      ...stats,
      maxStreak: 3,
      legacyMaxStreak: 70,
      statsVersion: 2,
    });
  });

  test("never drops the max streak below the current streak", () => {
    const stats: Stats = { ...emptyStats(), played: 100, wins: 70, currentStreak: 20, maxStreak: 70 };

    expect(repairStats(stats, today).maxStreak).toBe(20);
  });

  test("keeps the max streak of a player who has never lost", () => {
    const stats: Stats = { ...emptyStats(), played: 50, wins: 50, currentStreak: 50, maxStreak: 50 };

    expect(repairStats(stats, today).maxStreak).toBe(50);
  });

  test("leaves the max streak alone when every game could be recent", () => {
    const stats: Stats = { ...emptyStats(), played: 14, wins: 12, currentStreak: 1, maxStreak: 9 };

    expect(repairStats(stats, today)).toEqual({ ...stats, statsVersion: 2 });
  });

  test("repairs stats once", () => {
    const stats: Stats = { ...emptyStats(), played: 100, wins: 70, currentStreak: 2, maxStreak: 9, statsVersion: 2 };

    expect(repairStats(stats, today)).toBe(stats);
  });
});
