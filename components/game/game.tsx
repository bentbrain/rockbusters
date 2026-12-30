"use client";

import { CopyResultButton } from "@/components/game/copy-result-button";
import { GuessHearts } from "@/components/game/guess-hearts";
import { Karl } from "@/components/game/karl";
import { NextClueCountdown } from "@/components/game/next-clue-countdown";
import { RoundBoard } from "@/components/game/round-board";
import { RoundResult } from "@/components/game/round-result";
import { WrongGuesses } from "@/components/game/wrong-guesses";
import { Button } from "@/components/ui/button";
import { useClipPlayer } from "@/hooks/use-clip-player";
import { useStatistics } from "@/hooks/use-statistics";
import {
  trackGameCompleted,
  trackGameLoaded,
  trackGuessSubmitted,
} from "@/lib/analytics";
import type { ClipName } from "@/lib/clip";
import { maxGuesses } from "@/lib/config";
import type { TimeLeft } from "@/lib/countdown";
import { createInitialGuess, fillGuess, processGuess } from "@/lib/guess";
import type { Guess } from "@/lib/guess";
import type { RoundLayout } from "@/lib/round-layout";
import { recordGameResult, repairStats } from "@/lib/statistics";
import { createOTPInputController } from "@ui-sdk/react/otp-input";
import { Play, Square } from "lucide-react";
import type { FormEvent, MouseEvent } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import useLocalStorageState from "use-local-storage-state";

interface Props {
  answer: string;
  /** The answer with every letter hidden except the ones shown at the start. */
  concealedAnswer: string;
  countdown: { initialTimeLeft: TimeLeft; serverTime: string };
  dayId: number;
  hint: string;
  karlImagePath: string;
  layout: RoundLayout;
  mouthTracks: Record<ClipName, string>;
  questionAudioUrl?: string;
  showPreviousGuesses: boolean;
}

function subscribeToHydration() {
  return () => undefined;
}

function countRevealedCharacters(answer: string) {
  return answer.replaceAll("#", "").replaceAll(" ", "").length;
}

