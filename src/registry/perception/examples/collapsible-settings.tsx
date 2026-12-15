"use client";

import { Maximize2, Minimize2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/perception/ui/collapsible";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

function Corner({ label, value }: { label: string; value: number }) {
  return (
    <Field>
      <FieldLabel className="sr-only">{label}</FieldLabel>
      <Input type="number" defaultValue={value} min={0} />
    </Field>
  );
}

export default function CollapsibleSettings() {
  const [open, setOpen] = useState(false);

  return (
    <Card size="sm" className="w-full max-w-xs">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CardHeader>
          <CardTitle>Radius</CardTitle>
          <CardDescription>Corner rounding, in pixels.</CardDescription>
          <CardAction>
            <CollapsibleTrigger
              render={<Button variant="outline" size="icon-sm" aria-label={open ? "Show fewer corners" : "Show all corners"} />}
            >
              {open ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />}
            </CollapsibleTrigger>
          </CardAction>
        </CardHeader>
        <CardContent className="pt-3">
          <div className="grid grid-cols-2 gap-2">
            <Corner label="Radius X" value={8} />
            <Corner label="Radius Y" value={8} />
          </div>
          <CollapsibleContent>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Corner label="Top left" value={12} />
              <Corner label="Top right" value={12} />
            </div>
          </CollapsibleContent>
        </CardContent>
      </Collapsible>
    </Card>
  );
}
