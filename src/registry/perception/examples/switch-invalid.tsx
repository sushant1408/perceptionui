"use client";

import { Form } from "@base-ui/react/form";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldError, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";

export default function SwitchInvalid() {
  return (
    <Form className="flex w-full max-w-sm flex-col items-start gap-4">
      <Field name="privacy">
        <FieldItem>
          <FieldLabel>
            <Switch required />
            I have read the privacy policy
          </FieldLabel>
        </FieldItem>
        <FieldError match="valueMissing">Turn this on to continue.</FieldError>
      </Field>
      <Button type="submit">Continue</Button>
    </Form>
  );
}
