"use client";

import { cn } from "@/lib/utils";
import * as ProgressPrimitive from "@ui-sdk/react/progress";
import type { ComponentProps } from "react";

export function Progress({
  className,
  ...props
}: Omit<ComponentProps<typeof ProgressPrimitive.Progress>, "children">) {
  return (
    <ProgressPrimitive.Progress className={cn("flex", className)} {...props}>
      <ProgressPrimitive.ProgressTrack className="h-4 w-full overflow-hidden rounded-full bg-muted">
        <ProgressPrimitive.ProgressIndicator className="h-full rounded-full bg-popover-foreground transition-all" />
      </ProgressPrimitive.ProgressTrack>
    </ProgressPrimitive.Progress>
  );
}
