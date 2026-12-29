import { Button } from "@/registry/perception/ui/button";
import { WashBackground } from "@/registry/perception/ui/wash-background";

export default function WashBackgroundInk() {
  return (
    <div className="relative flex h-[420px] w-full items-start justify-end overflow-hidden rounded-xl border sm:items-center bg-background">
      <WashBackground firstColor="var(--foreground)" secondColor="var(--foreground)" thirdColor="var(--foreground)" opacity={0.5} rim={0.8} seed={4} flipX />
      <div className="relative flex max-w-2xs flex-col items-start gap-4 px-6 pt-10 text-left sm:px-10 sm:pt-0">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
