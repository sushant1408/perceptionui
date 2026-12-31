import { GradientBackground } from "@/registry/perception/ui/gradient-background";

export default function GradientBackgroundRadial() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-xl border">
      <GradientBackground gradient="radial-gradient(circle at 50% 100% in oklab, #fff1b8 0%, #f9a03f 38%, #c8402f 100%)" grain={0} />
    </div>
  );
}
