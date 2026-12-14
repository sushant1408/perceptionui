"use client";

import { useState } from "react";
import { Slider, SliderLabel, SliderValue } from "@/registry/perception/ui/slider";

export default function SliderControlled() {
  const [temperature, setTemperature] = useState(0.3);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Slider
        value={temperature}
        onValueChange={(value) => setTemperature(value as number)}
        min={0}
        max={1}
        step={0.1}
        locale="en-US"
      >
        <div className="flex items-center justify-between">
          <SliderLabel>Temperature</SliderLabel>
          <SliderValue />
        </div>
      </Slider>
      <p className="text-[13px] text-muted-foreground">
        {temperature <= 0.3 ? "Focused and predictable." : temperature <= 0.7 ? "Balanced." : "Loose and inventive."}
      </p>
    </div>
  );
}
