import { Field, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";

export default function SwitchCard() {
  return (
    <Field className="w-full max-w-sm">
      <FieldItem>
        {/* The whole card is the label, so a tap anywhere on it flips the switch. */}
        <FieldLabel className="w-full items-start justify-between gap-6 rounded-lg border border-input p-3 transition-[background-color,border-color] duration-150 ease-out has-data-checked:border-primary/60 has-data-checked:bg-primary/5">
          <span className="flex flex-col gap-0.5">
            Share across devices
            <span className="text-[13px] font-normal text-muted-foreground">
              Keep your theme and layout in sync on every device you sign in on.
            </span>
          </span>
          <Switch name="sync" defaultChecked />
        </FieldLabel>
      </FieldItem>
    </Field>
  );
}
