import { cva } from "class-variance-authority";

/** Converts a round layout unit, 1/350 of the column, to container units. */
export function toColumnUnits(units: number) {
  return `${(units / 3.5).toFixed(3)}cqw`;
}

export const letterTileVariants = cva(
  "relative grid place-items-center border-[clamp(2px,0.7cqw,4px)] border-tile-border leading-none font-extrabold uppercase",
  {
    variants: {
      state: {
        known: "bg-known text-known-foreground",
        missed: "bg-foreground text-background",
        open: "bg-tile text-tile-foreground data-active:shadow-[inset_0_-1.6cqw_0_var(--foreground)]",
        // The thick edge moves to the box being typed in while the answer has focus.
        next: "bg-tile text-tile-foreground shadow-[inset_0_-1.6cqw_0_var(--foreground)] group-data-focused/entry:not-data-active:shadow-none",
      },
    },
  },
);
