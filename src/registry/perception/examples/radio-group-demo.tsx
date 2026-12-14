import { Field, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { RadioGroup, RadioGroupItem } from "@/registry/perception/ui/radio-group";

export default function RadioGroupDemo() {
  return (
    <Field name="density">
      <FieldSet render={<RadioGroup defaultValue="comfortable" />}>
        <FieldLegend>Density</FieldLegend>
        <FieldItem>
          <FieldLabel className="font-normal">
            <RadioGroupItem value="default" />
            Default
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel className="font-normal">
            <RadioGroupItem value="comfortable" />
            Comfortable
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel className="font-normal">
            <RadioGroupItem value="compact" />
            Compact
          </FieldLabel>
        </FieldItem>
      </FieldSet>
    </Field>
  );
}
