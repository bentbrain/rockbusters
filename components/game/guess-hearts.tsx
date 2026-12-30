import { maxGuesses } from "@/lib/config";
import { Heart, HeartCrack } from "lucide-react";

export function GuessHearts({
  hasWon,
  missCount,
}: Readonly<{ hasWon: boolean; missCount: number }>) {
  return (
    <div className="flex items-center gap-2 max-[359px]:gap-1.5" data-testid="guess-hearts">
      <span aria-hidden="true" className="flex gap-0.5">
        {Array.from({ length: maxGuesses }, (_, index) =>
          index < missCount ? (
            <HeartCrack key={index} className="size-6 max-[359px]:size-4" data-heart="lost" />
          ) : (
            <Heart
              key={index}
              className="size-6 fill-current max-[359px]:size-4"
              data-heart="left"
            />
          ),
        )}
      </span>
      <span className="min-w-11 text-right font-extrabold whitespace-nowrap">
        {hasWon ? `Got it in ${missCount + 1}` : `${maxGuesses - missCount} left`}
      </span>
    </div>
  );
}
