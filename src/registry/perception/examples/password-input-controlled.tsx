"use client";

import { useState } from "react";
import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Field, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Label } from "@/registry/perception/ui/label";
import { PasswordInput } from "@/registry/perception/ui/password-input";

export default function PasswordInputControlled() {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="change-new">New password</Label>
        <PasswordInput id="change-new" toggle={false} visible={visible} autoComplete="new-password" defaultValue="Perception-2026!" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="change-confirm">Confirm password</Label>
        <PasswordInput id="change-confirm" toggle={false} visible={visible} autoComplete="new-password" defaultValue="Perception-2026!" />
      </div>
      <Field>
        <FieldItem>
          <FieldLabel>
            <Checkbox checked={visible} onCheckedChange={setVisible} />
            Show passwords
          </FieldLabel>
        </FieldItem>
      </Field>
    </div>
  );
}
