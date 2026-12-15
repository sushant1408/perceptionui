"use client";

import { Button } from "@/registry/perception/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/registry/perception/ui/popover";
import { unless } from "./code";
import type { ControlsDef } from "./types";

const dimensions = [
  ["width", "Width", "100%"],
  ["max-width", "Max. width", "300px"],
  ["height", "Height", "25px"],
  ["max-height", "Max. height", "none"],
] as const;

/** The Popover demo with the panel's values applied. At defaults it renders exactly `popover-demo.tsx`. */
export const popoverControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "side", label: "Side", options: ["top", "right", "bottom", "left"], default: "bottom", code: [{ tag: "PopoverContent", value: unless("bottom") }] },
    { kind: "select", prop: "align", label: "Align", options: ["start", "center", "end"], default: "center", code: [{ tag: "PopoverContent", value: unless("center") }] },
  ],
  render: (values) => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Open popover</PopoverTrigger>
      <PopoverContent
        side={values.side === "bottom" ? undefined : (values.side as "top" | "right" | "left")}
        align={values.align === "center" ? undefined : (values.align as "start" | "end")}
        className="w-80"
      >
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>Set the dimensions for the layer.</PopoverDescription>
        </PopoverHeader>
        <FieldGroup className="gap-3">
          {dimensions.map(([name, label, value]) => (
            <Field key={name} name={name} orientation="horizontal" className="items-center gap-4">
              <FieldLabel className="w-24 shrink-0">{label}</FieldLabel>
              <Input defaultValue={value} spellCheck={false} autoComplete="off" />
            </Field>
          ))}
        </FieldGroup>
      </PopoverContent>
    </Popover>
  ),
};
