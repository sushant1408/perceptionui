"use client";

import { useState } from "react";
import { Label } from "@/registry/perception/ui/label";
import { SpoolOrb, type OrbVoiceState } from "@/registry/perception/ui/spool-orb";
import { Switch } from "@/registry/perception/ui/switch";

const messages: Record<OrbVoiceState, string> = {
  off: "",
  starting: "Waiting for the microphone.",
  on: "Listening. Say something.",
  blocked: "The microphone is blocked. Allow it in your browser's site settings.",
  missing: "No microphone could be used. Check that one is connected and free.",
  unsupported: "This page can't use a microphone.",
};

export default function SpoolOrbDemo() {
  const [listening, setListening] = useState(false);
  const [state, setState] = useState<OrbVoiceState>("off");

  return (
    <div className="flex flex-col items-center gap-10">
      <SpoolOrb
        className="size-48"
        accentColor="var(--brand)"
        voice={listening}
        onVoiceChange={(next) => {
          setState(next);
          if (next === "blocked" || next === "missing" || next === "unsupported") setListening(false);
        }}
      />
      <div className="flex flex-col items-center gap-2">
        <Label className="gap-3 pointer-coarse:min-h-11">
          <Switch checked={listening} onCheckedChange={setListening} />
          React to voice
        </Label>
        <p role="status" className="min-h-5 max-w-sm text-center text-sm text-pretty text-muted-foreground">
          {messages[state]}
        </p>
      </div>
    </div>
  );
}
