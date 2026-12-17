import { expect, test } from "@playwright/test";

test("renders button content and forwards disabled state", async ({ mount }) => {
  const component = await mount("components/ui/button/Disabled");
  const button = component.getByRole("button");

  await expect(button).toHaveText("Submit");
  await expect(button).toBeDisabled();
  await expect(button).toHaveClass(/inline-flex/);
});

test("applies the destructive variant classes", async ({ mount }) => {
  const component = await mount("components/ui/button/Destructive");
  const button = component.getByRole("button");

  await expect(button).toHaveText("Reset");
  await expect(button).toHaveClass(/bg-destructive/);
});
