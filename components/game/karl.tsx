"use client";

import { mouthTrackRate } from "@/lib/clip";
import { getMouthOpenness, getMouthPaths } from "@/lib/karl-mouth";
import Image from "next/image";
import type { RefObject } from "react";
import { useEffect, useRef } from "react";

interface Props {
  audioRef: RefObject<HTMLAudioElement | null>;
  imagePath: string;
  isPlaying: boolean;
  isRoundOver: boolean;
  mouthTrack: string;
}

const closedMouth = getMouthPaths(0);

export function Karl({
  audioRef,
  imagePath,
  isPlaying,
  isRoundOver,
  mouthTrack,
}: Readonly<Props>) {
  const headRef = useRef<HTMLDivElement>(null);
  const insideRef = useRef<SVGPathElement>(null);
  const lipRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!isPlaying) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let openness = 0;
    let nod = 0;

    const draw = (mouth: number, headNod: number, seconds: number) => {
      const paths = getMouthPaths(mouth);
      insideRef.current?.setAttribute("d", paths.inside);
      lipRef.current?.setAttribute("d", paths.lip);
      if (headRef.current) {
        const tilt = Math.sin(seconds * 5) * headNod * 3;
        headRef.current.style.transform = `translateY(${-headNod * 2.5}%) rotate(${tilt}deg)`;
      }
    };
    const animate = () => {
      const seconds = audioRef.current?.currentTime ?? 0;
      const target = getMouthOpenness(mouthTrack, seconds, mouthTrackRate);
      openness += (target - openness) * 0.45;
      nod += (target - nod) * 0.15;
      draw(openness, nod, seconds);
      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      draw(0, 0, 0);
    };
  }, [audioRef, isPlaying, mouthTrack]);

  // On phones the edge of the screen cuts Karl off. He is fixed so that the
  // hidden part can't be scrolled to, and has no top or bottom so that he hangs
  // from the text above him. Phone browsers misreport the height of the screen
  // when it turns, so nothing here may depend on it.
  // While a clip plays he rises over the text, so his mouth shows.
  return (
    <div
      className="pointer-events-none flex items-start justify-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-4"
      data-over={isRoundOver ? "" : undefined}
      data-playing={isPlaying ? "" : undefined}
      data-testid="karl"
    >
      <div
        className="fixed w-[calc(min(100vw-2.5rem,35rem)*0.74)] transition-transform duration-300 ease-out motion-safe:in-data-playing:-translate-y-16 motion-safe:in-data-playing:in-data-over:-translate-y-28 motion-reduce:transition-none short:w-54 lg:static lg:w-full lg:max-w-140 lg:translate-y-0!"
        data-testid="karl-position"
      >
        <div ref={headRef} className="relative origin-[50%_90%]">
          <Image
            alt="Cartoon of Karl looking worried"
            className="size-full"
            height={500}
            loading="eager"
            src={imagePath}
            width={500}
          />
          <svg
            aria-hidden="true"
            className="absolute inset-0 size-full"
            viewBox="0 0 500 500"
          >
            <path d="M198 341H251V346H286V404H198Z" fill="#ffb3b6" />
            <path ref={insideRef} d={closedMouth.inside} data-testid="mouth" />
            <path ref={lipRef} d={closedMouth.lip} />
          </svg>
        </div>
      </div>
    </div>
  );
}
