import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";

const plans = [
  { value: "hobby", label: "Hobby" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
  { value: "enterprise", label: "Enterprise" },
];

export default function SelectDisabled() {
  return (
    <div className="flex w-full max-w-56 flex-col gap-6">
      <Field name="plan">
        <FieldLabel>Plan</FieldLabel>
        <Select items={plans} defaultValue="pro">
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {plans.map((plan) => (
              <SelectItem key={plan.value} value={plan.value} disabled={plan.value === "enterprise"}>
                {plan.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription>Enterprise is arranged with sales.</FieldDescription>
      </Field>
      <Field name="region" disabled>
        <FieldLabel>Region</FieldLabel>
        <Select items={[{ value: "eu", label: "Europe (Frankfurt)" }]} defaultValue="eu">
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="eu">Europe (Frankfurt)</SelectItem>
          </SelectContent>
        </Select>
        <FieldDescription>Set when the workspace was created.</FieldDescription>
      </Field>
    </div>
  );
}
