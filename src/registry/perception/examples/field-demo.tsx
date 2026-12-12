"use client";

import { Form } from "@base-ui/react/form";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function FieldDemo() {
  const [created, setCreated] = useState<string | null>(null);

  return (
    <Form
      onFormSubmit={(values) => setCreated(String(values.name))}
      className="flex w-full max-w-sm flex-col gap-4"
    >
      <Field name="name">
        <FieldLabel>Workspace name</FieldLabel>
        <Input required autoComplete="off" spellCheck={false} placeholder="Perception Labs" />
        <FieldDescription>Shown to everyone you invite.</FieldDescription>
        <FieldError match="valueMissing">Give the workspace a name.</FieldError>
      </Field>
      <div className="flex items-center justify-between gap-3">
        <p role="status" className="min-w-0 truncate text-[13px] text-muted-foreground">
          {created && `Created ${created}`}
        </p>
        <Button type="submit">Create workspace</Button>
      </div>
    </Form>
  );
}
