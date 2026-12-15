import { Editable, EditablePreview, EditableTextarea } from "@/registry/perception/ui/editable";

export default function EditableMultiline() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Editable
        defaultValue="A shared library of components for every Perception product. It replaces the three button styles we ship today. Docs and code live together, so they never drift apart."
        aria-label="Project description"
        className="flex-col items-stretch text-sm leading-6"
      >
        <EditablePreview />
        <EditableTextarea />
      </Editable>
      <p className="text-[13px] text-muted-foreground">Enter adds a line. Cmd or Ctrl+Enter saves, Escape cancels.</p>
    </div>
  );
}
