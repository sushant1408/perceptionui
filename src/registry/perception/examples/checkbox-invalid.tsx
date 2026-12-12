"use client";

import { Form } from "@base-ui/react/form";
import { Button } from "@/registry/perception/ui/button";
import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Field, FieldError, FieldItem, FieldLabel } from "@/registry/perception/ui/field";

export default function CheckboxInvalid() {
  return (
    <Form className="flex w-full max-w-sm flex-col items-start gap-4">
      <Field name="terms">
        <FieldItem>
          <FieldLabel>
            <Checkbox required />
            Accept terms and conditions
          </FieldLabel>
        </FieldItem>
        <FieldError match="valueMissing">Accept the terms to create your account.</FieldError>
      </Field>
      <Button type="submit">Create account</Button>
    </Form>
  );
}
