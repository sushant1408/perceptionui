import { Field, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { RadioGroup, RadioGroupItem } from "@/registry/perception/ui/radio-group";

const options = [
  { value: "kubernetes", title: "Kubernetes", description: "Run containers on a managed cluster." },
  { value: "vm", title: "Virtual machine", description: "A single server you configure yourself." },
];

export default function FieldChoiceCard() {
  return (
    <Field name="compute" className="w-full max-w-sm">
      <FieldSet render={<RadioGroup defaultValue="kubernetes" />} className="gap-2">
        <FieldLegend className="mb-1">Compute environment</FieldLegend>
        {options.map((option) => (
          <FieldItem key={option.value}>
            {/* The whole card is the label, so a tap anywhere on it picks the option. */}
            <FieldLabel className="w-full items-start justify-between gap-4 rounded-lg border border-input p-3 transition-[background-color,border-color] duration-150 ease-out has-data-checked:border-primary/60 has-data-checked:bg-primary/5">
              <span className="flex flex-col gap-0.5">
                {option.title}
                <span className="text-[13px] font-normal text-muted-foreground">{option.description}</span>
              </span>
              <RadioGroupItem value={option.value} className="mt-px" />
            </FieldLabel>
          </FieldItem>
        ))}
      </FieldSet>
    </Field>
  );
}
