import { questions } from "@/lib/questions";
import { expect, test } from "@playwright/test";

// The game column on a 320px phone, a 390px phone and a desktop.
for (const width of [280, 350, 560]) {
  test(`fits every puzzle in the same height at ${width}px`, async ({
    mount,
  }) => {
    const component = await mount("components/game/round-board/EveryRound", {
      props: { width },
    });
    const boards = component.getByTestId("round-board");
    await expect(boards).toHaveCount(questions.length);

    const sizes = await boards.evaluateAll((elements) =>
      elements.map((board) => {
        const { height, right } = board.getBoundingClientRect();
        const contentRight = [...board.querySelectorAll("h2, span, div")].map(
          (element) => element.getBoundingClientRect().right,
        );

        return {
          clue: board.querySelector("h2")?.textContent,
          fits:
            Math.max(...contentRight) <= right + 0.5 &&
            board.scrollWidth <= board.clientWidth,
          height: Math.round(height),
        };
      }),
    );

    expect(sizes.filter(({ fits }) => !fits)).toEqual([]);
    expect(new Set(sizes.map(({ height }) => height)).size).toBe(1);
  });
}
