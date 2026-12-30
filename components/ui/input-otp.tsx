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
      className={cn("flex items-center gap-2", className)}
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
          {state.active && state.char && (
            <span
              className="pointer-events-none absolute inset-0 rounded-[inherit] ring-3 ring-ring ring-inset"
              data-testid="selected-letter"
            />
          )}
          {state.hasFakeCaret && (
            <span className="pointer-events-none absolute h-1/2 w-0.5 animate-caret-blink bg-current" />
          )}
        </>
      )}
    </OTPInputPrimitive.OTPInputSlot>
  );
}
