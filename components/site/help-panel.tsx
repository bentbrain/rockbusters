"use client";

import { Panel } from "@/components/site/panel";
import { CircleQuestionMark } from "lucide-react";

const example = [
  { label: "Hint", value: "An Exploding Pet" },
  { label: "Initials", value: "A.K" },
  { label: "Answer", value: "Atomic Kitten" },
];

export function HelpPanel() {
  return (
    <Panel icon={<CircleQuestionMark />} name="help" title="How to play">
      <p>
        I give you like a cryptic clue and some initials and it sort of makes up
        a band. So an easy one is, uh..
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        {example.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt>{label}</dt>
            <dd className="font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>
      <p>Yeah, that&apos;s how it works. 1 clue per day, 5 guesses.</p>
      <p className="text-sm">
        These questions were written by the genius, Karl&nbsp;Pilkington.{" "}
        <a
          className="font-bold underline underline-offset-2"
          href="https://github.com/bentbrain/rockbusters"
          rel="noopener noreferrer"
          target="_blank"
        >
          View on GitHub
        </a>
      </p>
    </Panel>
  );
}
