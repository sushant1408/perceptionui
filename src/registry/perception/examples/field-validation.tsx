"use client";

import { Form } from "@base-ui/react/form";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function FieldValidation() {
  const [saved, setSaved] = useState(false);

  return (
    <Form onFormSubmit={() => setSaved(true)} className="flex w-full max-w-sm flex-col gap-4">
      <Field name="slug">
        <FieldLabel>Workspace URL</FieldLabel>
        <Input
          required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          defaultValue="Perception Labs"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          onChange={() => setSaved(false)}
        />
        <FieldDescription>Lowercase letters, numbers and single hyphens.</FieldDescription>
        <FieldError match="valueMissing">Choose a URL for the workspace.</FieldError>
        <FieldError match="patternMismatch">Use lowercase letters, numbers and hyphens, like perception-labs.</FieldError>
      </Field>
      <div className="flex items-center justify-end gap-3">
        {saved && (
          <p role="status" className="text-[13px] text-muted-foreground">
            Saved
          </p>
        )}
        <Button type="submit" variant="outline">
          Save URL
        </Button>
      </div>
    </Form>
  );
}