export function Game({
  answer,
  concealedAnswer,
  countdown,
  dayId,
  hint,
  karlImagePath,
  layout,
  mouthTracks,
  questionAudioUrl,
  showPreviousGuesses,
}: Readonly<Props>) {
  const initialGuess = createInitialGuess(concealedAnswer);
  const [savedGuesses, setSavedGuesses, { removeItem: removeSavedGuesses }] =
    useLocalStorageState<Guess[]>("rockbusters_todays_answers", {
      defaultValue: [initialGuess],
    });
  const [savedDayId, setSavedDayId] = useLocalStorageState<number>(
    "rockbusters_game_id",
    { defaultValue: 0 },
  );
  const [stats, setStats] = useStatistics();
  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const [entry, setEntry] = useState("");
  const [entryController] = useState(() => createOTPInputController());
  const player = useClipPlayer();
  const trackedDayIdRef = useRef<number | null>(null);

  const isSavedRound = hasHydrated && savedDayId === dayId;
  const guesses = isSavedRound ? savedGuesses : [initialGuess];
  const latestGuess = guesses.at(-1) ?? initialGuess;
  const submittedGuesses = guesses.filter((guess) => guess.guessNumber !== 0);
  const wrongGuesses = submittedGuesses.filter((guess) => !guess.isCorrect);
  const hasWon = latestGuess.isCorrect;
  const hasLost = !hasWon && submittedGuesses.length === maxGuesses;
  const isOver = hasWon || hasLost;
  const result = hasWon ? "won" : "lost";
  const remainingLetters =
    latestGuess.updatedAnswer.split("#").length - 1 - entry.length;

  const submitGuess = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isOver || remainingLetters > 0) return;

    const nextGuess = processGuess({
      guess: fillGuess(latestGuess.updatedAnswer, entry),
      answer,
      answerProgress: latestGuess.updatedAnswer,
      currentProgress: latestGuess.progress,
      guessNumber: latestGuess.guessNumber,
    });
    const nextGuesses = [...guesses, nextGuess];
    const isFinalGuess =
      nextGuess.isCorrect || nextGuess.guessNumber === maxGuesses;

    setSavedGuesses(nextGuesses);
    setEntry("");
    trackGuessSubmitted({
      dayId,
      guessNumber: nextGuess.guessNumber,
      guessesRemaining: maxGuesses - nextGuess.guessNumber,
      isCorrect: nextGuess.isCorrect,
      isFinalGuess,
      revealedCharacters: countRevealedCharacters(nextGuess.updatedAnswer),
    });

    if (isFinalGuess) {
      trackGameCompleted({
        dayId,
        guessCount: nextGuess.guessNumber,
        result: nextGuess.isCorrect ? "won" : "lost",
      });
      setStats((previous) =>
        recordGameResult(previous, nextGuesses, nextGuess.isCorrect, dayId),
      );
    }
  };

  const focusUnfinishedEntry = (event: MouseEvent<HTMLElement>) => {
    if (remainingLetters === 0) return;
    event.preventDefault();
    entryController.focus();
  };

  useEffect(() => {
    if (!isSavedRound || trackedDayIdRef.current === dayId) return;

    trackedDayIdRef.current = dayId;
    trackGameLoaded({
      dayId,
      guessesMade: submittedGuesses.length,
      hasSavedProgress: submittedGuesses.length > 0,
      isComplete: isOver,
    });
  }, [dayId, isOver, isSavedRound, submittedGuesses.length]);

  useEffect(() => {
    if (!hasHydrated || savedDayId === dayId) return;
    removeSavedGuesses();
    setSavedDayId(dayId);
  }, [dayId, hasHydrated, removeSavedGuesses, savedDayId, setSavedDayId]);

  useEffect(() => {
    if (!hasHydrated || stats.statsVersion !== undefined) return;
    setStats((previous) => repairStats(previous, dayId));
  }, [dayId, hasHydrated, setStats, stats.statsVersion]);

  // Karl's mouth keeps following whichever clip played last.
  const karlClip = player.playing ?? "question";

  return (
    <form
      aria-busy={!hasHydrated}
      className="mx-auto grid w-full max-w-140 grid-cols-[minmax(0,1fr)] content-start short:max-w-none short:grid-cols-[minmax(0,1fr)_20.5rem] short:grid-rows-[auto_1fr] short:gap-x-8 lg:max-w-none lg:grid-cols-[minmax(0,35rem)_minmax(0,1fr)] lg:gap-x-16"
      data-result={isOver ? result : undefined}
      onSubmit={submitGuess}
    >
      <div className="short:row-span-2">
        <RoundBoard
          answer={answer}
          entry={
            isOver
              ? undefined
              : {
                  controller: entryController,
                  onChange: setEntry,
                  value: entry,
                }
          }
          hint={hint}
          layout={layout}
          progress={
            hasLost
              ? (guesses.at(-2)?.updatedAnswer ?? concealedAnswer)
              : latestGuess.updatedAnswer
          }
        />
      </div>

      <div>
        <div className="mt-4 flex h-11 items-center justify-between short:mt-0">
          {questionAudioUrl && (
            <Button
              className="min-w-28 max-[359px]:min-w-26 max-[359px]:px-3"
              onClick={() => player.toggle("question")}
            >
              {player.playing === "question" ? (
                <Square className="fill-current" />
              ) : (
                <Play className="fill-current" />
              )}
              {player.playing === "question" ? "Stop" : "Hear it"}
            </Button>
          )}
          <GuessHearts hasWon={hasWon} missCount={wrongGuesses.length} />
        </div>

        <div className="mt-3.5 flex h-13 gap-2.5">
          {isOver ? (
            <>
              <CopyResultButton
                dayId={dayId}
                guessCount={latestGuess.guessNumber}
                progress={latestGuess.progress}
                result={result}
              />
              {questionAudioUrl && (
                <Button
                  className="flex-1 px-2"
                  onClick={() => player.toggle("answer")}
                  size="lg"
                  variant="outline"
                >
                  {player.playing === "answer" ? (
                    <Square className="fill-current max-[359px]:hidden" />
                  ) : (
                    <Play className="fill-current max-[359px]:hidden" />
                  )}
                  {player.playing === "answer" ? "Stop" : "Hear answer"}
                </Button>
              )}
            </>
          ) : (
            <Button
              className="w-full"
              onClick={focusUnfinishedEntry}
              size="lg"
              type="submit"
              variant={remainingLetters === 0 ? "default" : "outline"}
            >
              {remainingLetters === 0
                ? "Guess"
                : `${remainingLetters} ${remainingLetters === 1 ? "letter" : "letters"} to go`}
            </Button>
          )}
        </div>

        <div className="mt-4 flex min-h-12 flex-col gap-2 lg:min-h-30">
          {isOver && (
            <RoundResult dayId={dayId} hasWon={hasWon} stats={stats} />
          )}
          {!isOver && showPreviousGuesses && (
            <WrongGuesses answer={answer} guesses={wrongGuesses} />
          )}
          <NextClueCountdown {...countdown} isVisible={isOver} />
        </div>

        {questionAudioUrl && (
          <>
            <audio {...player.getAudioProps("question")} src={questionAudioUrl} />
            {isOver && (
              <audio
                {...player.getAudioProps("answer")}
                src={`/api/audio/answer/${dayId}`}
              />
            )}
          </>
        )}
      </div>

      <Karl
        audioRef={
          karlClip === "answer" ? player.answerRef : player.questionRef
        }
        imagePath={karlImagePath}
        isPlaying={player.playing !== null}
        isRoundOver={isOver}
        mouthTrack={mouthTracks[karlClip]}
      />
    </form>
  );
}
