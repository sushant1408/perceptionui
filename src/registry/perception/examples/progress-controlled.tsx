"use client";

import { useState } from "react";
import { Progress, ProgressLabel, ProgressValue } from "@/registry/perception/ui/progress";
import { Slider, SliderLabel } from "@/registry/perception/ui/slider";

export default function ProgressControlled() {
  const [value, setValue] = useState(40);
  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <Progress value={value} locale="en-US">
        <ProgressLabel>Storage used</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Slider value={value} onValueChange={(next) => setValue(next as number)} locale="en-US">
        <SliderLabel>Set the value</SliderLabel>
      </Slider>
    </div>
  );
}
