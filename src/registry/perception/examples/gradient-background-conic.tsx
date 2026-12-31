import { GradientBackground } from "@/registry/perception/ui/gradient-background";

export default function GradientBackgroundConic() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-xl border">
      <GradientBackground gradient="conic-gradient(from 0deg at 50% 50% in oklab, #0c4a5e 0%, #46b5a5 60%, #f5ecc4 100%)" grain={0} />
    </div>
  );
}
