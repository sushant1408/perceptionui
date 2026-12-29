import { Button } from "@/registry/perception/ui/button";
import { PinholesBackground } from "@/registry/perception/ui/pinholes-background";

export default function PinholesBackgroundDemo() {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      <PinholesBackground />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
