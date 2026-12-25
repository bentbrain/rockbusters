import { describe, expect, it } from "vitest";
import { filterBrowserLoadFailureExceptions } from "./analytics";

const loadFailure = {
  mechanism: { handled: false },
  type: "TypeError",
  value: "Load failed",
};

function createExceptionEvent(browser: string, exceptions: object[]) {
  return {
    event: "$exception",
    properties: { $browser: browser, $exception_list: exceptions },
    uuid: "exception-event",
  };
}

describe("analytics event filtering", () => {
  it.each(["Safari", "Mobile Safari"])(
    "drops stackless load failures from %s",
    (browser) => {
      const event = createExceptionEvent(browser, [loadFailure]);

      expect(filterBrowserLoadFailureExceptions(event)).toBeNull();
    },
  );

  it.each([
    [
      "load failures with stack frames",
      "Safari",
      [
        {
          ...loadFailure,
          stacktrace: { frames: [{ filename: "app/page.tsx" }] },
        },
      ],
    ],
    [
      "load failures captured on purpose",
      "Safari",
      [{ ...loadFailure, mechanism: { handled: true } }],
    ],
    [
      "errors caused by a load failure",
      "Safari",
      [{ ...loadFailure, type: "Error", value: "Save failed" }, loadFailure],
    ],
    [
      "server action errors",
      "Mobile Safari",
      [
        {
          ...loadFailure,
          type: "Error",
          value: "An unexpected response was received from the server.",
        },
      ],
    ],
    ["load failures from other browsers", "Chrome", [loadFailure]],
  ])("keeps %s", (_, browser, exceptions) => {
    const event = createExceptionEvent(browser, exceptions);

    expect(filterBrowserLoadFailureExceptions(event)).toBe(event);
  });

  it("keeps other events", () => {
    const event = { event: "$pageview", properties: {}, uuid: "pageview" };

    expect(filterBrowserLoadFailureExceptions(event)).toBe(event);
  });
});
