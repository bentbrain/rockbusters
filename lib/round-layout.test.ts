import { questions } from "@/lib/questions";
import {
  clueGap,
  getRoundLayout,
  roundHeight,
  rowGap,
  tileGap,
  wordGap,
} from "@/lib/round-layout";

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

describe("round layout", () => {
  test.each(questions)("fits the boxes for $answer", ({ answer, hint }) => {
    const layout = getRoundLayout(hint, answer);
    const wordLengths = answer.split(" ").map((word) => word.length);
    let firstWord = 0;

    for (const count of layout.wordsPerRow) {
      const row = wordLengths.slice(firstWord, firstWord + count);
      const letters = sum(row);
      firstWord += count;
      expect(
        letters * layout.tileWidth +
          (letters - count) * tileGap +
          (count - 1) * wordGap,
      ).toBeLessThanOrEqual(350);
    }

    expect(firstWord).toBe(wordLengths.length);
    expect(
      layout.clueSize +
        clueGap +
        layout.wordsPerRow.length * (layout.tileHeight + rowGap) -
        rowGap,
    ).toBeLessThanOrEqual(roundHeight);
  });

  test("uses smaller type for a longer clue", () => {
    const short = getRoundLayout("An exploding pet", "Atomic Kitten");
    const long = getRoundLayout(
      "An exploding pet ".repeat(12).trim(),
      "Atomic Kitten",
    );

    expect(long.clueSize).toBeLessThan(short.clueSize);
  });

  test("rejects a round that can't fit", () => {
    expect(() => getRoundLayout("word ".repeat(200), "Kiss")).toThrow(
      "No layout fits",
    );
  });
});
