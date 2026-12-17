import { NumberTicker } from "@/registry/perception/ui/number-ticker";

export default function NumberTickerCurrency() {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <NumberTicker
        effect="count"
        value={1290.5}
        locale="de-DE"
        format={{ style: "currency", currency: "EUR" }}
        className="text-5xl font-semibold tracking-[-0.04em]"
      />
      <span className="text-sm text-muted-foreground">raised so far</span>
    </div>
  );
}
