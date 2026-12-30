import type { Stats } from "@/hooks/use-statistics";
import { getCurrentStreak } from "@/lib/statistics";
import { CalculatePercentage, cn } from "@/lib/utils";

export function RoundResult({
  dayId,
  hasWon,
  stats,
}: Readonly<{ dayId: number; hasWon: boolean; stats: Stats }>) {
  const winPercentage = CalculatePercentage(
    stats.played,
    stats.played - stats.guesses[0],
  );
  const figures = [
    { label: "played", value: stats.played },
    { label: "won", value: `${Math.round(winPercentage)}%` },
    { label: "streak", value: getCurrentStreak(stats, dayId) },
  ];

  return (
    <>
      <p
        className={cn(
          "font-black tracking-[-0.02em]",
          hasWon ? "text-[1.8rem]/9" : "text-[1.3rem]/9",
        )}
      >
        {hasWon ? "Right, well done then." : "You're an idiot. Play a record."}
      </p>
      <dl className="grid grid-cols-3 gap-2">
        {figures.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-row-reverse items-baseline justify-end gap-1"
          >
            <dt className="text-sm">{label}</dt>
            <dd className="text-2xl/none font-black">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
