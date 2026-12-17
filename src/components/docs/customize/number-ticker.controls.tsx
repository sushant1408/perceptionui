"use client";

import { Shuffle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { NumberTicker } from "@/registry/perception/ui/number-ticker";
import { effectControls } from "./effects";
import type { ControlsDef, ControlValues } from "./types";

const { controls, chosen } = effectControls({
  tag: "NumberTicker",
  effects: ["odometer", "count"],
  defaults: { odometer: { duration: 900, stagger: 40, bounce: 0 }, count: { duration: 1600 } },
  sliders: {
    odometer: [["duration", "Duration", 100, 3000, 10], ["stagger", "Stagger", 0, 200, 5], ["bounce", "Bounce", 0, 0.7, 0.05]],
    count: [["duration", "Duration", 200, 5000, 50]],
  },
});

const values = [12480, 13207, 9864, 48215];

function Playground({ settings }: { settings: ControlValues }) {
  const [index, setIndex] = useState(0);
  const { effect, props } = chosen(settings);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-1.5">
        <NumberTicker effect={effect as "count" | undefined} value={values[index]} aria-live="polite" className="text-5xl font-semibold tracking-[-0.04em]" {...props} />
        <span className="text-sm text-muted-foreground">people noticed this week</span>
      </div>
      <Button variant="outline" size="sm" onClick={() => setIndex((i) => (i + 1) % values.length)}>
        <Shuffle data-icon="inline-start" aria-hidden />
        Change the number
      </Button>
    </div>
  );
}

/** The demo with the panel's effect and settings. At defaults it renders exactly `number-ticker-demo.tsx`. */
export const numberTickerControls: ControlsDef = {
  controls,
  render: (settings) => <Playground key={String(settings.effect)} settings={settings} />,
};
