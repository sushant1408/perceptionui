import { Checkbox, CheckboxGroup } from "@/registry/perception/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/registry/perception/ui/field";

const items = [
  { value: "hard-disks", label: "Hard disks" },
  { value: "external-disks", label: "External disks" },
  { value: "cds", label: "CDs, DVDs and iPods" },
  { value: "servers", label: "Connected servers" },
];

export default function FieldCheckbox() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Field name="desktop-items">
        <FieldSet render={<CheckboxGroup defaultValue={["hard-disks"]} />} className="gap-3">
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
      <FieldSeparator />
      <Field name="sync">
        <FieldItem className="items-start">
          <FieldLabel className="items-start gap-3">
            <Checkbox defaultChecked className="mt-px" />
            <FieldContent>
              Sync Desktop and Documents
              <span className="text-[13px] font-normal text-muted-foreground">
                Keep both folders up to date on every device you sign in on.
              </span>
            </FieldContent>
          </FieldLabel>
        </FieldItem>
      </Field>
    </div>
  );
}
