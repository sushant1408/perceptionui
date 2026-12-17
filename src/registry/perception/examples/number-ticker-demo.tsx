"use client";

import { Shuffle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { NumberTicker } from "@/registry/perception/ui/number-ticker";

const values = [12480, 13207, 9864, 48215];

export default function NumberTickerDemo() {
  const [index, setIndex] = useState(0);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-1.5">
        <NumberTicker value={values[index]} aria-live="polite" className="text-5xl font-semibold tracking-[-0.04em]" />
        <span className="text-sm text-muted-foreground">people noticed this week</span>
      </div>
      <Button variant="outline" size="sm" onClick={() => setIndex((i) => (i + 1) % values.length)}>
        <Shuffle data-icon="inline-start" aria-hidden />
        Change the number
      </Button>
    </div>
  );
}
