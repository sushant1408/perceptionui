"use client";

import { useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/registry/perception/ui/input-otp";

export default function InputOTPPattern() {
  const [refused, setRefused] = useState(false);

  return (
    <Field name="pin">
      <FieldLabel>PIN</FieldLabel>
      <InputOTP
        length={6}
        validationType="numeric"
        onValueInvalid={() => setRefused(true)}
        onValueChange={() => setRefused(false)}
      >
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <FieldDescription aria-live="polite">{refused ? "Only digits, 0 to 9." : "Digits only. Letters are ignored."}</FieldDescription>
    </Field>
  );
}
