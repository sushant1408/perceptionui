import { Separator } from "@/registry/perception/ui/separator";

export default function SeparatorDotted() {
  return (
    <div className="flex h-5 items-center gap-4 text-sm text-muted-foreground">
      <span>Draft</span>
      <Separator variant="dotted" orientation="vertical" />
      <span>Edited 4 minutes ago</span>
      <Separator variant="dotted" orientation="vertical" />
      <span>2 comments</span>
    </div>
  );
}
