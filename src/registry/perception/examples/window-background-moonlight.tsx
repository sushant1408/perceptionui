import { Button } from "@/registry/perception/ui/button";
import { WindowBackground } from "@/registry/perception/ui/window-background";

export default function WindowBackgroundMoonlight() {
  return (
    <div className="relative flex h-[420px] w-full items-start justify-end overflow-hidden rounded-xl border sm:items-center bg-background">
      <WindowBackground accentColor="oklch(0.86 0.05 235)" backgroundColor="color-mix(in oklab, oklch(0.42 0.07 250) 28%, var(--background))" columns={2} rows={3} angle={-20} originX={0.28} />
      <div className="relative flex max-w-2xs flex-col items-start gap-4 px-6 pt-10 text-left sm:px-10 sm:pt-0">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
