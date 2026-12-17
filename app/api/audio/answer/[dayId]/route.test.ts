// @vitest-environment node
import { startingDate } from "@/lib/config";
import { getCurrentItem } from "@/lib/utils";
import { NextRequest } from "next/server";
import { GET as getLegacyAnswerAudio } from "../route";
import { GET } from "./route";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/env", () => ({
  env: {
    FETCH_SELF_URL: "https://rockbusters.test",
    ROCKBUSTERS_AUDIO_BASE_URL: "https://audio.example.com",
    ROCKBUSTERS_AUDIO_TOKEN_SECRET: "configured-audio-secret",
  },
}));

const fetchMock = vi.fn<typeof fetch>();
const dayInMs = 24 * 60 * 60 * 1000;

function requestAnswerAudio(dayId: string, headers?: HeadersInit) {
  return GET(
    new NextRequest(`https://rockbusters.test/api/audio/answer/${dayId}`, {
      headers,
    }),
    { params: Promise.resolve({ dayId }) },
  );
}

function answerFileName(questionIndex: number) {
  return `rockbuster-${String(questionIndex + 1).padStart(3, "0")}-answer.mp3`;
}

describe("GET /api/audio/answer/[dayId]", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-03-14T12:00:00.000Z"));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  test("streams today's answer clip", async () => {
    const { dayID, questionIndex } = getCurrentItem();
    fetchMock.mockResolvedValue(
      new Response("answer-bytes", {
        headers: { "content-type": "audio/mpeg", "x-upstream": "hidden" },
        status: 200,
      }),
    );

    const response = await requestAnswerAudio(String(dayID));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `https://audio.example.com/${answerFileName(questionIndex)}`,
    );
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("answer-bytes");
    expect(response.headers.get("content-type")).toBe("audio/mpeg");
    expect(response.headers.get("x-upstream")).toBeNull();
    expect(response.headers.get("cache-control")).toBe(
      "public, max-age=86400, stale-while-revalidate=604800",
    );
  });

  test("forwards range requests for today's answer clip", async () => {
    const { dayID } = getCurrentItem();
    fetchMock.mockResolvedValue(
      new Response("part", {
        headers: { "content-range": "bytes 0-3/50" },
        status: 206,
      }),
    );

    const response = await requestAnswerAudio(String(dayID), {
      range: "bytes=0-3",
    });

    const [, init] = fetchMock.mock.calls[0] ?? [];
    expect(new Headers(init?.headers).get("range")).toBe("bytes=0-3");
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe("bytes 0-3/50");
  });

  test("switches to the next answer clip when the puzzle day changes", async () => {
    const nextPuzzleStart = startingDate.getTime() + 700 * dayInMs;
    vi.setSystemTime(nextPuzzleStart - 1000);
    const today = getCurrentItem();
    vi.setSystemTime(nextPuzzleStart + 1000);
    const tomorrow = getCurrentItem();
    fetchMock.mockImplementation(() =>
      Promise.resolve(new Response("answer-bytes", { status: 200 })),
    );

    expect(tomorrow.dayID).toBe(today.dayID + 1);
    expect((await requestAnswerAudio(String(today.dayID))).status).toBe(404);
    expect((await requestAnswerAudio(String(tomorrow.dayID))).status).toBe(200);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `https://audio.example.com/${answerFileName(tomorrow.questionIndex)}`,
    );
  });

  test.each([
    ["yesterday's", -1],
    ["tomorrow's", 1],
  ])("does not serve %s answer clip", async (_label, offset) => {
    const { dayID } = getCurrentItem();

    const response = await requestAnswerAudio(String(dayID + offset));

    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test.each([
    ["", () => ""],
    ["non-numeric", () => "abc"],
    ["negative", (dayID: number) => `-${dayID}`],
    ["decimal", (dayID: number) => `${dayID}.0`],
    ["suffixed", (dayID: number) => `${dayID}abc`],
    ["exponent", (dayID: number) => `${dayID}e0`],
    ["oversized", () => "9".repeat(20)],
  ])(
    "rejects a %s day id",
    async (_label, toDayId) => {
      const response = await requestAnswerAudio(
        toDayId(getCurrentItem().dayID),
      );

      expect(response.status).toBe(404);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  test("does not cache a storage failure", async () => {
    const { dayID } = getCurrentItem();
    fetchMock.mockResolvedValue(new Response("down", { status: 503 }));

    const response = await requestAnswerAudio(String(dayID));

    expect(response.status).toBe(503);
    expect(await response.text()).toBe("Audio unavailable");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});

describe("GET /api/audio/answer", () => {
  test("no longer serves an answer clip without a day id", () => {
    const fetchSpy = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchSpy);

    const response = getLegacyAnswerAudio();

    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
