import { Slider, SliderLabel, SliderValue } from "@/registry/perception/ui/slider";

export default function SliderRange() {
  return (
    <Slider
      defaultValue={[25, 50]}
      max={200}
      step={5}
      format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      locale="en-US"
      thumbLabels={["Minimum price", "Maximum price"]}
      className="max-w-xs"
    >
      <div className="flex items-center justify-between">
        <SliderLabel>Price</SliderLabel>
        <SliderValue />
      </div>
    </Slider>
  );
}
