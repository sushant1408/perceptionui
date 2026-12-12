"use client";

import { useState } from "react";
import { Label } from "@/registry/perception/ui/label";
import { Textarea } from "@/registry/perception/ui/textarea";

const MAX = 280;

export default function TextareaCounter() {
  const [bio, setBio] = useState("Design engineer. I care about the details nobody notices until they're missing.");

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor="textarea-counter-bio">Bio</Label>
        {/* maxLength already enforces the limit, so the count is for sighted users only. */}
        <span aria-hidden className="text-[13px] text-muted-foreground tabular-nums">
          {bio.length}/{MAX}
        </span>
      </div>
      <Textarea id="textarea-counter-bio" maxLength={MAX} value={bio} onChange={(event) => setBio(event.target.value)} />
    </div>
  );
}
