// @vitest-environment node
import { createHmac } from "node:crypto";
import { questions } from "./questions";
import {
  findQuestionAudioClipByToken,
  getAudioBaseUrl,
  getAudioClip,
  getQuestionAudio,
} from "./rockbusters-audio";

const testEnv = vi.hoisted(() => {
  const env: {
    FETCH_SELF_URL: string;
    ROCKBUSTERS_AUDIO_BASE_URL: string | undefined;
    ROCKBUSTERS_AUDIO_TOKEN_SECRET: string | undefined;
  } = {
    FETCH_SELF_URL: "https://rockbusters.test",
    ROCKBUSTERS_AUDIO_BASE_URL: undefined,
    ROCKBUSTERS_AUDIO_TOKEN_SECRET: undefined,
  };

  return { env };
});

vi.mock("server-only", () => ({}));
vi.mock("@/lib/env", () => testEnv);

const lastIndex = questions.length - 1;

function tokenFromUrl(url: string) {
  return url.replace(/^\/api\/audio\//, "");
}

function questionToken(index: number) {
  const audio = getQuestionAudio(index);
  if (!audio) throw new Error(`No question audio for index ${index}`);
  return tokenFromUrl(audio.questionUrl);
}

describe("rockbusters audio", () => {
  beforeEach(() => {
    testEnv.env.ROCKBUSTERS_AUDIO_BASE_URL = undefined;
    testEnv.env.ROCKBUSTERS_AUDIO_TOKEN_SECRET = "configured-audio-secret";
  });

  test.each([0, 41, lastIndex])(
    "resolves the question audio URL for puzzle %i back to its clip",
    (index) => {
      const audio = getQuestionAudio(index);
      const audioId = String(index + 1).padStart(3, "0");

      expect(audio?.questionUrl).toMatch(/^\/api\/audio\/[A-Za-z0-9_-]{32}$/);
      expect(audio?.questionUrl).not.toContain(audioId);
      expect(findQuestionAudioClipByToken(questionToken(index))).toEqual({
        fileName: `rockbuster-${audioId}-question.mp3`,
        index,
        kind: "question",
      });
    },
  );

  test("gives every puzzle a distinct audio URL", () => {
    const urls = questions.map((_, index) => getQuestionAudio(index)?.questionUrl);

    expect(new Set(urls).size).toBe(questions.length);
  });

  test("has no audio for puzzles outside the question bank", () => {
    expect(getQuestionAudio(-1)).toBeUndefined();
    expect(getQuestionAudio(questions.length)).toBeUndefined();
    expect(getAudioClip(questions.length, "answer")).toBeNull();
    expect(getAudioClip(1.5, "question")).toBeNull();
  });

  test("names answer clips by puzzle number", () => {
    expect(getAudioClip(lastIndex, "answer")).toEqual({
      fileName: `rockbuster-${String(questions.length).padStart(3, "0")}-answer.mp3`,
      index: lastIndex,
      kind: "answer",
    });
  });

  test("never resolves a token to an answer clip", () => {
    const answerToken = createHmac("sha256", "configured-audio-secret")
      .update("rockbuster-001-answer.mp3")
      .digest("base64url")
      .slice(0, 32);

    expect(answerToken).not.toBe(questionToken(0));
    expect(findQuestionAudioClipByToken(answerToken)).toBeNull();
  });

  test("rejects tokens signed with a different secret", () => {
    const token = questionToken(3);

    testEnv.env.ROCKBUSTERS_AUDIO_TOKEN_SECRET = "rotated-audio-secret";

    expect(findQuestionAudioClipByToken(token)).toBeNull();
    expect(findQuestionAudioClipByToken(questionToken(3))?.index).toBe(3);
  });

  test("derives a working secret from the site URL when none is configured", () => {
    const configuredToken = questionToken(3);

    testEnv.env.ROCKBUSTERS_AUDIO_TOKEN_SECRET = undefined;
    const fallbackToken = questionToken(3);

    expect(fallbackToken).not.toBe(configuredToken);
    expect(findQuestionAudioClipByToken(fallbackToken)?.index).toBe(3);
  });

  test.each([
    ["empty", ""],
    ["too short", "abc"],
    ["too long", "a".repeat(33)],
    ["path characters", `../${"a".repeat(29)}`],
    ["unknown", "a".repeat(32)],
  ])("rejects a %s token", (_label, token) => {
    expect(findQuestionAudioClipByToken(token)).toBeNull();
  });

  test("uses the configured audio base URL", () => {
    const defaultBaseUrl = getAudioBaseUrl();

    testEnv.env.ROCKBUSTERS_AUDIO_BASE_URL = "https://audio.example.com";

    expect(defaultBaseUrl).toMatch(/^https:\/\//);
    expect(getAudioBaseUrl()).toBe("https://audio.example.com");
  });
});
