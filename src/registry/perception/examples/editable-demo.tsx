import { Editable, EditableInput, EditablePreview } from "@/registry/perception/ui/editable";

export default function EditableDemo() {
  return (
    <Editable defaultValue="Q3 launch plan for the Perception design system" placeholder="Untitled project" aria-label="Project name" className="max-w-sm">
      <EditablePreview />
      <EditableInput />
    </Editable>
  );
}
