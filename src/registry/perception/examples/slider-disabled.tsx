import { Slider, SliderLabel, SliderValue } from "@/registry/perception/ui/slider";

export default function SliderDisabled() {
  return (
    <Slider defaultValue={40} locale="en-US" disabled className="max-w-xs">
      <div className="flex items-center justify-between">
        <SliderLabel>Brightness (set by your system)</SliderLabel>
        <SliderValue />
      </div>
    </Slider>
  );
}
