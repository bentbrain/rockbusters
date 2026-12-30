import { RoundBoard } from "@/components/game/round-board";
import { questions } from "@/lib/questions";
import { getRoundLayout } from "@/lib/round-layout";
import { ConcealAnswer } from "@/lib/utils";
import { createOTPInputController } from "@ui-sdk/react/otp-input";
import { useState } from "react";

function OpenRound({ answer, hint }: Readonly<(typeof questions)[number]>) {
  const [controller] = useState(() => createOTPInputController());

  return (
    <RoundBoard
      answer={answer}
      entry={{ controller, onChange: () => undefined, value: "ww" }}
      hint={hint}
      layout={getRoundLayout(hint, answer)}
      progress={ConcealAnswer(answer)}
    />
  );
}

/** Every puzzle in the question bank, in a column as wide as `width`. */
export const EveryRound = ({ width = 350 }: { width?: number }) => (
  <div style={{ width }}>
    {questions.map((question) => (
      <OpenRound key={question.hint} {...question} />
    ))}
  </div>
);
