import { PasswordInput } from "@/registry/perception/ui/password-input";

export default function PasswordInputNoToggle() {
  return (
    <PasswordInput
      toggle={false}
      aria-label="Recovery code"
      autoComplete="one-time-code"
      placeholder="Recovery code"
      className="max-w-sm"
    />
  );
}
