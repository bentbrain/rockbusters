import { questions } from "./questions";
import { startingDate } from "./config";
import type { Guess } from "@/lib/guess";
import type { Stats } from "@/hooks/use-statistics";

export { cn } from "cn";

export function ConcealAnswer(answer: string) {
  const maskedAnswer = answer.replace(
    /\b(\w)(\w*)/g,
    (_match: string, firstLetter: string, rest: string) => {
      return firstLetter + rest.replace(/\w/g, "#");
    },
  );
  return maskedAnswer;
}

export function mergeProgress(currentProgress: string, updatedAnswer: string) {
  let mergedProgress = "";
  for (let i = 0; i < currentProgress.length; i++) {
    if (currentProgress[i] !== "#" && currentProgress[i] !== " ") {
      mergedProgress += currentProgress[i];
    } else {
      mergedProgress += updatedAnswer[i];
    }
  }
  return mergedProgress;
}

export function UpdateAnswer(guess: string, answer: string) {
  const answerLower = answer.toLowerCase();
  const guessLower = guess.toLowerCase();
  let updatedAnswer = "";
  let guessIndex = 0;
  for (let i = 0; i < answer.length; i++) {
    if (answer[i] === " ") {
      updatedAnswer += " ";
    } else if (
      guessIndex < guess.length &&
      answerLower[i] === guessLower[guessIndex]
    ) {
      updatedAnswer += answer[i];
      guessIndex++;
    } else {
      updatedAnswer += "#";
      if (guessIndex < guess.length && guessLower[guessIndex] !== " ") {
        guessIndex++;
      }
    }
  }
  return updatedAnswer;
}

export function CheckAnswer(
  guess: string,
  answer: string,
  currentProgress: string,
) {
  const updatedAnswer = mergeProgress(
    currentProgress,
    UpdateAnswer(guess, answer),
  );
  const sanitizedGuess = updatedAnswer.toLowerCase().replaceAll(" ", "");
  const sanitizedAnswer = answer.toLowerCase().replaceAll(" ", "");
  const isCorrect = sanitizedGuess === sanitizedAnswer;
  return { isCorrect, updatedAnswer };
}

export function replaceCharAt(
  str: string,
  index: number,
  char: string,
): string {
  const strArray = Array.from(str);
  if (index < 0 || index >= strArray.length) {
    throw new Error("Index out of bounds");
  }
  if (Array.from(char).length !== 1) {
    throw new Error("Replacement character must be a single character");
  }
  strArray[index] = char;
  return strArray.join("");
}

export function getDayCount(): number {
  const currentDate = new Date();
  const diffInTime = currentDate.getTime() - startingDate.getTime();
  const diffInDays = Math.floor(diffInTime / (1000 * 60 * 60 * 24));
  return diffInDays;
}

export function getCurrentItem() {
  const dayCount = getDayCount() + 525;
  const cycleDay = dayCount % questions.length;
  return {
    hint: questions[cycleDay],
    dayID: dayCount,
    questionIndex: cycleDay,
  };
}

export function CalculatePercentage(total: number, partial: number) {
  if (total === 0 && partial === 0) return 0;
  return (100 * partial) / total;
}

export function CalculateGuesses(state: Guess[], guesses: Stats["guesses"]) {
  const correctIndex = state.findIndex((guess) => guess.isCorrect);

  const updatedGuesses = { ...guesses };
  if (correctIndex > 0) {
    updatedGuesses[correctIndex.toString()] =
      updatedGuesses[correctIndex.toString()] + 1;
  } else {
    updatedGuesses["0"] = updatedGuesses["0"] + 1;
  }

  return updatedGuesses;
}
