"use client";

import { Button } from "@/registry/perception/ui/button";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/perception/ui/sheet";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type PlaygroundProps = {
  side: "top" | "right" | "bottom" | "left";
  variant: "default" | "floating";
  showCloseButton: boolean;
};

/** The Sheet demo with the panel's values. At defaults it renders exactly `sheet-demo.tsx`. */
function SheetPlayground({ side, variant, showCloseButton }: PlaygroundProps) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Edit profile</SheetTrigger>
      <SheetContent
        side={side === "right" ? undefined : side}
        variant={variant === "default" ? undefined : variant}
        showCloseButton={showCloseButton ? undefined : false}
      >
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>Your name and username are shown on every project you share.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-4 px-6">
          <Field name="name">
            <FieldLabel>Name</FieldLabel>
            <Input defaultValue="Marcus Thorne-Okonkwo" autoComplete="name" />
          </Field>
          <Field name="username">
            <FieldLabel>Username</FieldLabel>
            <Input defaultValue="marcus.thorne-okonkwo" autoComplete="username" spellCheck={false} />
          </Field>
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
          <SheetClose render={<Button />}>Save changes</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export const sheetControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "side", label: "Side", options: ["top", "right", "bottom", "left"], default: "right", code: [{ tag: "SheetContent", value: unless("right") }] },
    { kind: "select", prop: "variant", label: "Variant", options: ["default", "floating"], default: "default", code: [{ tag: "SheetContent", value: unless("default") }] },
    { kind: "toggle", prop: "showCloseButton", label: "Close button", default: true, code: [{ tag: "SheetContent" }] },
  ],
  render: (values) => (
    <SheetPlayground
      side={values.side as PlaygroundProps["side"]}
      variant={values.variant as PlaygroundProps["variant"]}
      showCloseButton={Boolean(values.showCloseButton)}
    />
  ),
};
