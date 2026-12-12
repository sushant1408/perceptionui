import { Field, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { RadioGroup, RadioGroupItem } from "@/registry/perception/ui/radio-group";

export default function RadioGroupDisabled() {
  return (
    <Field name="region">
      <FieldSet render={<RadioGroup defaultValue="eu" />}>
        <FieldLegend>Region</FieldLegend>
        <FieldItem>
          <FieldLabel className="font-normal">
            <RadioGroupItem value="eu" />
            Europe
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel className="font-normal">
            <RadioGroupItem value="us" />
            United States
          </FieldLabel>
        </FieldItem>
        {/* One option disabled; the rest stay usable. */}
        <FieldItem disabled>
          <FieldLabel className="font-normal">
            <RadioGroupItem value="apac" disabled />
            Asia Pacific (coming soon)
          </FieldLabel>
        </FieldItem>
      </FieldSet>
    </Field>
  );
}
