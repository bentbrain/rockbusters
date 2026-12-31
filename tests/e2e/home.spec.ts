import { ConcealAnswer, getCurrentItem } from "@/lib/utils";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function openFreshGame(page: Page) {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator("form[aria-busy=false]")).toBeVisible();
}

/** How far the page can scroll in each direction. */
function getScrollRoom(page: Page) {
  return page.evaluate(() => ({
    x: document.documentElement.scrollWidth - window.innerWidth,
    y: document.documentElement.scrollHeight - window.innerHeight,
  }));
}

function getAnswerInput(page: Page) {
  return page.getByRole("textbox", { name: "Your guess" });
}

async function submitWrongGuess(page: Page) {
  const answerInput = getAnswerInput(page);
  const missingLetters = await answerInput.getAttribute("maxlength");
  await answerInput.fill("z".repeat(Number(missingLetters)));
  await page.getByRole("button", { exact: true, name: "Guess" }).click();
}

test("renders the daily Rockbusters game", async ({ page }) => {
  await openFreshGame(page);

  await expect(
    page.getByRole("heading", { name: "Rockbusters" }),
  ).toBeVisible();
  await expect(page.getByText(/^#\d+$/)).toBeVisible();
  await expect(page.getByTestId("guess-hearts")).toContainText("5 left");
  await expect(page.getByTestId("karl")).toBeVisible();

  await page.getByRole("button", { name: "How to play" }).click();
  await expect(
    page.getByRole("link", { name: "View on GitHub" }),
  ).toHaveAttribute("href", "https://github.com/bentbrain/rockbusters");
});

test("renders the share card", async ({ request }) => {
  const response = await request.get("/og");

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

test("focuses the boxes while letters are missing", async ({ page }) => {
  await openFreshGame(page);

  await expect(getAnswerInput(page)).not.toBeFocused();
  await page.getByRole("button", { name: "to go" }).click();
  await expect(getAnswerInput(page)).toBeFocused();
  await expect(page.getByTestId("guess-hearts")).toContainText("5 left");
});

test("marks only the box being typed in", async ({ page }) => {
  await openFreshGame(page);

  const boxes = page.locator('[data-slot="otp-input-slot"]');
  await getAnswerInput(page).pressSequentially("zz");
  await expect(boxes.nth(1)).not.toHaveCSS("box-shadow", /inset/);
  await expect(boxes.nth(2)).toHaveCSS("box-shadow", /inset/);
  await getAnswerInput(page).press("ArrowLeft");
  await expect(boxes.nth(1)).toHaveCSS("box-shadow", /inset/);
  await expect(boxes.nth(2)).not.toHaveCSS("box-shadow", /inset/);
});

test("keeps the controls still from the first guess to the last", async ({
  page,
}) => {
  await page.setViewportSize({ height: 844, width: 390 });
  await openFreshGame(page);

  const hearts = page.getByTestId("guess-hearts");
  const start = await hearts.boundingBox();

  for (const guessesLeft of [4, 3, 2, 1]) {
    await submitWrongGuess(page);
    await expect(hearts).toContainText(`${guessesLeft} left`);
    await expect(getAnswerInput(page)).toHaveValue("");
    await expect(page.getByRole("list", { name: "Wrong guesses" })).toBeVisible();
    expect((await hearts.boundingBox())?.y).toBe(start?.y);
  }

  await expect(page).toHaveURL("/");
  await page.reload();
  await expect(hearts).toContainText("1 left");

  await submitWrongGuess(page);
  await expect(page.getByRole("button", { name: "Copy result" })).toBeVisible();
  await expect(page.getByText(/^Next clue in/)).toBeVisible();
  expect((await hearts.boundingBox())?.y).toBe(start?.y);
});

test("fits a win on the narrowest phones", async ({ page }) => {
  await page.setViewportSize({ height: 568, width: 320 });
  await openFreshGame(page);
  await submitWrongGuess(page);
  await expect(page.getByTestId("guess-hearts")).toContainText("4 left");

  const { answer } = getCurrentItem().hint;
  const concealedAnswer = ConcealAnswer(answer);
  const missingLetters = [...answer].filter(
    (_, index) => concealedAnswer[index] === "#",
  );
  await getAnswerInput(page).fill(missingLetters.join(""));
  await page.getByRole("button", { exact: true, name: "Guess" }).click();

  await expect(page.getByTestId("guess-hearts")).toContainText("Got it in 2");
  await expect(page.getByRole("button", { name: "Hear answer" })).toBeVisible();
  expect(await getScrollRoom(page)).toEqual({ x: 0, y: 0 });
});

test("shows Karl's eyes on a phone", async ({ page }) => {
  // The space Chrome leaves for a page on a recent iPhone Pro.
  await page.setViewportSize({ height: 690, width: 402 });
  await openFreshGame(page);

  const head = await page.getByTestId("karl-position").boundingBox();
  if (!head) throw new Error("Expected Karl to be on the page");
  const eyesBottom = head.y + head.height * 0.55;
  const button = await page.getByRole("button", { name: "to go" }).boundingBox();

  expect(eyesBottom).toBeLessThan(690);
  expect(head.y).toBeGreaterThan((button?.y ?? 0) + (button?.height ?? 0));
});

test("fits a phone on its side and puts Karl back when it turns", async ({
  page,
}) => {
  const portrait = { height: 690, width: 402 };
  // The space Chrome leaves for a page on the same phone in landscape.
  const landscape = { height: 341, width: 743 };
  await page.setViewportSize(portrait);
  await openFreshGame(page);
  const karl = page.getByTestId("karl-position");
  const start = await karl.boundingBox();
  expect(await getScrollRoom(page)).toEqual({ x: 0, y: 0 });

  await page.setViewportSize(landscape);
  expect(await getScrollRoom(page)).toEqual({ x: 0, y: 0 });
  await expect(page.getByTestId("round-board")).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "to go" })).toBeInViewport({
    ratio: 1,
  });
  await expect(karl).toBeInViewport({ ratio: 0.4 });

  await page.setViewportSize(portrait);
  expect(await karl.boundingBox()).toEqual(start);
});

test("moves Karl's mouth while he talks", async ({ page }) => {
  await openFreshGame(page);

  const mouth = page.getByTestId("mouth");
  const closed = await mouth.getAttribute("d");
  await page.getByRole("button", { name: "Hear it" }).click();
  await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
  await expect(mouth).not.toHaveAttribute("d", closed ?? "");

  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByRole("button", { name: "Hear it" })).toBeVisible();
  await expect(mouth).toHaveAttribute("d", closed ?? "");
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
  await expect(page.locator("form[aria-busy=false]")).toBeVisible();
  expect(await savedStats()).toBe(repaired);
});
