"use client";

import { ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/perception/ui/collapsible";

export default function CollapsibleDemo() {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="flex w-full max-w-sm flex-col">
      <div className="flex items-center justify-between gap-4 ps-4 pb-2">
        <h4 className="text-sm font-medium">Order #4189</h4>
        <CollapsibleTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <ChevronsUpDown aria-hidden />
          <span className="sr-only">Toggle order details</span>
        </CollapsibleTrigger>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-lg border px-4 py-2 text-sm">
        <span className="text-muted-foreground">Status</span>
        <span className="font-medium">Shipped</span>
      </div>
      <CollapsibleContent>
        <div className="flex flex-col gap-2 pt-2 text-sm">
          <div className="flex flex-col gap-1 rounded-lg border px-4 py-2">
            <span className="text-muted-foreground">Shipping address</span>
            <span>Ana Lima, 1200 Market Street, Apartment 1405, San Francisco, CA 94102</span>
          </div>
          <div className="flex flex-col gap-1 rounded-lg border px-4 py-2">
            <span className="text-muted-foreground">Items</span>
            <span>2 x USB-C dock with Ethernet, 1 x Braided USB-C cable (2 m)</span>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
