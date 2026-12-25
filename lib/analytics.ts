"use client";

import type { BeforeSendFn, PostHog, PostHogConfig } from "posthog-js";

type CaptureProperties = Record<string, boolean | number | string>;
type GameResult = "lost" | "won";

interface CapturedException {
  mechanism?: { handled?: boolean };
  stacktrace?: { frames?: unknown[] };
  type?: string;
  value?: string;
}

let isAnalyticsEnabled = false;
let posthogClientPromise: Promise<PostHog> | null = null;
function setAnalyticsEnabled(enabled: boolean) {
  isAnalyticsEnabled = enabled;
}

function isExceptionList(value: unknown): value is CapturedException[] {
  return Array.isArray(value);
}

// Safari rejects a dropped request with "Load failed" and no stack, so there is
// nothing to act on. HTTP errors and exceptions with a stack are still sent.
export const filterBrowserLoadFailureExceptions: BeforeSendFn = (event) => {
  if (event.event !== "$exception") return event;

  const browser: unknown = event.properties.$browser;
  if (browser !== "Safari" && browser !== "Mobile Safari") return event;

  const exceptions: unknown = event.properties.$exception_list;
  if (!isExceptionList(exceptions)) return event;

  const isStacklessLoadFailure =
    exceptions.length === 1 &&
    exceptions[0].type === "TypeError" &&
    exceptions[0].value === "Load failed" &&
    exceptions[0].mechanism?.handled === false &&
    !exceptions[0].stacktrace?.frames?.length;

  return isStacklessLoadFailure ? null : event;
};

export function initializeAnalytics(
  apiKey: string,
  options: Partial<PostHogConfig>,
) {
  if (posthogClientPromise === null) {
    setAnalyticsEnabled(true);
    posthogClientPromise = import("posthog-js").then((module) => {
      module.default.init(apiKey, options);

      return module.default;
    });
  }

  return posthogClientPromise;
}

export function disableAnalytics() {
  setAnalyticsEnabled(false);
}

function captureEvent(eventName: string, properties: CaptureProperties) {
  if (!isAnalyticsEnabled) return;
  if (posthogClientPromise === null) return;

  void posthogClientPromise.then((client) => {
    client.capture(eventName, properties);
  });
}

interface GameLoadedProperties {
  dayId: number;
  guessesMade: number;
  hasSavedProgress: boolean;
  isComplete: boolean;
}

interface GuessSubmittedProperties {
  dayId: number;
  guessNumber: number;
  guessesRemaining: number;
  isCorrect: boolean;
  isFinalGuess: boolean;
  revealedCharacters: number;
}

interface GameCompletedProperties {
  dayId: number;
  guessCount: number;
  result: GameResult;
}

interface ResultsCopiedProperties {
  dayId: number;
  guessCount: number;
  progress: string;
  result: GameResult;
}

interface PanelOpenedProperties {
  panel: "help" | "statistics";
  trigger: "icon" | "text";
}

export function trackGameLoaded(properties: GameLoadedProperties) {
  captureEvent("rockbusters_game_loaded", {
    day_id: properties.dayId,
    guesses_made: properties.guessesMade,
    has_saved_progress: properties.hasSavedProgress,
    is_complete: properties.isComplete,
  });
}

export function trackGuessSubmitted(properties: GuessSubmittedProperties) {
  captureEvent("rockbusters_guess_submitted", {
    day_id: properties.dayId,
    guess_number: properties.guessNumber,
    guesses_remaining: properties.guessesRemaining,
    is_correct: properties.isCorrect,
    is_final_guess: properties.isFinalGuess,
    revealed_characters: properties.revealedCharacters,
  });
}

export function trackGameCompleted(properties: GameCompletedProperties) {
  captureEvent("rockbusters_game_completed", {
    day_id: properties.dayId,
    guess_count: properties.guessCount,
    result: properties.result,
  });
}

export function trackResultsCopied(properties: ResultsCopiedProperties) {
  captureEvent("rockbusters_results_copied", {
    day_id: properties.dayId,
    guess_count: properties.guessCount,
    progress: properties.progress,
    result: properties.result,
  });
}

export function trackPanelOpened(properties: PanelOpenedProperties) {
  captureEvent("rockbusters_panel_opened", {
    panel: properties.panel,
    trigger: properties.trigger,
  });
}
