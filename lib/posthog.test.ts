// @vitest-environment node
import { isPreviousGuessesEnabled } from "./posthog";

const mocks = vi.hoisted(() => {
  const env: Record<string, string | undefined> = {
    NEXT_PUBLIC_POSTHOG_HOST: "https://posthog.example.com",
    NEXT_PUBLIC_POSTHOG_KEY: "test-key",
    VERCEL_ENV: "production",
  };

  return { env, isFeatureEnabled: vi.fn() };
});

vi.mock("@/lib/env", () => ({ env: mocks.env }));
vi.mock("posthog-node", () => ({
  PostHog: class {
    isFeatureEnabled = mocks.isFeatureEnabled;
  },
}));

describe("isPreviousGuessesEnabled", () => {
  beforeEach(() => {
    mocks.env.VERCEL_ENV = "production";
  });

  test("asks PostHog for the visitor's flag without sending flag events", async () => {
    mocks.isFeatureEnabled.mockResolvedValue(true);

    await expect(isPreviousGuessesEnabled("visitor-1")).resolves.toBe(true);
    expect(mocks.isFeatureEnabled).toHaveBeenCalledWith(
      "previous-guesses",
      "visitor-1",
      { sendFeatureFlagEvents: false },
    );
  });

  test.each([false, undefined])(
    "hides previous guesses when PostHog returns %s",
    async (value) => {
      mocks.isFeatureEnabled.mockResolvedValue(value);

      await expect(isPreviousGuessesEnabled("visitor-1")).resolves.toBe(false);
    },
  );

  test("hides previous guesses when PostHog is unreachable", async () => {
    mocks.isFeatureEnabled.mockRejectedValue(new Error("network down"));

    await expect(isPreviousGuessesEnabled("visitor-1")).resolves.toBe(false);
  });

  test("always shows previous guesses on preview deployments", async () => {
    mocks.env.VERCEL_ENV = "preview";

    await expect(isPreviousGuessesEnabled("visitor-1")).resolves.toBe(true);
    expect(mocks.isFeatureEnabled).not.toHaveBeenCalled();
  });
});
