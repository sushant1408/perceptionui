"use client";

import { ChevronDown, Search } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/perception/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/perception/ui/input-group";

const scopes = [
  { value: "all", label: "Everything" },
  { value: "components", label: "Components" },
  { value: "docs", label: "Docs" },
  { value: "examples", label: "Examples" },
];

export default function InputGroupDropdown() {
  const [scope, setScope] = useState("all");
  const label = scopes.find((item) => item.value === scope)?.label;

  return (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>
        <Search aria-hidden />
      </InputGroupAddon>
      <InputGroupInput type="search" aria-label={`Search ${label}`} placeholder="Search..." />
      <InputGroupAddon align="inline-end">
        <DropdownMenu>
          <DropdownMenuTrigger render={<InputGroupButton aria-label={`Search in: ${label}`} />}>
            {label}
            <ChevronDown aria-hidden data-icon="inline-end" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuRadioGroup value={scope} onValueChange={setScope}>
              {scopes.map((item) => (
                <DropdownMenuRadioItem key={item.value} value={item.value}>
                  {item.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </InputGroupAddon>
    </InputGroup>
  );
}
