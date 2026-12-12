import { Slider } from "@/registry/perception/ui/slider";

export default function SliderVertical() {
  return (
    <div className="flex h-40 items-stretch gap-10">
      <Slider orientation="vertical" defaultValue={60} thumbLabels={["Bass"]} />
      <Slider orientation="vertical" defaultValue={35} thumbLabels={["Treble"]} />
    </div>
  );
}
