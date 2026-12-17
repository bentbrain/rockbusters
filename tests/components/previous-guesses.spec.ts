import { expect, test } from "@playwright/test";

test("renders colour-coded previous guesses", async ({ mount }) => {
  const component = await mount(
    "components/ui/previous-guesses/ColourCodedGuesses",
  );

  await expect(component.getByText("Previous guesses")).toBeHidden();
  await expect(component.getByLabel("Guess 1").locator(".bg-transparent")).toHaveCount(9);
  await expect(component.getByLabel("Guess 1").locator(".bg-rose-100")).toHaveCount(1);
  await expect(component.getByLabel("Guess 1").locator(".text-rose-700")).toHaveCount(1);
  await expect(component.getByLabel("Guess 1").locator(".rounded-l-md.bg-rose-100")).toHaveCount(1);
  await expect(component.getByLabel("Guess 1").locator(".rounded-r-md.bg-rose-100")).toHaveCount(1);
  await expect(component.getByLabel("Guess 1")).toContainText("z");
  await expect(component.getByLabel("Guess 1")).not.toContainText("h");
  await expect(component.getByLabel("Guess 2")).toBeHidden();
});

test("hides when there are no submitted guesses", async ({ mount }) => {
  const component = await mount(
    "components/ui/previous-guesses/NoSubmittedGuesses",
  );

  await expect(component).toBeEmpty();
});
