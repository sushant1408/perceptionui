import { Field, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/registry/perception/ui/input-otp";

export default function InputOTPInvalid() {
  return (
    <Field name="code" invalid>
      <FieldLabel>Verification code</FieldLabel>
      <InputOTP length={6} defaultValue="482193">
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
      <FieldError match>That code didn&apos;t match. Check the latest text and try again.</FieldError>
    </Field>
  );
}
