import { Fragment } from "react";
import { Separator } from "@/registry/perception/ui/separator";

const rows = [
  ["Plan", "Team"],
  ["Billing period", "Monthly, renews on January 14"],
  ["Seats", "12 of 15 used"],
  ["Workspace", "perception-labs-marketing-site-production"],
] as const;

export default function SeparatorList() {
  return (
    <dl className="flex w-full max-w-sm flex-col gap-3 text-sm">
      {rows.map(([term, detail], index) => (
        <Fragment key={term}>
          {index > 0 && <Separator />}
          <div className="flex items-baseline justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">{term}</dt>
            <dd className="min-w-0 truncate text-end font-medium">{detail}</dd>
          </div>
        </Fragment>
      ))}
    </dl>
  );
}
