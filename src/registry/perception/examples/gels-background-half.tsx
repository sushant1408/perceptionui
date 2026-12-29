import { Button } from "@/registry/perception/ui/button";
import { GelsBackground } from "@/registry/perception/ui/gels-background";

export default function GelsBackgroundHalf() {
  return (
    <div className="relative flex h-[420px] w-full items-start justify-center overflow-hidden rounded-xl border bg-background">
      <GelsBackground sheets={13} angle={0} spread={180} sheetWidth={0.14} sheetLength={0.46} originX={0.5} originY={1} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 pt-10 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
