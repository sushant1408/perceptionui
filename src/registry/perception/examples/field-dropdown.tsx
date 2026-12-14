"use client";

import { ChevronsUpDown } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/perception/ui/dropdown-menu";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";

const visibilities = [
  { value: "private", label: "Private" },
  { value: "team", label: "Team" },
  { value: "public", label: "Public" },
];

export default function FieldDropdown() {
  const [visibility, setVisibility] = useState("team");
  const labelId = useId();
  const valueId = useId();
  const label = visibilities.find((item) => item.value === visibility)?.label;

  return (
    <Field className="w-full max-w-xs">
      {/* A menu trigger isn't a form control, so the label names it by id. */}
      <FieldLabel id={labelId} render={<span />} nativeLabel={false}>
        Visibility
      </FieldLabel>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="outline" aria-labelledby={`${labelId} ${valueId}`} className="w-full justify-between font-normal" />}
        >
          <span id={valueId}>{label}</span>
          <ChevronsUpDown aria-hidden className="text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-(--anchor-width)">
          <DropdownMenuRadioGroup value={visibility} onValueChange={setVisibility}>
            {visibilities.map((item) => (
              <DropdownMenuRadioItem key={item.value} value={item.value}>
                {item.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <FieldDescription>Who can see this project.</FieldDescription>
    </Field>
  );
}
