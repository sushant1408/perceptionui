import { Button } from "@/registry/perception/ui/button";
import { StrandsBackground } from "@/registry/perception/ui/strands-background";

export default function StrandsBackgroundFan() {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      <StrandsBackground accentColor="var(--brand)" strands={120} twist={0.4} width={0.5} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">Motion that stays behind the content</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and pauses when nobody can see it.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
