"use client";

import { Panel } from "@/components/site/panel";
import { Progress } from "@/components/ui/progress";
import { useStatistics } from "@/hooks/use-statistics";
import { maxGuesses } from "@/lib/config";
import { getCurrentStreak } from "@/lib/statistics";
import { CalculatePercentage } from "@/lib/utils";
import { ChartNoAxesColumn } from "lucide-react";

export function StatsPanel({ dayId }: Readonly<{ dayId: number }>) {
  const [stats] = useStatistics();
  const winPercentage = CalculatePercentage(
    stats.played,
    stats.played - stats.guesses[0],
  );
  const figures = [
    { label: "Played", value: stats.played },
    { label: "Won", value: `${parseFloat(winPercentage.toFixed(1))}%` },
    { label: "Streak", value: getCurrentStreak(stats, dayId) },
    { label: "Best streak", value: stats.maxStreak },
  ];
  // Losses are saved under 0.
  const results = [
    ...Array.from({ length: maxGuesses }, (_, index) => ({
      count: stats.guesses[index + 1],
      label: `${index + 1}`,
      name: `Won in ${index + 1}`,
    })),
    { count: stats.guesses[0], label: "Lost", name: "Lost" },
  ];

  return (
    <Panel icon={<ChartNoAxesColumn />} name="statistics" title="Statistics">
      <dl className="grid grid-cols-4 gap-2">
        {figures.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-sm">{label}</dt>
            <dd className="text-3xl font-black">{value}</dd>
          </div>
        ))}
      </dl>
      <div>
        <h3 className="mb-2 font-extrabold">Guesses it took</h3>
        <ul className="grid gap-2">
          {results.map(({ count, label, name }) => (
            <li
              key={label}
              className="grid grid-cols-[2.5rem_1fr_minmax(1.5rem,auto)] items-center gap-2 font-bold"
            >
              <span>{label}</span>
              <Progress
                aria-label={name}
                value={CalculatePercentage(stats.played, count)}
              />
              <span className="text-right">{count}</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
