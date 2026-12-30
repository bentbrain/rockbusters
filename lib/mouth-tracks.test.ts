import { mouthTrackRate } from "@/lib/clip";
import { getMouthOpenness } from "@/lib/karl-mouth";
import { getMouthTracks } from "@/lib/mouth-tracks";
import { questions } from "@/lib/questions";

vi.mock("server-only", () => ({}));

describe("mouth tracks", () => {
  test("has Karl talking in every question clip", () => {
    for (const [index, { answer }] of questions.entries()) {
      const tracks = getMouthTracks(index);

      expect(tracks.question, answer).toMatch(/^\d*[1-9]\d*$/);
      expect(tracks.answer, answer).toMatch(/^\d+$/);
    }
  });

  test("reads the mouth position for a moment in the clip", () => {
    const track = "0".repeat(mouthTrackRate) + "9";

    expect(getMouthOpenness(track, 0.5, mouthTrackRate)).toBe(0);
    expect(getMouthOpenness(track, 1, mouthTrackRate)).toBe(1);
    expect(getMouthOpenness(track, 5, mouthTrackRate)).toBe(0);
  });
});
