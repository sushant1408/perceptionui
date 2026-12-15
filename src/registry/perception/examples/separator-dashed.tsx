import { Separator } from "@/registry/perception/ui/separator";

export default function SeparatorDashed() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 text-sm">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="font-medium tabular-nums">$248.00</span>
      </div>
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-muted-foreground">Shipping</span>
        <span className="font-medium tabular-nums">$12.00</span>
      </div>
      <Separator variant="dashed" />
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-medium">Total</span>
        <span className="font-medium tabular-nums">$260.00</span>
      </div>
    </div>
  );
}
