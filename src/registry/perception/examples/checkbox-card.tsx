import { Checkbox, CheckboxGroup } from "@/registry/perception/ui/checkbox";
import { Field, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";

const addons = [
  { value: "analytics", title: "Analytics", description: "Page views, referrers and goals." },
  { value: "backups", title: "Daily backups", description: "Kept for 30 days, restored in one click." },
  { value: "domains", title: "Custom domains", description: "Serve the site from your own domain." },
];

export default function CheckboxCard() {
  return (
    <Field name="addons" className="w-full max-w-sm">
      <FieldSet render={<CheckboxGroup defaultValue={["backups"]} />} className="gap-2">
        <FieldLegend className="mb-1">Add-ons</FieldLegend>
        {addons.map((addon) => (
          <FieldItem key={addon.value}>
            {/* The whole card is the label, so a tap anywhere on it toggles the box. */}
            <FieldLabel className="w-full items-start gap-3 rounded-lg border border-input p-3 transition-[background-color,border-color] duration-150 ease-out has-data-checked:border-primary/60 has-data-checked:bg-primary/5">
              <Checkbox value={addon.value} className="mt-px" />
              <span className="flex flex-col gap-0.5">
                {addon.title}
                <span className="text-[13px] font-normal text-muted-foreground">{addon.description}</span>
              </span>
            </FieldLabel>
          </FieldItem>
        ))}
      </FieldSet>
    </Field>
  );
}
