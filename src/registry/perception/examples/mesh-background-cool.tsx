import { Button } from "@/registry/perception/ui/button";
import { MeshBackground } from "@/registry/perception/ui/mesh-background";

export default function MeshBackgroundCool() {
  return (
    <div className="relative flex h-[420px] w-full items-start justify-end overflow-hidden rounded-xl border sm:items-center bg-background">
      <MeshBackground topColor="oklch(0.6 0.13 245)" sideColor="oklch(0.76 0.1 200)" bottomColor="oklch(0.78 0.14 155)" glowColor="oklch(0.92 0.06 185)" grain={0} flipX />
      <div className="relative flex max-w-2xs flex-col items-start gap-4 px-6 pt-10 text-left sm:px-10 sm:pt-0">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
