"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import * as DialogPrimitive from "@ui-sdk/react/dialog";
import { X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export const Dialog = DialogPrimitive.Dialog;
export const DialogTrigger = DialogPrimitive.DialogTrigger;

export function DialogContent({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof DialogPrimitive.DialogContent>, "children"> & {
  children?: ReactNode;
}) {
  return (
    <>
      <DialogPrimitive.DialogBackdrop className="fixed inset-0 z-40 bg-black/50 duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-open:animate-in data-open:fade-in-0" />
      <DialogPrimitive.DialogContent
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-full max-w-md -translate-x-1/2 -translate-y-1/2 gap-5 overflow-y-auto rounded-3xl bg-popover p-7 text-popover-foreground duration-150 outline-none data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95",
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.DialogClose
          render={
            <Button
              aria-label="Close"
              className="absolute top-4 right-4"
              size="icon"
              variant="ghost"
            />
          }
        >
          <X />
        </DialogPrimitive.DialogClose>
      </DialogPrimitive.DialogContent>
    </>
  );
}

export function DialogTitle({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.DialogTitle>) {
  return (
    <DialogPrimitive.DialogTitle
      className={cn("text-2xl leading-none font-black", className)}
      {...props}
    />
  );
}
