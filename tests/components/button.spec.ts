import { expect, test } from "@playwright/test";

test("renders button content and forwards disabled state", async ({ mount }) => {
  const component = await mount("components/ui/button/Disabled");
  const button = component.getByRole("button");

  await expect(button).toHaveText("Guess");
  await expect(button).toBeDisabled();
});

test("shows an outlined button in the page's text colour", async ({ mount }) => {
  const component = await mount("components/ui/button/Outline");
  const button = component.getByRole("button");

  await expect(button).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(button).toHaveCSS("border-color", "rgb(11, 11, 11)");
});
