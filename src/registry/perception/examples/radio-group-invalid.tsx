import { Field, FieldError, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { RadioGroup, RadioGroupItem } from "@/registry/perception/ui/radio-group";

const sizes = ["Small", "Medium", "Large"];

export default function RadioGroupInvalid() {
  return (
    <Field invalid name="size" className="w-full max-w-sm">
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
      <FieldError match>Pick a size to add it to your cart.</FieldError>
    </Field>
  );
}
