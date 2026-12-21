import { Button } from "@/registry/perception/ui/button";
import { BeamsBackground } from "@/registry/perception/ui/beams-background";

export default function BeamsBackgroundWide() {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      <BeamsBackground accentColor="var(--brand)" cellSize={96} beamsPerSecond={0.6} tail={240} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">Motion that stays behind the content</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and pauses when nobody can see it.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
