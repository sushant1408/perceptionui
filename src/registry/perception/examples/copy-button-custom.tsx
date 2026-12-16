import { ClipboardCheck, ClipboardCopy } from "lucide-react";
import { CopyButton } from "@/registry/perception/ui/copy-button";

export default function CopyButtonCustom() {
  return (
    <CopyButton value="perceptionui" variant="outline" icon={<ClipboardCopy />} copiedIcon={<ClipboardCheck />}>
      Copy name
    </CopyButton>
  );
}
