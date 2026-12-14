import { Checkbox, CheckboxGroup } from "@/registry/perception/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/registry/perception/ui/field";

export default function FieldGroupExample() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field name="responses">
        <FieldSet render={<CheckboxGroup defaultValue={["push"]} />} className="gap-3">
          <FieldLegend>Responses</FieldLegend>
          <FieldDescription className="-mt-1.5">
            Replies to your comments. Push notifications are always on.
          </FieldDescription>
          <FieldItem disabled>
            <FieldLabel className="font-normal">
              <Checkbox value="push" disabled />
              Push notifications
            </FieldLabel>
          </FieldItem>
        </FieldSet>
      </Field>
      <FieldSeparator />
      <Field name="tasks">
        <FieldSet render={<CheckboxGroup defaultValue={["email"]} />} className="gap-3">
          <FieldLegend>Tasks</FieldLegend>
          <FieldDescription className="-mt-1.5">When a task is assigned to you or finished.</FieldDescription>
          <FieldItem>
            <FieldLabel className="font-normal">
              <Checkbox value="push" />
              Push notifications
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel className="font-normal">
              <Checkbox value="email" />
              Email notifications
            </FieldLabel>
          </FieldItem>
        </FieldSet>
      </Field>
    </FieldGroup>
  );
}
