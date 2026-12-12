import { Field, FieldContent, FieldDescription, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { RadioGroup, RadioGroupItem } from "@/registry/perception/ui/radio-group";

const options = [
  { value: "instant", label: "Instant", description: "Deploy every push to main as soon as it builds." },
  { value: "scheduled", label: "Scheduled", description: "Batch pushes and deploy once an hour." },
  { value: "manual", label: "Manual", description: "Deploy only when someone presses Promote." },
];

export default function RadioGroupDescription() {
  return (
    <Field name="deploys" className="w-full max-w-sm">
      <FieldSet render={<RadioGroup defaultValue="instant" />} className="gap-4">
        <FieldLegend>Deploys</FieldLegend>
        {options.map((option) => (
          <FieldItem key={option.value} className="items-start">
            <RadioGroupItem value={option.value} className="mt-px" />
            <FieldContent>
              <FieldLabel>{option.label}</FieldLabel>
              <FieldDescription>{option.description}</FieldDescription>
            </FieldContent>
          </FieldItem>
        ))}
      </FieldSet>
    </Field>
  );
}
