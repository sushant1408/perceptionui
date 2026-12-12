"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/perception/ui/input-group";
import { Label } from "@/registry/perception/ui/label";

export default function InputGroupPassword() {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="input-group-password">Password</Label>
      <InputGroup>
        <InputGroupInput
          id="input-group-password"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          defaultValue="correct-horse-battery-staple"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label="Show password"
            aria-pressed={visible}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
