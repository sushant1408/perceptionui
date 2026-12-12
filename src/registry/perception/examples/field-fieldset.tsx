import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function FieldFieldset() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend>Billing address</FieldLegend>
      <FieldGroup className="gap-4">
        <Field name="street">
          <FieldLabel>Street address</FieldLabel>
          <Input autoComplete="address-line1" defaultValue="221 Kearny Street, Suite 400" />
        </Field>
        <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
          <Field name="city">
            <FieldLabel>City</FieldLabel>
            <Input autoComplete="address-level2" defaultValue="San Francisco" />
          </Field>
          <Field name="postal">
            <FieldLabel>Postal code</FieldLabel>
            <Input autoComplete="postal-code" inputMode="numeric" defaultValue="94108" />
          </Field>
        </div>
      </FieldGroup>
    </FieldSet>
  );
}
