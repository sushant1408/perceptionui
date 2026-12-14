"use client";

import { useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText, InputGroupTextarea } from "@/registry/perception/ui/input-group";

const MAX = 160;

export default function InputGroupTextExample() {
  const [bio, setBio] = useState("");

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Price" inputMode="decimal" placeholder="0.00" className="tabular-nums" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Domain" autoCapitalize="none" spellCheck={false} placeholder="perception" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.com</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Work email" autoCapitalize="none" spellCheck={false} placeholder="ada" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>@company.com</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea
          aria-label="Bio"
          placeholder="A line or two about you"
          maxLength={MAX}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
        />
        <InputGroupAddon align="block-end">
          <InputGroupText className="text-[13px] tabular-nums pointer-fine:text-[13px]">
            {MAX - bio.length} characters left
          </InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
