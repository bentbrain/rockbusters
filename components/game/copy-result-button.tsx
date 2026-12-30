"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { trackResultsCopied } from "@/lib/analytics";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

interface Props {
  dayId: number;
  guessCount: number;
  progress: string;
  result: "lost" | "won";
}

export function CopyResultButton({
  dayId,
  guessCount,
  progress,
  result,
}: Readonly<Props>) {
  const [isCopied, setIsCopied] = useState(false);

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(
        `Rockbusters #${dayId}\n\n${progress}\nhttps://rockbusters.lol/`,
      );
    } catch {
      toast.error("Couldn't copy your result");
      return;
    }

    trackResultsCopied({ dayId, guessCount, progress, result });
    setIsCopied(true);
    toast.success("Result copied");
    setTimeout(() => setIsCopied(false), 1000);
  };

  return (
    <Button className="flex-1 px-2" onClick={copyResult} size="lg">
      {isCopied ? (
        <Check className="max-[359px]:hidden" />
      ) : (
        <Copy className="max-[359px]:hidden" />
      )}
      Copy result
    </Button>
  );
}
