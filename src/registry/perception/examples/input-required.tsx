"use client";

import { Form } from "@base-ui/react/form";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function InputRequired() {
  return (
    <Form onSubmit={(event) => event.preventDefault()} className="flex w-full max-w-sm flex-col items-start gap-4">
      <Field className="w-full">
        <FieldLabel>
          {/* The asterisk is for sighted readers; required tells everyone else. */}
          Company<span aria-hidden className="-ml-1 text-destructive">*</span>
        </FieldLabel>
        <Input name="company" autoComplete="organization" required placeholder="Perception Labs" />
        <FieldError match="valueMissing">Enter your company name.</FieldError>
      </Field>
      <Button type="submit">Continue</Button>
    </Form>
  );
}
