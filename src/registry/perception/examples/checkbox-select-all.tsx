"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup } from "@/registry/perception/ui/checkbox";
import { Field, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";

const channels = [
  { value: "email", label: "Email" },
  { value: "sms", label: "Text message" },
  { value: "push", label: "Push notification" },
];

export default function CheckboxSelectAll() {
  const [value, setValue] = useState(["email"]);

  return (
    <Field name="channels" className="w-full max-w-sm">
      <FieldSet
        render={<CheckboxGroup value={value} onValueChange={setValue} allValues={channels.map((channel) => channel.value)} />}
        className="gap-3"
      >
        <FieldLegend>Notify me by</FieldLegend>
        <FieldItem>
          <FieldLabel>
            <Checkbox parent />
            All channels
          </FieldLabel>
        </FieldItem>
        {/* Indented under the parent, so the hierarchy reads at a glance. */}
        <div className="flex flex-col gap-3 pl-[26px]">
          {channels.map((channel) => (
            <FieldItem key={channel.value}>
              <FieldLabel className="font-normal">
                <Checkbox value={channel.value} />
                {channel.label}
              </FieldLabel>
            </FieldItem>
          ))}
        </div>
      </FieldSet>
    </Field>
  );
}
