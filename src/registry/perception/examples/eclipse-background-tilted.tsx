import { Button } from "@/registry/perception/ui/button";
import { EclipseBackground } from "@/registry/perception/ui/eclipse-background";

export default function EclipseBackgroundTilted() {
  return (
    <div className="relative flex h-[420px] w-full items-start overflow-hidden rounded-xl border sm:items-center bg-background">
      <EclipseBackground accentColor="oklch(0.72 0.17 45)" angle={-32} originX={0.72} originY={0.5} radius={0.7} glow={0.3} />
      <div className="relative flex max-w-2xs flex-col items-start gap-4 px-6 pt-10 text-left sm:px-10 sm:pt-0">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
