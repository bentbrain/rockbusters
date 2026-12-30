"use client";

import { cn } from "@/lib/utils";
import * as OTPInputPrimitive from "@ui-sdk/react/otp-input";
import type { ComponentProps } from "react";

export function InputOTP({
  className,
  ...props
}: ComponentProps<typeof OTPInputPrimitive.OTPInput>) {
  return (
    <OTPInputPrimitive.OTPInput
      // iOS paints its own selection highlight over the page. Squashing the hidden
      // text to no width and nudging it out of the input leaves nothing to paint.
      className={cn(
        "flex items-center gap-2 **:data-[slot=otp-input-control]:-indent-px **:data-[slot=otp-input-control]:tracking-[-0.6em]!",
        className,
      )}
      {...props}
    />
  );
}

export function InputOTPSlot({
  className,
  ...props
}: ComponentProps<typeof OTPInputPrimitive.OTPInputSlot>) {
  return (
    <OTPInputPrimitive.OTPInputSlot
      className={cn("relative grid place-items-center", className)}
      {...props}
    >
      {(state) => (
        <>
          {state.char}
          {state.hasFakeCaret && (
            <span className="pointer-events-none absolute h-1/2 w-0.5 animate-caret-blink bg-current" />
          )}
        </>
      )}
    </OTPInputPrimitive.OTPInputSlot>
  );
}
