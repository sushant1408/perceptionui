import { NumberTicker } from "@/registry/perception/ui/number-ticker";

export default function NumberTickerCount() {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <NumberTicker effect="count" value={48200} className="text-5xl font-semibold tracking-[-0.04em]" />
      <span className="text-sm text-muted-foreground">frames rendered today</span>
    </div>
  );
}
