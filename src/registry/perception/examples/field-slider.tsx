"use client";

import { useState } from "react";
import { Field, FieldDescription } from "@/registry/perception/ui/field";
import { Slider, SliderLabel } from "@/registry/perception/ui/slider";

export default function FieldSlider() {
  const [range, setRange] = useState([200, 800]);

  return (
    <Field className="w-full max-w-sm">
      <Slider
        value={range}
        onValueChange={(value) => setRange(value as number[])}
        min={0}
        max={1000}
        step={10}
        minStepsBetweenValues={10}
        locale="en-US"
        thumbLabels={["Minimum price", "Maximum price"]}
      >
        <SliderLabel>Price range</SliderLabel>
        <FieldDescription>
          Show homes from <span className="text-foreground tabular-nums">${range[0]}</span> to{" "}
          <span className="text-foreground tabular-nums">${range[1]}</span> a night.
        </FieldDescription>
      </Slider>
    </Field>
  );
}
