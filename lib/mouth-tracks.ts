import "server-only";

import type { ClipName } from "@/lib/clip";
import tracks from "@/lib/mouth-tracks.json";

/**
 * Each track has one digit, 0 to 9, for every twentieth of a second. It is 0
 * whenever Karl isn't the one talking. scripts/mouth-tracks.py makes them.
 */
export function getMouthTracks(questionIndex: number): Record<ClipName, string> {
  return {
    answer: tracks.answer[questionIndex] ?? "",
    question: tracks.question[questionIndex] ?? "",
  };
}
