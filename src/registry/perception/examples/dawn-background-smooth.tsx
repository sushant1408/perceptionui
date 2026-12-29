import { Button } from "@/registry/perception/ui/button";
import { DawnBackground } from "@/registry/perception/ui/dawn-background";

export default function DawnBackgroundSmooth() {
  return (
    <div className="relative flex h-[420px] w-full items-start justify-center overflow-hidden rounded-xl border bg-background">
      <DawnBackground grain={0} angle={12} height={0.6} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 pt-10 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
