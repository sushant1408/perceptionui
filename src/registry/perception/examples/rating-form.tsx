"use client";

import { Form } from "@base-ui/react/form";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { Rating } from "@/registry/perception/ui/rating";

export default function RatingForm() {
  const [sent, setSent] = useState<number | null>(null);

  return (
    <Form
      className="flex w-full max-w-xs flex-col gap-4"
      onFormSubmit={(values) => setSent(Number(values.score))}
    >
      <Field name="score">
        <FieldLabel>How was onboarding?</FieldLabel>
        <Rating required name="score" onValueChange={() => setSent(null)} />
        <FieldDescription>One star is rough, five is effortless.</FieldDescription>
        <FieldError match="valueMissing">Pick a rating to send.</FieldError>
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit">Send</Button>
        <p role="status" className="text-sm text-muted-foreground">
          {sent ? `Thanks, you rated ${sent} of 5` : ""}
        </p>
      </div>
    </Form>
  );
}
