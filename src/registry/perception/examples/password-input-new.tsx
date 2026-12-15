"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { Label } from "@/registry/perception/ui/label";
import { PasswordInput } from "@/registry/perception/ui/password-input";

const rules = [
  { label: "At least 12 characters", test: (value: string) => value.length >= 12 },
  { label: "A number", test: (value: string) => /\d/.test(value) },
  { label: "Upper and lower case letters", test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value) },
  { label: "A symbol", test: (value: string) => /[^A-Za-z0-9]/.test(value) },
];

export default function PasswordInputNew() {
  const [value, setValue] = useState("Perception2026");

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="new-password">New password</Label>
      <PasswordInput
        id="new-password"
        autoComplete="new-password"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-describedby="new-password-rules"
      />
      <ul id="new-password-rules" className="mt-1 flex flex-col gap-1.5 text-[13px]">
        {rules.map((rule) => {
          const met = rule.test(value);
          return (
            <li key={rule.label} className={met ? "flex items-center gap-2 text-foreground" : "flex items-center gap-2 text-muted-foreground"}>
              {met ? <Check aria-hidden className="size-3.5" /> : <X aria-hidden className="size-3.5" />}
              {rule.label}
              <span className="sr-only">{met ? ", met" : ", not met yet"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
