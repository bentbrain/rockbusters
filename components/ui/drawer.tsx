"use client";

import { cn } from "@/lib/utils";
import * as DrawerPrimitive from "@ui-sdk/react/drawer";
import type { ComponentProps, ReactNode } from "react";

export const Drawer = DrawerPrimitive.Drawer;
export const DrawerTrigger = DrawerPrimitive.DrawerTrigger;

export function DrawerContent({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof DrawerPrimitive.DrawerContent>, "children"> & {
  children?: ReactNode;
}) {
  return (
    <>
      <DrawerPrimitive.DrawerBackdrop className="fixed inset-0 z-40 bg-black/50" />
      <DrawerPrimitive.DrawerContent
        className={cn(
          "flex max-h-[calc(100dvh-3rem)] min-h-0 w-full flex-col rounded-t-3xl bg-popover text-popover-foreground outline-none",
          className,
        )}
        {...props}
      >
        <DrawerPrimitive.DrawerHandle
          aria-label="Drag down to close"
          className="flex h-6 shrink-0 cursor-grab items-end justify-center after:h-1.5 after:w-12 after:rounded-full after:bg-popover-foreground/30 active:cursor-grabbing"
        />
        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto overscroll-contain p-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </DrawerPrimitive.DrawerContent>
    </>
  );
}

export function DrawerTitle({
  className,
  ...props
}: ComponentProps<typeof DrawerPrimitive.DrawerTitle>) {
  return (
    <DrawerPrimitive.DrawerTitle
      className={cn("text-2xl leading-none font-black", className)}
      {...props}
    />
  );
}
