"use client";

import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/registry/perception/ui/input-otp";
import type { ControlsDef, ControlValue } from "./types";

/** The demo's slots, regrouped for a new length: two groups, the first holding the extra slot when it's odd. */
function otpLength(source: string, choice: ControlValue): string {
  const length = Number(choice);
  const first = Math.ceil(length / 2);
  const slots = (from: number, count: number, indent: string) =>
    Array.from({ length: count }, (_, offset) => `${indent}<InputOTPSlot index={${from + offset}} />`).join("\n");
  return source
    .replace(/^( *)<InputOTP length=\{\d+\}>[\s\S]*?^\1<\/InputOTP>/m, (_, i: string) =>
      [
        `${i}<InputOTP length={${length}}>`,
        `${i}  <InputOTPGroup>`,
        slots(0, first, `${i}    `),
        `${i}  </InputOTPGroup>`,
        `${i}  <InputOTPSeparator />`,
        `${i}  <InputOTPGroup>`,
        slots(first, length - first, `${i}    `),
        `${i}  </InputOTPGroup>`,
        `${i}</InputOTP>`,
      ].join("\n"),
    )
    .replace(/Enter the \d+-digit code/, `Enter the ${length}-digit code`);
}

/** The Input OTP demo with the panel's values applied. At defaults it renders exactly `input-otp-demo.tsx`. */
export const inputOTPControls: ControlsDef = {
  controls: [
    { kind: "slider", prop: "length", label: "Length", min: 4, max: 8, default: 6, code: otpLength },
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Field" }] },
    { kind: "toggle", prop: "invalid", label: "Invalid", default: false, code: [{ tag: "Field" }] },
  ],
  render: (values) => {
    const length = typeof values.length === "number" ? values.length : 6;
    // Two joined groups, the first holding the extra slot when the length is odd.
    const first = Math.ceil(length / 2);
    const slots = (from: number, count: number) =>
      Array.from({ length: count }, (_, offset) => <InputOTPSlot key={from + offset} index={from + offset} />);
    return (
      <Field
        name="code"
        disabled={values.disabled === true || undefined}
        invalid={values.invalid === true || undefined}
      >
        <FieldLabel>Verification code</FieldLabel>
        <InputOTP key={length} length={length}>
          <InputOTPGroup>{slots(0, first)}</InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>{slots(first, length - first)}</InputOTPGroup>
        </InputOTP>
        <FieldDescription>Enter the {length}-digit code we sent to your phone.</FieldDescription>
      </Field>
    );
  },
};
