import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Textarea } from "@/registry/perception/ui/textarea";

const notes = `Wednesday's interface review

1. Sidebar: the floating look peeks over the page; check it on a 13-inch laptop before we ship.
2. Tabs: icon-only tabs beside a labelled active one. Ask support whether the tooltip covers enough.
3. Textarea: grows with its text, then scrolls with a soft fade at the edges.
4. Dialog: the Morph entrance feels right at 380ms; keep the exit just as long.
5. Colors: rerun the contrast check for the destructive alert in light mode.
6. Docs: every Customize panel should show its choices in the Code tab.

Next review moves to Thursday at 10:30, same room.`;

export default function TextareaLimit() {
  return (
    <Field name="notes" className="w-full max-w-sm">
      <FieldLabel>Review notes</FieldLabel>
      <Textarea maxRows={6} defaultValue={notes} />
      <FieldDescription>Grows to six lines, then scrolls. Text fades at an edge with more past it.</FieldDescription>
    </Field>
  );
}
