"use client";

import { Form } from "@base-ui/react/form";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { addImport } from "./code";
import type { ControlsDef } from "./types";

/** `field-demo.tsx`, or its horizontal composition. At the default it renders exactly the demo. */
function FieldPlayground({ orientation }: { orientation?: "horizontal" }) {
  const [created, setCreated] = useState<string | null>(null);

  return (
    <Form
      onFormSubmit={(values) => setCreated(String(values.name))}
      className="flex w-full max-w-sm flex-col gap-4"
    >
      {orientation === "horizontal" ? (
        // Beside the control, the label and description share a column; the error sits under the control.
        <Field name="name" orientation="horizontal">
          <FieldContent>
            <FieldLabel>Workspace name</FieldLabel>
            <FieldDescription>Shown to everyone you invite.</FieldDescription>
          </FieldContent>
          <div className="flex w-44 shrink-0 flex-col gap-2">
            <Input required autoComplete="off" spellCheck={false} placeholder="Perception Labs" />
            <FieldError match="valueMissing">Give the workspace a name.</FieldError>
          </div>
        </Field>
      ) : (
        <Field name="name">
          <FieldLabel>Workspace name</FieldLabel>
          <Input required autoComplete="off" spellCheck={false} placeholder="Perception Labs" />
          <FieldDescription>Shown to everyone you invite.</FieldDescription>
          <FieldError match="valueMissing">Give the workspace a name.</FieldError>
        </Field>
      )}
      <div className="flex items-center justify-between gap-3">
        <p role="status" className="min-w-0 truncate text-[13px] text-muted-foreground">
          {created && `Created ${created}`}
        </p>
        <Button type="submit">Create workspace</Button>
      </div>
    </Form>
  );
}

/** The demo's field, rewritten beside its control: label and description in FieldContent, the error under the input. */
function horizontalField(source: string): string {
  const field =
    /^( *)<Field name="name">\n\1 {2}(<FieldLabel>.*)\n\1 {2}(<Input .*)\n\1 {2}(<FieldDescription>.*)\n\1 {2}(<FieldError .*)\n\1<\/Field>/m;
  const rewritten = source.replace(field, (_, i: string, label: string, input: string, description: string, error: string) =>
    [
      `${i}<Field name="name" orientation="horizontal">`,
      `${i}  <FieldContent>`,
      `${i}    ${label}`,
      `${i}    ${description}`,
      `${i}  </FieldContent>`,
      `${i}  <div className="flex w-44 shrink-0 flex-col gap-2">`,
      `${i}    ${input}`,
      `${i}    ${error}`,
      `${i}  </div>`,
      `${i}</Field>`,
    ].join("\n"),
  );
  return addImport(rewritten, "@/registry/perception/ui/field", "FieldContent");
}

export const fieldControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "orientation", label: "Orientation", options: ["vertical", "horizontal"], default: "vertical", code: horizontalField },
  ],
  render: (values) => <FieldPlayground orientation={values.orientation === "horizontal" ? "horizontal" : undefined} />,
};
