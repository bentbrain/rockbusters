import {
  clueGap,
  getRoundLayout,
  getTileRows,
  roundHeight,
  rowGap,
  tileGap,
  wordGap,
} from "@/lib/round-layout";
import { getKarlImagePath, siteName } from "@/lib/seo";
import { ConcealAnswer, getCurrentItem } from "@/lib/utils";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// ImageResponse can't read CSS variables. These match app/globals.css.
const pink = "#ffb3b6";
const yellow = "#ffd91a";
const black = "#0b0b0b";
const white = "#ffffff";

/** Pixels per round layout unit. */
const scale = 1.72;

export async function GET() {
  const { dayID, hint: question } = getCurrentItem();
  const { answer, hint } = question;
  const layout = getRoundLayout(hint, answer);
  const rows = getTileRows(answer, ConcealAnswer(answer), layout.wordsPerRow);
  // ImageResponse can't read woff2 or variable fonts, so it has its own file.
  const [font, karl] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/gabarito-latin-900.ttf")),
    readFile(join(process.cwd(), "public", getKarlImagePath(hint)), "base64"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: pink,
          color: black,
          display: "flex",
          fontFamily: "Gabarito",
          height: "100%",
          justifyContent: "space-between",
          padding: "44px 48px 48px 56px",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
            justifyContent: "space-between",
            width: 350 * scale,
          }}
        >
          <div
            style={{
              alignItems: "flex-end",
              display: "flex",
              gap: 14,
              lineHeight: 1,
            }}
          >
            <span style={{ fontSize: 42, letterSpacing: "-0.02em" }}>
              {`${siteName}.lol`}
            </span>
            <span style={{ fontSize: 28, marginBottom: 3 }}>{`#${dayID}`}</span>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: clueGap * scale,
              height: roundHeight * scale,
              justifyContent: "flex-end",
            }}
          >
            <div
              style={{
                fontSize: layout.clueSize * scale,
                letterSpacing: "-0.02em",
                lineHeight: layout.clueLineHeight,
                textWrap: "balance",
              }}
            >
              {hint}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: rowGap * scale,
              }}
            >
              {rows.map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  style={{ display: "flex", gap: wordGap * scale }}
                >
                  {row.map((word, wordIndex) => (
                    <div
                      key={wordIndex}
                      style={{ display: "flex", gap: tileGap * scale }}
                    >
                      {word.map(({ letter, openIndex }, letterIndex) => (
                        <div
                          key={letterIndex}
                          style={{
                            alignItems: "center",
                            background: openIndex === null ? yellow : white,
                            border: `4px solid ${black}`,
                            borderRadius:
                              (layout.tileWidth > 40 ? 10 : 7) * scale,
                            display: "flex",
                            fontSize: layout.tileWidth * 0.6 * scale,
                            height: layout.tileHeight * scale,
                            justifyContent: "center",
                            lineHeight: 1,
                            width: layout.tileWidth * scale,
                          }}
                        >
                          {openIndex === null ? letter.toUpperCase() : ""}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <img
          alt=""
          height={460}
          src={`data:image/png;base64,${karl}`}
          width={460}
        />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ data: font, name: "Gabarito", style: "normal", weight: 900 }],
    },
  );
}
