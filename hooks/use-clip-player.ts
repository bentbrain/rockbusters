import { toast } from "@/components/ui/toast";
import type { ClipName } from "@/lib/clip";
import { useRef, useState } from "react";

/** Plays one clip at a time and reports which one is playing. */
export function useClipPlayer() {
  const answerRef = useRef<HTMLAudioElement>(null);
  const questionRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState<ClipName | null>(null);

  const clearPlaying = (clip: ClipName) =>
    setPlaying((current) => (current === clip ? null : current));

  const toggle = async (clip: ClipName) => {
    const audio = clip === "answer" ? answerRef.current : questionRef.current;
    const other = clip === "answer" ? questionRef.current : answerRef.current;
    other?.pause();
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    audio.currentTime = 0;
    try {
      await audio.play();
      setPlaying(clip);
    } catch (error) {
      // Stopping a clip before it has loaded rejects play() with an AbortError.
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Couldn't play that clip");
    }
  };

  const getAudioProps = (clip: ClipName) => ({
    onEnded: () => clearPlaying(clip),
    onPause: () => clearPlaying(clip),
    preload: "auto",
    ref: clip === "answer" ? answerRef : questionRef,
  });

  return { answerRef, getAudioProps, playing, questionRef, toggle };
}
