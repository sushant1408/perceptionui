"use client";

import { useState } from "react";
import { Collapsible, CollapsibleContent } from "@/registry/perception/ui/collapsible";
import { Field, FieldDescription, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { Switch } from "@/registry/perception/ui/switch";

export default function CollapsibleControlled() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex w-full max-w-sm flex-col">
      <Field>
        <FieldItem>
          <FieldLabel>
            <Switch checked={open} onCheckedChange={setOpen} />
            Show advanced options
          </FieldLabel>
        </FieldItem>
        <FieldDescription>The advanced options are {open ? "showing" : "hidden"}.</FieldDescription>
      </Field>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleContent>
          <div className="flex flex-col gap-4 pt-4">
            <Field>
              <FieldLabel>Request timeout, in seconds</FieldLabel>
              <Input type="number" defaultValue={30} min={1} />
            </Field>
            <Field>
              <FieldLabel>Retry attempts</FieldLabel>
              <Input type="number" defaultValue={3} min={0} />
            </Field>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
