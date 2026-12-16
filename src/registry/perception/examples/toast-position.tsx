"use client";

import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";
import { createToastManager, Toaster } from "@/registry/perception/ui/toast";

const positions = [
  { value: "top-left", label: "Top left" },
  { value: "top-center", label: "Top center" },
  { value: "top-right", label: "Top right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "bottom-center", label: "Bottom center" },
  { value: "bottom-right", label: "Bottom right" },
] as const;

type Position = (typeof positions)[number]["value"];

// Its own manager, so these toasts appear only on this example's Toaster.
const toasts = createToastManager();

export default function ToastPosition() {
  const [position, setPosition] = useState<Position>("top-center");

  return (
    <div className="flex flex-wrap items-end justify-center gap-2">
      <Field name="position" className="w-40">
        <FieldLabel>Position</FieldLabel>
        <Select items={[...positions]} value={position} onValueChange={(value) => value && setPosition(value as Position)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {positions.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Button
        variant="outline"
        onClick={() => {
          toasts.close();
          toasts.add({ title: "Settings updated", description: `Showing at the ${position.replace("-", " ")}.` });
        }}
      >
        Show toast
      </Button>
      <Toaster toastManager={toasts} position={position} />
    </div>
  );
}
