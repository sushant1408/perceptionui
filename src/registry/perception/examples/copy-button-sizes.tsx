import { CopyButton } from "@/registry/perception/ui/copy-button";

export default function CopyButtonSizes() {
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <CopyButton value="xs" variant="outline" size="xs">
          Copy
        </CopyButton>
        <CopyButton value="sm" variant="outline" size="sm">
          Copy
        </CopyButton>
        <CopyButton value="default" variant="outline">
          Copy
        </CopyButton>
        <CopyButton value="lg" variant="outline" size="lg">
          Copy
        </CopyButton>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <CopyButton value="icon-xs" variant="outline" size="icon-xs" />
        <CopyButton value="icon-sm" variant="outline" size="icon-sm" />
        <CopyButton value="icon" variant="outline" size="icon" />
        <CopyButton value="icon-lg" variant="outline" size="icon-lg" />
      </div>
    </div>
  );
}
