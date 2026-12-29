import { Button } from "@/registry/perception/ui/button";
import { TerrazzoBackground } from "@/registry/perception/ui/terrazzo-background";

export default function TerrazzoBackgroundFine() {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      <TerrazzoBackground scale={0.5} chipSize={0.7} density={1} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
