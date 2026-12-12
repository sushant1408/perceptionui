import { Field, FieldDescription, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { RadioGroup, RadioGroupItem } from "@/registry/perception/ui/radio-group";

const cycles = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly, two months free" },
];

export default function RadioGroupFieldset() {
  return (
    <Field name="billing" className="w-full max-w-sm">
      <FieldSet render={<RadioGroup defaultValue="yearly" orientation="horizontal" />}>
        <FieldLegend>Billing cycle</FieldLegend>
        <FieldDescription className="-mt-2">You can switch at the end of any cycle.</FieldDescription>
        {cycles.map((cycle) => (
          <FieldItem key={cycle.value}>
            <FieldLabel className="font-normal">
              <RadioGroupItem value={cycle.value} />
              {cycle.label}
            </FieldLabel>
          </FieldItem>
        ))}
      </FieldSet>
    </Field>
  );
}
