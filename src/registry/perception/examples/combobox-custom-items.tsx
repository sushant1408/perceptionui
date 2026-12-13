"use client";

import { Globe, Server, Zap } from "lucide-react";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/registry/perception/ui/combobox";
import { Field, FieldLabel } from "@/registry/perception/ui/field";

const regions = [
  { value: "iad1", label: "Washington, D.C.", detail: "us-east-1", icon: Zap },
  { value: "sfo1", label: "San Francisco", detail: "us-west-1", icon: Server },
  { value: "fra1", label: "Frankfurt", detail: "eu-central-1", icon: Globe },
  { value: "hnd1", label: "Tokyo", detail: "ap-northeast-1", icon: Globe },
  { value: "syd1", label: "Sydney", detail: "ap-southeast-2", icon: Globe },
];

export default function ComboboxCustomItems() {
  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Region</FieldLabel>
      <Combobox items={regions} itemToStringLabel={(region: (typeof regions)[number]) => region.label} name="region">
        <ComboboxInput placeholder="Select a region" />
        <ComboboxContent>
          <ComboboxEmpty>No regions found.</ComboboxEmpty>
          <ComboboxList>
            {(region: (typeof regions)[number]) => (
              <ComboboxItem key={region.value} value={region} className="h-auto py-1.5 pointer-coarse:h-auto pointer-coarse:py-2">
                <region.icon aria-hidden />
                <span className="flex flex-col">
                  <span>{region.label}</span>
                  <span className="text-xs text-muted-foreground">{region.detail}</span>
                </span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
