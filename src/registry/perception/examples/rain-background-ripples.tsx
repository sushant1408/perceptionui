import { Button } from "@/registry/perception/ui/button";
import { RainBackground } from "@/registry/perception/ui/rain-background";

export default function RainBackgroundRipples() {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      <RainBackground accentColor="var(--brand)" rings={6} ringGap={12} reach={320} />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">Motion that stays behind the content</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and pauses when nobody can see it.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
