import { Button } from "@/registry/perception/ui/button";
import { SweepBackground } from "@/registry/perception/ui/sweep-background";

export default function SweepBackgroundBlue() {
  return (
    <div className="relative flex h-[420px] w-full items-start justify-end overflow-hidden rounded-xl border sm:items-center bg-background">
      <SweepBackground accentColor="oklch(0.6 0.17 255)" edgeColor="oklch(0.88 0.07 230)" grain={0} flipX />
      <div className="relative flex max-w-2xs flex-col items-start gap-4 px-6 pt-10 text-left sm:px-10 sm:pt-0">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
