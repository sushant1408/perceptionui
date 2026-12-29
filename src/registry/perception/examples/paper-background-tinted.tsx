import { Button } from "@/registry/perception/ui/button";
import { PaperBackground } from "@/registry/perception/ui/paper-background";

export default function PaperBackgroundTinted() {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      <PaperBackground color="color-mix(in oklab, oklch(0.69 0.198 38) 16%, var(--background))" lightAngle={320} relief={0.4} tooth={0.6} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
