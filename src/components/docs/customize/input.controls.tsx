"use client";

import { Input } from "@/registry/perception/ui/input";
import { Label } from "@/registry/perception/ui/label";
import type { ControlsDef } from "./types";

/** The Input demo with the panel's values applied. At defaults it renders exactly `input-demo.tsx`. */
export const inputControls: ControlsDef = {
  controls: [
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Input" }] },
    { kind: "toggle", prop: "invalid", label: "Invalid", default: false, code: [{ tag: "Input", prop: "aria-invalid" }] },
  ],
  render: (values) => (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="input-demo-name">Workspace name</Label>
      <Input
        id="input-demo-name"
        defaultValue="Perception Labs: Design Systems and Interface Research"
        autoComplete="off"
        spellCheck={false}
        disabled={values.disabled ? true : undefined}
        aria-invalid={values.invalid ? true : undefined}
      />
    </div>
  ),
};
