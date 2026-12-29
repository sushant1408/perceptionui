import { Button } from "@/registry/perception/ui/button";
import { WindowBackground } from "@/registry/perception/ui/window-background";

export default function WindowBackgroundDemo() {
  return (
    <div className="relative flex h-[420px] w-full items-start overflow-hidden rounded-xl border sm:items-center bg-background">
      <WindowBackground />
      <div className="relative flex max-w-2xs flex-col items-start gap-4 px-6 pt-10 text-left sm:px-10 sm:pt-0">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
