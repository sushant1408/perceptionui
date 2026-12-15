"use client";

import { PasswordInput } from "@/registry/perception/ui/password-input";
import type { ControlsDef } from "./types";

/** The Password Input demo with the panel's values. At defaults it renders exactly `password-input-demo.tsx`. */
export const passwordInputControls: ControlsDef = {
  controls: [
    {
      kind: "toggle",
      prop: "toggle",
      label: "Show button",
      default: true,
      code: [{ tag: "PasswordInput", value: (on) => (on ? null : { expr: "false" }) }],
    },
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "PasswordInput" }] },
    { kind: "toggle", prop: "invalid", label: "Invalid", default: false, code: [{ tag: "PasswordInput", prop: "aria-invalid" }] },
  ],
  render: (values) => (
    <PasswordInput
      aria-label="Password"
      placeholder="Enter your password"
      className="max-w-sm"
      toggle={values.toggle ? undefined : false}
      disabled={values.disabled ? true : undefined}
      aria-invalid={values.invalid ? true : undefined}
    />
  ),
};
