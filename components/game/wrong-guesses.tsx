import type { Guess } from "@/lib/guess";

/** Puts the answer's word breaks back into a guess, which is saved without them. */
function formatGuess(guess: string, answer: string) {
  let start = 0;

  return answer
    .split(" ")
    .map((word) => {
      const guessedWord = guess.slice(start, start + word.length);
      start += word.length;
      return (
        guessedWord.charAt(0).toUpperCase() + guessedWord.slice(1).toLowerCase()
      );
    })
    .join(" ");
}

export function WrongGuesses({
  answer,
  guesses,
}: Readonly<{ answer: string; guesses: Guess[] }>) {
  if (guesses.length === 0) return null;

  return (
    <ol
      aria-label="Wrong guesses"
      className="text-sm/6 font-bold sm:text-base/6"
      data-testid="wrong-guesses"
    >
      {guesses.map((guess, index) => (
        <li key={guess.guessNumber} className="inline">
          <s className="decoration-2">
            {formatGuess(guess.submittedAnswer, answer)}
          </s>
          {index < guesses.length - 1 && ", "}
        </li>
      ))}
    </ol>
  );
}
