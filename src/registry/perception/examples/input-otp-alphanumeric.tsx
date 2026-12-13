import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/registry/perception/ui/input-otp";

export default function InputOTPAlphanumeric() {
  return (
    <Field name="invite">
      <FieldLabel>Invite code</FieldLabel>
      <InputOTP length={6} validationType="alphanumeric" autoComplete="off">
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
      <FieldDescription>Letters and digits, from your invite email.</FieldDescription>
    </Field>
  );
}
