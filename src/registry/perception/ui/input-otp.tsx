"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { MinusIcon } from "lucide-react";
import { type ComponentProps, createContext, useContext } from "react";
import { cn } from "@/registry/perception/lib/utils";

const LengthContext = createContext(0);

/**
 * A one-time code, one character per slot. Typing moves to the next slot, pasting fills them all,
 * and the first slot takes codes the phone or password manager offers.
 */
function InputOTP({ length, className, ...props }: OTPField.Root.Props) {
  return (
    <LengthContext.Provider value={length}>
      <OTPField.Root
        data-slot="input-otp"
        length={length}
        className={(state) =>
          cn(
            "flex w-fit items-center gap-2 has-data-disabled:opacity-50 data-disabled:opacity-50",
            typeof className === "function" ? className(state) : className,
          )
        }
        {...props}
      />
    </LengthContext.Provider>
  );
}

/** Slots joined into one field: they share borders, and only the outer corners round. */
function InputOTPGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn(
        "flex items-center",
        "*:data-[slot=input-otp-slot]:rounded-none *:data-[slot=input-otp-slot]:first:rounded-l-lg *:data-[slot=input-otp-slot]:last:rounded-r-lg *:data-[slot=input-otp-slot]:not-first:-ml-px",
        className,
      )}
      {...props}
    />
  );
}

export interface InputOTPSlotOwnProps {
  /** Which character this slot holds, from 0. Slots after the first are labeled "Character 2 of 6" and so on. */
  index: number;
}

/** One character. Square at the control height, 44px on touch, with 16px text so iOS doesn't zoom. */
function InputOTPSlot({ index, className, ...props }: InputOTPSlotOwnProps & OTPField.Input.Props) {
  const length = useContext(LengthContext);
  return (
    <OTPField.Input
      data-slot="input-otp-slot"
      // The first slot takes the field's label; the rest say where they are.
      aria-label={index === 0 ? undefined : `Character ${index + 1} of ${length}`}
      className={(state) =>
        cn(
          "relative size-8 rounded-lg border border-input bg-transparent p-0 text-center text-[length:var(--field-text,1rem)] tabular-nums caret-foreground pointer-fine:[--field-text:0.875rem] pointer-coarse:size-11",
          "transition-[border-color,outline-color,box-shadow] duration-150 ease-out not-data-disabled:not-data-invalid:hover:z-10 not-data-disabled:not-data-invalid:hover:border-foreground/25",
          "focus-visible:z-10 outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "data-invalid:border-destructive data-invalid:focus-visible:outline-destructive data-invalid:focus-visible:ring-destructive/20 disabled:cursor-not-allowed",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

/** A dash between groups of slots. */
function InputOTPSeparator({ className, ...props }: OTPField.Separator.Props) {
  return (
    <OTPField.Separator
      data-slot="input-otp-separator"
      className={(state) =>
        cn("flex items-center text-muted-foreground", typeof className === "function" ? className(state) : className)
      }
      {...props}
    >
      <MinusIcon aria-hidden className="size-4" />
    </OTPField.Separator>
  );
}

export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot };
