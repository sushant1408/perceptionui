"use client";

import { Form } from "@base-ui/react/form";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Field, FieldError, FieldItem, FieldLabel } from "@/registry/perception/ui/field";

export default function CheckboxInvalid() {
  const [done, setDone] = useState(false);

  return (
    <Form onFormSubmit={() => setDone(true)} className="flex w-full max-w-sm flex-col items-start gap-4">
      <Field name="terms">
        <FieldItem>
          <FieldLabel>
            <Checkbox required />
            Accept terms and conditions
          </FieldLabel>
        </FieldItem>
        <FieldError match="valueMissing">Accept the terms to create your account.</FieldError>
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit">Create account</Button>
        <p role="status" className="text-[13px] text-muted-foreground">
          {done && "Account created."}
        </p>
      </div>
    </Form>
  );
}
