import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/registry/perception/ui/input-otp";

export default function InputOTPFourDigits() {
  return (
    <Field name="pin">
      <FieldLabel>Card PIN</FieldLabel>
      <InputOTP length={4} mask>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>
      <FieldDescription>Hidden as you type, like a password.</FieldDescription>
    </Field>
  );
}
