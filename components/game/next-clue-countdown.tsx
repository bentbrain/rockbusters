"use client";

import { revalidateGame } from "@/app/actions";
import { getTimeLeft } from "@/lib/countdown";
import type { TimeLeft } from "@/lib/countdown";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Props {
  initialTimeLeft: TimeLeft;
  isVisible: boolean;
  serverTime: string;
}

/** Loads the next clue at midnight UTC, whether or not the time is showing. */
export function NextClueCountdown({
  initialTimeLeft,
  isVisible,
  serverTime,
}: Readonly<Props>) {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(initialTimeLeft);

  useEffect(() => {
    const updateTimer = () => {
      const nextTimeLeft = getTimeLeft(serverTime);
      const { hours, minutes, seconds } = nextTimeLeft;

      if (hours === 0 && minutes === 0 && seconds === 0) {
        void revalidateGame();
        router.refresh();
      }

      setTimeLeft(nextTimeLeft);
    };
    const timer = setInterval(updateTimer, 1000);
    updateTimer();
    return () => clearInterval(timer);
  }, [serverTime, router]);

  if (!isVisible) return null;

  return (
    <p className="font-bold tabular-nums">
      Next clue in {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
    </p>
  );
}
