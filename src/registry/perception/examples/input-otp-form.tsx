"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/registry/perception/ui/input-otp";

export default function InputOTPForm() {
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(false);

  function change(next: string) {
    setCode(next);
    setVerified(false);
  }

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.length === 6) setVerified(true);
  }

  return (
    <form onSubmit={verify} className="flex flex-col gap-4">
      <Field name="code">
        <FieldLabel>Verification code</FieldLabel>
        <InputOTP length={6} value={code} onValueChange={change}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
        <FieldDescription>Enter the 6-digit code from your authenticator app.</FieldDescription>
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={code.length < 6}>
          Verify
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {verified ? "Verified." : ""}
        </p>
      </div>
    </form>
  );
}
