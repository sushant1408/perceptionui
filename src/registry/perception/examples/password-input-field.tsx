"use client";

import { Form } from "@base-ui/react/form";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { PasswordInput } from "@/registry/perception/ui/password-input";

export default function PasswordInputField() {
  const [saved, setSaved] = useState(false);

  return (
    <Form onFormSubmit={() => setSaved(true)} className="flex w-full max-w-sm flex-col gap-4">
      <Field name="password">
        <FieldLabel>Password</FieldLabel>
        <PasswordInput required minLength={12} onChange={() => setSaved(false)} />
        <FieldDescription>At least 12 characters.</FieldDescription>
        <FieldError match="valueMissing">Enter a password.</FieldError>
        <FieldError match="tooShort">Use at least 12 characters.</FieldError>
      </Field>
      <div className="flex items-center justify-end gap-3">
        {saved && (
          <p role="status" className="text-[13px] text-muted-foreground">
            Saved
          </p>
        )}
        <Button type="submit" variant="outline">
          Save password
        </Button>
      </div>
    </Form>
  );
}
