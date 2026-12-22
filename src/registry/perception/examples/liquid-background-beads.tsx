import { Button } from "@/registry/perception/ui/button";
import { LiquidBackground } from "@/registry/perception/ui/liquid-background";

export default function LiquidBackgroundBeads() {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      <LiquidBackground accentColor="var(--brand)" drops={14} dropSize={0.07} blend={0.08} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">Motion that stays behind the content</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and pauses when nobody can see it.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
