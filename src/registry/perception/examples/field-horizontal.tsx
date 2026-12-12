import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function FieldHorizontal() {
  return (
    // A container, so the rows stack when the space is narrow rather than when the screen is.
    <FieldGroup className="@container w-full max-w-xl">
      <Field orientation="horizontal" className="@max-md:flex-col @max-md:gap-2">
        <FieldContent>
          <FieldLabel>Display name</FieldLabel>
          <FieldDescription>How your name appears in comments.</FieldDescription>
        </FieldContent>
        <Input defaultValue="Sam Rivera" autoComplete="name" className="@md:max-w-56" />
      </Field>
      <FieldSeparator />
      <Field orientation="horizontal" className="@max-md:flex-col @max-md:gap-2">
        <FieldContent>
          <FieldLabel>Email</FieldLabel>
          <FieldDescription>Where we send invites and receipts.</FieldDescription>
        </FieldContent>
        <Input type="email" defaultValue="sam@perception.dev" autoComplete="email" className="@md:max-w-56" />
      </Field>
    </FieldGroup>
  );
}
