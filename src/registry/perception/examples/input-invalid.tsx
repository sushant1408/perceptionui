import { CircleAlert } from "lucide-react";
import { Input } from "@/registry/perception/ui/input";
import { Label } from "@/registry/perception/ui/label";

export default function InputInvalid() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="input-invalid-email">Email</Label>
      <Input
        id="input-invalid-email"
        type="email"
        defaultValue="sam@perception"
        aria-invalid
        aria-describedby="input-invalid-email-error"
        autoComplete="email"
      />
      <p id="input-invalid-email-error" className="flex items-center gap-1.5 text-[13px] leading-5 text-destructive">
        <CircleAlert aria-hidden className="size-3.5 shrink-0" />
        Add the domain, like sam@perception.com.
      </p>
    </div>
  );
}
