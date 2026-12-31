import { Button } from "@/registry/perception/ui/button";
import { GradientBackground } from "@/registry/perception/ui/gradient-background";

export default function GradientBackgroundEmbers() {
  return (
    <div className="relative flex h-[420px] w-full items-start justify-center overflow-hidden rounded-xl border bg-background">
      <GradientBackground
        pools={[
          { color: "#b3261e", x: 50, y: 112, width: 95, height: 62 },
          { color: "#f0672d", x: 34, y: 108, width: 58, height: 48 },
          { color: "#ffd48a", x: 58, y: 110, width: 40, height: 34 },
        ]}
      />
      <div className="relative flex max-w-md flex-col items-center gap-4 px-6 pt-10 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
        <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
        <Button>Get started</Button>
      </div>
    </div>
  );
}
