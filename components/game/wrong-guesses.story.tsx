import { WrongGuesses } from "@/components/game/wrong-guesses";

export const TwoGuesses = () => (
  <WrongGuesses
    answer="hello world"
    guesses={[
      {
        guessNumber: 1,
        isCorrect: false,
        progress: "💔💚💚💚💚",
        submittedAnswer: "hellowzrld",
        updatedAnswer: "hello w#rld",
      },
      {
        guessNumber: 2,
        isCorrect: false,
        progress: "💔💔💚💚💚",
        submittedAnswer: "hellowerld",
        updatedAnswer: "hello w#rld",
      },
    ]}
  />
);

export const NoGuesses = () => <WrongGuesses answer="hello world" guesses={[]} />;
