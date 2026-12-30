import { expect, test } from "@playwright/test";

test("runs wrong guesses together with the answer's word breaks", async ({ mount }) => {
  const component = await mount("components/game/wrong-guesses/TwoGuesses");

  await expect(component.getByRole("listitem")).toHaveCount(2);
  await expect(component).toHaveText("Hello Wzrld, Hello Werld");
});

test("shows nothing before the first wrong guess", async ({ mount }) => {
  const component = await mount("components/game/wrong-guesses/NoGuesses");

  await expect(component).toBeEmpty();
});
