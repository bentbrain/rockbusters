import { questions } from "./questions";
import { CheckAnswer, ConcealAnswer } from "./utils";

// The guess input has one slot per non-space character of the answer, so a
// player types the answer without spaces.
function typedAnswer(answer: string) {
  return answer.replaceAll(" ", "");
}

describe("question bank", () => {
  test.each(questions)("$answer has a clue and a playable answer", (question) => {
    expect(question.hint.trim()).not.toBe("");
    expect(question.answer.trim()).toBe(question.answer);
    expect(question.answer).not.toMatch(/\s{2}/);
    expect(ConcealAnswer(question.answer)).toHaveLength(question.answer.length);
  });

  test.each(questions)("typing $answer solves its puzzle", ({ answer }) => {
    const progress = ConcealAnswer(answer);

    expect(CheckAnswer(typedAnswer(answer), answer, progress)).toEqual({
      isCorrect: true,
      updatedAnswer: answer,
    });
    expect(
      CheckAnswer(typedAnswer(answer).toUpperCase(), answer, progress)
        .isCorrect,
    ).toBe(true);
  });

  test.each(questions)(
    "typing $answer without accents solves its puzzle",
    ({ answer }) => {
      const unaccented = typedAnswer(answer)
        .normalize("NFD")
        .replace(/\p{Mark}/gu, "");

      expect(
        CheckAnswer(unaccented, answer, ConcealAnswer(answer)).isCorrect,
      ).toBe(true);
    },
  );

  test("uses a unique clue for every daily puzzle", () => {
    const hints = questions.map(({ hint }) => hint.trim().toLowerCase());

    expect(new Set(hints).size).toBe(hints.length);
  });
});
