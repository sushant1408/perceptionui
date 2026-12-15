"use client";

import { BadgeCheck, ChevronRight } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/registry/perception/ui/item";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type Variant = "default" | "outline" | "muted";
type Size = "default" | "sm" | "xs";

/** The Item demo with the panel's variant and size on its first row. At defaults it renders exactly `item-demo.tsx`. */
export const itemControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "variant", label: "Variant", options: ["default", "outline", "muted"], default: "outline", code: [{ tag: "Item", value: unless("default"), first: true }] },
    { kind: "select", prop: "size", label: "Size", options: ["default", "sm", "xs"], default: "default", code: [{ tag: "Item", value: unless("default"), first: true }] },
  ],
  render: (values) => (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Item variant={values.variant as Variant} size={values.size === "default" ? undefined : (values.size as Size)}>
        <ItemContent>
          <ItemTitle>New sign-in from Lisbon</ItemTitle>
          <ItemDescription>Chrome on Windows signed in at 9:41. Was this you?</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            Review
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm" render={<a href="#" />}>
        <ItemMedia>
          <BadgeCheck className="size-5" aria-hidden />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Your profile has been verified.</ItemTitle>
        </ItemContent>
        <ItemActions>
          <ChevronRight className="size-4" aria-hidden />
        </ItemActions>
      </Item>
    </div>
  ),
};
