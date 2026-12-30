"use client";

import {
  letterTileVariants,
  toColumnUnits,
} from "@/components/game/letter-tile";
import { InputOTP, InputOTPSlot } from "@/components/ui/input-otp";
import {
  clueGap,
  roundHeight,
  rowGap,
  tileGap,
  wordGap,
} from "@/lib/round-layout";
import type { RoundLayout } from "@/lib/round-layout";
import type { createOTPInputController } from "@ui-sdk/react/otp-input";
import type { ReactNode } from "react";

const anyLetter = /\S/;

interface GuessEntry {
  controller: ReturnType<typeof createOTPInputController>;
  onChange: (value: string) => void;
  value: string;
}

interface Props {
  answer: string;
  /** Leave out once the round is over. */
  entry?: GuessEntry;
  hint: string;
  layout: RoundLayout;
  /** The answer with a # for every letter the player hasn't found. */
  progress: string;
}

interface Tile {
  letter: string;
  openIndex: number | null;
}

function getTileRows(
  answer: string,
  progress: string,
  wordsPerRow: number[],
): Tile[][][] {
  const progressWords = progress.split(" ");
  let openCount = 0;
  const words = answer.split(" ").map((word, wordIndex) =>
    word.split("").map((letter, letterIndex) => ({
      letter,
      openIndex:
        progressWords[wordIndex]?.charAt(letterIndex) === "#"
          ? openCount++
          : null,
    })),
  );
  let firstWord = 0;

  return wordsPerRow.map((count) => {
    const row = words.slice(firstWord, firstWord + count);
    firstWord += count;
    return row;
  });
}

function TileRows({
  entry,
  layout,
  rows,
}: Readonly<{
  entry?: GuessEntry;
  layout: RoundLayout;
  rows: Tile[][][];
}>) {
  const tileStyle = {
    borderRadius: toColumnUnits(layout.tileWidth > 40 ? 10 : 7),
    fontSize: toColumnUnits(layout.tileWidth * 0.6),
    height: toColumnUnits(layout.tileHeight),
    width: toColumnUnits(layout.tileWidth),
  };

  const renderTile = ({ letter, openIndex }: Tile, key: number): ReactNode => {
    if (openIndex === null || !entry) {
      return (
        <span
          key={key}
          className={letterTileVariants({
            state: openIndex === null ? "known" : "missed",
          })}
          style={tileStyle}
        >
          {letter}
        </span>
      );
    }

    return (
      <InputOTPSlot
        key={key}
        className={letterTileVariants({
          state: openIndex === entry.value.length ? "next" : "open",
        })}
        index={openIndex}
        style={tileStyle}
      />
    );
  };

  return (
    <div
      aria-hidden="true"
      className="flex flex-col"
      style={{ gap: toColumnUnits(rowGap) }}
    >
      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className="flex"
          style={{ gap: toColumnUnits(wordGap) }}
        >
          {row.map((word, wordIndex) => (
            <div
              key={wordIndex}
              className="flex"
              style={{ gap: toColumnUnits(tileGap) }}
            >
              {word.map(renderTile)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function RoundBoard({
  answer,
  entry,
  hint,
  layout,
  progress,
}: Readonly<Props>) {
  const rows = getTileRows(answer, progress, layout.wordsPerRow);
  const openCount = progress.split("#").length - 1;
  const tiles = <TileRows entry={entry} layout={layout} rows={rows} />;

  return (
    <div className="@container">
      <div
        className="flex flex-col justify-end"
        data-testid="round-board"
        style={{
          gap: toColumnUnits(clueGap),
          minHeight: toColumnUnits(roundHeight),
        }}
      >
        <h2
          className="font-black tracking-[-0.02em] text-balance"
          style={{
            fontSize: toColumnUnits(layout.clueSize),
            lineHeight: layout.clueLineHeight,
          }}
        >
          {hint}
        </h2>
        <p className="sr-only">
          {entry
            ? `Answer so far: ${progress.replaceAll("#", "_")}`
            : `Answer: ${answer}`}
        </p>
        {entry ? (
          <InputOTP
            aria-label={`Your guess, ${openCount} missing letters`}
            autoComplete="off"
            className="group/entry block w-fit cursor-text"
            controller={entry.controller}
            inputMode="text"
            maxLength={openCount}
            name="answer"
            onValueChange={entry.onChange}
            pattern={anyLetter}
            value={entry.value}
          >
            {tiles}
          </InputOTP>
        ) : (
          tiles
        )}
      </div>
    </div>
  );
}
