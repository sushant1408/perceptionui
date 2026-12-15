import { Editable, EditableError, EditableInput, EditablePreview } from "@/registry/perception/ui/editable";

export default function EditableValidation() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <Editable
        defaultValue="Customer research synthesis"
        required
        maxLength={40}
        placeholder="Untitled project"
        aria-label="Project name"
        className="flex-col items-start gap-1"
      >
        <EditablePreview />
        <EditableInput />
        <EditableError>Give the project a name.</EditableError>
      </Editable>
      <p className="text-[13px] text-muted-foreground">Required, up to 40 characters.</p>
    </div>
  );
}
