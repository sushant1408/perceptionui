"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Label } from "@/registry/perception/ui/label";
import type { OrbVoiceState } from "@/registry/perception/ui/pearl-orb";
import { Switch } from "@/registry/perception/ui/switch";
import { startSampleVoice } from "./sample-voice";

const messages: Record<OrbVoiceState, string> = {
  off: "",
  starting: "Waiting for the microphone.",
  on: "Listening. Say something.",
  blocked: "The microphone is blocked. Allow it in your browser's site settings.",
  missing: "No microphone could be used. Check that one is connected and free.",
  unsupported: "This page can't use a microphone.",
};

const textButton = "touch-manipulation font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * What every orb demo draws around its orb, for the Customize panels: the switch and what it hears.
 * Matches the `-demo` examples until it's switched on, then adds a sample voice for visitors who
 * won't allow a microphone.
 */
export function OrbStage({ children }: { children: (hearing: { voice: boolean | MediaStream; onVoiceChange: (state: OrbVoiceState) => void }) => ReactNode }) {
  const [voice, setVoice] = useState<boolean | MediaStream>(false);
  const [state, setState] = useState<OrbVoiceState>("off");
  const sample = useRef<ReturnType<typeof startSampleVoice>>(null);
  const listenTo = (next: "nothing" | "microphone" | "sample") => {
    sample.current?.stop();
    sample.current = next === "sample" ? startSampleVoice() : null;
    setVoice(sample.current?.stream ?? next === "microphone");
  };
  useEffect(() => () => sample.current?.stop(), []);
  const failed = state === "blocked" || state === "missing" || state === "unsupported";
  const sampling = typeof voice === "object";
  return (
    <div className="flex flex-col items-center gap-10">
      {children({
        voice,
        onVoiceChange(next) {
          setState(next);
          if (next === "blocked" || next === "missing" || next === "unsupported") setVoice(false);
        },
      })}
      <div className="flex flex-col items-center gap-2">
        <Label className="gap-3 pointer-coarse:min-h-11">
          <Switch checked={Boolean(voice)} onCheckedChange={(on) => listenTo(on ? "microphone" : "nothing")} />
          React to voice
        </Label>
        <p role="status" className="min-h-5 max-w-sm text-center text-sm text-pretty text-muted-foreground">
          {sampling && state === "on" ? "Playing a silent sample voice." : messages[state]}
          {failed || (voice && state === "on") ? (
            <>
              {" "}
              <button type="button" className={textButton} onClick={() => listenTo(sampling ? "microphone" : "sample")}>
                {sampling ? "Use the microphone" : "Try a sample voice"}
              </button>
            </>
          ) : null}
        </p>
      </div>
    </div>
  );
}
