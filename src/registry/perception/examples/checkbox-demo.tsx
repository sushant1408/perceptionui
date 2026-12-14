import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldItem, FieldLabel } from "@/registry/perception/ui/field";

export default function CheckboxDemo() {
  return (
    <FieldGroup className="w-full max-w-sm gap-4">
      <Field>
        <FieldItem>
          <FieldLabel>
            <Checkbox name="terms" />
            Accept terms and conditions
          </FieldLabel>
        </FieldItem>
      </Field>
      <Field>
        <FieldItem className="items-start">
          <Checkbox name="terms-described" defaultChecked className="mt-px" />
          <FieldContent>
            <FieldLabel>Accept terms and conditions</FieldLabel>
            <FieldDescription>By ticking this box, you agree to the terms and conditions.</FieldDescription>
          </FieldContent>
        </FieldItem>
      </Field>
      <Field disabled>
        <FieldItem>
          <FieldLabel>
            <Checkbox name="notifications-disabled" />
            Enable notifications
          </FieldLabel>
        </FieldItem>
      </Field>
      <Field>
        <FieldLabel className="w-full items-start gap-3 rounded-lg border border-input p-3 transition-[background-color,border-color] duration-150 ease-out has-data-checked:border-primary/60 has-data-checked:bg-primary/5">
          <Checkbox name="notifications" defaultChecked className="mt-px" />
          <span className="flex flex-col gap-0.5">
            Enable notifications
            <span className="text-[13px] font-normal text-muted-foreground">You can turn them off at any time.</span>
          </span>
        </FieldLabel>
      </Field>
    </FieldGroup>
  );
}
