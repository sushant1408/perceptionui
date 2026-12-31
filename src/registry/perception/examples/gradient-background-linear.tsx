import { GradientBackground } from "@/registry/perception/ui/gradient-background";

export default function GradientBackgroundLinear() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-xl border">
      <GradientBackground gradient="linear-gradient(180deg in oklab, #0b3d5c 0%, #d9736a 62%, #f7cf9b 100%)" grain={0} />
    </div>
  );
}
