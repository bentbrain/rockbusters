import { Game } from "@/components/game/game";
import { getTimeLeft } from "@/lib/countdown";
import { rockbustersDistinctIdCookie } from "@/lib/feature-flags";
import { getMouthTracks } from "@/lib/mouth-tracks";
import { isPreviousGuessesEnabled } from "@/lib/posthog";
import { getQuestionAudio } from "@/lib/rockbusters-audio";
import { getRoundLayout } from "@/lib/round-layout";
import {
  getAbsoluteUrl,
  getKarlImagePath,
  siteDescription,
  siteName,
  siteTitle,
} from "@/lib/seo";
import { ConcealAnswer, getCurrentItem } from "@/lib/utils";
import { cookies } from "next/headers";

export const dynamic = "auto";

export default async function Home() {
  // Read before anything slow, so a request that runs past midnight counts down
  // to the end of the day its clue belongs to.
  const serverTime = new Date().toUTCString();
  const { hint, dayID, questionIndex } = getCurrentItem();
  const cookieStore = await cookies();
  const distinctId =
    cookieStore.get(rockbustersDistinctIdCookie)?.value ?? "rockbusters";
  const showPreviousGuesses = await isPreviousGuessesEnabled(distinctId);
  const questionAudio = getQuestionAudio(questionIndex);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: siteName,
    alternateName: siteTitle,
    url: getAbsoluteUrl("/"),
    description: siteDescription,
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <main className="grid flex-1 lg:content-center lg:pb-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c"),
        }}
      />
      <Game
        key={dayID}
        answer={hint.answer}
        concealedAnswer={ConcealAnswer(hint.answer)}
        countdown={{ initialTimeLeft: getTimeLeft(serverTime), serverTime }}
        dayId={dayID}
        hint={hint.hint}
        karlImagePath={getKarlImagePath(hint.hint)}
        layout={getRoundLayout(hint.hint, hint.answer)}
        mouthTracks={getMouthTracks(questionIndex)}
        questionAudioUrl={questionAudio?.questionUrl}
        showPreviousGuesses={showPreviousGuesses}
      />
    </main>
  );
}
