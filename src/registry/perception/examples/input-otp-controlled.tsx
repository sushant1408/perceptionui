"use client";

import { useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/registry/perception/ui/input-otp";

export default function InputOTPControlled() {
  const [value, setValue] = useState("");

  return (
    <Field name="code">
      <FieldLabel>Verification code</FieldLabel>
      <InputOTP length={6} value={value} onValueChange={setValue}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <FieldDescription className="tabular-nums">{value ? `You entered: ${value}` : "Enter your one-time code."}</FieldDescription>
    </Field>
  );
}
