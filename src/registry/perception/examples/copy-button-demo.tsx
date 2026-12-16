import { CopyButton } from "@/registry/perception/ui/copy-button";

export default function CopyButtonDemo() {
  return (
    <CopyButton value="npx shadcn@latest add https://perceptionui.dev/r/copy-button.json" variant="outline">
      Copy command
    </CopyButton>
  );
}
