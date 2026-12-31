// Every size here is in units of 1/350 of the game column's width, so a round
// wraps at the same points and keeps the same proportions on every screen.
const columnWidth = 350;
export const roundHeight = 264;
export const clueGap = 18;
export const tileGap = 5;
export const wordGap = 14;
export const rowGap = 8;

const maxTileSize = 56;
const maxClueSize = 56;
const minClueSize = 20;
const clueSizeStep = 2;
// Average width of a Gabarito Black character, as a share of the font size.
const characterWidth = 0.5;

export interface RoundLayout {
  clueLineHeight: number;
  clueSize: number;
  tileHeight: number;
  tileWidth: number;
  /** The number of answer words on each row. */
  wordsPerRow: number[];
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function packWords(wordLengths: number[], lettersPerRow: number) {
  const rows: number[][] = [];

  for (const length of wordLengths) {
    const row = rows.at(-1);
    if (row && sum(row) + length <= lettersPerRow) {
      row.push(length);
    } else {
      rows.push([length]);
    }
  }

  return rows;
}

function getTileWidth(rows: number[][]) {
  const widths = rows.map((row) => {
    const letters = sum(row);
    const gaps = (letters - row.length) * tileGap + (row.length - 1) * wordGap;
    return Math.floor((columnWidth - gaps) / letters);
  });

  return Math.min(maxTileSize, ...widths);
}

function countClueLines(clue: string, clueSize: number) {
  const charactersPerLine = columnWidth / (clueSize * characterWidth);
  let lines = 1;
  let used = 0;

  for (const { length } of clue.split(/\s+/)) {
    if (length > charactersPerLine) return Infinity;
    if (used > 0 && used + 1 + length > charactersPerLine) {
      lines += 1;
      used = 0;
    }
    used += (used > 0 ? 1 : 0) + length;
  }

  return lines;
}

function fitClue(clue: string, availableHeight: number) {
  for (let size = maxClueSize; size >= minClueSize; size -= clueSizeStep) {
    const lineHeight = size >= 36 ? 1 : 1.12;
    if (countClueLines(clue, size) * size * lineHeight <= availableHeight) {
      return { lineHeight, size };
    }
  }

  return null;
}

/**
 * Splits one fixed area between the clue and the answer boxes, so the controls
 * below them stay in the same place whatever the puzzle.
 */
export function getRoundLayout(clue: string, answer: string): RoundLayout {
  const wordLengths = answer.split(" ").map((word) => word.length);
  const longestWord = Math.max(...wordLengths);
  let best: { layout: RoundLayout; score: number } | undefined;

  for (
    let lettersPerRow = longestWord;
    lettersPerRow <= sum(wordLengths);
    lettersPerRow++
  ) {
    const rows = packWords(wordLengths, lettersPerRow);
    const tileWidth = getTileWidth(rows);
    const tileHeight = Math.min(maxTileSize, Math.round(tileWidth * 1.25));
    const answerHeight = rows.length * tileHeight + (rows.length - 1) * rowGap;
    const fit = fitClue(clue, roundHeight - clueGap - answerHeight);
    if (!fit) continue;

    const score = fit.size * tileWidth;
    if (best && best.score >= score) continue;

    best = {
      layout: {
        clueLineHeight: fit.lineHeight,
        clueSize: fit.size,
        tileHeight,
        tileWidth,
        wordsPerRow: rows.map((row) => row.length),
      },
      score,
    };
  }

  if (!best) {
    throw new Error(`No layout fits the clue "${clue}"`);
  }

  return best.layout;
}

export interface Tile {
  letter: string;
  openIndex: number | null;
}

/** Splits an answer into rows of words. `openIndex` counts the letters still to find. */
export function getTileRows(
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
