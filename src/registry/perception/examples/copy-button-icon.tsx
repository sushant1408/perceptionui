import { CopyButton } from "@/registry/perception/ui/copy-button";

export default function CopyButtonIcon() {
  return (
    <div className="flex items-center gap-2">
      <CopyButton value="#89b307" aria-label="Copy color" />
      <CopyButton value="#89b307" variant="outline" aria-label="Copy color" />
      <CopyButton value="#89b307" variant="secondary" aria-label="Copy color" />
    </div>
  );
}
