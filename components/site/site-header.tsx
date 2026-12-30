import { HelpPanel } from "@/components/site/help-panel";
import { StatsPanel } from "@/components/site/stats-panel";

export function SiteHeader({ dayId }: Readonly<{ dayId: number }>) {
  return (
    <header className="flex h-14 items-center justify-between short:h-11 lg:h-18">
      <div className="flex items-baseline gap-2">
        <h1 className="text-2xl font-black tracking-[-0.02em]">Rockbusters</h1>
        <p className="font-bold">#{dayId}</p>
      </div>
      <div className="-mr-2.5 flex">
        <HelpPanel />
        <StatsPanel dayId={dayId} />
      </div>
    </header>
  );
}
