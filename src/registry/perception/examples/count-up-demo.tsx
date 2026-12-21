import { CountUp } from "@/registry/perception/ui/count-up";

export default function CountUpDemo() {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <CountUp value={48200} className="text-5xl font-semibold tracking-[-0.04em]" />
      <span className="text-sm text-muted-foreground">frames rendered today</span>
    </div>
  );
}
