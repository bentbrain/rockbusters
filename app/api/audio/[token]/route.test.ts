// @vitest-environment node
import { getQuestionAudio } from "@/lib/rockbusters-audio";
import { NextRequest } from "next/server";
import { GET } from "./route";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/env", () => ({
  env: {
    FETCH_SELF_URL: "https://rockbusters.test",
    ROCKBUSTERS_AUDIO_BASE_URL: "https://audio.example.com/clips/",
    ROCKBUSTERS_AUDIO_TOKEN_SECRET: "configured-audio-secret",
  },
}));

const fetchMock = vi.fn<typeof fetch>();

function questionToken(index: number) {
  const audio = getQuestionAudio(index);
  if (!audio) throw new Error(`No question audio for index ${index}`);
  return audio.questionUrl.replace(/^\/api\/audio\//, "");
}

function requestAudio(token: string, headers?: HeadersInit) {
  return GET(
    new NextRequest(`https://rockbusters.test/api/audio/${token}`, { headers }),
    { params: Promise.resolve({ token }) },
  );
}

function upstreamRequest() {
  const [url, init] = fetchMock.mock.calls[0] ?? [];
  return { url, headers: new Headers(init?.headers) };
}

describe("GET /api/audio/[token]", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("streams the question clip the token was issued for", async () => {
    fetchMock.mockResolvedValue(
      new Response("clip-bytes", {
        headers: {
          "content-type": "audio/mpeg",
          "content-length": "10",
          etag: '"clip-etag"',
          "set-cookie": "upstream=1",
          "x-upstream-secret": "hidden",
        },
        status: 200,
      }),
    );

    const response = await requestAudio(questionToken(11));

    expect(upstreamRequest().url).toBe(
      "https://audio.example.com/clips/rockbuster-012-question.mp3",
    );
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("clip-bytes");
    expect(response.headers.get("content-type")).toBe("audio/mpeg");
    expect(response.headers.get("etag")).toBe('"clip-etag"');
    expect(response.headers.get("cache-control")).toBe(
      "public, max-age=86400, stale-while-revalidate=604800",
    );
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(response.headers.get("x-upstream-secret")).toBeNull();
  });

  test("forwards range requests so browsers can seek", async () => {
    fetchMock.mockResolvedValue(
      new Response("partial", {
        headers: {
          "accept-ranges": "bytes",
          "content-range": "bytes 0-6/100",
        },
        status: 206,
      }),
    );

    const response = await requestAudio(questionToken(0), {
      cookie: "rockbusters_distinct_id=abc",
      range: "bytes=0-6",
    });

    const { headers } = upstreamRequest();
    expect(headers.get("range")).toBe("bytes=0-6");
    expect(headers.get("cookie")).toBeNull();
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe("bytes 0-6/100");
    expect(response.headers.get("accept-ranges")).toBe("bytes");
  });

  test("returns not found for an unknown token without contacting storage", async () => {
    const response = await requestAudio("a".repeat(32));

    expect(response.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("passes through a storage failure without caching it", async () => {
    fetchMock.mockResolvedValue(new Response("missing", { status: 404 }));

    const response = await requestAudio(questionToken(2));

    expect(response.status).toBe(404);
    expect(await response.text()).toBe("Audio unavailable");
    expect(response.headers.get("cache-control") ?? "").not.toContain("public");
  });
});
