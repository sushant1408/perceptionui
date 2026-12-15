import { FileText } from "lucide-react";
import { Editable, EditableInput, EditablePreview } from "@/registry/perception/ui/editable";

const files = [
  "Brand guidelines, final, v7.pdf",
  "Onboarding interviews - March.docx",
  "Q3 roadmap.key",
  "pricing-experiment-results.csv",
  "Untitled.fig",
];

export default function EditableDblclick() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <ul className="flex flex-col divide-y divide-border rounded-lg border text-sm">
        {files.map((file) => (
          <li key={file} className="flex items-center gap-2.5 px-3 py-2">
            <FileText aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <Editable defaultValue={file} activationMode="dblclick" aria-label="File name">
              <EditablePreview />
              <EditableInput />
            </Editable>
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-muted-foreground">Double-click a name to rename it. Enter or F2 works too.</p>
    </div>
  );
}
