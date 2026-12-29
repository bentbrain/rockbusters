import { expect, test } from "@playwright/test";

test("renders the daily Rockbusters game", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  await expect(
    page.getByRole("heading", { name: "Rockbusters" })
  ).toBeVisible();
  await expect(page.getByText(/^#\d+:/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Submit" })).toBeDisabled();
  await expect(
    page.getByRole("link", { name: "View on GitHub" })
  ).toHaveAttribute("href", "https://github.com/bentbrain/rockbusters");
});

test("submits a guess without leaving the page", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  const answerInput = page.locator('input[name="answer"]');
  const submitButton = page.getByRole("button", { name: "Submit" });
  const maxLength = await answerInput.getAttribute("maxlength");

  if (maxLength === null) {
    throw new Error("Expected answer input to define a maxlength");
  }

  await answerInput.fill("z".repeat(Number(maxLength)));
  await expect(submitButton).toBeEnabled();

  await submitButton.click();

  await expect(page).toHaveURL("/");
  await expect(page.getByText("💔💚💚💚💚")).toBeVisible();
  await expect(page.getByTestId("previous-guesses")).toBeVisible();
  await expect(answerInput).toHaveValue("");
  await expect(submitButton).toBeDisabled();

  await page.reload();

  await expect(page.getByText("💔💚💚💚💚")).toBeVisible();
});

test("repairs streaks saved by earlier versions", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem(
      "rockbusters_stats",
      JSON.stringify({
        played: 10000,
        wins: 7000,
        currentStreak: 2,
        maxStreak: 7000,
        guesses: { "0": 3000, "1": 1200, "2": 1800, "3": 2000, "4": 1200, "5": 800 },
      }),
    ),
  );
  await page.reload();

  const savedStats = () =>
    page.evaluate(() => localStorage.getItem("rockbusters_stats"));
  await expect.poll(savedStats).toContain('"maxStreak":3');
  await expect.poll(savedStats).toContain('"legacyMaxStreak":7000');

  const repaired = await savedStats();
  await page.reload();
  await expect(page.getByRole("button", { name: "Submit" })).toBeVisible();
  expect(await savedStats()).toBe(repaired);
});
