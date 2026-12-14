import { Field, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { RadioGroup, RadioGroupItem } from "@/registry/perception/ui/radio-group";

const plans = [
  { value: "hobby", title: "Hobby", description: "One project, community support.", price: "Free" },
  { value: "pro", title: "Pro", description: "Unlimited projects, email support.", price: "$20" },
  { value: "team", title: "Team", description: "Shared workspaces and roles.", price: "$60" },
];

export default function RadioGroupCard() {
  return (
    <Field name="plan" className="w-full max-w-sm">
      <FieldSet render={<RadioGroup defaultValue="pro" />} className="gap-2">
        <FieldLegend className="mb-1">Plan</FieldLegend>
        {plans.map((plan) => (
          <FieldItem key={plan.value}>
            {/* The whole card is the label, so a tap anywhere on it picks the plan. */}
            <FieldLabel className="w-full items-start gap-3 rounded-lg border border-input p-3 transition-[background-color,border-color] duration-150 ease-out has-data-checked:border-primary/60 has-data-checked:bg-primary/5">
              <RadioGroupItem value={plan.value} className="mt-px" />
              <span className="flex flex-1 flex-col gap-0.5">
                {plan.title}
                <span className="text-[13px] font-normal text-muted-foreground">{plan.description}</span>
              </span>
              <span className="text-[13px] tabular-nums">{plan.price}</span>
            </FieldLabel>
          </FieldItem>
        ))}
      </FieldSet>
    </Field>
  );
}
