import type { Stats } from "@/hooks/use-statistics";
import { maxGuesses } from "./config";
import { createInitialGuess, processGuess } from "./guess";
import type { Guess } from "./guess";
import { recordGameResult } from "./statistics";
import { ConcealAnswer } from "./utils";

const answer = "Lou Reed";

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
    expect(recordGameResult(emptyStats(), winOnFirstGuess(), true)).toEqual({
      played: 1,
      wins: 1,
      currentStreak: 1,
      maxStreak: 1,
      guesses: { "0": 0, "1": 1, "2": 0, "3": 0, "4": 0, "5": 0 },
    });
  });

  test("records the guess number a later win landed on", () => {
    expect(
      recordGameResult(emptyStats(), winOnThirdGuess(), true).guesses,
    ).toEqual({ "0": 0, "1": 0, "2": 0, "3": 1, "4": 0, "5": 0 });
  });

  test("records a loss as a miss and resets the current streak", () => {
    const stats: Stats = { ...emptyStats(), played: 3, wins: 3, currentStreak: 3, maxStreak: 3 };

    expect(recordGameResult(stats, loss(), false)).toEqual({
      played: 4,
      wins: 3,
      currentStreak: 0,
      maxStreak: 3,
      guesses: { "0": 1, "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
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
      (current, [answers, won]) => recordGameResult(current, answers, won),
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

    expect(recordGameResult(stats, winOnFirstGuess(), true)).toMatchObject({
      currentStreak: 3,
      maxStreak: 3,
    });
  });
});
