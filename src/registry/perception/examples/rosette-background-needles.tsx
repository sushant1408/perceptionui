import { Button } from "@/registry/perception/ui/button";
import { RosetteBackground } from "@/registry/perception/ui/rosette-background";

export default function RosetteBackgroundNeedles() {
  return (
    <div className="relative flex h-[420px] w-full items-start justify-center overflow-hidden rounded-xl border bg-background">
      <RosetteBackground petals={64} roundness={0.1} lineWidth={0.75} size={0.95} originX={0.5} originY={1} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 pt-10 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
