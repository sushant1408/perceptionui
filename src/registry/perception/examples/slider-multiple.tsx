import { Slider, SliderLabel } from "@/registry/perception/ui/slider";

export default function SliderMultiple() {
  return (
    <Slider
      defaultValue={[20, 50, 80]}
      locale="en-US"
      minStepsBetweenValues={5}
      thumbLabels={["First stop", "Second stop", "Third stop"]}
      className="max-w-xs"
    >
      <SliderLabel>Gradient stops</SliderLabel>
    </Slider>
  );
}
