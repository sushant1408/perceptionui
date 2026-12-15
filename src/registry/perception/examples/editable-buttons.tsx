import {
  Editable,
  EditableCancel,
  EditableInput,
  EditablePreview,
  EditableSubmit,
  EditableTrigger,
} from "@/registry/perception/ui/editable";

export default function EditableButtons() {
  return (
    <Editable defaultValue="Billing dashboard redesign" aria-label="Project name" className="w-full max-w-sm">
      <EditablePreview />
      <EditableInput />
      <EditableTrigger aria-label="Rename project" />
      <EditableSubmit aria-label="Save name" />
      <EditableCancel aria-label="Cancel rename" />
    </Editable>
  );
}
