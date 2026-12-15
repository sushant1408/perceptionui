"use client";

import { Editable, EditableInput, EditablePreview } from "@/registry/perception/ui/editable";
import { unless } from "./code";
import type { ControlsDef } from "./types";

/** The Editable demo with the panel's values. At defaults it renders exactly `editable-demo.tsx`. */
export const editableControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "activationMode",
      label: "Activation",
      options: ["click", "dblclick", "focus", "none"],
      default: "click",
      code: [{ tag: "Editable", value: unless("click") }],
    },
    {
      kind: "select",
      prop: "submitMode",
      label: "Submit",
      options: ["both", "enter", "blur"],
      default: "both",
      code: [{ tag: "Editable", value: unless("both") }],
    },
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Editable" }] },
  ],
  render: (values) => (
    <Editable
      defaultValue="Q3 launch plan for the Perception design system"
      placeholder="Untitled project"
      aria-label="Project name"
      className="max-w-sm"
      activationMode={values.activationMode === "click" ? undefined : (values.activationMode as "dblclick" | "focus" | "none")}
      submitMode={values.submitMode === "both" ? undefined : (values.submitMode as "enter" | "blur")}
      disabled={values.disabled ? true : undefined}
    >
      <EditablePreview />
      <EditableInput />
    </Editable>
  ),
};
