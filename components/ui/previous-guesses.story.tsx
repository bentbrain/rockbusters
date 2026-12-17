import { PreviousGuesses } from "@/components/ui/previous-guesses";

export const ColourCodedGuesses = () => (
  <PreviousGuesses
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
        isCorrect: true,
        progress: "💔💚💚💚💚",
        submittedAnswer: "helloworld",
        updatedAnswer: "hello world",
      },
    ]}
  />
);

export const NoSubmittedGuesses = () => (
  <PreviousGuesses
    answer="hello world"
    guesses={[
      {
        guessNumber: 0,
        isCorrect: false,
        progress: "💚💚💚💚💚",
        submittedAnswer: "",
        updatedAnswer: "h#### w####",
      },
    ]}
  />
);
