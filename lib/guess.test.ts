import { maxGuesses } from "@/lib/config";
import { ConcealAnswer } from "@/lib/utils";
import { createInitialGuess, fillGuess, processGuess } from "./guess";

describe("guess processing", () => {
  test("creates the initial guess state", () => {
    expect(createInitialGuess("h#### w####")).toEqual({
      isCorrect: false,
      updatedAnswer: "h#### w####",
      guessNumber: 0,
      progress: "💚💚💚💚💚",
      submittedAnswer: "",
    });
  });

  test("fills the gaps in the answer with typed letters", () => {
    expect(fillGuess("hel## w#r##", "loold")).toBe("helloworld");
    expect(fillGuess("h#### w####", "$&zz")).toBe("h$&zzw");
  });

  test("marks a correct answer and advances the guess count", () => {
    const answer = "hello world";

    expect(
      processGuess({
        guess: "helloworld",
        answer,
        answerProgress: ConcealAnswer(answer),
        currentProgress: "💚💚💚💚💚",
        guessNumber: 0,
      }),
    ).toEqual({
      isCorrect: true,
      updatedAnswer: answer,
      guessNumber: 1,
      progress: "💚💚💚💚💚",
      submittedAnswer: "helloworld",
    });
  });

  test("marks an incorrect answer and preserves revealed progress", () => {
    const answer = "hello world";

    expect(
      processGuess({
        guess: "hellowzrld",
        answer,
        answerProgress: ConcealAnswer(answer),
        currentProgress: "💚💚💚💚💚",
        guessNumber: 1,
      }),
    ).toMatchObject({
      isCorrect: false,
      guessNumber: 2,
      progress: "💚💔💚💚💚",
      submittedAnswer: "hellowzrld",
      updatedAnswer: "hello w#rld",
    });
  });

  test("reveals the answer after the final guess", () => {
    const answer = "hello world";

    expect(
      processGuess({
        guess: "wrongguess",
        answer,
        answerProgress: ConcealAnswer(answer),
        currentProgress: "💔💔💔💔💚",
        guessNumber: maxGuesses - 1,
      }),
    ).toMatchObject({
      isCorrect: false,
      updatedAnswer: answer,
      guessNumber: maxGuesses,
      progress: "💔💔💔💔💔",
      submittedAnswer: "wrongguess",
    });
  });
});
