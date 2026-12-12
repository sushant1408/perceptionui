import { Checkbox, CheckboxGroup } from "@/registry/perception/ui/checkbox";
import { Field, FieldDescription, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";

const items = [
  { value: "hard-disks", label: "Hard disks" },
  { value: "external-disks", label: "External disks" },
  { value: "cds", label: "CDs, DVDs and iPods" },
  { value: "servers", label: "Connected servers" },
];

export default function CheckboxGroupList() {
  return (
    <Field name="desktop-items" className="w-full max-w-sm">
      <FieldSet render={<CheckboxGroup defaultValue={["hard-disks", "external-disks"]} />} className="gap-3">
        <FieldLegend>Show on the desktop</FieldLegend>
        <FieldDescription className="-mt-1.5">Pick which items appear there.</FieldDescription>
        {items.map((item) => (
          <FieldItem key={item.value}>
            <FieldLabel className="font-normal">
              <Checkbox value={item.value} />
              {item.label}
            </FieldLabel>
          </FieldItem>
        ))}
      </FieldSet>
    </Field>
  );
}
