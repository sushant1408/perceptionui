import { CopyButton } from "@/registry/perception/ui/copy-button";

export default function CopyButtonText() {
  return (
    <CopyButton value="https://perceptionui.dev/docs/components/copy-button" variant="outline" icon={false} copiedLabel="Link copied">
      Copy link
    </CopyButton>
  );
}
