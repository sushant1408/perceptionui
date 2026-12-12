"use client";

import { Form } from "@base-ui/react/form";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldError, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";

export default function SwitchInvalid() {
  const [done, setDone] = useState(false);

  return (
    <Form onFormSubmit={() => setDone(true)} className="flex w-full max-w-sm flex-col items-start gap-4">
      <Field name="privacy">
        <FieldItem>
          <FieldLabel>
            <Switch required />
            I have read the privacy policy
          </FieldLabel>
        </FieldItem>
        <FieldError match="valueMissing">Turn this on to continue.</FieldError>
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit">Continue</Button>
        <p role="status" className="text-[13px] text-muted-foreground">
          {done && "Thanks, you're all set."}
        </p>
      </div>
    </Form>
  );
}
