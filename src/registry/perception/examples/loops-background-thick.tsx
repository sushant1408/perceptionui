import { Button } from "@/registry/perception/ui/button";
import { LoopsBackground } from "@/registry/perception/ui/loops-background";

export default function LoopsBackgroundThick() {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      <LoopsBackground cellSize={56} lineWidth={0.34} opacity={0.09} accents={0.7} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
