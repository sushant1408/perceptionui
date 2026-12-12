"use client";

import { Form } from "@base-ui/react/form";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldError, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { RadioGroup, RadioGroupItem } from "@/registry/perception/ui/radio-group";

const sizes = ["Small", "Medium", "Large"];

export default function RadioGroupInvalid() {
  return (
    <Form className="flex w-full max-w-sm flex-col items-start gap-4">
      <Field name="size">
        <FieldSet render={<RadioGroup required />}>
          <FieldLegend>Size</FieldLegend>
          {sizes.map((size) => (
            <FieldItem key={size}>
              <FieldLabel className="font-normal">
                <RadioGroupItem value={size.toLowerCase()} />
                {size}
              </FieldLabel>
            </FieldItem>
          ))}
        </FieldSet>
        <FieldError match="valueMissing">Pick a size to add it to your cart.</FieldError>
      </Field>
      <Button type="submit">Add to cart</Button>
    </Form>
  );
}
