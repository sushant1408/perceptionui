import { Button } from "@/registry/perception/ui/button";
import { RidgesBackground } from "@/registry/perception/ui/ridges-background";

export default function RidgesBackgroundHills() {
  return (
    <div className="relative flex h-[420px] w-full items-start justify-center overflow-hidden rounded-xl border bg-background">
      <RidgesBackground farColor="color-mix(in oklab, oklch(0.86 0.11 130) 60%, var(--background))" nearColor="oklch(0.34 0.07 155)" ridges={4} roughness={0.05} seed={3} grain={0} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 pt-10 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
