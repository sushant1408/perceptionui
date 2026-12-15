import { ScrollArea } from "@/registry/perception/ui/scroll-area";

const terms = [
  "You can cancel at any time from Settings, Billing. Your plan stays active until the end of the period you paid for.",
  "Refunds are issued for annual plans cancelled within 14 days of purchase, minus any usage above the free tier.",
  "We keep your workspace for 30 days after cancellation, so you can export your projects or come back.",
  "Invoices are emailed to the billing contact on the first day of each period and are always available in Billing.",
  "Seats added mid-period are charged for the days that remain, and removed seats are credited to the next invoice.",
  "Prices exclude taxes. Where tax applies, it is calculated from your billing address and shown on each invoice.",
];

export default function ScrollAreaNoFade() {
  return (
    <ScrollArea fade="none" aria-label="Billing terms" className="h-48 w-80 max-w-full rounded-lg border">
      <div className="flex flex-col gap-3 p-4 text-sm text-muted-foreground">
        {terms.map((term) => (
          <p key={term}>{term}</p>
        ))}
      </div>
    </ScrollArea>
  );
}
