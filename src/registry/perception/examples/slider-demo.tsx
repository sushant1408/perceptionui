import { Slider, SliderLabel, SliderValue } from "@/registry/perception/ui/slider";

export default function SliderDemo() {
  return (
    <Slider defaultValue={75} locale="en-US" className="max-w-xs">
      <div className="flex items-center justify-between">
        <SliderLabel>Volume</SliderLabel>
        <SliderValue />
      </div>
    </Slider>
  );
}
