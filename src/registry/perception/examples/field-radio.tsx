import { Field, FieldDescription, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { RadioGroup, RadioGroupItem } from "@/registry/perception/ui/radio-group";

const plans = [
  { value: "monthly", label: "Monthly", description: "$12 a month, cancel any time." },
  { value: "yearly", label: "Yearly", description: "$120 a year, two months free." },
  { value: "lifetime", label: "Lifetime", description: "$299 once, every future update." },
];

export default function FieldRadio() {
  return (
    <Field name="billing" className="w-full max-w-sm">
      <FieldSet render={<RadioGroup defaultValue="yearly" />} className="gap-3">
        <FieldLegend>Billing</FieldLegend>
        <FieldDescription className="-mt-1.5">You can switch plans at the end of any period.</FieldDescription>
        {plans.map((plan) => (
          <FieldItem key={plan.value} className="items-start">
            <FieldLabel className="items-start gap-3 font-normal">
              <RadioGroupItem value={plan.value} className="mt-px" />
              <span className="flex flex-col gap-0.5">
                <span className="font-medium">{plan.label}</span>
                <span className="text-[13px] text-muted-foreground">{plan.description}</span>
              </span>
            </FieldLabel>
          </FieldItem>
        ))}
      </FieldSet>
    </Field>
  );
}
