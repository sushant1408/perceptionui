import { Editable, EditableInput, EditablePreview } from "@/registry/perception/ui/editable";

export default function EditableHeading() {
  return (
    // A div with the heading role, since the editable root is a div and an h2 holds only inline content.
    <div role="heading" aria-level={2} className="w-full max-w-md text-2xl font-semibold tracking-tight">
      <Editable defaultValue="Design review notes" aria-label="Page title">
        <EditablePreview />
        <EditableInput />
      </Editable>
    </div>
  );
}
